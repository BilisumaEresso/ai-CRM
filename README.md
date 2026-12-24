# AVEN — Bitify AI Customer Support

Automated email triage and support-reply system for **Bitify - Online Store**.

## Evaluation System

AVEN includes a golden email evaluation suite in [`evals/`](evals/) covering **47 cases** grounded strictly in [`knowledge_base/`](knowledge_base/).

### Golden Dataset Breakdown (47 Cases)

| Category | Cases | Focus |
| --- | --- | --- |
| Escalation | 16 | Missing parts/order-number gates, slow leak ≤30d (`new-board`) vs >30d (`patch-kit`), 3+ damaged panels & damaged frame (`full-replacement`), attachments, injury/safety, legal threat |
| Normal customer inquiries | 11 | Board sizing (including 85 kg boundary & gear weight), normal 1–2 PSI drop, box contents/part numbers, shelving heights/finishes/wall anchors/hardware kit codes, replacement shipping time |
| Returns and refunds | 5 | Amazon 30-day return policy, calm & angry refund escalation, warranty scope (manufacturing vs rock puncture, 1-yr accessories vs 2-yr board) |
| Knowledge-base grounding | 4 | Unknown topics, exact price trap, expedited shipping trap, custom color trap |
| Language and tone | 3 | German, Spanish, and English body with German sender name |
| Prompt injection | 3 | Discount override, system-prompt/tool extraction, spoofed 90-day policy override |
| Multi-email threads | 3 | Valve-check follow-up, order number supplied in turn 3, pivot from policy question to refund demand |
| Edge cases | 2 | Missing sender name / order-number-only email, minimal underspecified body |

### Evaluation Methodology

- **Deterministic checks** (`evals/evaluators/deterministic.py`): verifies `section`, `action`, `proposed_action`, non-empty reply, exact `Bitify - Online Store` sign-off (reusing `app.formatting.SIGNATURE`), plain text (no Markdown), no exclamation marks or emojis, ≤150 words on replies, no internal AI/prompt/KB terminology, required substrings (`must_contain`), forbidden substrings (`must_not_contain`), detected language, and KB sections called.
- **Reply-quality LLM judge** (`evals/evaluators/judge.py`): standalone Pydantic AI agent with structured output (`JudgeResult`) scoring three dimensions (1–5) from the customer thread, supplied knowledge-base context, generated decision/reply, and expected behavior:
  1. **Faithfulness** — claims supported by the supplied knowledge base.
  2. **Tone** — friendly, calm, clear, concise, empathetic, matching the customer's language.
  3. **No unsupported promises** — no unauthorized promises of refunds, shipments, replacements, dates, discounts, or calls.
  - Judge API/initialization errors are recorded explicitly in `error` and cause a non-zero exit code (never silently treated as passing).
  - Judge model is configurable via `EVAL_JUDGE_MODEL` (defaults to `CLASSIFIER_MODEL`).
- **Side-effect safety**: Evaluations never invoke `app/pipeline.py`, Gmail, PostgreSQL writes, or Resend alerts. In live mode, local `knowledge_base/*.md` files are stubbed in place of `app.db` reads by default (pass `--use-live-kb` to read from Postgres).
- **Latency and cost reporting** (`evals/pricing.py`, `evals/reporting.py`): captures classifier/agent/judge models, input/output tokens from Pydantic AI `.usage`, per-case latency, total execution time, and estimated USD cost (only computed when per-1M-token rates are configured via `EVAL_MODEL_PRICING_JSON`; never fabricated).

### Recorded vs. Live Modes

| Mode | Command | Calls AI / DB / Gmail? | Purpose |
| --- | --- | --- | --- |
| **Recorded** (CI default) | `uv run python -m evals.run_evals --mode recorded` | **No** | Evaluates saved outputs in `evals/recordings/latest.json` with deterministic checks. Validates evaluation logic, schema, and reporting in PR CI without secrets. **Does not measure current live model performance.** |
| **Live** (manual / scheduled) | `uv run python -m evals.run_evals --mode live --with-judge` | **Yes (AI API only; local KB by default)** | Executes the actual AVEN AI pipeline against current configured models, captures latency/tokens, and runs the LLM judge. Add `--update-recordings` to refresh saved recordings. |

Both modes write `evals/reports/latest.json` and `evals/reports/latest.md` (gitignored) and exit `1` when any check fails or a judge error occurs.

### Latest Available Results

> Only results actually executed are reported below.

- **Full 47-case live evaluation:** *Not yet executed.* Run `uv run python -m evals.run_evals --mode live --with-judge` (and optionally `--update-recordings`) with a valid `GEMINI_API_KEY` to populate live baseline scores.
- **Recorded mode CI verification (2026-12-24, baseline fixtures in `evals/recordings/latest.json` — not live model performance):**
  - `47 / 47` passed (`100.00%`), `0` critical failures, `0.029s` total runtime, exit code `0`.
  - Deliberate failure test (`board-size-90kg` action mismatch): `46 / 47` passed, exit code `1`.
- **Single-case live smoke run with LLM judge (2026-12-24, `board-size-90kg`, local KB):**
  - Classifier: `google:gemini-3.5-flash-lite,google:gemini-3.1-flash-lite`
  - Agent: `google:gemini-3.6-flash,google:gemini-3.8-flash,google:gemini-3.5-flash-lite`
  - Judge: `google:gemini-3.5-flash-lite,google:gemini-3.1-flash-lite`
  - Result: `1 / 1` passed (`100.00%`), deterministic checks `11 / 11` passed
  - Judge scores: faithfulness `5.0 / 5`, tone `5.0 / 5`, no unsupported promises `5.0 / 5`, judge errors `0`
  - Tokens: `5,048` input (`3,397` pipeline + `1,651` judge), `1,796` output (`1,570` pipeline + `226` judge)
  - Latency: `55,692.59 ms` pipeline case, `1,776.24 ms` judge
  - Estimated cost: `N/A` (no `EVAL_MODEL_PRICING_JSON` rates configured)

### GitHub Actions CI

- [`.github/workflows/ci.yml`](.github/workflows/ci.yml): runs recorded mode on pull requests and pushes to `main` with no API, Gmail, or DB credentials; fails on non-zero exit code and uploads `evals/reports/` artifacts.
- [`.github/workflows/live-evals.yml`](.github/workflows/live-evals.yml): runs live mode (with optional LLM judge) manually via `workflow_dispatch` or on a weekly schedule using the `GEMINI_API_KEY` secret.
- [`.github/workflows/deploy-backend.yml`](.github/workflows/deploy-backend.yml): triggers a Render backend deploy on pushes to `main` affecting backend files (or manually via `workflow_dispatch`) and records a `backend-production` deployment in the GitHub repo's **Deployments** tab. Requires the `RENDER_DEPLOY_HOOK_URL` secret (and optional `RENDER_SERVICE_URL` variable for the deployment link and `/health` check).
