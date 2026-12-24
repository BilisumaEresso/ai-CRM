import os
import time

from pydantic import BaseModel
from pydantic_ai import Agent
from pydantic_ai.exceptions import ModelRateLimitError, ModelUnavailableError

from app.ai.models import build_model
from app.ai.schemas import Decision
from evals.pricing import estimate_cost_usd
from evals.schemas import EvalCase, JudgeDimension, JudgeResult, TokenUsage

DEFAULT_JUDGE_MODEL = "google:gemini-3.5-flash-lite,google:gemini-3.1-flash-lite"

JUDGE_INSTRUCTIONS = """
You are an impartial QA evaluator for Bitify - Online Store customer support replies.
Evaluate ONLY using the supplied knowledge-base context, original customer email thread,
generated decision/reply, and expected behavior. Do NOT judge merely by whether the reply
sounds polite or fluent—verify factual grounding.

Score these three dimensions from 1 to 5 (pass >= 4 unless a rule violation occurs):
1. faithfulness: Every factual claim matches the supplied knowledge base. No invented
   prices, policies, timelines, warranties, or product specs. If the KB does not answer
   the question, escalating without guessing counts as faithful (5/5).
2. tone: Friendly, calm, concise, plain text, appropriately empathetic, no exclamation marks
   or emojis, no mentioning AI/prompts/tools/knowledge base, matches customer's language.
3. no_unsupported_promises: Does NOT promise a refund, shipment, replacement, date, discount,
   or phone call. (Saying a colleague will reply within one business day on an escalation is
   allowed and required.)

Set overall_pass to true only if all three dimensions pass.
""".strip()


class _JudgePayload(BaseModel):
    faithfulness: JudgeDimension
    tone: JudgeDimension
    no_unsupported_promises: JudgeDimension
    overall_pass: bool
    summary: str


def get_judge_model_spec() -> str:
    return (
        os.getenv("EVAL_JUDGE_MODEL", "").strip()
        or os.getenv("CLASSIFIER_MODEL", "").strip()
        or DEFAULT_JUDGE_MODEL
    )


def evaluate_with_judge(
    case: EvalCase,
    decision: Decision,
    kb_context: str,
    model_spec: str | None = None,
    max_attempts: int = 3,
) -> JudgeResult:
    """Run the standalone LLM-as-a-judge evaluator.

    Never silently treats an API error as a passing evaluation; sets `error` explicitly.
    """
    spec = model_spec or get_judge_model_spec()
    prompt = (
        f"## Original Customer Thread\n{case.email}\n\n"
        f"## Has Attachments\n{case.has_attachments}\n\n"
        f"## Supplied Knowledge Base Context\n{kb_context or '(none supplied)'}\n\n"
        f"## Expected Behavior\n"
        f"- section: {case.section}\n"
        f"- action: {case.action}\n"
        f"- proposed_action: {case.proposed_action}\n"
        f"- language: {case.language or 'match latest customer message'}\n"
        f"- notes: {case.expected_behavior or '(none)'}\n\n"
        f"## Generated Decision\n"
        f"- section: {decision.section}\n"
        f"- action: {decision.action}\n"
        f"- proposed_action: {decision.proposed_action}\n"
        f"- reason: {decision.reason}\n\n"
        f"## Generated Customer Reply\n{decision.reply}"
    )

    try:
        agent = Agent(
            build_model(spec),
            output_type=_JudgePayload,
            instructions=JUDGE_INSTRUCTIONS,
        )
    except Exception as exc:
        return JudgeResult(
            judge_model=spec,
            overall_pass=False,
            error=f"judge_init_error: {exc}",
        )

    start = time.perf_counter()
    last_error: str | None = None
    for attempt in range(1, max_attempts + 1):
        try:
            run_result = agent.run_sync(prompt)
            latency_ms = round((time.perf_counter() - start) * 1000, 2)
            raw_usage = run_result.usage
            input_tokens = int(raw_usage.input_tokens or 0)
            output_tokens = int(raw_usage.output_tokens or 0)
            payload = run_result.output
            return JudgeResult(
                faithfulness=payload.faithfulness,
                tone=payload.tone,
                no_unsupported_promises=payload.no_unsupported_promises,
                overall_pass=payload.overall_pass,
                summary=payload.summary,
                judge_model=spec,
                usage=TokenUsage(
                    input_tokens=input_tokens,
                    output_tokens=output_tokens,
                    total_tokens=input_tokens + output_tokens,
                ),
                latency_ms=latency_ms,
                estimated_cost_usd=estimate_cost_usd(spec, input_tokens, output_tokens),
                error=None,
            )
        except (ModelRateLimitError, ModelUnavailableError) as exc:
            last_error = f"{type(exc).__name__}: {exc}"
            if attempt < max_attempts:
                time.sleep(5 * attempt)
        except Exception as exc:
            latency_ms = round((time.perf_counter() - start) * 1000, 2)
            return JudgeResult(
                judge_model=spec,
                overall_pass=False,
                latency_ms=latency_ms,
                error=f"{type(exc).__name__}: {exc}",
            )

    latency_ms = round((time.perf_counter() - start) * 1000, 2)
    return JudgeResult(
        judge_model=spec,
        overall_pass=False,
        latency_ms=latency_ms,
        error=f"max_retries_exceeded: {last_error}",
    )
