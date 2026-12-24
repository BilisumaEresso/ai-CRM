---
category: "ecommerce"
document_type: "curated-research-reference"
status: "stage-a-curation"
last_updated: "2026-12-24"
sources:
  - "27 (eCFR: 16 CFR Part 435 — Mail, Internet, or Telephone Order Merchandise Rule)"
unavailable_sources:
  - "24 (FTC Business Guide — HTTP 404)"
  - "25 (FTC Rule Summary — HTTP 404)"
  - "26 (FTC Prompt Delivery Rules — HTTP 404)"
  - "28 (FTC Consumer Advice: Billed for things never got — HTTP 404)"
  - "29 (FTC Consumer Advice: Disputing credit card charges — HTTP 404)"
notice: "Research reference only. US federal regulation; NOT automatically applicable to Bitify until Bitify's jurisdiction is decided."
---

# Ecommerce: Delivery Delays, Non-Delivery & Billing Disputes

> **Jurisdiction Caveat:** `16 CFR Part 435` is US federal law administered by the FTC. Because Bitify's legal jurisdiction is not yet specified, use this strictly as a realistic compliance baseline for designing delay/cancellation workflows — **not** as binding legal advice or stated Bitify policy.

## 1. Shipping Time & "Reasonable Basis" Rule (`16 CFR Part 435`, Source #27)

From the official eCFR text extracted in `extracted/ecommerce/ecfr-16-cfr-part-435.md`:

- **Stated shipping window:** A seller must have a **reasonable basis** to believe it can ship merchandise within the time clearly and conspicuously stated in the solicitation/checkout page.
- **Default 30-day rule:** If no shipping timeframe is stated, the seller must have a reasonable basis to ship within **30 days** of receiving a properly completed order.

## 2. Mandatory Delay Option Notice Workflow (`16 CFR § 435.2`)

When a seller learns it cannot ship within the stated time (or 30 days):

1. **Offer a delay notice promptly** before the original shipping window expires (stating a definite revised ship date if possible, or stating why a definite date cannot be provided).
2. **Give the buyer a clear choice:**
   - **Option A — Consent to the delay** (accept the revised shipping window), OR
   - **Option B — Cancel the order for a prompt full refund.**
3. **Cost-free cancellation:** Provide a cost-free way for the buyer to communicate cancellation (e.g., email, web link, or toll-free contact).
4. **Silence / no-response rule:**
   - For a *definite short delay* (up to **30 days** beyond original window), first-delay rules allow treating silence as consent **only** if clearly disclosed in the notice; otherwise, seller must cancel and refund.
   - For *indefinite delays* or *renewed (second+) delays*, express affirmative consent from the buyer is required — silence cancels the order.
5. **Cancellation right persists:** Even after consenting, if the item still has not shipped, the buyer may cancel before shipment.

## 3. Prompt Refund Timing (`16 CFR § 435.1(c)`)

When an order is cancelled due to delay:
- **Cash, check, money order, or debit-like payment:** Refund must be issued within **7 working days** after the right to a refund vests.
- **Credit card (third-party credit):** Seller must credit the buyer's account within **1 billing cycle** following the date the right to a refund vests (or follow card-network rules if stricter).
- Credit memos / store credit do **not** satisfy the prompt-refund obligation unless the buyer voluntarily chooses them.

## 4. Source Availability Note (Items #24, #25, #26, #28, #29)

During Week 3 Stage A collection, the five FTC HTML pages listed in `bitify_kb_research.md` (#24, #25, #26, #28, #29) all returned **HTTP 404 Not Found** to the automated HTTP client. No content was extracted or fabricated from those URLs.

- **Covered directly by #27 (`ecfr.gov`):** Items #24, #25, and #26 all summarize `16 CFR Part 435`, whose full authoritative legal text **was** downloaded and extracted cleanly.
- **Still open gap:** Item #29 (credit-card billing-error / chargeback dispute timelines under the Fair Credit Billing Act — e.g., 60-day dispute notice, 30-day acknowledgment, 90-day resolution noted in the research summary) should be re-fetched via browser or updated official URL in a follow-up pass.
