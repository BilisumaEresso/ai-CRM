---
source_id: "20"
title: "WooCommerce: Refunding orders"
publisher: "WooCommerce"
original_url: "https://woocommerce.com/document/woocommerce-refunds/"
final_url: "https://woocommerce.com/document/woocommerce-refunds/"
category: "ecommerce"
adaptation_code: "S"
bitify_target: "returns-refunds"
format: "html"
source_file: "research/bitify-knowledge-base/source-documents/ecommerce/woocommerce-refunding-orders.html"
retrieved_date: "2026-12-24"
extraction_status: "extracted"
notice: "External source reference only. NOT a Bitify policy or specification. Do not copy wholesale into production KB."
---

# WooCommerce: Refunding orders

> **Attribution:** WooCommerce — [https://woocommerce.com/document/woocommerce-refunds/](https://woocommerce.com/document/woocommerce-refunds/)  
> **Retrieved:** 2026-12-24 | **Adaptation code:** `S` | **Bitify target:** `returns-refunds`

 WooCommerce




-
 WooCommerce


  - [Getting started](https://woocommerce.com/documentation/woocommerce/getting-started/)
  - [Migrating to WooCommerce](https://woocommerce.com/documentation/woocommerce/migrating-to-woocommerce/)
  - [Products](https://woocommerce.com/documentation/woocommerce/core-products/)

  - [Taxes](https://woocommerce.com/documentation/woocommerce/taxes/)
  - [Shipping](https://woocommerce.com/documentation/woocommerce/shipping/)

  - [Payments](https://woocommerce.com/documentation/woocommerce/payments/)
  - [Orders](https://woocommerce.com/documentation/woocommerce/orders/)
  - [Data and reporting](https://woocommerce.com/documentation/woocommerce/data-reporting/)
  - [Customers](https://woocommerce.com/documentation/woocommerce/customers/)
  - [Marketing](https://woocommerce.com/documentation/woocommerce/marketing/)
  - [Site administration](https://woocommerce.com/documentation/woocommerce/site-admin/)

  - [Store design](https://woocommerce.com/documentation/woocommerce/store-design/)

  - [Mobile app](https://woocommerce.com/documentation/woocommerce/mobile/)

  - [Get help](https://woocommerce.com/documentation/woocommerce/get-help/)










# Refunding orders in WooCommerce




In any business, at times you will need to refund your customers. With WooCommerce, you can quickly process refunds in two ways: automatically or manually.

- [Automatic refunds](https://woocommerce.com/document/woocommerce-refunds/#automatic-refunds) are preferred and, when used, return customer’s money via the payment method used to pay for the order. This all happens via the **Edit order** page in your store’s WooCommerce dashboard.

  - To process automatic refunds, your customer must have paid via a compatible payment gateway.

- [Manual refunds](https://woocommerce.com/document/woocommerce-refunds/#manual-refunds) record the order as refunded in your store, but **you will still need to manually return the money** to the customer.

  - In most cases this means accessing your merchant account and returning funds via that interface. This varies depending on the payment gateway used.

**Note:**

Directly changing an order’s status to ***Cancelled*** or ***Refunded*** will not automatically refund your customer. Be sure to complete the refund process outlined below.

## Automatic refunds**

↑ Back to top

When processing refunds automatically, the order has its status changed to ***Refunded*** in WooCommerce, and the customer is refunded their money via the same payment method used to pay for the order, all in one process.

Once you’ve processed a refund automatically in WooCommerce, no further steps are necessary. Here are general steps to process an automatic refund via WooCommerce:

1. Go to **WooCommerce > Orders** and select the order to refund.

2. In the order summary, select the **Refund** button.

3. In the **Qty** field for each product you want to refund, enter the number of units. You can refund up to the quantity ordered minus any units you’ve already refunded on that line. WooCommerce calculates the line refund amount and tax from the quantity you enter. To refund money only, leave **Qty** blank and enter the **Refund amount**.

4. If you want to return items to inventory, select **Restock refunded items** when the checkbox is available. Check which items WooCommerce can restock.

5. Add refund notes, if desired.

6. Select **Refund $[refund amount] via [payment gateway]**.

7. Check the order status. If the full order value is not refunded, the order status will not change to ***Refunded*** and the email that is sent to the shopper will refer to a “partial refund.”

**Note: **

Your account balance affects the way refunds are processed. The process is different for each payment gateway. For accurate information on how the payment gateway you are using processes refunds — especially in case of a negative account balance — please refer to the payment processor’s documentation.

#### **How do I know the payment was refunded?**

When the refund has been processed via the payment method used, the payment gateway usually adds an order note indicating the funds have been returned via the payment method.

Look in the **Order notes** section for a ***“A refund of $[refund amount] was successfully processed”*** message to verify the refund has been processed without issues. If needed, you can log into your account with the payment gateway used for the order and check there as well.

## Manual refunds**

↑ Back to top

**Note:**

Manual refunds **do not** refund the customer via the payment gateway. You must continue on to your payment gateway’s dashboard to return the funds there, or otherwise transfer the money manually back to your customer.

Generally, the only time you’ll need to use the manual refund option is if you’ve taken payment with a payment gateway that doesn’t support automatic refunds, like [cash on delivery](https://woocommerce.com/document/cash-on-delivery/), or [check payments](https://woocommerce.com/document/cheque/). When manually refunding an order, it is up to you to ensure your customer’s funds are returned to them outside of WooCommerce.

- **Check**: Consult the documentation or support of your payment gateway on whether manual refunds are available. You will either need to:

  - Log in to your payment method account and process the refund there.

  - Transfer the money from your bank account manually.

- **Scope**: Refunds normally extend to products, taxes, and shipping fees. However, any transaction fees charged by the payment gateway will usually be lost and not refunded.

- **WooCommerce**: Refunds can be processed through your **Orders** page. To manually refund an order:

  1. Go to: **WooCommerce > Orders** and select the order to refund.

  2. Go to the order summary, and select **Refund** to begin.

  3. In the **Qty** field for each product you want to refund, enter the number of units. You can refund up to the quantity ordered minus any units you’ve already refunded on that line. WooCommerce calculates the line refund amount and tax from the quantity you enter. To refund money only, leave **Qty** blank and enter the **Refund amount**.

  4. If you want to return items to inventory, select **Restock refunded items** when the checkbox is available. Check which items WooCommerce can restock.

  5. **Add refund notes**, if desired.

  6. Select the **Refund $[refund amount] manually** button.

**Note:**

If the full order value is not refunded, the order will not have its status changed to ***Refunded*** and the email sent to the shopper will refer to a “partial refund.”

Items selected for a refund will be noted as refunded. Once the refund has been applied to the order, it will look like this:

Refunded quantities and totals for each line item are shown in red.
A red “Refunded” line is also added to the “order totals” area

## Refund emails sent to customers**

↑ Back to top

While only one email template is used for **Refunded order** emails, the phrasing in the email will differ depending on whether you have refunded the full value of the order:

- If the entire order value is not refunded, the email sent to the shopper will refer to a “partial refund.”

- If the entire order value is refunded, the email will state the order has been refunded.

[Learn more about the emails that WooCommerce sends](https://woocommerce.com/document/configuring-woocommerce-settings/emails).

## Refunding fractions of product quantities to automate tax calculations**

↑ Back to top

It is possible to enter the quantity of product to be refunded as a fraction of the whole. This is useful for calculating associated taxes automatically in scenarios where a partial refund is issued.

WooCommerce uses the fraction you enter to calculate the amount and tax before you submit the refund. It records item quantities as whole numbers by default. If you use this calculation for a price adjustment, leave **Restock refunded items** cleared.

In the example below, $4 of the product’s cost needed to be refunded, **along with an equivalent percentage of the taxes**. If we type the amount ($4) directly into the **Total** field, the taxes will not be calculated automatically, and we’ll need to work them out manually.

However, by working out what fraction our refund amount is of the total item cost, then entering that in the **Qty** field, the other tax fields are automatically calculated.

Here is the calculation:

**Refund Amount/Total = Qty**

(Or, for this example: **4/15 = 0.26666667**.)

Copy and paste the fraction into the **Qty** field and press the **Tab** key to trigger the calculation.

Entering 0.26666667 in Qty and pressing Tab calculates a $4.34 refund, including $0.34 in tax.

## Restocking products based on refunds**

↑ Back to top

When inventory management is enabled, the **Restock refunded items** checkbox becomes available after you enter a refund quantity for at least one stock-managed item whose stock was reduced for the order and can still be restored. If you refund several items together, WooCommerce returns only eligible items to stock.

Check the quantity shown beside the checkbox before submitting the refund. To leave inventory unchanged, clear the checkbox. If you enter only a refund amount, WooCommerce leaves inventory unchanged.

### How do I find out if my payment gateway is refund-compatible?**

↑ Back to top

- Check the documentation of the payment gateway.

- If it’s a paid extension from the WooCommerce Marketplace, purchase it and give it a try — we have a [30-day money-back guarantee](https://woocommerce.com/refund-policy/).

- Check with the payment gateway provider.

- [Ask us](https://woocommerce.com/my-account/contact-support/).

### How do I inform my customers about our refund policy?**

↑ Back to top

The best starting point is to create a page describing your policy and how a customer can request a refund.

For points to consider, we have sample refund policy page templates and a helpful reference in our [Refund Policy Page Guidelines](https://woocommerce.com/document/refund-policy-page-guidelines/). You can also review [WooCommerce.com’s refund oolicy](https://woocommerce.com/refund-policy/) for inspiration.

The next step is to share your refund policy with customers. There are several ways you might want to make it available to your shoppers:

- Adding the policy link into a menu in your store (many stores do this in their footer menu)

- Adding the policy link to order confirmation emails — [learn how to customize store emails](https://woocommerce.com/posts/how-to-customize-emails-in-woocommerce/).

### I am a developer. How do I find out if my payment gateway is refund-compatible?**

↑ Back to top

[Check if your payment gateway supports refunds](https://woocommerce.com/document/check-if-payment-gateway-supports-refunds-subscriptions-preorders/) and look up class constructor class properties.

## Questions and support**

↑ Back to top

Do you still have questions and need assistance?

This documentation is about the free, [core WooCommerce plugin](https://wordpress.org/plugins/woocommerce/), for which support is provided in our [community forums on WordPress.org](https://wordpress.org/support/plugin/woocommerce). By searching this forum, you’ll often find that your question has been asked and answered before.

If you haven’t created a WordPress.org account to use the forums, [here’s how](https://make.wordpress.org/contribute/join/).

- If you’re looking to **extend** the core functionality shown here, we recommend reviewing available extensions in the [WooCommerce Marketplace](https://woocommerce.com/products/).

- Need ongoing advanced support or a **customization** built for WooCommerce? Hire a [Woo Agency Partner](https://woocommerce.com/development-services/).

- Are you a **developer** building your own WooCommerce integration or extension? Check our [Developer Resources](https://developer.woocommerce.com/).

If you weren’t able to find the information you need, please use the feedback thumbs below to let us know.


















-
 **

 30-day **[money-back guarantee](https://woocommerce.com/refund-policy/)**








-
 [Support](https://woocommerce.com/documentation/woocommerce/)**
 teams across the world








-
 [Safe and secure](https://woocommerce.com/products/woopayments/)**
 online payments
