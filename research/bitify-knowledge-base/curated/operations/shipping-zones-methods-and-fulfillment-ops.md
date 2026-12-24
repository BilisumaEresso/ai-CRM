---
category: "operations"
document_type: "curated-research-reference"
status: "stage-a-curation"
last_updated: "2026-12-24"
sources:
  - "23 (WooCommerce: Shipping docs)"
  - "27 (16 CFR Part 435 — cross-reference for delay fulfillment obligations)"
  - "30–32 (Zendesk escalation/triage — operational handoff cross-reference)"
notice: "Research reference only. Not a Bitify operational SLA or shipping policy."
---

# Operations: Shipping Zones, Methods, Rates & Fulfillment Workflows

> **Source Attribution:** Synthesized from **WooCommerce Shipping Documentation (#23)**, with operational cross-references to `16 CFR Part 435` (#27) and Zendesk escalation patterns (#30–#32).

## 1. Shipping Configuration Model (#23)

WooCommerce structures ecommerce shipping into three modular layers:

1. **Shipping Zones:** Geographic regions (country, state/region, or postal code ranges) that determine which shipping rules apply. A customer matches only one zone (first match wins); a fallback *"Locations not covered by your other zones"* handles unlisted destinations.
2. **Shipping Methods:** Available delivery options per zone:
   - **Flat Rate:** Fixed charge per order, item, or shipping class (useful for standardized parcel sizes or bulky items like flat-pack shelving).
   - **Free Shipping:** Conditional on minimum order total, coupon, or promotional rule.
   - **Local Pickup:** Customer collects directly from store/warehouse.
3. **Shipping Classes / Rates:** Group products with similar weight/dimensions (e.g., *inflatable paddle boards* vs. *compact spare parts* vs. *bulky shelving panels*) so different rates or carrier services apply automatically.

## 2. Operational Controls Relevant to AVEN / Bitify

Comparing WooCommerce's standard setup to Bitify's existing `knowledge_base/shipping.md`:

| Flow | Bitify Current Model | Operational Gap to Define Before Stage B |
| --- | --- | --- |
| Primary orders | Shipped by Amazon; tracking & dates in *Your Orders* | Clarify what support can/cannot say for delayed Amazon shipments |
| Replacement parts & kits | Shipped from Bitify warehouse, free; leaves in **2 business days**, arrives in **3–7 business days**; tracking sent by email | Define carrier(s), holiday cutoffs, lost-in-transit protocol, and address-change cutoff |
| Oversized / bulky goods | Not yet documented | Decide whether shelves (`HP-S5`, `HP-C9`) or SUP boards have special delivery constraints or remote-area surcharges |
| Failed delivery / return-to-sender | Not yet documented | Define re-shipment fee vs. refund rule |
| Delay notification | Not yet documented | Align warehouse delay emails with prompt-notice principles (see `curated/ecommerce/delivery-delays-non-delivery-and-disputes.md`) |

## 3. Research Gaps

- Carrier-specific documentation (UPS, FedEx, DHL, USPS, Amazon FBA/MCF) for lost-parcel claims, proof of delivery, and damaged-in-transit workflows was not included in the Week 3 Stage A source list.
- Inventory/fulfillment and product-recall workflows (e.g., CPSC recall communication) are not yet collected.
