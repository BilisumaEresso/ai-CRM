import logging
import secrets
import threading

from fastapi import FastAPI, Header, HTTPException
from fastapi.concurrency import run_in_threadpool
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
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
