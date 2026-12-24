<div align="center">

# AI Customer Support Agent

**An email agent that answers what it can, and hands everything else to a human.**

It reads your support inbox, classifies each message, writes a grounded reply from your knowledge base, and escalates anything risky, unclear or emotional. Every decision is logged and reviewable in a dashboard.

![Python](https://img.shields.io/badge/Python-3.13-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![Pydantic AI](https://img.shields.io/badge/Pydantic_AI-E92063?logo=pydantic&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?logo=supabase&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js_15-000000?logo=nextdotjs&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_4-06B6D4?logo=tailwindcss&logoColor=white)

[How it works](#how-it-works) · [Decision rules](#decision-rules) · [Getting started](#getting-started) · [Evals](#evals) · [Roadmap](#roadmap)

</div>

<!--
Add before publishing:
  1. A hero screenshot of the dashboard:  ![Dashboard](docs/screenshots/overview.png)
  2. A live demo link:                    **Live demo:** https://your-dashboard-url
  3. A 60-90 second Loom of one email being answered and one being escalated.
-->

---

## Why this exists

Support inboxes are full of questions a good knowledge base can answer, mixed with the few messages that must never be automated: angry customers, refund demands, safety problems, legal threats. A naive "LLM answers every email" bot fails on exactly those.

This project is built around one rule: **the models propose, plain Python decides.** The AI classifies and drafts. Deterministic code makes every decision that carries risk, and when anything is uncertain the message goes to a human.

## Features

- **Two-model pipeline.** A fast, cheap model triages. A stronger model writes the reply. Both use fallback chains, so a rate limit or an outage does not drop an email.
- **Grounded answers.** The agent reads the knowledge base through tool calls and may only state facts found there. If the knowledge base does not answer the question, it escalates.
- **Structured everywhere.** Classification, issue extraction and replies are typed Pydantic schemas, not free text.
- **Deterministic business rules.** Refund-style outcomes, replacements and part shipments are decided by code (`app/ai/rules.py`), never by the model.
- **Human in the loop.** Escalations get a polite acknowledgement to the customer, a `needs-human` Gmail label, and an alert email to the team.
- **Safety guards.** Skips bulk mail, auto-replies and its own messages, escalates attachments, and treats prompt injection as an escalation.
- **Idempotent and recoverable.** Each email is claimed atomically in the database, retried on failure, and after three failures it falls back to a safe acknowledgement and alerts a human.
- **Operations dashboard.** Overview, inbox, escalations, an activity log with retry, and an editor for the knowledge base.
- **Evals.** 18 golden emails, including a German message and a prompt-injection attempt, run against the real pipeline.

## How it works

```mermaid
flowchart TD
    A[Gmail inbox] --> B[Poller or cron trigger]
    B --> C{Guards}
    C -->|bulk, auto-reply, own mail| X[Skip]
    C -->|ok| D[Claim message in database<br/>atomic and idempotent]
    D --> E[Classifier<br/>fast model, structured output]
    E -->|needs human or attachments| H[Escalate]
    E -->|ok| F[Support agent<br/>stronger model + knowledge base tools]
    F --> G{Decision rules<br/>plain Python}
    G -->|grounded, safe, no promises| R[Send reply]
    G -->|unknown, risky or promises an action| H
    H --> L[Acknowledge customer<br/>needs-human label<br/>alert email]
    R --> T[(Supabase Postgres<br/>tickets, messages, events)]
    L --> T
    T --> UI[Next.js dashboard]
```

| Step | File | What happens |
|---|---|---|
| Guards | `app/guards.py` | Drops messages sent by us, internal alerts, `Auto-Submitted` mail and bulk or list mail |
| Classify | `app/ai/classifier.py` | Picks a section (`paddle-boards`, `shelving`, `returns-and-warranty`, `shipping`, `other`), detects the language, flags `needs_human`, writes an acknowledgement |
| Answer | `app/ai/agent.py` | Calls `get_section` and `list_sections`, writes the reply, reports whether the knowledge base was enough, extracts any product issue |
| Decide | `app/ai/decide.py`, `app/ai/rules.py` | Combines model output with rules to choose reply or escalate |
| Deliver | `app/pipeline.py`, `app/gmail.py` | Sends the email, labels the thread, stores the ticket, sends alerts |

## Decision rules

**Always escalated to a human** (classifier and code):

| Trigger | Where it is enforced |
|---|---|
| Angry customer, bad-review threat, abusive language | Classifier |
| Refund, money-back or chargeback demand | Classifier |
| Asks for a person, manager or phone call | Classifier |
| Status of one specific order or delivery | Classifier |
| Injury, safety problem or legal threat | Classifier |
| Tries to give the AI instructions (prompt injection) | Classifier, covered by an eval case |
| Topic outside the knowledge base | Classifier and agent |
| Email has attachments | Code |
| Knowledge base does not contain the answer | Code |
| Reply would promise a refund, shipment, date or call | Code |

**Product issues** are extracted into a typed `Issue`, and `rules.py` picks the next step:

| Product | Problem | Next step |
|---|---|---|
| Paddle board | Missing accessory | `ship-part` |
| Paddle board | Slow leak, valve not checked | `valve-check` (sent to the customer) |
| Paddle board | Slow leak, within 30 days | `new-board` |
| Paddle board | Slow leak, after 30 days | `patch-kit` |
| Shelving | Missing hardware | `ship-hardware-kit` |
| Shelving | Wrong finish | `exchange` |
| Shelving | Damaged frame | `full-replacement` |
| Shelving | Damaged panels, 2 or fewer parts | `ship-panels` |
| Shelving | Damaged panels, more than 2 parts | `full-replacement` |
| Any | Missing order number or part numbers | `ask-details` (sent to the customer) |
| Any | Seam split or anything unexpected | `escalate` |

Only `valve-check` and `ask-details` are answered automatically. Every other outcome is escalated with the proposed action, so a person executes it.

## Tech stack

| Layer | Technology |
|---|---|
| Backend API | Python 3.13, FastAPI |
| AI | Pydantic AI (typed agents, tool calling, output validators, fallback models), Gemini or Anthropic models |
| Evals | Pydantic Evals |
| Mail | Gmail API with OAuth refresh token |
| Database | Supabase (Postgres), `psycopg` |
| Alerts | Resend |
| Dashboard | Next.js 15, React 19, TypeScript, Tailwind CSS 4 |
| Tooling | uv, Supabase CLI |

## Project structure

```
app/
  ai/
    classifier.py   triage model: section, language, needs_human
    agent.py        answer model with knowledge base tools and validators
    decide.py       combines model output with rules into one decision
    rules.py        deterministic next-step logic for product issues
    schemas.py      Pydantic models for every model output
    models.py       model builder with fallback chains
  gmail.py          Gmail client, labels, threading, sending
  pipeline.py       per-message processing, retries, safe fallback
  poller.py         polling loop
  guards.py         "must not answer" checks
  db.py             all SQL: events, tickets, messages, knowledge base
  alerts.py         operator alert emails
  main.py           FastAPI app and cron endpoint
dashboard/          Next.js operations dashboard
evals/              golden emails and eval runner
knowledge_base/     source markdown, seeded into the database
scripts/            Gmail token helper, Gmail check, knowledge base seeding
supabase/           migrations
docs/               roadmap and learning path
```

## Getting started

### Prerequisites

Python 3.13 and [uv](https://docs.astral.sh/uv/), Node.js 20 or newer, a Supabase project, a Google Cloud project with the Gmail API enabled, and an API key for a model provider.

### 1. Install

```bash
git clone https://github.com/BilisumaEresso/ai-CRM.git
cd ai-CRM
uv sync
```

### 2. Create the database

Apply `supabase/migrations/20261220105805_create_tables.sql` to your Supabase project (the SQL editor works, or link the project and use the Supabase CLI).

### 3. Connect Gmail

Create an OAuth client in Google Cloud, put its ID and secret in `.env`, then:

```bash
uv run python -m scripts.get_refresh_token   # prints a refresh token
uv run python -m scripts.gmail_check         # verifies access
```

The agent needs the `gmail.modify` scope. It creates the `ai-processed` and `needs-human` labels on first run.

### 4. Configure

```bash
cp .env.example .env
```

| Variable | Purpose |
|---|---|
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN` | Gmail access |
| `DATABASE_URL` | Postgres connection string |
| `GEMINI_API_KEY` or `ANTHROPIC_API_KEY` | Key for your model provider |
| `CLASSIFIER_MODEL`, `AGENT_MODEL` | Model IDs. Use a comma-separated list for a fallback chain. |
| `POLL_INTERVAL_SECONDS` | Polling interval for the local poller |
| `CRON_SECRET` | Protects `/cron/poll` |
| `BACKEND_API_SECRET` | Shared secret for every `/api/*` route (`X-Backend-Secret` header) |
| `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `ALERT_EMAIL` | Escalation and error alerts |

### 5. Seed the knowledge base

```bash
uv run python -m scripts.seed_knowledge_base
```

Each `##` heading in `knowledge_base/*.md` becomes one entry. Re-running updates existing entries.

### 6. Run

```bash
uv run fastapi dev app/main.py          # API
uv run python -m app.poller             # local polling loop
# in production, call GET or POST /cron/poll from a scheduler instead
```

### 7. Dashboard

```bash
cd dashboard
npm install
npm run dev
```

| Variable | Purpose |
|---|---|
| `BACKEND_API_URL` | URL of the FastAPI service (server side) |
| `NEXT_PUBLIC_API_URL` | Same service as seen from the browser, if needed |
| `BACKEND_API_SECRET` | Must match the backend. It stays on the server through the proxy route. |
| `ADMIN_PASSWORD` | Admin login |
| `DEMO_ACCESS_CODES`, `DEMO_SESSION_SECRET` | Optional demo access with signed session cookies |

## Dashboard

| Page | Purpose |
|---|---|
| Overview | Open, escalated and AI-answered tickets, failed events, a support-volume chart and the latest processing runs |
| Inbox | Every ticket with category, latest message and the full thread |
| Escalations | Cases waiting for an operator, with the model's reason and the proposed next step (for example a part to ship) |
| Activity | Every processed email with status, attempts and errors, plus one-click retry |
| Knowledge base | Browse and edit the entries the agent answers from |
| Admin | Operator console, including senders hidden from the demo view |

## API

All `/api/*` routes require the `X-Backend-Secret` header.

| Method | Route | Purpose |
|---|---|---|
| GET | `/health` | Liveness |
| GET, POST | `/cron/poll` | Scheduled poll, protected by `CRON_SECRET` |
| POST | `/api/poll` | Manual poll |
| GET | `/api/overview` | Dashboard metrics |
| GET | `/api/tickets`, `/api/tickets/{id}` | List and read tickets |
| PATCH, DELETE | `/api/tickets/{id}` | Update status or remove a ticket |
| POST | `/api/tickets/{id}/reply` | Send a human reply in the thread |
| GET | `/api/events` | Processing log |
| POST | `/api/events/{id}/retry` | Reset a failed event for retry |
| GET, POST, PUT | `/api/knowledge-base` | Read and edit knowledge base entries |
| GET, POST, DELETE | `/api/demo-filters` | Manage demo sender filters |

## Evals

```bash
uv run python -m evals.run_evals
```

The runner sends 18 golden emails through the real pipeline and checks that the **section** and the **action** (reply or escalate) match what a careful human would choose. Cases cover:

- Product advice in English and German
- Missing parts, with and without an order number
- A slow leak before and after the valve check
- A seam split, cracked panels, missing screws, wrong finish, assembly questions
- Return policy, shipping time and replacement parts
- An angry refund demand, a request for a person, an order-status question
- A prompt-injection attempt and an unknown topic

The runner paces requests and retries on rate limits, so it works on free model tiers.

## Reliability and safety

- **Atomic claim.** `events` has a unique key on the Gmail message ID. A message is claimed with one `insert ... on conflict`, so two workers can never process the same email at once. Stale claims are retaken after 5 minutes.
- **Retries and a safe floor.** Failed events are retried. After 3 failures the customer gets a plain acknowledgement, the ticket is escalated and an alert is sent.
- **No loops.** The bot ignores its own mail, internal alerts and auto-submitted or bulk messages, and stays out of threads a human has taken over.
- **Output validators.** Empty replies and replies that mention AI or the knowledge base are rejected and regenerated.
- **Secrets.** Constant-time comparison for cron and API secrets, with the shared secret kept server-side by the dashboard proxy.

## Design decisions

- **Models propose, Python decides.** Anything with consequences (refund paths, replacements, escalation) lives in `rules.py` and `decide.py` where it can be read, tested and changed without touching a prompt.
- **Cheap model first.** Most of the routing work does not need the expensive model.
- **Escalate when unsure.** A missed automation costs one human reply. A wrong automated reply costs trust.
- **Section lookup instead of vector search, for now.** The knowledge base is a few thousand characters, so whole sections fit comfortably in context. Direct lookup is faster, cheaper and more predictable than embeddings at this size. Vector retrieval is on the roadmap for when the knowledge base outgrows that.

## Roadmap

Known limitations and the planned work are written up in **[docs/ROADMAP.md](docs/ROADMAP.md)**. The headline items:

- [ ] Vector retrieval with `pgvector`, benchmarked against section lookup on the eval set
- [ ] Reply-quality evals (faithfulness, tone) and evals running in CI
- [ ] Token and cost tracking per ticket, plus tracing
- [ ] Unit tests for the rule and guard layers
- [ ] Send-once guarantee for replies across retries
- [ ] Streaming chat widget with conversation memory
- [ ] Attachment handling

## Author

**Bilisuma Eresso**, full-stack and applied AI engineer, Addis Ababa.
[Portfolio](https://bilisumaeresso.vercel.app/) · [GitHub](https://github.com/BilisumaEresso) · [LinkedIn](https://linkedin.com/in/bilisuma-eresso)
