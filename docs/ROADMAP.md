# Roadmap, Known Limitations and Learning Path

This document is the honest engineering status of the project: what works, what is deliberately simple, what is missing, and the order I plan to fix it in. It doubles as my learning plan for applied AI engineering up to retrieval-augmented generation (RAG).

## Where the project stands

**Solid today**

- Typed, two-model pipeline with fallback chains and output validators
- Tool-based knowledge base lookup with grounded answers
- Deterministic decision layer (`rules.py`, `decide.py`) and a human escalation path
- Atomic, idempotent message claiming with retries and a safe failure fallback
- Prompt-injection handling with an eval case
- 18 golden-email evals
- Operations dashboard with retry and a knowledge base editor

**Deliberately simple for now**

- Knowledge base retrieval is lookup by section name. The knowledge base is about 6,500 characters, so this is the right tool at this size.

**Not built yet**

Everything below.

---

## 1. Known limitations

| Area | Today | Target | Priority |
|---|---|---|---|
| Retrieval | Section lookup, no embeddings | Vector and hybrid retrieval with citations, benchmarked against lookup | High |
| Eval depth | 18 cases, checks section and action only | 40+ cases, reply-quality checks, multi-email threads, CI gating | High |
| Cost and latency | Not recorded | Tokens, cost and latency per ticket and per day | High |
| Tests | No unit tests | Tests for `rules.py`, `guards.py`, formatting, API auth | High |
| Send-once guarantee | A failure after the email is sent can trigger a retry that sends it again | Outbox pattern so a reply is sent exactly once | High |
| Documentation | README added; `.env.example` out of date | `.env.example` matches `config.py` | Medium |
| API hardening | CORS allows all origins; no rate limiting | Restrict origins, add rate limits | Medium |
| Schema | `demo_filters` table is created at runtime in code | Move into a migration | Medium |
| Data retention | Full email bodies stored indefinitely | Retention window and redaction of sensitive data | Medium |
| Tracing | Logs only | Traces with prompts, tool calls and outputs | Medium |
| Attachments | Always escalated | Read images and PDFs, still escalate when unsure | Low |
| Chat | Email only | Streaming chat widget with conversation memory | Low |
| Languages | Replies in the customer's language, only one non-English eval | Evals for more languages, including Amharic and Afaan Oromoo | Low |
| Packaging | `playground/` edits `sys.path` by hand | Installable package, no path hacks | Low |

### Details worth knowing

**Send-once guarantee.** In `pipeline.process`, the reply is sent before the message is saved and the event is marked done. If the database call or the labelling step fails after Gmail accepted the email, the event is marked failed, retried, and the customer receives the reply twice. Fix: write the outgoing reply to the database first (an outbox row with state `pending`), send it, then mark it `sent`. On retry, skip sending if the row is already `sent`. As a cheaper safeguard, check the Gmail thread for an outgoing message newer than the inbound one before sending.

**Concurrency.** Claiming a message is atomic in the database, so it is safe with several workers. The in-process `threading.Lock` in `main.py` only prevents overlapping polls inside one instance. That is fine for now.

**`.env.example` drift.** It lists Anthropic keys and a 30-second poll interval, while `config.py` defaults to Gemini models and 60 seconds, and neither `CRON_SECRET`, `BACKEND_API_SECRET` nor the Resend variables are listed.

**Row level security.** RLS is enabled on every table with no policies. That blocks the public API and works because the backend connects with a direct Postgres URL. Document that choice so nobody "fixes" it by adding open policies.

---

## 2. Improvements backlog

### Retrieval and RAG

- [ ] Add `pgvector` to Supabase and an `embedding` column on `knowledge_base`
- [ ] Add a `search_knowledge(query)` tool next to `get_section`, using the section as an optional filter
- [ ] Re-embed an entry whenever it is created or edited from the dashboard
- [ ] Add hybrid search (Postgres full-text plus vectors) and compare it with vectors alone
- [ ] Return entry IDs with each result and require the agent to cite them, so every reply can be traced to its sources
- [ ] Benchmark on the eval set: section lookup versus vector versus hybrid, comparing accuracy, escalation rate, latency and cost
- [ ] Grow the knowledge base with a larger, messier document set to show where vector search starts to win

```sql
-- sketch: dimension must match your embedding model
create extension if not exists vector;
alter table knowledge_base add column embedding vector(768);
create index on knowledge_base using hnsw (embedding vector_cosine_ops);

-- retrieval
select id, section, title, content, 1 - (embedding <=> %s) as score
from knowledge_base
order by embedding <=> %s
limit 5;
```

### Evals

- [ ] Grow from 18 to 40+ cases, including multi-email threads and tricky edge cases
- [ ] Add an LLM-judge evaluator for faithfulness to the knowledge base, tone, and "never promises an action"
- [ ] Add deterministic evaluators (no AI mention, correct sign-off, correct language)
- [ ] Record latency and cost in the report
- [ ] Run evals in CI on every pull request and fail below a threshold
- [ ] Add a cached or recorded mode so evals do not need live API calls on every run
- [ ] Publish the latest scores in the README

### Observability and cost

- [ ] Store token usage per ticket (Pydantic AI exposes usage on the run result)
- [ ] Add cost and latency to the Overview page
- [ ] Add tracing with Logfire or Langfuse so every prompt, tool call and output can be inspected
- [ ] Version the prompts and log which version produced each reply
- [ ] Alert when the failure rate or the cost per day crosses a limit

### Testing and CI

- [ ] `pytest` unit tests for `next_step` and `resolve_issue` (every branch)
- [ ] Tests for `skip_reason` with real header examples
- [ ] Tests for `format_reply` (greetings, sign-off, escaped newlines)
- [ ] API tests for the secret checks and error responses
- [ ] GitHub Actions workflow: lint, tests, then evals on a schedule

### Reliability

- [ ] Outbox pattern so a reply is sent exactly once
- [ ] Per-model timeouts and a circuit breaker when a provider is down
- [ ] A dead-letter view for emails that failed all attempts
- [ ] Use a database advisory lock instead of the in-process lock if the API ever runs as several instances

### Security and privacy

- [ ] Restrict CORS to the dashboard origin
- [ ] Rate limit the API and the dashboard login
- [ ] Redact emails, phone numbers and order numbers before they are written to logs or traces
- [ ] Add a retention period for stored message bodies
- [ ] Extend the prompt-injection eval set: instructions hidden in quoted text, in signatures and in other languages
- [ ] Treat model output as untrusted before it reaches the database or any outbound action

### Product

- [ ] Streaming chat widget with conversation memory, embeddable on any site
- [ ] Read image and PDF attachments, still escalating when confidence is low
- [ ] Per-customer history so replies can reference earlier tickets
- [ ] Reply drafts for humans: on escalation, show the model's suggested answer for one-click edit and send
- [ ] Multi-tenant support (one deployment, several stores with separate knowledge bases)

### Documentation and developer experience

- [ ] Screenshots and a short demo video in the README
- [ ] Update `.env.example` to match `config.py`
- [ ] Move runtime table creation into a migration
- [ ] Add a license
- [ ] Add architecture notes explaining each decision above

---

## 3. Learning path (applied AI engineering, up to RAG)

I am deliberately not going deep into model training, neural network theory or fine-tuning. The goal is to build reliable AI features inside full-stack products.

| Topic | Status | Proof in this repo |
|---|---|---|
| LLM API basics: prompts, context window, tokens, temperature | Done | Classifier and agent |
| Structured output with schemas | Done | `schemas.py` |
| Tool calling | Done | `get_section`, `list_sections` |
| Output validation and retries | Done | `check_reply`, `ModelRetry` |
| Multi-model routing and fallbacks | Done | `models.py`, `config.py` |
| Guardrails and prompt-injection defence | Done | Classifier rules, eval case |
| Human-in-the-loop design | Done | Escalation flow, dashboard |
| Automation: polling, cron, alerts, retries | Done | `poller.py`, `/cron/poll`, `alerts.py` |
| Eval basics | Done | 18 golden emails |
| Deeper evals: LLM judges, regression gating | To learn | Roadmap, Evals |
| Embeddings and similarity search | To learn | Roadmap, Retrieval |
| Chunking strategies | To learn | Roadmap, Retrieval |
| Vector databases (`pgvector`) | To learn | Roadmap, Retrieval |
| Hybrid search and reranking | To learn | Roadmap, Retrieval |
| Citations and grounding | To learn | Roadmap, Retrieval |
| Retrieval metrics (recall at k, MRR) | To learn | Benchmark task |
| Observability and tracing | To learn | Roadmap, Observability |
| Cost control and caching | To learn | Roadmap, Observability |
| Streaming responses and conversation memory | To learn | Chat widget |
| Workflow automation tools (n8n) | To learn | A separate small project |
| Multimodal input (images, PDFs) | Later | Attachments |
| Model Context Protocol (MCP) | Later, optional | |
| Idempotent side effects (outbox pattern) | To learn | Send-once guarantee |

## 4. Seven-week plan

| Week | Focus | Output |
|---|---|---|
| 1 | Foundations and hygiene | Tests for rules and guards, `.env.example` fixed, usage logging per ticket, screenshots and a demo video |
| 2 | Evals | 40+ cases, a reply-quality judge, evals running in CI |
| 3 | Retrieval, part 1 | Embeddings, `pgvector`, the `search_knowledge` tool, re-embedding on edit |
| 4 | Retrieval, part 2 | Hybrid search, citations, a benchmark report comparing lookup, vector and hybrid |
| 5 | Observability | Tracing, cost and latency on the dashboard, alerts |
| 6 | Chat product | Streaming chat widget with memory, embedded on a real site |
| 7 | Automation | A small n8n workflow and the send-once outbox |

## 5. When I can honestly call it RAG

I will describe this project as retrieval-augmented only when all of these are true:

1. Retrieval uses embeddings or hybrid search, not just section names.
2. Replies carry citations to knowledge base entries.
3. A benchmark compares retrieval strategies on a fixed eval set, with the numbers published in the README.
4. Re-embedding is automatic when content changes.
5. Retrieval quality is measured (recall at k or equivalent), not only the final answer.

Until then it is described as: **an AI email agent with tool-based knowledge retrieval, evals and human escalation.**
