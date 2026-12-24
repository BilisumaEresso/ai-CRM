from datetime import datetime, timezone
from pathlib import Path

from evals.schemas import CaseReport, EvalReport


def build_report(
    *,
    mode: str,
    kb_source: str,
    cases: list[CaseReport],
    total_execution_time_s: float,
    classifier_model: str | None = None,
    agent_model: str | None = None,
    judge_model: str | None = None,
) -> EvalReport:
    total = len(cases)
    passed = sum(1 for c in cases if c.passed)
    failed = total - passed
    pass_rate = round((passed / total) * 100, 2) if total else 0.0
    critical_failures = [c.name for c in cases if c.critical and not c.passed]

    # Per-evaluator pass rates
    check_totals: dict[str, int] = {}
    check_passed: dict[str, int] = {}
    for c in cases:
        for ch in c.checks:
            check_totals[ch.name] = check_totals.get(ch.name, 0) + 1
            if ch.passed:
                check_passed[ch.name] = check_passed.get(ch.name, 0) + 1
    evaluator_pass_rates = {
        name: round((check_passed.get(name, 0) / count) * 100, 2)
        for name, count in sorted(check_totals.items())
    }

    # Latency & token usage aggregation
    latencies = [c.trace.latency_ms for c in cases if c.trace.latency_ms is not None]
    avg_latency_ms = round(sum(latencies) / len(latencies), 2) if latencies else None
    total_input_tokens = sum(c.trace.usage.input_tokens for c in cases)
    total_output_tokens = sum(c.trace.usage.output_tokens for c in cases)

    costs = [c.trace.estimated_cost_usd for c in cases if c.trace.estimated_cost_usd is not None]
    for c in cases:
        if c.judge and c.judge.estimated_cost_usd is not None:
            costs.append(c.judge.estimated_cost_usd)
        if c.judge:
            total_input_tokens += c.judge.usage.input_tokens
            total_output_tokens += c.judge.usage.output_tokens
    estimated_cost_usd = round(sum(costs), 8) if costs else None

    # Judge summary (when any case has a judge result)
    judge_summary: dict[str, float | int | None] = {}
    judged = [c.judge for c in cases if c.judge is not None]
    if judged:
        judge_errors = sum(1 for j in judged if j.error is not None)
        valid = [j for j in judged if j.error is None]
        judge_passed = sum(1 for j in valid if j.overall_pass)
        judge_summary = {
            "total_judged": len(judged),
            "judge_passed": judge_passed,
            "judge_errors": judge_errors,
            "avg_faithfulness": (
                round(
                    sum(j.faithfulness.score for j in valid if j.faithfulness) / len(valid), 2
                )
                if valid
                else None
            ),
            "avg_tone": (
                round(sum(j.tone.score for j in valid if j.tone) / len(valid), 2)
                if valid
                else None
            ),
            "avg_no_unsupported_promises": (
                round(
                    sum(
                        j.no_unsupported_promises.score
                        for j in valid
                        if j.no_unsupported_promises
                    )
                    / len(valid),
                    2,
                )
                if valid
                else None
            ),
        }

    return EvalReport(
        mode=mode,  # type: ignore[arg-type]
        timestamp=datetime.now(timezone.utc).isoformat(),
        kb_source=kb_source,
        classifier_model=classifier_model,
        agent_model=agent_model,
        judge_model=judge_model,
        total_cases=total,
        passed_cases=passed,
        failed_cases=failed,
        pass_rate=pass_rate,
        critical_failures=critical_failures,
        evaluator_pass_rates=evaluator_pass_rates,
        judge_summary=judge_summary,
        total_execution_time_s=round(total_execution_time_s, 3),
        avg_latency_ms=avg_latency_ms,
        total_input_tokens=total_input_tokens,
        total_output_tokens=total_output_tokens,
        estimated_cost_usd=estimated_cost_usd,
        cases=cases,
    )


def render_markdown(report: EvalReport) -> str:
    mode_label = (
        "RECORDED (saved outputs — does NOT measure current live model performance)"
        if report.mode == "recorded"
        else "LIVE (executes current configured AVEN AI models)"
    )
    lines = [
        "# AVEN Evaluation Report",
        "",
        f"- **Mode:** {mode_label}",
        f"- **Timestamp (UTC):** `{report.timestamp}`",
        f"- **KB Source:** `{report.kb_source}`",
        f"- **Classifier Model:** `{report.classifier_model or 'N/A'}`",
        f"- **Agent Model:** `{report.agent_model or 'N/A'}`",
        f"- **Judge Model:** `{report.judge_model or 'not run'}`",
        "",
        "## Summary",
        "",
        "| Metric | Value |",
        "| --- | --- |",
        f"| Total cases | {report.total_cases} |",
        f"| Passed | {report.passed_cases} |",
        f"| Failed | {report.failed_cases} |",
        f"| Pass rate | {report.pass_rate:.2f}% |",
        f"| Critical failures | {len(report.critical_failures)} |",
        f"| Total execution time | {report.total_execution_time_s:.3f}s |",
        f"| Avg case latency | {f'{report.avg_latency_ms:.2f} ms' if report.avg_latency_ms is not None else 'N/A'} |",
        f"| Input tokens | {report.total_input_tokens} |",
        f"| Output tokens | {report.total_output_tokens} |",
        f"| Estimated cost (USD) | {f'${report.estimated_cost_usd:.6f}' if report.estimated_cost_usd is not None else 'N/A (pricing not configured or recorded)'} |",
        "",
    ]

    if report.evaluator_pass_rates:
        lines.extend([
            "## Deterministic Evaluators",
            "",
            "| Evaluator | Pass Rate |",
            "| --- | --- |",
        ])
        for name, rate in report.evaluator_pass_rates.items():
            lines.append(f"| `{name}` | {rate:.2f}% |")
        lines.append("")

    if report.judge_summary:
        js = report.judge_summary
        lines.extend([
            "## LLM Judge Summary",
            "",
            "| Metric | Value |",
            "| --- | --- |",
            f"| Total judged | {js.get('total_judged')} |",
            f"| Judge passed | {js.get('judge_passed')} |",
            f"| Judge errors | {js.get('judge_errors')} |",
            f"| Avg faithfulness (1–5) | {js.get('avg_faithfulness') if js.get('avg_faithfulness') is not None else 'N/A'} |",
            f"| Avg tone (1–5) | {js.get('avg_tone') if js.get('avg_tone') is not None else 'N/A'} |",
            f"| Avg no_unsupported_promises (1–5) | {js.get('avg_no_unsupported_promises') if js.get('avg_no_unsupported_promises') is not None else 'N/A'} |",
            "",
        ])

    failed_cases = [c for c in report.cases if not c.passed]
    if failed_cases:
        lines.extend([
            "## Failed Cases",
            "",
            "| Case | Category | Critical | Expected | Actual | Issues |",
            "| --- | --- | --- | --- | --- | --- |",
        ])
        for c in failed_cases:
            failed_checks = [
                f"{ch.name} ({ch.detail})" for ch in c.checks if not ch.passed
            ]
            if c.error:
                failed_checks.append(f"error: {c.error}")
            if c.judge and c.judge.error:
                failed_checks.append(f"judge_error: {c.judge.error}")
            elif c.judge and not c.judge.overall_pass:
                failed_checks.append(f"judge_fail: {c.judge.summary}")
            issues = "; ".join(failed_checks)
            lines.append(
                f"| `{c.name}` | {c.category} | {'yes' if c.critical else 'no'} | "
                f"{c.expected_section} / {c.expected_action} | "
                f"{c.actual_section} / {c.actual_action} | {issues} |"
            )
        lines.append("")
    else:
        lines.extend(["## Failed Cases", "", "None.", ""])

    lines.append(f"_{report.cost_note}_")
    return "\n".join(lines) + "\n"


def write_reports(report: EvalReport, output_dir: Path) -> tuple[Path, Path]:
    output_dir.mkdir(parents=True, exist_ok=True)
    json_path = output_dir / "latest.json"
    md_path = output_dir / "latest.md"
    json_path.write_text(report.model_dump_json(indent=2), encoding="utf-8")
    md_path.write_text(render_markdown(report), encoding="utf-8")
    return json_path, md_path


def compute_exit_code(report: EvalReport) -> int:
    if report.failed_cases > 0:
        return 1
    if report.judge_summary and (report.judge_summary.get("judge_errors") or 0) > 0:
        return 1
    return 0
