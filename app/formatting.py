import re

SIGNATURE = "Bitify - Online Store"

_SIG_RE = re.compile(
    r"\s*Bitify\s*-\s*Online\s*Store\.?\s*$",
    re.IGNORECASE,
)
_INLINE_GREETING_RE = re.compile(
    r"^((?:Hello|Hi|Hey|Dear|Hallo|Guten Tag|Hola|Bonjour)(?:\s+[^.,!\n]{1,40})?)[.,]\s+(?=\S)",
    re.IGNORECASE,
)


def format_reply(text: str) -> str:
    """Format an outgoing support email with consistent greeting, paragraphs, and sign-off."""
    cleaned = (text or "").replace("\\r\\n", "\n").replace("\\n", "\n")
    cleaned = cleaned.replace("\r\n", "\n").replace("\r", "\n").strip()
    if not cleaned:
        return ""

    # Remove trailing inline or detached sign-off so we can re-attach it cleanly
    cleaned = _SIG_RE.sub("", cleaned).strip()

    # Trim whitespace on every line and collapse excess blank lines
    lines = [line.strip() for line in cleaned.split("\n")]
    cleaned = "\n".join(lines)
    cleaned = re.sub(r"\n{3,}", "\n\n", cleaned).strip()

    # Ensure the greeting sits on its own paragraph (e.g., "Hello Name,\n\nBody...")
    match = _INLINE_GREETING_RE.match(cleaned)
    if match:
        greeting = match.group(1).strip()
        rest = cleaned[match.end() :].lstrip()
        if rest and rest[0].islower():
            rest = rest[0].upper() + rest[1:]
        cleaned = f"{greeting},\n\n{rest}"

    if not cleaned:
        return SIGNATURE

    return f"{cleaned}\n\n{SIGNATURE}"
