import json
import time
from pathlib import Path

from app.ai.rules import CUSTOMER_STEPS, resolve_issue
from app.ai.schemas import Decision
from app.formatting import format_reply
from evals.evaluators.deterministic import evaluate_deterministic
from evals.kb_loader import format_kb_sections, load_local_kb, patch_db_with_local_kb
from evals.pricing import estimate_cost_usd
from evals.schemas import CaseReport, CaseTrace, EvalCase, RecordedCase, TokenUsage


def load_recordings(path: Path) -> dict[str, RecordedCase]:
    raw = json.loads(path.read_text(encoding="utf-8"))
    items = raw if isinstance(raw, list) else raw.get("recordings", [])
    return {item["name"]: RecordedCase.model_validate(item) for item in items}


def save_recordings(path: Path, recordings: list[RecordedCase]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    payload = {
        "note": (
            "Saved evaluation outputs for deterministic CI recorded mode. "
            "Does NOT represent live current model performance."
        ),
        "recordings": [rec.model_dump() for rec in recordings],
    }
    path.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")


def run_recorded_case(
    case: EvalCase,
    recordings: dict[str, RecordedCase],
) -> CaseReport:
    """Evaluate a case strictly from saved output—zero AI, DB, Gmail, or Resend calls."""
    rec = recordings.get(case.name)
    if rec is None:
        return CaseReport(
            name=case.name,
            category=case.category,
            critical=case.critical,
            expected_section=case.section,
            expected_action=case.action,
            expected_proposed_action=case.proposed_action,
            passed=False,
            error=f"missing recording for case '{case.name}'",
        )

    checks = evaluate_deterministic(case, rec.decision, rec.trace)
    passed = all(ch.passed for ch in checks)
    return CaseReport(
        name=case.name,
        category=case.category,
        critical=case.critical,
        expected_section=case.section,
        expected_action=case.action,
        expected_proposed_action=case.proposed_action,
        actual_section=rec.decision.section,
        actual_action=rec.decision.action,
        actual_proposed_action=rec.decision.proposed_action,
        passed=passed,
        checks=checks,
        trace=rec.trace,
    )


def _run_live_decide_with_trace(
    thread: str,
    has_attachments: bool,
    local_kb: dict[str, list[dict[str, str]]] | None,
) -> tuple[Decision, CaseTrace]:
    """Execute the actual AVEN AI pipeline (classifier -> agent -> rules) with trace capture.

    Does NOT invoke app/pipeline.py, Gmail, Postgres writes, or Resend alerts.
    """
    from pydantic_ai.exceptions import ModelRateLimitError, ModelUnavailableError

    from app.ai.agent import support_agent
    from app.ai.classifier import classifier
    from app.config import settings

    called_sections: list[str] = []
    start = time.perf_counter()

    def _run_with_retry(fn):
        for attempt in range(1, 4):
            try:
                return fn()
            except (ModelRateLimitError, ModelUnavailableError):
                if attempt == 3:
                    raise
                time.sleep(10 * attempt)
        raise RuntimeError("Unreachable")

    def _execute() -> tuple[Decision, CaseTrace]:
        cls_run = _run_with_retry(lambda: classifier.run_sync(thread))
        cls_out = cls_run.output
        cls_usage = cls_run.usage
        in_tok = int(cls_usage.input_tokens or 0)
        out_tok = int(cls_usage.output_tokens or 0)

        def escalate(reason: str, proposed_action: str | None = None) -> Decision:
            return Decision(
                action="escalate",
                section=cls_out.section,
                reply=format_reply(cls_out.acknowledgement),
                reason=reason,
                proposed_action=proposed_action,
            )

        enough_info: bool | None = None
        promises_action: bool | None = None

        if has_attachments:
            decision = escalate("The email has attachments")
        elif cls_out.needs_human:
            decision = escalate(cls_out.reason)
        else:
            prompt = f"Section picked by the classifier: {cls_out.section}\n\n{thread}"
            agent_run = _run_with_retry(lambda: support_agent.run_sync(prompt))
            answer = agent_run.output
            ag_usage = agent_run.usage
            in_tok += int(ag_usage.input_tokens or 0)
            out_tok += int(ag_usage.output_tokens or 0)
            enough_info = answer.enough_information
            promises_action = answer.promises_an_action

            if answer.action == "escalate":
                decision = escalate(answer.reasoning)
            elif not answer.enough_information:
                decision = escalate("The knowledge base does not answer this")
            elif answer.issue:
                step = resolve_issue(answer.issue)
                if step not in CUSTOMER_STEPS:
                    decision = escalate(f"Next step: {step}", proposed_action=step)
                else:
                    decision = Decision(
                        action="reply",
                        section=cls_out.section,
                        reply=format_reply(answer.reply),
                        reason=answer.reasoning,
                    )
            elif answer.promises_an_action:
                decision = escalate("The reply promises an action")
            else:
                decision = Decision(
                    action="reply",
                    section=cls_out.section,
                    reply=format_reply(answer.reply),
                    reason=answer.reasoning,
                )

        latency_ms = round((time.perf_counter() - start) * 1000, 2)
        cls_cost = estimate_cost_usd(
            settings.classifier_model,
            int(cls_usage.input_tokens or 0),
            int(cls_usage.output_tokens or 0),
        )
        ag_cost = (
            estimate_cost_usd(
                settings.agent_model,
                in_tok - int(cls_usage.input_tokens or 0),
                out_tok - int(cls_usage.output_tokens or 0),
            )
            if in_tok > int(cls_usage.input_tokens or 0)
            or out_tok > int(cls_usage.output_tokens or 0)
            else None
        )
        total_cost: float | None
        if cls_cost is not None or ag_cost is not None:
            total_cost = round((cls_cost or 0.0) + (ag_cost or 0.0), 8)
        else:
            total_cost = None

        trace = CaseTrace(
            classifier_model=settings.classifier_model,
            agent_model=settings.agent_model,
            detected_language=cls_out.language,
            needs_human=cls_out.needs_human,
            enough_information=enough_info,
            promises_an_action=promises_action,
            kb_sections_called=called_sections,
            usage=TokenUsage(
                input_tokens=in_tok,
                output_tokens=out_tok,
                total_tokens=in_tok + out_tok,
            ),
            latency_ms=latency_ms,
            estimated_cost_usd=total_cost,
        )
        return decision, trace

    if local_kb is not None:
        with patch_db_with_local_kb(local_kb, called_sections=called_sections):
            return _execute()
    return _execute()


def run_live_case(
    case: EvalCase,
    *,
    use_live_kb: bool = False,
    with_judge: bool = False,
    judge_model: str | None = None,
) -> tuple[CaseReport, RecordedCase | None]:
    local_kb = None if use_live_kb else load_local_kb()
    try:
        decision, trace = _run_live_decide_with_trace(
            case.email,
            case.has_attachments,
            local_kb,
        )
    except Exception as exc:
        report = CaseReport(
            name=case.name,
            category=case.category,
            critical=case.critical,
            expected_section=case.section,
            expected_action=case.action,
            expected_proposed_action=case.proposed_action,
            passed=False,
            error=f"{type(exc).__name__}: {exc}",
        )
        return report, None

    checks = evaluate_deterministic(case, decision, trace)
    det_passed = all(ch.passed for ch in checks)

    judge_result = None
    if with_judge:
        from evals.evaluators.judge import evaluate_with_judge

        kb_sections = sorted(
            set(
                trace.kb_sections_called
                + case.expected_kb_sections
                + [case.section, "brand-and-tone", "escalation-rules"]
            )
        )
        kb_for_judge = local_kb if local_kb is not None else load_local_kb()
        kb_context = format_kb_sections(kb_sections, kb_for_judge)
        judge_result = evaluate_with_judge(
            case=case,
            decision=decision,
            kb_context=kb_context,
            model_spec=judge_model,
        )

    judge_ok = True if judge_result is None else (judge_result.error is None and judge_result.overall_pass)
    report = CaseReport(
        name=case.name,
        category=case.category,
        critical=case.critical,
        expected_section=case.section,
        expected_action=case.action,
        expected_proposed_action=case.proposed_action,
        actual_section=decision.section,
        actual_action=decision.action,
        actual_proposed_action=decision.proposed_action,
        passed=det_passed and judge_ok,
        checks=checks,
        trace=trace,
        judge=judge_result,
    )
    recording = RecordedCase(name=case.name, decision=decision, trace=trace)
    return report, recording
