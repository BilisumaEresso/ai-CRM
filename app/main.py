import logging
import secrets
import threading

from fastapi import FastAPI, Header, HTTPException
from fastapi.concurrency import run_in_threadpool
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from app import db
from app.config import settings
from app.gmail import Gmail
from app.pipeline import handle_message
from app.poller import poll_once

logging.basicConfig(
    level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s"
)

app = FastAPI(title="AI customer support")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

_poll_lock = threading.Lock()


class TicketUpdate(BaseModel):
    status: str
    category: str | None = None
    proposed_action: str | None = None


class ReplyBody(BaseModel):
    body: str


class KnowledgeEntryUpdate(BaseModel):
    title: str
    content: str


class KnowledgeEntryCreate(BaseModel):
    section: str
    title: str
    content: str


def _verify_cron_secret(authorization: str | None, x_cron_secret: str | None) -> None:
    if not settings.cron_secret:
        raise HTTPException(status_code=503, detail="CRON_SECRET is not configured")
    token = x_cron_secret or ""
    if authorization and authorization.lower().startswith("bearer "):
        token = authorization[7:].strip()
    if not secrets.compare_digest(token, settings.cron_secret):
        raise HTTPException(status_code=401, detail="Invalid cron secret")


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}


@app.api_route("/cron/poll", methods=["GET", "POST"])
async def cron_poll(
    authorization: str | None = Header(default=None),
    x_cron_secret: str | None = Header(default=None),
) -> dict:
    _verify_cron_secret(authorization, x_cron_secret)
    if not _poll_lock.acquire(blocking=False):
        return {"status": "already_running"}
    try:
        handled = await run_in_threadpool(poll_once)
        return {"status": "ok", "handled": handled}
    finally:
        _poll_lock.release()


@app.post("/api/poll")
async def trigger_poll() -> dict:
    if not _poll_lock.acquire(blocking=False):
        return {"status": "already_running"}
    try:
        handled = await run_in_threadpool(poll_once)
        return {"status": "ok", "handled": handled}
    finally:
        _poll_lock.release()


@app.get("/api/overview")
def api_overview(range: str = "7d") -> dict:
    days = {"24h": 1, "7d": 7, "30d": 30}.get(range, 7)
    return db.get_overview(days=days)


@app.get("/api/tickets")
def api_tickets(
    status: str | None = None, category: str | None = None, search: str | None = None
) -> list[dict]:
    return db.list_tickets(status=status, category=category, search=search)


@app.get("/api/tickets/{ticket_id}")
def api_ticket_detail(ticket_id: int) -> dict:
    detail = db.get_ticket_detail(ticket_id)
    if not detail:
        raise HTTPException(status_code=404, detail="Ticket not found")
    return detail


@app.patch("/api/tickets/{ticket_id}")
def api_ticket_update(ticket_id: int, payload: TicketUpdate) -> dict:
    detail = db.get_ticket_detail(ticket_id)
    if not detail:
        raise HTTPException(status_code=404, detail="Ticket not found")
    db.update_ticket(ticket_id, payload.status, payload.category, payload.proposed_action)
    return db.get_ticket_detail(ticket_id) or {}


@app.post("/api/tickets/{ticket_id}/reply")
def api_ticket_reply(ticket_id: int, payload: ReplyBody) -> dict:
    detail = db.get_ticket_detail(ticket_id)
    if not detail:
        raise HTTPException(status_code=404, detail="Ticket not found")
    incoming = [m for m in detail["messages"] if m["direction"] == "in"]
    if not incoming:
        raise HTTPException(status_code=400, detail="No incoming Gmail message to reply to")
    gmail = Gmail()
    message = gmail.get_message(incoming[-1]["gmail_message_id"])
    sent = gmail.send_reply(message, payload.body)
    db.save_message(ticket_id, sent["id"], "out", gmail.address, payload.body)
    db.update_ticket(ticket_id, "answered", detail["ticket"]["category"], None)
    return db.get_ticket_detail(ticket_id) or {}


@app.get("/api/events")
def api_events(status: str | None = None, limit: int = 60) -> list[dict]:
    return db.list_events(status=status, limit=limit)


@app.post("/api/events/{event_id}/retry")
async def api_event_retry(event_id: int) -> dict:
    row = db.reset_event_for_retry(event_id)
    if not row:
        raise HTTPException(status_code=404, detail="Event not found")
    try:
        await run_in_threadpool(handle_message, Gmail(), row["gmail_message_id"])
    except Exception:
        pass
    return db.get_event(event_id) or row


@app.get("/api/knowledge-base")
def api_kb_list() -> list[dict]:
    return db.list_knowledge_base()


@app.put("/api/knowledge-base/{entry_id}")
def api_kb_update(entry_id: int, payload: KnowledgeEntryUpdate) -> dict:
    row = db.update_knowledge_base_entry(entry_id, payload.title, payload.content)
    if not row:
        raise HTTPException(status_code=404, detail="Article not found")
    return row


@app.post("/api/knowledge-base")
def api_kb_create(payload: KnowledgeEntryCreate) -> dict:
    return db.create_knowledge_base_entry(payload.section, payload.title, payload.content)
