import logging
from email.utils import parseaddr

from app import db
from app.ai.decide import decide
from app.alerts import send_alert
from app.gmail import (
    ESCALATED_LABEL,
    PROCESSED_LABEL,
    Gmail,
    format_thread,
    get_body,
    get_headers,
    has_attachments,
)
from app.guards import skip_reason

logger = logging.getLogger(__name__)
MAX_ATTEMPTS = 3


FALLBACK_ACK = (
    "Hi,\n\n"
    "Thanks for your message. A colleague will reply within one business day.\n\n"
    "Harbor & Pine support"
)


def _escalate_on_failure(gmail: Gmail, message_id: str, error: Exception) -> None:
    """Safely hand a failing email to a human instead of silently dropping it."""
    message = gmail.get_message(message_id)
    headers = get_headers(message)
    if skip_reason(message, headers, gmail.address):
        gmail.add_label(message_id, PROCESSED_LABEL)
        return

    sender = parseaddr(headers.get("from", ""))[1]
    subject = headers.get("subject", "")
    ticket_id = db.upsert_ticket(message["threadId"], sender, subject)
    db.save_message(ticket_id, message_id, "in", sender, get_body(message))

    sent = gmail.send_reply(message, FALLBACK_ACK)
    db.save_message(ticket_id, sent["id"], "out", gmail.address, FALLBACK_ACK)
    gmail.add_label(message_id, ESCALATED_LABEL)
    gmail.add_label(message_id, PROCESSED_LABEL)
    db.update_ticket(ticket_id, "escalated", proposed_action="ai-error")
    send_alert(
        subject=f"[Support Error] Escalated: {subject or '(no subject)'}",
        body=f"Ticket #{ticket_id} from {sender} failed after {MAX_ATTEMPTS} attempts:\n{error}",
        to_email=gmail.address,
    )


def handle_message(gmail: Gmail, message_id: str) -> None:
    event = db.start_event(message_id)
    if event is None:
        gmail.add_label(message_id, PROCESSED_LABEL)
        return
    try:
        status, result = process(gmail, message_id)
        gmail.add_label(message_id, PROCESSED_LABEL)
        db.finish_event(event["id"], status, result)
        logger.info("%s %s %s", message_id, status, result)
    except Exception as error:
        db.fail_event(event["id"], str(error))
        if event["attempts"] >= MAX_ATTEMPTS:
            try:
                _escalate_on_failure(gmail, message_id, error)
            except Exception:
                logger.exception("Fallback escalation failed for %s", message_id)
        raise


def process(gmail: Gmail, message_id: str) -> tuple[str, dict]:
    message = gmail.get_message(message_id)
    headers = get_headers(message)

    reason = skip_reason(message, headers, gmail.address)
    if reason:
        return "skipped", {"reason": reason}

    sender = parseaddr(headers.get("from", ""))[1]
    ticket_id = db.upsert_ticket(message["threadId"], sender, headers.get("subject", ""))
    db.save_message(ticket_id, message_id, "in", sender, get_body(message))

    thread = gmail.get_thread(message["threadId"])
    if gmail.is_escalated(thread):
        # A colleague owns this thread until they remove the needs-human label.
        return "skipped", {"reason": "thread is escalated"}

    decision = decide(format_thread(thread, gmail.address), has_attachments(message))

    sent = gmail.send_reply(message, decision.reply)
    db.save_message(ticket_id, sent["id"], "out", gmail.address, decision.reply)
    if decision.action == "escalate":
        gmail.add_label(message_id, ESCALATED_LABEL)
        db.update_ticket(ticket_id, "escalated", decision.section, decision.proposed_action)
        send_alert(
            subject=f"[Needs Human] {headers.get('subject', '(no subject)')}",
            body=(
                f"Ticket #{ticket_id} from {sender}\n"
                f"Section: {decision.section}\n"
                f"Proposed action: {decision.proposed_action}\n"
                f"Reason: {decision.reason}"
            ),
            to_email=gmail.address,
        )
    else:
        db.update_ticket(ticket_id, "answered", decision.section)
    return "processed", decision.model_dump()
