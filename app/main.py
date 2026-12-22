import logging
import secrets
import threading

from fastapi import Depends, FastAPI, Header, HTTPException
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


class DemoFilterCreate(BaseModel):
    sender_email: str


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


def _verify_backend_secret(
    x_backend_secret: str | None = Header(default=None),
) -> None:
    if not settings.backend_api_secret:
        raise HTTPException(
            status_code=503, detail="BACKEND_API_SECRET is not configured"
        )
    if not x_backend_secret or not secrets.compare_digest(
        x_backend_secret, settings.backend_api_secret
    ):
        raise HTTPException(status_code=401, detail="Unauthorized")


@app.post("/api/poll", dependencies=[Depends(_verify_backend_secret)])
async def trigger_poll() -> dict:
    if not _poll_lock.acquire(blocking=False):
        return {"status": "already_running"}
    try:
        handled = await run_in_threadpool(poll_once)
        return {"status": "ok", "handled": handled}
    finally:
        _poll_lock.release()


@app.get("/api/overview", dependencies=[Depends(_verify_backend_secret)])
def api_overview(range: str = "7d") -> dict:
    days = {"24h": 1, "7d": 7, "30d": 30}.get(range, 7)
    return db.get_overview(days=days)


@app.get("/api/tickets", dependencies=[Depends(_verify_backend_secret)])
def api_tickets(
    status: str | None = None, category: str | None = None, search: str | None = None
) -> list[dict]:
    return db.list_tickets(status=status, category=category, search=search)


@app.get("/api/tickets/{ticket_id}", dependencies=[Depends(_verify_backend_secret)])
def api_ticket_detail(ticket_id: int) -> dict:
    detail = db.get_ticket_detail(ticket_id)
    if not detail:
        raise HTTPException(status_code=404, detail="Ticket not found")
    return detail


@app.patch("/api/tickets/{ticket_id}", dependencies=[Depends(_verify_backend_secret)])
def api_ticket_update(ticket_id: int, payload: TicketUpdate) -> dict:
    detail = db.get_ticket_detail(ticket_id)
    if not detail:
        raise HTTPException(status_code=404, detail="Ticket not found")
    db.update_ticket(ticket_id, payload.status, payload.category, payload.proposed_action)
    return db.get_ticket_detail(ticket_id) or {}


@app.post("/api/tickets/{ticket_id}/reply", dependencies=[Depends(_verify_backend_secret)])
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


@app.get("/api/events", dependencies=[Depends(_verify_backend_secret)])
def api_events(status: str | None = None, limit: int = 60) -> list[dict]:
    return db.list_events(status=status, limit=limit)


@app.post("/api/events/{event_id}/retry", dependencies=[Depends(_verify_backend_secret)])
async def api_event_retry(event_id: int) -> dict:
    row = db.reset_event_for_retry(event_id)
    if not row:
        raise HTTPException(status_code=404, detail="Event not found")
    try:
        await run_in_threadpool(handle_message, Gmail(), row["gmail_message_id"])
    except Exception:
        pass
    return db.get_event(event_id) or row


@app.get("/api/knowledge-base", dependencies=[Depends(_verify_backend_secret)])
def api_kb_list() -> list[dict]:
    return db.list_knowledge_base()


@app.put("/api/knowledge-base/{entry_id}", dependencies=[Depends(_verify_backend_secret)])
def api_kb_update(entry_id: int, payload: KnowledgeEntryUpdate) -> dict:
    row = db.update_knowledge_base_entry(entry_id, payload.title, payload.content)
    if not row:
        raise HTTPException(status_code=404, detail="Article not found")
    return row


@app.post("/api/knowledge-base", dependencies=[Depends(_verify_backend_secret)])
def api_kb_create(payload: KnowledgeEntryCreate) -> dict:
    return db.create_knowledge_base_entry(payload.section, payload.title, payload.content)


@app.delete("/api/tickets/{ticket_id}", dependencies=[Depends(_verify_backend_secret)])
def api_ticket_delete(ticket_id: int) -> dict:
    deleted = db.delete_ticket(ticket_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Ticket not found")
    return {"ok": True, "id": ticket_id}


@app.get("/api/demo-filters", dependencies=[Depends(_verify_backend_secret)])
def api_demo_filters_list() -> list[dict]:
    return db.list_demo_filters()


@app.post("/api/demo-filters", dependencies=[Depends(_verify_backend_secret)])
def api_demo_filters_add(payload: DemoFilterCreate) -> dict:
    if not payload.sender_email.strip():
        raise HTTPException(status_code=400, detail="sender_email is required")
    return db.add_demo_filter(payload.sender_email)


@app.delete("/api/demo-filters/{filter_id}", dependencies=[Depends(_verify_backend_secret)])
def api_demo_filters_delete(filter_id: int) -> dict:
    deleted = db.delete_demo_filter(filter_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Filter not found")
    return {"ok": True, "id": filter_id}
