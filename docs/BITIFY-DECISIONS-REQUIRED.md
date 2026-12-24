# Bitify — Business Decisions Required (`UNCONFIRMED` Register)

**Updated:** 2026-12-24 (Stage B Adaptation)  
**Location note:** Kept intentionally in `docs/` (outside `knowledge_base/*.md`) so pending business decisions are never loaded into customer-facing retrieval.

---

## 1. Resolved Decisions

| ID | Decision | Resolution | Date | Updated In |
| --- | --- | --- | --- | --- |
| **R-01** | `10'6"` inflatable paddle-board maximum load capacity | **Confirmed authoritative value: `150 kg`** (replaces previous `85 kg`). `11'` (`110 kg`) and `12'6"` (`130 kg`) left unchanged pending separate confirmation. | 2026-12-24 | `knowledge_base/paddle-boards.md`, `store-overview.md`, `support-scenarios-and-faq.md` |

> **⚠️ Downstream Conflict Flagged (NOT modified in Stage B):**  
> Because `evals/golden_emails.py` is eval code outside Stage B's documentation-only scope, two existing test cases still reflect the old `85 kg` value and should be updated by the owner before running evals:
> 1. `board-size-german` (line 44): expects `10'6" All-round board (up to 85 kg)`.
> 2. `board-size-85kg-boundary` (lines 275–287): tests `85 kg` as the `10'6"` upper boundary and expects recommending `11'` (`110 kg`).
>
> **⚠️ Load-Hierarchy Anomaly Flagged:**  
> With `10'6" = 150 kg` confirmed and `11' = 110 kg` / `12'6" = 130 kg` unchanged, the shortest board (`10'6"`) currently carries a higher load limit than both longer boards (`11'`, `12'6"`). Please confirm whether `11'` and `12'6"` should also be revised or remain as documented.

---

## 2. Unresolved Store & Legal Decisions (`UNCONFIRMED`)

| ID | Topic | Missing Information | Current KB Status |
| --- | --- | --- | --- |
| **D-01** | Legal entity & identity | Official registered company name, physical/mailing address, tax ID | `UNCONFIRMED` (`store-overview.md`) |
| **D-02** | Operating jurisdiction | Country/state law governing consumer protection, privacy, delay notices, and disputes (e.g., whether US `16 CFR Part 435` or EU/UK consumer laws apply) | `UNCONFIRMED` (`store-overview.md`, `orders-and-delays.md`) |
| **D-03** | Support hours & channels | Business hours, timezone, public phone number (if any), escalation email/owner | `UNCONFIRMED` (`store-overview.md`, `escalation-rules.md`) |
| **D-04** | Sales channel scope | Confirm Amazon-only vs. future direct-to-consumer (DTC) storefront | Currently documented as Amazon-fulfilled (`shipping.md`) |
| **D-05** | Pricing & currencies | Retail prices per product and supported currencies | `UNCONFIRMED` (escalate price questions) |
| **D-06** | Gift cards & promotions | Whether gift cards, discount codes, or loyalty programs exist | `UNCONFIRMED` (escalate without guessing) |

---

## 3. Unresolved Shipping & Order Decisions (`UNCONFIRMED`)

| ID | Topic | Missing Information | Current KB Status |
| --- | --- | --- | --- |
| **D-07** | Shipping regions | Exact list of countries/regions served and remote-area exclusions | Currently "countries where listed on Amazon" (`shipping.md`) |
| **D-08** | Shipping carriers & fees | Carrier names for Bitify warehouse shipments; expedited/paid options; DTC shipping fees & free-shipping thresholds | `UNCONFIRMED` (`shipping.md`) |
| **D-09** | Delivery anomalies | Lost-in-transit, damaged-in-transit, failed-delivery / return-to-sender re-shipment policies | `UNCONFIRMED` (`shipping.md`) |
| **D-10** | Address changes & cancellations | Cutoff window for editing an address or cancelling a direct order before dispatch | `UNCONFIRMED` (`orders-and-delays.md`) |
| **D-11** | Payment methods & invoices | Accepted payment methods (outside Amazon), invoice/VAT receipt format | `UNCONFIRMED` (`orders-and-delays.md`) |
| **D-12** | Delay notice policy | Formal notice timing and silence/consent rule for warehouse backorders or delays | `UNCONFIRMED` (`16 CFR Part 435` cited as external ref only) |

---

## 4. Unresolved Returns, Refunds & Warranty Decisions (`UNCONFIRMED`)

| ID | Topic | Missing Information | Current KB Status |
| --- | --- | --- | --- |
| **D-13** | Direct-store return rules | Return window, restocking fees, return-shipping payer, store credit vs. original payment (if DTC sales are added outside Amazon's 30-day flow) | `UNCONFIRMED` (`returns-and-warranty.md`) |
| **D-14** | Refund timelines & approval | Refund processing time on Bitify's side; refund approval threshold for support leads | `UNCONFIRMED` (all refund questions escalate) |
| **D-15** | Exchanges (non-defect) | Exchange rules for undamaged items (outside wrong-finish shelving exchange) | `UNCONFIRMED` (`returns-and-warranty.md`) |
| **D-16** | Warranty claim evidence | Mandatory proof (order receipt, serial number, damage photo) and remedy order (repair vs. replace vs. refund) | `UNCONFIRMED` (`returns-and-warranty.md`) |
| **D-17** | Warranty accessory scope | Confirm whether 1-year accessory warranty covers carry bag (`PB-BAG`) and valve wrench (`PB-WRENCH`) alongside paddle/pump/fin/leash | `UNCONFIRMED` (`returns-and-warranty.md`) |
| **D-18** | Warranty duration re-check | Existing KB states 2 years board/seams/valve, 1 year accessories, 2 years shelving. Confirm no changes intended. | Existing KB preserved (`returns-and-warranty.md`) |

---

## 5. Unresolved Product Specification Decisions (`UNCONFIRMED`)

| ID | Product | Missing / Conflicting Specification | Notes |
| --- | --- | --- | --- |
| **D-19** | Paddle boards (`11'`, `12'6"`) | Confirm `11'` (`110 kg`) and `12'6"` (`130 kg`) in light of `10'6" = 150 kg` | Flagged anomaly above; do not guess |
| **D-20** | Paddle boards (all 3) | Board width, thickness, board weight, drop-stitch material, rail construction, SKUs | `UNCONFIRMED` (`paddle-boards.md`) |
| **D-21** | Paddle boards (all 3) | Exact fin-box system (slide-in box vs. click fin) and paddle length adjustment range | `UNCONFIRMED` (`paddle-boards-care-and-safety.md`) |
| **D-22** | Shelving (`HP-S3/S5/C4/C9`) | Width, depth, unit weight, packaging dimensions | `UNCONFIRMED` (`shelving.md`) |
| **D-23** | Shelving (`HP-S3/S5/C4/C9`) | Per-shelf and total load capacities (kg or lb) | `UNCONFIRMED` — never borrow third-party ratings |
| **D-24** | Shelving (`HP-S3/S5/C4/C9`) | Core material (MDF, particleboard, solid wood), finish coating, care instructions | `UNCONFIRMED` (`shelving.md`, `shelving-installation-and-safety.md`) |
| **D-25** | Shelving (`HP-S3/S5/C4/C9`) | Supported wall substrates beyond included anchor | `UNCONFIRMED` (`shelving-installation-and-safety.md`) |

---

## 6. Unresolved Support Governance Decisions (`UNCONFIRMED`)

| ID | Topic | Missing Information | Current KB Status |
| --- | --- | --- | --- |
| **D-26** | Escalation SLAs | Formal response/resolution SLAs per tier (beyond existing "one business day" note) | `UNCONFIRMED` (`escalation-rules.md`) |
| **D-27** | Safety-incident owner | Named internal owner/channel for injuries, tip-overs, and recalls | `UNCONFIRMED` (`escalation-rules.md`) |
| **D-28** | Refund/goodwill authority | What monetary value (if any) Tier 1 / Tier 2 agents may approve without manager sign-off | `UNCONFIRMED` (`escalation-rules.md`) |

---

## 7. Open External Research Gaps (from Stage A)

- **Unavailable URLs:** Jobe 2023 (`#2`), inSPORTline (`#6`), Weekender (`#7`), and 5 FTC HTML pages (`#24`, `#25`, `#26`, `#28`, `#29`, HTTP 404).
- **Missing topics:** Official CPSC furniture tip-over safety guidance, carrier lost/damaged parcel rules (UPS/FedEx/DHL/Amazon FBA), FCBA credit-card billing dispute guide (`#29`), privacy-law references, angry-customer de-escalation playbooks.
