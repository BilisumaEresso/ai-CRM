from email.utils import parseaddr


def skip_reason(message: dict, headers: dict[str, str], own_address: str) -> str | None:
    """Return why the bot must not answer this message, or None when it may."""
    if "SENT" in message.get("labelIds", []):
        return "sent by us"
    sender = parseaddr(headers.get("from", ""))[1].lower()
    if sender == own_address.lower():
        return "from our own address"
    if sender == "onboarding@resend.dev":
        return "internal alert email"
    subject = headers.get("subject", "").strip()
    if subject.startswith(("[Needs Human]", "[Support Error]")):
        return "internal alert subject"
    auto_submitted = headers.get("auto-submitted", "no").strip().lower()
    if auto_submitted != "no":
        return f"auto-submitted: {auto_submitted}"
    if headers.get("precedence", "").strip().lower() in {"bulk", "list", "junk"}:
        return "bulk or list mail"
    return None
