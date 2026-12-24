---
source_id: "15"
title: "Shopify: Setting up return and cancellation rules"
publisher: "Shopify Help Center"
original_url: "https://help.shopify.com/en/manual/fulfillment/managing-orders/returns/return-rules"
final_url: "https://help.shopify.com/en/manual/fulfillment/managing-orders/returns/return-rules"
category: "ecommerce"
adaptation_code: "S"
bitify_target: "returns-refunds, orders-payments"
format: "html"
source_file: "research/bitify-knowledge-base/source-documents/ecommerce/shopify-return-and-cancellation-rules.html"
retrieved_date: "2026-12-24"
extraction_status: "extracted"
notice: "External source reference only. NOT a Bitify policy or specification. Do not copy wholesale into production KB."
---

# Shopify: Setting up return and cancellation rules

> **Attribution:** Shopify Help Center — [https://help.shopify.com/en/manual/fulfillment/managing-orders/returns/return-rules](https://help.shopify.com/en/manual/fulfillment/managing-orders/returns/return-rules)  
> **Retrieved:** 2026-12-24 | **Adaptation code:** `S` | **Bitify target:** `returns-refunds, orders-payments`

Help[Start for free](https://admin.shopify.com/signup?language=en)Log in

# Setting up return and cancellation rules

Return and cancellation rules determine when customers can request returns and cancellations, and how return fees are applied to your store. Return rules apply to fulfilled items, and cancellation rules apply to unfulfilled items. To allow customers to request returns or cancellations, you need to turn on self-serve returns and cancellations in your online store. You can also create a written return and refund policy.

## On this page

- Understanding return and cancellation rules
- Set up return rules
- Set up cancellation rules
- Set different return and cancellation rules per market
- Create a written return and refund policy
- Meeting EU right of withdrawal requirements

## Understanding return and cancellation rules

You can set up return and cancellation rules that are automatically applied to an order when customers place their orders. Return rules apply to fulfilled items, and determine when customers can request a return. Cancellation rules apply to unfulfilled items, and determine when customers can request to cancel items before they ship. An estimated refund is displayed for your customers based on your return rules.

Customers can submit return or cancellation requests only for items that are eligible under the rules that you set up. This lets you have more control over requests and prevents your customers from requesting returns or cancellations for items that aren't eligible based on your policy.

If your return rules were turned off when an item was purchased, then customers can request a return for that item with no time limit. If your cancellation rules were turned off when an item was purchased, then customers can request a cancellation for that item until it's fulfilled. In both cases, customers still can't request returns or cancellations for final sale items. The exception is when both your return rules and your cancellation rules were turned off when the item was purchased.

You can create a return only for fulfilled items. If you refund an unfulfilled order, then the restocking fee isn't displayed. The restocking fee is displayed only if it's set up and you create a return for a fulfilled order. For more information, refer to creating and processing returns and exchanges.

Your default return rules apply to most items and include the following types of return rules:

- Return window

- Return shipping costs

- Restocking fee

You can also define final sale items that are exceptions to your default return rules.

You can set a default set of return and cancellation rules for your store. You can also create additional rules that apply to specific markets, so that customers in different markets can have different return and cancellation conditions. For more information, refer to setting different return and cancellation rules per market.

Return rules apply to all orders, including orders from Shopify B2B. B2B customers and staff members for company locations can submit return requests. You can't apply separate return rules to specific order types.

Changes to your return rules apply only to future orders. Changes don't apply to previous orders, so that they don't impact customers who've already placed an order. Turning on return rules is also a change, so it doesn't apply to items that customers purchased when your return rules were turned off.

### Self-serve returns and cancellations

You need to turn on self-serve returns and cancellations for customers to request returns or cancellations from their accounts, where eligible items and return fees are displayed.

You don't need self-serve returns and cancellations activated for return rules to be used in your store, or for rules such as restocking fees to apply when you process returns manually from the Shopify admin. Even if self-serve returns and cancellations are deactivated, return rules still apply when you process returns manually.

### Return window

Select a preset return window, or enter a custom number of days. You can select one of the following options:

- No returns

- 14 days

- 30 days

- 90 days

- Unlimited

- Custom

If you select **Custom**, then enter the number of days in the **Duration** field.

If you select **No returns**, then customers can't request a return for any item that the rule applies to. To stop accepting returns, select **No returns** instead of turning off return rules. If return rules are turned off when an item is purchased, then customers can request a return for that item with no time limit.

If you select a return window other than **No returns**, then you can also select when the return window starts. In the **Starting from** menu, select one of the following options:

- **Delivery of item**: The window starts on each item's delivery date.

- **Delivery of last item in order**: The window starts when the final item in the order is delivered, so the whole order shares one return window.

With either option, if an item has no recorded delivery date, then its fulfillment date is used in place of the delivery date. For shipped items only, a buffer period for transit time is added to the fulfillment date.

If items are exchanged or added after the original purchase, then their return window starts from their own delivery date. For multiple exchanges or edits, each group of edited or exchanged items has a separate return window that starts from when that group is delivered.

To extend a return window when its last day lands on a weekend or holiday, select **Extend to account for weekends or holidays**. The window then extends to the next business day.

If you sell to customers in the European Union, then set a return window of at least 14 days and set **Starting from** to **Delivery of last item in order**, so that customers can exercise their right of withdrawal after the final item in their order is delivered.

### Return window overrides

By default, your return window applies to every item in an order. If you need a different return period for certain merchandise, then you can add return window overrides. Each override applies a custom return window to specific collections, products, or product variants. An override can be longer or shorter than your default return window.

When an item is included in an override, the override's return window is used instead of your default return window. Your default return window is used only for items that aren't included in any override. If an item is included in more than one override, then the shortest of those return windows is used.

For example, your default return window is 30 days. You add one override that gives a clearance collection a 14-day window, and another that gives a furniture collection a 90-day window. A product that's in both the clearance collection and the furniture collection has a 14-day return window, because the shortest override that applies is used.

Return window overrides work alongside final sale items. Final sale items can't be returned at all. If an item is both final sale and covered by a return window override, then it remains final sale.

### Return policies on the Shop app

When customers view your products on the Shop app, details of your return policy might be displayed on the product page. For example, if you've set a 30-day return window, then this might be displayed to customers alongside shipping details on the product listing.

The return window information comes from the settings that you configure in the [**Policies**](https://admin.shopify.com/settings/legal) section of your Shopify admin. If you don't set a return window, or if your return policy is written only as free text without a configured return window, then the details of your return policy won't be displayed on Shop app product pages.

### Return shipping costs

You can choose how you handle return shipping costs by selecting one of the following options:

- Offer free return shipping.

- Add a flat rate return shipping fee that's charged one time per return.

- Have your customers buy their own return shipping label.

The return shipping fee is displayed when you create a return. You can edit the return shipping fee for a specific return.

### Restocking fee

Choose whether you want to charge a restocking fee that is a percentage of the return. If you activate the restocking fee, then it's displayed when customers request a return.

The restocking fee is displayed when you create a return. You can edit the restocking fee for a specific return, including by item.

Return fees aren't automatically deducted from refunds. When you create a refund, you need to manually deduct any applicable return fees.

### Tax on return shipping fees

If an order was shipped to an address in the United States and you use one of the following tax services, then tax is calculated on its return shipping fees:

- Shopify Tax

- [Tax Platform](https://www.shopify.com/tax-platform)

Tax is calculated only if the fee is taxable in the tax jurisdiction that the order was shipped to. The tax is based on the items that are being returned, so proportional shipping tax rules apply. For example, depending on the tax jurisdiction, a return of only non-taxable items might have no tax on its return shipping fee.

The tax amount is displayed with the return shipping fee when you create a return, and it's included in the total tax for the return. If you include taxes in your prices, then the tax is part of the return shipping fee amount. Otherwise, the tax is added to the return shipping fee.

If you use Shopify Tax, then the following rules also apply to return shipping fees:

- If you created a shipping tax override, or set **Shipping tax** to **Never** in a state's advanced options, then return shipping fees use the same setting.

- The Colorado and Minnesota Retail Delivery Fees aren't charged on return shipping fees.

Tax isn't calculated on restocking fees. Tax also isn't calculated on return shipping fees in the following cases:

- The order was shipped to an address outside the United States.

- You use another tax service, such as Manual Tax or Basic Tax.

- The order is tax exempt.

If you used a manual process to calculate, collect, or reconcile tax on return shipping fees before October 23, 2026, then review that process so that tax isn't collected twice.

For more information about tax on shipping costs, refer to shipping tax.

### Final sale items

You can choose which products or collections aren't eligible for returns or cancellations as final sale items. Your customers can't submit return or cancellation requests for final sale items. Bundles can't be set as final sale. Examples of final sale items might be products that can't be returned, such as perishable, custom, or personal care items, or items with large discounts.

You can add multiple products or multiple collections to the final sale item exceptions, but you can't add both products and collections.

## Set up return rules

Each return rule sets the return window, return shipping cost, restocking fee, final sale items, and return window overrides.

#### Steps:

1.

From your Shopify admin, go to **Settings** > [**Policies**](https://admin.shopify.com/settings/legal).

2.

In the **Return and cancellation rules** section, click the rule that you want to edit.

3.

In the **Return rules** section, turn on return rules.

4.

In the **Return window** section, select how much time a customer has to request a return after an order has been delivered. If you select a return window other than **No returns**, then in the **Starting from** menu, select when the return window starts.

5.

In the **Return shipping** section, select how you want to handle return shipping fees. If you select **Flat rate return shipping**, then enter your rate in the **Return shipping rate** field.

6.

Optional: To charge a restocking fee, enter a percentage in the **Restocking fee** field.

7.

Optional: To select collections or products that aren't eligible for returns as final sale items, complete the following steps:

  1. In the **Final sale items** section, under **Applies to**, select **Collections** or **Products**.

  2. Click **Add final sale product** or **Add final sale collection** to add final sale products or collections.

  3. Select collections, products, or product variants, and then click **Add**.

8.

Optional: To apply a different return window to specific items, complete the following steps:

  1. Click **Return window override**.

  2. In the **Days** field, enter the return window for the override.

  3. In the **Applies to** drop-down menu, select **Collections** or **Products**, and then click **Add collections** or **Add products**.

  4. Select collections, products, or product variants, and then click **Add**.

  5. Optional: To add another override, click **Add return window override**, and then repeat the previous steps.

9.

Click **Save**.

## Set up cancellation rules

Cancellation rules determine whether customers can request to cancel unfulfilled items in an order, and how long after placing an order a customer can submit a cancellation request. You manage cancellation rules in the same **Return and cancellation rules** section as your return rules.

You can set the cancellation window to one of the following options:

- **No cancellations**

- **Until item is fulfilled**

- **15 minutes**

- **1 hour**

- **24 hours**

To let customers request cancellations from their account, you also need to turn on self-serve returns and cancellations. For more information, refer to setting up self-serve returns and cancellations.

#### Steps:

1.

From your Shopify admin, go to **Settings** > [**Policies**](https://admin.shopify.com/settings/legal).

2.

In the **Return and cancellation rules** section, click the rule that you want to edit.

3.

In the **Cancellation rules** section, turn on cancellation rules.

4.

Select a cancellation window that determines how long after placing an order a customer can request a cancellation.

5.

Click **Save**.

## Set different return and cancellation rules per market

You can set different return and cancellation rules and apply them to different markets. This is useful when you sell across regions with different consumer rights laws. For example, for customers in the European Union you might set the cancellation window to **Until item is fulfilled** and a return window of at least 14 days to support the EU right of withdrawal, and apply a shorter standard return window elsewhere.

You set a default policy that applies to every market, and then add market-specific policies. Each policy covers return rules, cancellation rules, and final sale items. When a market-specific policy exists, it applies to customers in that market instead of the default policy.

Market-specific policies control which items customers in a market can return or cancel. Your self-serve returns and cancellations settings control whether customers can submit requests at all for orders from a market. These are separate settings in separate places. You set market-specific policies in **Settings** > **Policies**. If you manage self-serve returns and cancellations in the checkout and accounts editor, and your store is on the Advanced or Shopify Plus plan, then you can turn them on or off for each market in the editor, even without market-specific policies. For example, you can turn on self-serve returns only for your EU markets and keep one default policy for every market. For more information, refer to activating self-serve returns and cancellations by market.

#### Steps:

1.

From your Shopify admin, go to **Settings** > [**Policies**](https://admin.shopify.com/settings/legal).

2.

In the **Return and cancellation rules** section, click **Add rule** to create a rule in addition to the default rule.

3.

In the **Eligibility** section of the new rule, click **Add market**, select the markets that the rule applies to, and then click **Apply**.

4.

Adjust the return, cancellation, and final sale settings for the rule.

5.

Click **Save**.

## Create a written return and refund policy

You can use an automated return and refund policy, or write and maintain your own policy.

When **Use automated policy** is on, your policy uses your store settings, such as your return rules. The policy updates automatically when relevant settings change. When **Use automated policy** is off, update your policy yourself when you change your return rules.

You can use HTML in a policy that you edit manually.

**Insert template** isn't available for your return and refund policy, because the policy supports automation. If you write your own policy, then contact a local law expert for help.

Whether your policy is automated or written by you, you're responsible for following your published policy. Review your policy carefully before you publish it.

To use automation, follow the steps to activate an automated policy. To write the policy yourself, follow the steps to add or edit store policies manually.

After you add your return and refund policy, it's automatically displayed in the footer of your checkout pages. Customers might need to view your policies before they check out, so you can also link your return and refund policy in your store menu.

## Meeting EU right of withdrawal requirements

If you sell to consumers in the European Union, then EU Directive 2023/2673 requires you to give customers an electronic way to exercise their 14-day right of withdrawal. The directive took effect on June 19, 2026. The withdrawal period is measured from the date that the last item in the order is delivered.

For background on the directive, the cooling-off period, and which businesses are required to comply, refer to EU right of withdrawal compliance for merchants selling to EU customers.

To meet the directive, customers need to be able to withdraw at any point before delivery and for 14 days after delivery. Configure the following settings:

- Turn on self-serve returns and cancellations so that customers can submit both return and cancellation requests. If you activate them by market, then make sure that both are turned on for each of your EU markets.

- Turn on cancellation rules, and set the cancellation window to **Until item is fulfilled**, so that customers can cancel any time before items ship.

- Set your return window to at least 14 days, and set **Starting from** to **Delivery of last item in order**, so that customers can return their order after the final item is delivered. Also select **Extend to account for weekends or holidays**, so that if the last day of the return window lands on a weekend or holiday, then the window extends to the next business day.

- Add a visible link to your store so that customers can reach both actions. For more information, refer to adding the customer accounts URL to your online store.

- To use different rules for the EU than for other regions, set up a market-specific policy. For more information, refer to setting different return and cancellation rules per market.

To give customers an even clearer entry point, you can add a menu item to your store's navigation that links directly to their account or orders page. To do this, go to **Content** > [**Menus**](https://admin.shopify.com/content/menus) in your Shopify admin, add a menu item with any label that you choose, and link it to the orders page within customer accounts. You can set a different menu for each market-specific storefront, so you can display this withdrawal entry point only to customers in the markets where you need it, such as the EU.

For EU orders, you need to issue refunds within 14 days of the cancellation request under the directive, so process EU requests promptly.

Using these tools doesn't automatically make your store compliant. Compliance depends on your full setup, your products, and the markets that you sell to. Review your setup with a legal advisor to confirm that it meets your obligations. For more information, refer to EU right of withdrawal compliance for merchants selling to EU customers.
