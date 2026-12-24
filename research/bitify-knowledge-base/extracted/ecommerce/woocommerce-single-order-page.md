---
source_id: "22"
title: "WooCommerce: Single order page"
publisher: "WooCommerce"
original_url: "https://woocommerce.com/document/managing-orders/view-edit-or-add-an-order/"
final_url: "https://woocommerce.com/document/managing-orders/view-edit-or-add-an-order/"
category: "ecommerce"
adaptation_code: "X"
bitify_target: "orders-payments"
format: "html"
source_file: "research/bitify-knowledge-base/source-documents/ecommerce/woocommerce-single-order-page.html"
retrieved_date: "2026-12-24"
extraction_status: "extracted"
notice: "External source reference only. NOT a Bitify policy or specification. Do not copy wholesale into production KB."
---

# WooCommerce: Single order page

> **Attribution:** WooCommerce — [https://woocommerce.com/document/managing-orders/view-edit-or-add-an-order/](https://woocommerce.com/document/managing-orders/view-edit-or-add-an-order/)  
> **Retrieved:** 2026-12-24 | **Adaptation code:** `X` | **Bitify target:** `orders-payments`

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










# Single order page and manually adding an order




The single order page in WooCommerce lets you view, create, and edit orders. This document explains how to:

- Find information on the single order page.

- Edit an order.

- Add system, private or customer-specific order notes.

- Manually add an order.

- Use customer payment links for manual orders.

**Before you begin:**

Sign in to your store using an **Administrator** or **Shop manager** account. To add tax to an order, first [configure the tax rates](https://woocommerce.com/document/setting-up-taxes-in-woocommerce/) in your store.

## Viewing and editing a single order**

↑ Back to top

On the single order page, you can:

- Change the order status.

- Edit order items, including products, quantities, prices, and taxes.

- Send order details to the customer, regenerate download permissions, and run other order actions.

- Add or remove custom metadata for a line item.

- Apply or remove coupons.

  - You will need a coupon code to apply it to an order.

  - Bear in mind that WooCommerce tracks coupon usage counts.

  - Coupons can only affect unpaid orders.

- Add a fixed or percentage-based fee.

  - Negative fees distribute taxes among all other items and do not reduce the cart total below zero.

**Note:**

You can change product metadata, fees, coupons, shipping, and other order details only for existing orders with the Pending payment or On hold status. Starting in WooCommerce 11.5, you can also edit orders with the Cancelled or Failed status. Orders with the Processing, Completed, or Refunded status are not editable.

### Order details**

↑ Back to top

The **Order details** panel contains the following information:

- Order number

- Payment details

- Order date and time

- Order status

- Customer details:

  - Username and email, with a link to view the customer’s profile and previous purchases

  - Billing details

  - Shipping details

### Editing order details**

↑ Back to top

You can update most order details in this panel. To edit billing or shipping information, select the pencil icon next to the corresponding heading.

- To change the date and time, use the date, hour, and minute fields.

- To change the status, choose the appropriate option from the **Status** dropdown.

- To change the customer, select the current customer and search for another customer.

Starting in WooCommerce 11.5, you cannot change an order to On hold, Processing, or Completed when it contains a product that is out of stock, or more units than you have available, and that product does not allow backorders. The order keeps its current status, and an error message names the product. Reduce the quantity, remove the item, or restock the product, then try again. This check applies only when stock management is enabled for your store and stock has not already been reduced for the order.

You can edit the following fields under **Billing**:

- Billing address: You can also load it from the customer’s profile by selecting **Load billing address**

- Email

- Phone number

- Payment method and details: The **Payment method** dropdown shows ***All methods available*** when no specific method is saved. Select a specific enabled method only when the customer should use that method. An order with a saved method keeps it selected; if that method is no longer enabled, it appears as ***Other***.

You can edit the following fields under **Shipping**:

- Shipping address: You can also load it from the customer’s profile or copy it from the billing address

- Customer-provided note

After you make changes, click the **Update** button in the ***Order actions*** panel to save the order.

### Order items and totals**

↑ Back to top

The **Order items** panel shows the products, shipping details, and order totals.

### Viewing order items**

↑ Back to top

The **Order items** panel has three sections:

- Each **product item row** lists:

  - Product image

  - Product name

  - Price per item

  - Quantity

  - Total (price × quantity, with discounts applied)

  - Taxes

- Below that, the **shipping details** include:

  - Shipping method

  - Boxed items

  - Total cost

  - Taxes

- The **order totals** section changes if an order is refunded. By default, it includes:

  - Items subtotal: the total before tax

  - Coupons: the discount amount; applied coupons appear to the left of the totals

  - Shipping: the shipping cost for the order

  - Taxes: the total order tax, labeled with the tax code applied to the order

  - Order total: the total of the above costs

  - The amount paid and any payment gateway fees

### Editing or adding order items**

↑ Back to top

**Note:**

The core WooCommerce plugin only accepts one payment type per order. If an order has already been paid for and the customer needs additional items, create a new order instead of adding the items to the existing order. You can then send the customer an [invoice containing a payment link](https://woocommerce.com/document/managing-orders/paying-for-orders/#pay-for-order-email-link).

Apart from refunding, you can edit order items only when the order status is Pending payment or On hold. Starting in WooCommerce 11.5, you can also edit them when the status is Cancelled or Failed.

To edit a product item, click the **pencil icon** next to the product line.

You can edit the following product item fields:

- **Add meta**: Add or remove custom metadata for a line item. WooCommerce ignores reserved fields that it manages internally, so use the standard order-item controls to change product, quantity, total, or tax data.

- **Quantity**: Enter zero or a positive quantity. WooCommerce rejects negative quantities. If an existing order already has a negative quantity, that saved quantity remains the minimum so you can still edit the line.

- **Total**: The line price and tax before pre-tax discounts.

- **Tax**: The tax amount. For example, remove the tax when a customer is tax-exempt.

Four additional actions appear at the bottom of this panel:

- **Add item(s)** reveals six options:

  - **Add product(s)**: Add products to the order.

  - **Add fee**: Add a fixed or percentage fee, such as a gift-wrap charge. WooCommerce calculates a percentage fee from the discounted product line totals before tax, excluding shipping and other fees.

  - **Add shipping**: Add a shipping cost. Then select the pencil icon to update its name, method, cost, and tax.

  - **Add tax**: Choose one existing tax rate to add to the order. Search by rate name, code, tax class, percentage, or ID. The results show 10 rates per page; use the page controls to move through more results. If your search has no matches, clear it or try another term. If no tax rates are configured, the dialog links to your tax settings.

  - **Cancel**: Discard the changes.

  - **Save**: Save the changes.

- **Apply coupon**: Apply a coupon before the customer pays. For example, use it if the customer forgot to enter a coupon code. When you add products to an editable order, WooCommerce recalculates discounts for coupons that still apply.

- **Refund**: Issue a refund. [Learn more about manual and automatic refunds](https://woocommerce.com/document/woocommerce-refunds/).

- **Recalculate**: Update taxes from your store settings and the customer’s address after adding or removing products, coupons, or shipping methods. This overwrites any manual tax changes.

When you select **Add product(s)**, the product search opens automatically. Search for and select a product to add it to the order. The results show stock quantities for products that manage stock. Products and variations also display the ***Out of stock***, ***On backorder***, ***Disabled***, or ***Draft*** label when applicable. You can still select them to create backorders, phone orders, and other manually arranged orders.

Starting in WooCommerce 11.5, an out-of-stock product that does not allow backorders can stop you from changing the order status. Learn more in Editing order details.

The product search opens when you select Add product(s).

If a tax search returns no matches, click **Clear search** or try another term. This differs to having no tax rates configured.

Clear the search or try another term when no tax rates match.

### Custom fields**

↑ Back to top

To add order metadata, choose an existing name from the **Name** list, or select **Enter new** and type a name. Enter its value, then select **Add custom field**. To edit an existing field, change its value and select the **Update** button for that field.

### Order notes**

↑ Back to top

The **Order notes** panel stores details about events such as payment results and stock changes. Some payment gateways also add notes for debugging.

The panel shows up to 10 notes at a time. Use the page controls below the list to find earlier notes.

WooCommerce uses **three types of order notes**. These are distinguished by text labels and layout, rather than color alone:

- **System notes**: WooCommerce or extensions add these automatically for events such as status changes, payment results, and webhook callbacks. They use a muted gray background and are not visible to the customer. Some events may also [trigger an email notification](https://woocommerce.com/document/configuring-woocommerce-settings/emails/#email-notifications).

- **Private notes**: Store administrators add these for internal reference. They appear on a white background and are not visible to the customer.

- **Customer notes**: Store administrators add these for customers, and WooCommerce sends them by email. They include a **Sent to customer** label and also appear in the customer’s ***My account*** order details.

Use notes to communicate with customers or other store managers. For example, when you add a customer note containing a tracking number, WooCommerce emails it to the customer automatically.

To add a note to an order:

1. Enter the note in the text area. Notes support links and some basic formatting.

2. Select **Private note** or **Public note to customer** under ***Visibility***.

3. For a private note, select **Add private note**. For a public note, review the **Preview or edit email template** link if needed, then click **Send note to customer**. WooCommerce emails them the public note immediately.

**Note:**

Deleting a customer note does **not** recall this emai**l** — it only removes the note from the order record.

## Manually adding an order**

↑ Back to top

You can create orders directly from your WooCommerce dashboard in WP Admin when you need to enter a phone order, create an order on behalf of a customer, or set up an order for testing.

For a new order, WooCommerce saves the store’s current ***Prices entered with tax*** setting with the order. Changing that store setting later does not change the tax-entry mode saved on an existing order.

To add an order manually:

1. Go to **WooCommerce > Orders**.

2. Click **Add order** at the top of the page. The single order page appears.

3. Enter customer details, add line items, apply coupons and fees, and calculate totals as described in Editing or adding order items.

4. Set a status for the new order. If the customer needs to pay, select **Pending payment**.

5. Click **Save**.

To send the customer a payment link, open the ***Order actions*** dropdown and select **Send order details to customer**. WooCommerce immediately emails the customer a link to the order payment page.

## Customer payment links**

↑ Back to top

When you email an invoice for a manual order, it includes a link to the order payment page. Access to this page depends on whether the order belongs to a registered customer account or a guest.

### Orders assigned to a customer account**

↑ Back to top

When you select a registered customer from the ***Customer*** field, WooCommerce assigns the order to that account. Only the assigned customer can pay for the order, and they must log in first.

If anyone else opens the payment link — including a store administrator — WooCommerce displays the following message:

>

This order cannot be paid for. Please contact us if you need assistance.

This message is expected. WooCommerce checks that the logged-in user matches the customer assigned to the order before allowing payment. If you see this message while testing a payment link as a store administrator, it does not indicate a problem with your payment gateway or a plugin conflict.

### Guest orders**

↑ Back to top

If you create an order without assigning it to a customer account by leaving the **Customer** field empty or choosing **Guest**, the payment link does not require a login.

WooCommerce may still ask the person opening the link to verify the order’s billing email address before showing the payment form. The verification prompt depends on the shopper’s session and the age of the order. This protects the order details from unauthorized access.

If prompted, the customer must enter the email address used in the order’s billing details. After verification, they can proceed to payment.

### Choose between guest- and customer-linked orders**

↑ Back to top

Choose how to assign a manual order based on who needs to pay:

- **Assign to a customer account** when the customer has a registered account and you want the order to appear in their ***My account > Orders*** history. The customer must log in to pay.

- **Create a guest order** when the customer does not have an account or should be able to pay without logging in.

- **Check your order:** After saving, reopen the order and confirm its items, totals, payment method, and status. If a quantity is rejected, enter zero or a positive value; for an existing negative quantity, use the saved minimum or higher.

**Note:**

If a store administrator tests a payment link for an order assigned to a customer account, the *“This order cannot be paid for”* message appears because the administrator is not the assigned customer. To test the payment link, log in as the assigned customer or create a guest order instead.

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
