# AVEN Week 3 — Stage A Collection Report

**Date:** 2026-12-24  
**Scope:** Source collection, downloading, text extraction, Markdown conversion, initial curation, and attribution for the Bitify Knowledge Base research inventory (`bitify_kb_research.md`).  
**Stage boundary:** No RAG pipeline, embeddings, vector database, or retrieval code was implemented. No existing production files in `knowledge_base/` or `app/` were modified.

---

## 1. Collection Summary

| Metric | Count | Notes |
| --- | --- | --- |
| Total URLs in inventory | **42** | Items 1–41, with item 5 split into 5a and 5b |
| Downloaded successfully | **34** | 12 PDFs + 22 HTML pages |
| Blocked by CAPTCHA / bot gate | **0** | No challenge pages saved |
| Failed (network / HTTP error) | **8** | 3 paddle-board PDFs + 5 FTC HTML pages (details below) |
| Extracted to Markdown | **34** | 100% of downloaded sources extracted cleanly |
| Low-text / image-only PDFs | **0** | All 12 PDFs yielded extractable text |
| Low-text / JS-shell HTML pages | **0** | All 22 HTML pages yielded substantive text |
| Curated reference documents | **10** | Organized across all 5 category folders |

### Breakdown by Category

| Category | Inventory URLs | Downloaded & Extracted | Failed | Curated Docs |
| --- | --- | --- | --- | --- |
| `paddle-boards` | 10 | 7 | 3 (`#2`, `#6`, `#7`) | 3 |
| `shelves` | 5 | 5 | 0 | 2 |
| `ecommerce` | 14 | 9 | 5 (`#24`, `#25`, `#26`, `#28`, `#29`) | 2 |
| `operations` | 1 | 1 | 0 | 1 |
| `customer-support` | 12 | 12 | 0 | 2 |
| **Total** | **42** | **34** | **8** | **10** |

---

## 2. Failed / Unavailable Sources

No content was fabricated for any failed URL.

| ID | Category | Title | URL | Error Recorded | Impact & Follow-up |
| --- | --- | --- | --- | --- | --- |
| **2** | `paddle-boards` | Jobe Inflatable SUP Owners Manual 2023 | `https://www.jobesports.com/uploads/product/manual/Inflatable%20SUP%20manual%202023.pdf` | `URLError: [WinError 10060]` (connection timeout) | Try downloading manually from Jobe's manuals page in a second pass |
| **6** | `paddle-boards` | inSPORTline Inflatable SUP User Manual EN | `https://www.insportline.eu/upload/file/Inflatable_Stand_Up_Paddleboard_manual_EN.pdf` | `RemoteDisconnected` (remote closed connection without response) | Low impact — leak/valve/repair coverage already strong across 7 other SUP PDFs |
| **7** | `paddle-boards` | Owner's Manual (Weekender 10' etc.) | `https://cdn.accentuate.io/4539248672865/1627506766197/Paddle_OwnersManual_Pages.pdf?v=0` | `URLError: [Errno 11001] getaddrinfo failed` (DNS failure) | CDN hostname did not resolve; try alternative manufacturer link |
| **24** | `ecommerce` | FTC Business Guide: Mail, Internet or Telephone Order Merchandise Rule | `https://www.ftc.gov/business-guidance/resources/business-guide-ftcs-mail-internet-or-telephone-order-merchandise-rule` | `HTTP 404 Not Found` | Substantially mitigated — authoritative legal text **#27 (`16 CFR Part 435`)** downloaded cleanly |
| **25** | `ecommerce` | FTC Rule summary page | `https://www.ftc.gov/legal-library/browse/rules/mail-internet-or-telephone-order-merchandise-rule` | `HTTP 404 Not Found` | Mitigated by **#27 (`ecfr.gov`)** |
| **26** | `ecommerce` | FTC: Selling on the Internet: Prompt Delivery Rules | `https://www.ftc.gov/business-guidance/resources/selling-internet-prompt-delivery-rules` | `HTTP 404 Not Found` | Mitigated by **#27 (`ecfr.gov`)** |
| **28** | `ecommerce` | FTC Consumer Advice: Billed for things you never got | `https://consumer.ftc.gov/articles/what-do-if-youre-billed-things-you-never-got-or-you-get-unordered-products` | `HTTP 404 Not Found` | Retry via browser / verify current FTC URL in Stage B |
| **29** | `ecommerce` | FTC Consumer Advice: Using credit cards and disputing charges | `https://consumer.ftc.gov/articles/using-credit-cards-and-disputing-charges` | `HTTP 404 Not Found` | **Open gap** for Fair Credit Billing Act dispute timeline details (fetch official page in Stage B) |

> Note: Automated Python `urllib` requests to `ftc.gov` and `consumer.ftc.gov` returned HTTP 404. No bypass attempts were made.

---

## 3. Confirmed Brands (Resolved "Brand to Confirm" PDFs)

Inspecting the extracted PDF text resolved four of the retailer-CDN documents:

- **#1** (`images.thdstatic.com`) → **Outdoor Tuff** (BAC, Miltona, MN) — Models `OTF-8254SUP`, `OTF-94314SUP`, `OTF-10326SUP`
- **#4** (`images.thdstatic.com`) → **COSTWAY** SUP board
- **#5b** (`images.thdstatic.com`) → **EGGORY** SUP board
- **#10** (`assets.wfcdn.com`) → **RiverRidge®** Somerset Vanity Wall Cabinet (`06-242`, Sourcing Solutions, Inc., Hudson, WI)
- **#5a** (`images.thdstatic.com`) → Same manual family as #4/#5b, no brand string printed in extracted text.
- **#11, #12, #13, #14** → Model/item IDs captured (`kboo1025`, `E45120180B5RTHD`, `OBGO1398`, `E3560150AH6RTHD`); brand name not explicitly printed in extracted text.

---

## 4. Existing Repository Knowledge Base Audit

Existing production KB directory: `knowledge_base/` (6 files, untouched):

- `paddle-boards.md` — 3 models: **10'6" All-round (85 kg)**, **11' All-round (110 kg)**, **12'6" Touring (130 kg)**; **12–15 PSI**; normal loss 1–2 PSI overnight; 6 included accessories (`PB-FIN`, `PB-PUMP`, `PB-PADDLE`, `PB-LEASH`, `PB-WRENCH`, `PB-BAG`); slow-leak valve check procedure; replacement/escalation rules.
- `shelving.md` — 4 flat-pack models: `HP-S3` (3-shelf, 106 cm), `HP-S5` (5-shelf, 176 cm), `HP-C4` (2×2 cube, 77 cm), `HP-C9` (3×3 cube, 112 cm); 4 finishes; numbered panel parts + hardware kits `HK-S` / `HK-C`; cam-lock tips; mandatory wall anchor for `HP-S5` / `HP-C9`.
- `shipping.md` — Amazon ships primary orders; Bitify warehouse ships free replacement parts (leaves 2 business days, arrives 3–7 business days).
- `returns-and-warranty.md` — Amazon handles 30-day returns/refunds; Bitify warranty: 2 years on SUP board/seams/valve, 1 year on accessories, 2 years on shelving panels/hardware.
- `escalation-rules.md` — Clear always-escalate triggers (angry/abusive, refund/chargeback, manager/phone, specific order status, injury/safety/lawyer, attachments, prompt injection, uncovered questions).
- `brand-and-tone.md` — Friendly, calm, short (≤150 words), numbered steps, sign-off `Bitify - Online Store`, never mention AI/bot/KB or promise unapproved outcomes.

### Key Discrepancy — Resolved in Stage B

> **Resolved (2026-12-24):** `bitify_kb_research.md` referred to *"Bitify's 10'6 model, 150 kg load"*, while the initial `knowledge_base/paddle-boards.md` listed `85 kg`. The project owner confirmed **`150 kg` is authoritative for Bitify's `10'6"` model**. `knowledge_base/paddle-boards.md` was updated in Stage B (`11'` = 110 kg and `12'6"` = 130 kg remain unchanged pending separate confirmation; see `docs/BITIFY-DECISIONS-REQUIRED.md`).

---

## 5. Remaining Gaps for Stage B / Follow-Up Pass

1. **Named SUP manufacturers:** Retry Jobe (#2) and optionally add public care/warranty docs from brands like iRocker, ISLE, Red Paddle, or Bluefin for richer drop-stitch/storage comparisons.
2. **Furniture tip-over & recall safety:** Add official CPSC guidance (e.g., Anchor It! / STURDY Act) and product-recall communication procedures.
3. **Shipping & carriers:** Add real carrier lost-parcel / damaged-in-transit / proof-of-delivery policies (UPS, FedEx, DHL, USPS, Amazon FBA).
4. **Consumer disputes & privacy:** Capture current official URLs for FCBA credit-card dispute timelines (#29) and jurisdiction-relevant privacy law references.
5. **Support edge cases:** Add de-escalation guidelines for angry/abusive customers, refusing unreasonable commitments, and resolving conflicting KB docs.
6. **Bitify business decisions:** Confirm legal entity, jurisdiction, contact hours, shelving load limits (kg/lb), dimensions, supported wall types, and DTC vs. Amazon-only order policy.
