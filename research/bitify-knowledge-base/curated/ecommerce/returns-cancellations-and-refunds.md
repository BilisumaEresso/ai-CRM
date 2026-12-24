---
category: "ecommerce"
document_type: "curated-research-reference"
status: "stage-a-curation"
last_updated: "2026-12-24"
sources:
  - "15 (Shopify: Setting up return and cancellation rules)"
  - "16 (Shopify: Adding store policies)"
  - "17 (Shopify: Consumer protection laws)"
  - "18 (Shopify: Refund Policy Generator)"
  - "19 (WooCommerce: Orders documentation hub)"
  - "20 (WooCommerce: Refunding orders)"
  - "21 (WooCommerce: Edit Order After Checkout)"
  - "22 (WooCommerce: Single order page)"
notice: "Research reference only. Platform documentation and policy patterns are NOT Bitify policies."
---

# Ecommerce: Returns, Cancellations, Order Modifications & Refunds

> **Source Attribution:** Paraphrased from **Shopify Help Center (#15–#18)** and **WooCommerce / Automattic documentation (#19–#22)**. Bitify's own orders and returns currently route through Amazon (`knowledge_base/returns-and-warranty.md`).

## 1. Core Store Policy Set (#16, #17, #18)

Standard ecommerce stores typically publish and maintain a clear policy set linked at checkout and in the site footer:

1. **Return & Refund Policy:** Return window, item condition rules, refund vs. store credit vs. exchange options, restocking fees (if any), and who pays return shipping.
2. **Cancellation Policy:** Cutoff window (e.g., before fulfillment/shipment begins) and whether shipping is refunded on whole-order vs. partial cancellation.
3. **Shipping Policy:** Regions, rates, handling time, delivery estimates, and delay/lost-package handling.
4. **Privacy Policy & Terms of Service:** Required disclosures, data handling, governing jurisdiction, and dispute terms.
5. **Contact Information (#17):** Clearly visible business name, email, physical/mailing address, and support hours (important for consumer-protection compliance across jurisdictions).

## 2. Return & Cancellation Rules (#15, #18)

Shopify's return-rule framework defines structured policy decisions that every store should decide explicitly before drafting customer-facing copy:

- **Return window:** Fixed number of days after delivery (e.g., 14, 30, 90 days) or custom seasonal rule.
- **Final-sale exclusions:** Items ineligible for return (opened consumables, custom/personalized goods, clearance, damaged-in-use items).
- **Return shipping cost:** Free return shipping, flat fee deducted from refund, or customer-paid label.
- **Restocking fee:** Optional percentage deducted when applicable.
- **Remedy options:** Original payment method refund, exchange, or store credit.
- **Cancellation rules:** Automated self-serve cancellation only while an order remains unfulfilled; once shipped, transition to the return flow.

## 3. Order Lifecycle & Post-Checkout Edits (#19, #21, #22)

- **Order statuses:** Pending payment → Processing → On hold → Completed / Shipped → Cancelled / Refunded / Failed (exact status names vary by platform).
- **Editing orders after checkout (#21):**
  - Modifying line items, quantities, or addresses is usually safe only *before* payment capture/fulfillment completes.
  - **Partial item removal:** Original shipping fees are generally **not** automatically refunded when only one item is removed from a multi-item order.
  - **Whole-order cancellation:** Shipping charges may be refunded when the entire order is cancelled before dispatch.
  - Always recalculate tax and totals after editing an order.

## 4. Automatic vs. Manual Refunds (#20)

- **Automatic (gateway-integrated) refunds:** Triggered directly through the payment processor back to the customer's original payment method (faster, auditable, reduces manual errors).
- **Manual refunds:** Used when the payment gateway does not support API refunds or requires offline action (bank transfer, check, or dashboard reversal); the order must still be updated to keep totals accurate.
- **Partial vs. full refunds:** Record line-item quantities, shipping/tax adjustments, and restocking deductions explicitly so customer invoices and support history stay consistent.

## 5. Adaptation Notes for Bitify (Stage B)

- Bitify currently states that **Amazon ships every order and handles all returns/refunds within 30 days** (`knowledge_base/shipping.md`, `knowledge_base/returns-and-warranty.md`).
- These Shopify/WooCommerce patterns become directly relevant if Bitify adds a direct-to-consumer (DTC) storefront or needs internal policy clarity for replacement parts, cancellations, and partial refunds.
