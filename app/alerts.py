import logging

import httpx

from app.config import settings

logger = logging.getLogger(__name__)
RESEND_API_URL = "https://api.resend.com/emails"


def send_alert(subject: str, body: str, to_email: str | None = None) -> None:
    """Send an internal operator alert via Resend. Never raises into the caller."""
    recipient = (to_email or settings.alert_email).strip()
    if not settings.resend_api_key or not recipient:
        return
    try:
        response = httpx.post(
            RESEND_API_URL,
            headers={"Authorization": f"Bearer {settings.resend_api_key}"},
            json={
                "from": settings.resend_from_email,
                "to": [recipient],
                "subject": subject,
                "text": body,
            },
            timeout=10.0,
        )
        response.raise_for_status()
    except Exception:
        logger.exception("Failed to send Resend alert: %s", subject)
