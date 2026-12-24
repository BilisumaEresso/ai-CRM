import argparse
import sys
import time
from pathlib import Path

from evals.golden_emails import GOLDEN_EMAILS
from evals.reporting import build_report, compute_exit_code, render_markdown, write_reports
from evals.runner import load_recordings, run_live_case, run_recorded_case, save_recordings
from evals.schemas import CaseReport, EvalCase, RecordedCase

DEFAULT_RECORDINGS = Path(__file__).resolve().parent / "recordings" / "latest.json"
DEFAULT_OUTPUT_DIR = Path(__file__).resolve().parent / "reports"


def load_cases(
    only_cases: list[str] | None = None,
    limit: int | None = None,
) -> list[EvalCase]:
    cases = [EvalCase.model_validate(item) for item in GOLDEN_EMAILS]
    if only_cases:
        allowed = set(only_cases)
        cases = [c for c in cases if c.name in allowed]
    if limit is not None:
        cases = cases[:limit]
    return cases


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Run AVEN golden email evaluations.")
    parser.add_argument(
        "--mode",
        choices=("recorded", "live"),
        default="recorded",
        help="recorded (offline saved outputs, default) or live (actual AI pipeline).",
    )
    parser.add_argument(
        "--recordings-path",
        type=Path,
        default=DEFAULT_RECORDINGS,
        help="Path to recorded evaluation outputs JSON.",
    )
    parser.add_argument(
        "--update-recordings",
        action="store_true",
        help="In live mode, write captured outputs to --recordings-path.",
    )
    parser.add_argument(
        "--output-dir",
        type=Path,
        default=DEFAULT_OUTPUT_DIR,
        help="Directory to write latest.json and latest.md reports.",
    )
    parser.add_argument(
        "--with-judge",
        action="store_true",
        help="In live mode, run LLM-as-a-judge reply-quality evaluation.",
    )
    parser.add_argument(
        "--judge-model",
        type=str,
        default=None,
        help="Override judge model spec (defaults to EVAL_JUDGE_MODEL / CLASSIFIER_MODEL).",
    )
    parser.add_argument(
        "--use-live-kb",
        action="store_true",
        help="In live mode, read knowledge base from Postgres instead of local markdown.",
    )
    parser.add_argument(
        "--delay-seconds",
        type=float,
        default=4.5,
        help="Delay between live cases to stay under free-tier RPM limits.",
    )
    parser.add_argument(
        "--case",
        action="append",
        dest="cases",
        help="Run only specific case name(s). May be passed multiple times.",
    )
    parser.add_argument(
        "--limit",
        type=int,
        default=None,
        help="Run only the first N cases.",
    )
    args = parser.parse_args(argv)

    cases = load_cases(only_cases=args.cases, limit=args.limit)
    if not cases:
        print("No matching evaluation cases found.", file=sys.stderr)
        return 1

    start_total = time.perf_counter()
    case_reports: list[CaseReport] = []
    classifier_model: str | None = None
    agent_model: str | None = None
    judge_model_used: str | None = None
    kb_source = "recorded"

    if args.mode == "recorded":
        recordings = load_recordings(args.recordings_path)
        for case in cases:
            cr = run_recorded_case(case, recordings)
            case_reports.append(cr)
            if cr.trace.classifier_model and not classifier_model:
                classifier_model = cr.trace.classifier_model
            if cr.trace.agent_model and not agent_model:
                agent_model = cr.trace.agent_model
    else:
        from app.config import settings
        from evals.evaluators.judge import get_judge_model_spec

        classifier_model = settings.classifier_model
        agent_model = settings.agent_model
        kb_source = "postgres" if args.use_live_kb else "local_markdown"
        if args.with_judge:
            judge_model_used = args.judge_model or get_judge_model_spec()

        new_recordings: list[RecordedCase] = []
        total = len(cases)
        for idx, case in enumerate(cases):
            print(
                f"[{idx + 1}/{total}] Running {case.name} ({case.category})...",
                flush=True,
            )
            cr, rec = run_live_case(
                case,
                use_live_kb=args.use_live_kb,
                with_judge=args.with_judge,
                judge_model=judge_model_used,
            )
            status = "PASS" if cr.passed else "FAIL"
            latency = (
                f"{cr.trace.latency_ms / 1000:.1f}s"
                if cr.trace.latency_ms is not None
                else "n/a"
            )
            extra = ""
            if cr.judge is not None:
                if cr.judge.error:
                    extra = f" | judge=ERROR({cr.judge.error})"
                else:
                    extra = f" | judge={'PASS' if cr.judge.overall_pass else 'FAIL'}"
            if cr.error:
                extra += f" | error={cr.error}"
            print(
                f"  -> {status} ({cr.actual_section}/{cr.actual_action}) "
                f"in {latency} | tokens={cr.trace.usage.total_tokens}{extra}",
                flush=True,
            )
            case_reports.append(cr)
            if rec is not None:
                new_recordings.append(rec)
            if args.delay_seconds > 0 and idx < total - 1:
                time.sleep(args.delay_seconds)

        if args.update_recordings and new_recordings:
            save_recordings(args.recordings_path, new_recordings)

    total_time = time.perf_counter() - start_total
    report = build_report(
        mode=args.mode,
        kb_source=kb_source,
        cases=case_reports,
        total_execution_time_s=total_time,
        classifier_model=classifier_model,
        agent_model=agent_model,
        judge_model=judge_model_used,
    )
    json_path, md_path = write_reports(report, args.output_dir)
    print(render_markdown(report))
    print(f"Reports written to: {json_path} and {md_path}")
    return compute_exit_code(report)


if __name__ == "__main__":
    raise SystemExit(main())
