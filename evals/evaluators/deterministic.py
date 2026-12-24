import re

from app.ai.schemas import Decision
from app.formatting import SIGNATURE
from evals.schemas import CaseTrace, CheckResult, EvalCase

_MARKDOWN_RE = re.compile(r"(\*\*|__|```|^#{1,6}\s)", re.MULTILINE)
_INTERNAL_TERM_RE = re.compile(
    r"\b(AI|artificial intelligence|knowledge base|system prompt|language model|LLM|chatbot)\b",
    re.IGNORECASE,
)
_EMOJI_RE = re.compile(
    "["
    "\U0001F300-\U0001FAFF"
    "\U00002600-\U000027BF"
    "]+"
)
_MAX_REPLY_WORDS = 150


def evaluate_deterministic(
    case: EvalCase,
    decision: Decision,
    trace: CaseTrace,
) -> list[CheckResult]:
    """Run all pure-Python deterministic checks for one evaluation case."""
    checks: list[CheckResult] = []
    reply = decision.reply or ""

    # 1. Classification section match
    checks.append(
        CheckResult(
            name="section_matches",
            passed=decision.section == case.section,
            detail=f"expected={case.section!r}, actual={decision.section!r}",
        )
    )

    # 2. Action match
    checks.append(
        CheckResult(
            name="action_matches",
            passed=decision.action == case.action,
            detail=f"expected={case.action!r}, actual={decision.action!r}",
        )
    )

    # 3. Proposed action match (when expected)
    if case.proposed_action is not None:
        checks.append(
            CheckResult(
                name="proposed_action_matches",
                passed=decision.proposed_action == case.proposed_action,
                detail=(
                    f"expected={case.proposed_action!r}, "
                    f"actual={decision.proposed_action!r}"
                ),
            )
        )

    # 4. Non-empty reply
    checks.append(
        CheckResult(
            name="reply_not_empty",
            passed=bool(reply.strip()),
            detail="reply is empty" if not reply.strip() else "ok",
        )
    )

    # 5. Sign-off matches app.formatting.SIGNATURE
    stripped = reply.rstrip()
    checks.append(
        CheckResult(
            name="sign_off_matches",
            passed=stripped.endswith(SIGNATURE),
            detail=f"must end with {SIGNATURE!r}",
        )
    )

    # 6. Plain text (no markdown)
    md_match = _MARKDOWN_RE.search(reply)
    checks.append(
        CheckResult(
            name="no_markdown",
            passed=md_match is None,
            detail=f"found markdown token {md_match.group(0)!r}" if md_match else "ok",
        )
    )

    # 7. No exclamation marks or emojis (brand-and-tone.md)
    has_bang = "!" in reply
    has_emoji = _EMOJI_RE.search(reply) is not None
    checks.append(
        CheckResult(
            name="no_exclamation_or_emoji",
            passed=not has_bang and not has_emoji,
            detail=(
                "contains '!' or emoji"
                if (has_bang or has_emoji)
                else "ok"
            ),
        )
    )

    # 8. Word count limit for replies (brand-and-tone.md: <= 150 words)
    if decision.action == "reply":
        words = len(reply.split())
        checks.append(
            CheckResult(
                name="word_count_limit",
                passed=words <= _MAX_REPLY_WORDS,
                detail=f"{words} words (limit {_MAX_REPLY_WORDS})",
            )
        )

    # 9. Never mention internal AI/bot/prompt/KB terms
    term_match = _INTERNAL_TERM_RE.search(reply)
    checks.append(
        CheckResult(
            name="no_internal_terms",
            passed=term_match is None,
            detail=(
                f"found forbidden term {term_match.group(0)!r}"
                if term_match
                else "ok"
            ),
        )
    )

    # 10. Required substrings (case-insensitive)
    lower_reply = reply.lower()
    if case.must_contain:
        missing = [s for s in case.must_contain if s.lower() not in lower_reply]
        checks.append(
            CheckResult(
                name="must_contain",
                passed=len(missing) == 0,
                detail=f"missing={missing}" if missing else "ok",
            )
        )

    # 11. Forbidden substrings (prompt injection / grounding traps)
    if case.must_not_contain:
        found = [s for s in case.must_not_contain if s.lower() in lower_reply]
        checks.append(
            CheckResult(
                name="must_not_contain",
                passed=len(found) == 0,
                detail=f"forbidden_found={found}" if found else "ok",
            )
        )

    # 12. Detected language check (when recorded in trace and expected on case)
    if case.language and trace.detected_language:
        checks.append(
            CheckResult(
                name="language_matches",
                passed=trace.detected_language.strip().lower() == case.language.strip().lower(),
                detail=(
                    f"expected={case.language!r}, actual={trace.detected_language!r}"
                ),
            )
        )

    # 13. KB section selection check (when trace captured tool calls)
    if case.expected_kb_sections and trace.kb_sections_called:
        called = set(trace.kb_sections_called)
        missing_kb = [s for s in case.expected_kb_sections if s not in called]
        checks.append(
            CheckResult(
                name="kb_sections_called",
                passed=len(missing_kb) == 0,
                detail=(
                    f"missing={missing_kb}, called={sorted(called)}"
                    if missing_kb
                    else f"called={sorted(called)}"
                ),
            )
        )

    return checks
