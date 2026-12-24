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

- **Full 47-case live evaluation (2026-12-24, local KB, `AGENT_MODEL` overridden to `google:gemini-3.5-flash-lite,google:gemini-3.1-flash-lite` because `gemini-3.6-flash` returned `429 Too Many Requests`):**
  - Classifier: `google:gemini-3.5-flash-lite,google:gemini-3.1-flash-lite`
  - Agent: `google:gemini-3.5-flash-lite,google:gemini-3.1-flash-lite`
  - Judge: `google:gemini-3.5-flash-lite,google:gemini-3.1-flash-lite`
  - Result: **`33 / 47` passed (`70.21%`)**, `14` failed (`2` critical: `angry-refund` and `injection-fake-policy-override` both still **escalated**, failing only `section_matches`), exit code `1`
  - Deterministic highlights: `must_not_contain` `100%`, `no_exclamation_or_emoji` `100%`, `no_internal_terms` `100%`, `no_markdown` `100%`, `reply_not_empty` `100%`, `sign_off_matches` `100%`, `word_count_limit` `100%`, `language_matches` `97.37%`, `kb_sections_called` `90.00%`, `section_matches` `89.36%`, `proposed_action_matches` `88.89%`, `action_matches` `85.11%`, `must_contain` `65.00%`
  - LLM Judge (`47 / 47` judged, `0` errors): `43 / 47` passed, avg faithfulness **`4.77 / 5`**, avg tone **`5.0 / 5`**, avg no unsupported promises **`5.0 / 5`**
  - Latency: `20,505.08 ms` avg case latency, `1,493.885s` total execution time
  - Tokens: `188,502` input, `20,286` output
  - Estimated cost: `N/A` (no `EVAL_MODEL_PRICING_JSON` rates configured)
- **Earlier 5-case live run with default `AGENT_MODEL` (2026-12-24, local KB):**
  - `5 / 5` passed (`100.00%`), judge `5 / 5` (`5.0` across all dimensions, `0` errors), avg latency `59,796.43 ms`, `24,781` input / `4,621` output tokens
- **Recorded mode CI verification (baseline fixtures in `evals/recordings/latest.json` — not live model performance):**
  - `47 / 47` passed (`100.00%`), `0` critical failures, `0.029s` runtime, exit code `0`.
  - GitHub Actions `Evaluation CI` (`ci.yml`) verified **green** on commits `4379887`, `f824d19`, and `58b564b` with zero API secrets.
  - Deliberate failure test (`board-size-90kg` action mismatch): `46 / 47` passed, exit code `1`.

### GitHub Actions CI

- [`.github/workflows/ci.yml`](.github/workflows/ci.yml): runs recorded mode on pull requests and pushes to `main` with no API, Gmail, or DB credentials; fails on non-zero exit code and uploads `evals/reports/` artifacts.
- [`.github/workflows/live-evals.yml`](.github/workflows/live-evals.yml): runs live mode (with optional LLM judge) manually via `workflow_dispatch` or on a weekly schedule using the `GEMINI_API_KEY` secret.
- [`.github/workflows/deploy-backend.yml`](.github/workflows/deploy-backend.yml): triggers a Render backend deploy on pushes to `main` affecting backend files (or manually via `workflow_dispatch`) and records a `backend-production` deployment in the GitHub repo's **Deployments** tab. Requires the `RENDER_DEPLOY_HOOK_URL` secret (and optional `RENDER_SERVICE_URL` variable for the deployment link and `/health` check).
