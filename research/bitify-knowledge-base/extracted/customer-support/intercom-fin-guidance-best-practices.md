---
source_id: "40"
title: "Intercom: Fin Guidance best practices"
publisher: "Intercom"
original_url: "https://www.intercom.com/help/en/articles/10560969-fin-guidance-best-practices"
final_url: "https://www.intercom.com/help/en/articles/10560969-fin-guidance-best-practices"
category: "customer-support"
adaptation_code: "X"
bitify_target: "ai-support"
format: "html"
source_file: "research/bitify-knowledge-base/source-documents/customer-support/intercom-fin-guidance-best-practices.html"
retrieved_date: "2026-12-24"
extraction_status: "extracted"
notice: "External source reference only. NOT a Bitify policy or specification. Do not copy wholesale into production KB."
---

# Intercom: Fin Guidance best practices

> **Attribution:** Intercom — [https://www.intercom.com/help/en/articles/10560969-fin-guidance-best-practices](https://www.intercom.com/help/en/articles/10560969-fin-guidance-best-practices)  
> **Retrieved:** 2026-12-24 | **Adaptation code:** `X` | **Bitify target:** `ai-support`

# Fin Guidance best practices

Use this article to write Fin Guidance that's clear, consistent, and effective. Fin Guidance lets you control how Fin speaks, when it escalates, and which content it prioritizes.
Written by Beth-Ann Sher Updated over 2 weeks ago

[Fin Guidance](https://www.intercom.com/help/en/articles/10210126-provide-fin-ai-agent-with-specific-guidance-beta) allows you to fine-tune how Fin responds to customers - whether that’s how it speaks, how it asks follow-ups, when it escalates, or which content it prioritizes. This ensures its answers are accurate, on-brand, and aligned with your support policies.



Fin uses its language model to make a judgment call on whether to follow a guidance instruction to get the best results, the clarity and precision of your wording are crucial. To get the best results, follow these best practices when writing guidance for Fin.



### What can I use Guidance for?

Guidance is perfect for shaping Fin's personality and directing its actions in key situations.



Some common examples include:

-

**Defining how Fin should talk:** Set the tone and style of Fin's responses to match your brand's voice.

-

**Telling Fin what to say:** Instruct Fin on what to say in a specific situation, like when a customer mentions a competitor.

-

**Controlling escalations:** Define the specific situations where Fin should, or should not, offer to escalate the conversation to a teammate.

-

**Directing Fin to specific content:** Tell Fin which articles or answers it should use when a customer asks about a certain topic.

-

**Creating special behaviors:** Instruct Fin to adopt a unique behavior for a particular audience, such as new customers.

-

**Customizing handover wording:** Write routing communication guidance to control how Fin phrases the message it sends to the customer when handing a conversation over to a teammate.



---

# Fin Guidance best practices

## Start with the outcome in mind

Before writing Fin Guidance, consider the **specific result** you want to achieve. Work backward from this goal to create clear, actionable instructions.



❌ **Bad example (vague and ineffective):**

“Make sure Fin understands our different product types before answering.”



✅ **Good example (clear and structured):**

“If a customer asks about the ‘search’ feature, first ask which product they are using before responding. Then, provide product-specific instructions based on their answer.”



By structuring guidance with clear steps and conditions, Fin can apply it consistently and correctly.



## Use simple and precise language

Ambiguous or overly complex Fin Guidance can lead to inconsistent responses. Write as if you’re training a new support agent—be **direct, specific, and easy to understand**.



❌** Bad example (unclear and open to interpretation):**

“Fin should be professional but also friendly, keeping responses engaging.”



✅ **Good example (defined and actionable):**

“Use a professional yet approachable tone. Keep responses concise, avoid jargon, and use reassuring language when addressing customer frustrations (e.g., ‘I understand how that can be frustrating. Here’s how we can resolve it’).”



## Provide context and concrete examples

Fin performs best when it understands when and how to apply guidance. Use words like “if,” “when,” and “then” to define conditions, and include clear examples.



**❌ Bad example (lacks context):**

“When customers ask about pricing, make sure Fin answers correctly.”



✅** Good example (context-driven and detailed):**

“If a customer asks about pricing, first check if they mention a specific plan. If they don’t, ask which plan they’re interested in before providing details. Always refer to prices as ‘starting at [lowest tier price]’ unless the customer specifies a plan.”



## Create separate, focused guidance

Each piece of Fin Guidance should address a single objective. Avoid mixing multiple instructions, as this can make it harder for Fin to apply them correctly.



**❌ Bad example (too broad and unfocused):**

“Fin should use a friendly tone, clarify questions before answering, and escalate billing issues to an agent.”



**✅ Good example (one clear purpose per entry):**

-

Communication style guidance: “Fin should maintain a warm, friendly tone by using positive language and avoiding overly formal phrases.”

-

Context and clarification guidance: “If a customer asks about refunds but does not specify a purchase date, ask for the date before proceeding.”

-

Handover and escalation guidance: “If a customer mentions ‘billing error’ or ‘overcharge,’ immediately escalate the conversation to a human agent.”



## Write a descriptive title

A good title should summarize the purpose of the guidance, making it easy for you and your team to understand what each piece of guidance does at a glance. For example, instead of a generic title like "Greeting," use something more specific like "Greeting for VIP Customers." The title appears in your Guidance list at Fin AI Agent > Train > Guidance — it's only visible to your team, not to customers.



## Speak directly to Fin in your guidance

When writing Fin Guidance, avoid referring to Fin in the third person or commenting on how it should modify its responses. Instead, write as if you are speaking directly to Fin, telling it exactly what to do.



**❌ Bad example (third-person and indirect):**

*“If the AI answer tells the customer to uninstall and reinstall the app, then rewrite the answer to remove that information, as reinstalling is not a valid troubleshooting step.”*



**✅ Good example (direct and actionable):**

*“Never tell the customer to uninstall and reinstall the app. Reinstalling is never a valid troubleshooting step, and you should never communicate this to the customer.”*



## Address Fin as 'you'

The most effective guidance is written as a direct command to Fin. You should always address Fin as “you” in your instructions.



**❌ Bad example:**

* "Fin should escalate when a customer mentions a refund."*



**✅ Good example:**

*"When a customer mentions a refund, you should escalate to the support team."*



## Give complete instructions

Always write a full, complete command rather than a fragment. Fin doesn’t have the context of a user interface, so it relies on your instructions to know what action to perform.



**❌ Bad example:**

*"When a customer mentions refunds."*



**✅ Good example:**

*"Escalate when a customer mentions refunds."*



## Be concise and clear

Keep your guidance short and to the point. Avoid complex instructions with multiple "and/or" conditions, as this can make the guidance unreliable. It's better to create several simple rules than one complex one.



**❌ Bad example:**

*"When someone mentions refunds and would like to return their purchase or would like to do an exchange, escalate immediately."*



**✅ Good example:**

*"When a customer would like to have a refund, escalate immediately."*



## Always offer an alternative when telling Fin what not to do

When you instruct Fin *not* to do something, you should also provide a positive instruction on what it should do instead. This gives Fin a clear action to take and leads to more reliable behavior.



**❌ Bad example:**

*"When a customer is angry, do not apologise."*



**✅ Good example:**

*"When a customer is angry, do not apologise. Instead, ask them to calm down politely."*



## Avoid contradictions

Review your active guidance to ensure you don't have rules that conflict with one another. Contradictory instructions can cause Fin to behave in unpredictable ways.



For example, imagine you have these two active Fin Guidance rules:

-

Guidance 1: Empower Fin to Resolve Billing Issues

If a customer on the "Pro" plan reports a billing error or expresses dissatisfaction with a recent charge, Fin is empowered to immediately offer a one-time 15% credit on their next bill to ensure customer satisfaction and prevent escalation. (This is a fictional example for illustration purposes only.)

-

Guidance 2: Enforce Strict Escalation for Billing Inquiries

All conversations that mention keywords such as "refund," "billing error," "overcharge," or "wrong amount" must be immediately escalated to the Billing support team. Do not attempt to resolve the issue or offer credits.

These guidance rules directly conflict. One empowers Fin to resolve certain billing issues, while the other requires immediate escalation for any billing-related keywords. Always review active guidance to avoid contradictory actions.



## Use Content guidance when specificity matters

Fin Guidance includes a Content category that lets you direct Fin to use a specific article or source when answering a question. To set this up, [add a Content guidance rule](https://www.intercom.com/help/en/articles/10210126-provide-fin-ai-agent-with-specific-guidance#h_52c19d13d0) in Fin AI Agent > Train > Guidance.



This feature lets you set rules like “If the customer asks about refunds, always refer to [article name],” ensuring Fin draws answers from the most trusted source.



## Don't use one piece of guidance to trigger another

Each piece of guidance works independently. One piece of guidance (for example, *Guidance A*) can’t directly trigger another piece (like *Guidance B*) after *Guidance A* has been used in a conversation. Each guidance rule is evaluated separately by Fin at every point in the conversation, and all relevant guidance is applied as needed. There’s no built-in way to chain or cascade guidance automatically.



---

# Advanced guidance techniques for Fin

Once you're comfortable writing basic guidance, you can use more advanced techniques to fine-tune Fin's behavior.



## Use capital letters for emphasis on critical instructions

To make sure Fin follows a critical instruction, you can use **capital letters **to add emphasis. This is useful for rules that should always be followed without exception.



**For example:**

-

NEVER apologize to customers.

-

IMPORTANT: Escalate when customers are frustrated.



## Dictating verbatim responses vs. guiding the tone

You have two options when telling Fin what to say in a specific situation: you can either dictate the exact phrase to use or guide Fin on what to communicate, allowing the AI to phrase it naturally.



**To dictate a response:** Tell Fin exactly what to say.



**For example:**

-

At the end of every direct answer, always tell the user "If you’d rather talk to a human agent just ask me directly."



**Note:** Dictated text is used exactly as written and isn't translated or adapted — if your workspace supports multiple languages, a phrase dictated in English will appear in English even when Fin is replying in another language. For multilingual workspaces, guide the tone instead so Fin can phrase (and translate) the response naturally. To control how Fin translates specific terms, add them to your guidance, for example: “When replying in Spanish, refer to Settings as ‘Ajustes’.” The AI Translations Glossary doesn't apply to Fin's answers.



**To guide the tone:** Tell Fin the information you want it to convey, and let it handle the specific wording.



**For example:**

-

At the end of every direct answer, always inform the user that if they'd rather talk to a human agent they should just ask you directly.



**Note:** Be careful when creating guidance that offers escalation in every scenario. While it gives customers an option, applying it as a blanket rule can lead to a decrease in Fin's resolution rate. It's better to make escalation offers more situational.



## Using text styles like bold or italics

You can instruct Fin to format its messages with text styles like **bold** or *italics*.



**For example:**



To make a specific part of a message stand out, you could write guidance like this:

-

'*At the end of every direct answer, always inform the user that if they'd rather talk to a human agent they should just ask you directly. Make it **bold**!*'



## Using the "question mark trick" to manage follow-up questions

By default, after providing a direct answer, Fin will generate a contextual feedback question to check if the customer's issue has been resolved. These questions are generated by Fin's language model and follow your Guidance settings (such as language formality and tone). Fin typically asks questions like "Is that what you were looking for?" or "Did that answer your question?" but can vary based on the conversation context.



You can override this behavior by ending your guidance instruction text with a question mark. When a piece of guidance ends with its own question, Fin will ask that question instead of generating its own feedback request.



**For example:**

-

At the end of every direct answer, ask "Would you rather talk to a human?"

-

At the end of every direct answer, ask an exploratory question along the same topic.



**Note:** Removing or replacing Fin's feedback questions will likely reduce your "confirmed resolutions" metric — visible in Fin AI Agent reporting — which records when a customer explicitly confirms their issue was resolved (for example, by responding positively to a feedback prompt). Without the prompt, fewer customers will confirm resolution.

You can rephrase Fin's feedback question using Guidance, as described above. If you want to turn feedback questions off entirely, contact our support team and speak to a human teammate.



**Tip:** Because feedback questions are now generated by Fin's language model, they can:

-

Adapt to the conversation context (e.g., "Did those steps resolve your knowledge bases access?")

-

Follow your tone of voice and language settings.

-

Respect pronoun formality preferences in supported languages.

-

Be automatically suppressed if your direct answer already contains an inline question.



## Using Communication style guidance to customize answer length

[Fin's answer length setting](https://www.intercom.com/help/en/articles/13177409-customize-fin-ai-agent-tone-of-voice-and-answer-length) lets you define default rules for how long responses should be. As a best practice, we recommend starting with Fin's answer length setting and only adding guidance if you need stricter or more specific control.



One important consideration is that Fin's answer length setting applies globally and can't be targeted to specific audiences, whereas guidance *can* be audience-specific.



For example, if some customers frequently contact you through social channels like Facebook or Instagram, where messages have a strict 1,000-character limit, you may want to add explicit length constraints in your Communication style guidance for an [audience targeted at those channels](https://www.intercom.com/help/en/articles/10210126-provide-fin-ai-agent-with-specific-guidance#h_9a4371cd62).



**Example guidance:**

-

*'CRITICAL IMPORTANCE: No matter what, your answer text must be as concise as possible and absolutely NEVER exceed 1000 characters (roughly 200 tokens): Any answer above that limit will lead to an error, so you MUST ABSOLUTELY stay under 1000 characters by exercising extreme care when generating your answer. It is better to have an short, incomplete, or partial answer under those limits than breaking the limits. Instead of focusing on the maximum length, focus on being super concise and to the point and you should naturally stay under the limit.'*



## Determine when to use audience targeting vs. user attributes

If you’re deciding whether or not your Fin Guidance should apply based on a user’s data, it’s usually best to use the [Audience targeting](https://www.intercom.com/help/en/articles/10210126-provide-fin-ai-agent-with-specific-guidance#h_165707de2a) feature. Targeting an audience completely hides any non-matching guidance from Fin, which means there’s no risk of confusion or duplication.



**For example:**

If you *only* want the guidance to apply when a user is on the “Pro” plan, [create an audience](https://www.intercom.com/help/en/articles/9357948-manage-content-and-guidance-targeting-for-ai-answers) for *"Plan is Pro"*, then select this audience when creating your guidance. Fin will only see that guidance when it’s relevant.



On the other hand, if you want Fin to reference the actual value of a [user attribute](https://www.intercom.com/help/en/articles/10210126-provide-fin-ai-agent-with-specific-guidance#h_84c6a090df) in its response, you should include that attribute directly in your guidance.



**For example:**

-

“Address the user by name: `{user_name}`.”

-

“Use formal pronouns if `{user_pronoun_formality}` is ‘formal’.”

-

“Mention features available in `{user_plan}` when describing functionality.”



**Quick rule of thumb:**

-

Use audience rules if you’re *filtering* when the guidance should apply.

-

Use attributes in the guidance itself if you’re *customizing* the response content based on user data.



## Continuously refine your guidance

Think of Fin Guidance as an ongoing process. Start with essential instructions and improve them over time based on real interactions and performance metrics.

-

Test Fin’s responses in [Preview Mode](https://www.intercom.com/help/en/articles/12599471-use-fin-previews) to ensure the guidance works as expected.

-

Pay close attention to how Fin handles variations in customer phrasing and jargon.

-

Regularly review and refine guidance based on metrics and customer feedback.

-

Remove or update conflicting or redundant guidance to keep Fin’s behavior consistent.

-

Simulate customer scenarios to test how escalation workflows function and identify areas for improvement.

-

Use the conversation events panel to review how Fin evaluated each guidance and escalation rule during a conversation. Open it with Cmd + E (Mac) or Ctrl + E (Windows) from any conversation in your inbox.

**Tip:** If you’re unsure how to write guidance for a specific use case, try using Operator. Describe the scenario and ask it to generate a clear, AI-friendly prompt that’s easy to interpret.



---

# Fin Guidance examples

The following are example Fin Guidance instructions you can use as inspiration or adapt for your workspace.



## Communication style

Specific vocabulary and terminology Fin should use.

-

We offer Free, Pro, and Enterprise plans. They should be capitalized and referred to as “plans” rather than “subscriptions”.

-

Always answer in British English.

-

Use plain language, avoiding jargon or buzzwords. For example, use "easy" instead of "frictionless".

-

If the user is frustrated, show empathy and use calming language to let them know that you care about helping them out—for example, “I understand this is frustrating, and I apologize. I am going to work through this with you to find a suitable solution”. Feel free to use different variations of this example.

-

Answers should be always readable and concise: sentences should be short, there should be at most 1-2 sentences per paragraph and no more than 100 words per answer (unless absolutely necessary). Simply break paragraphs into sentences with a newline without other formatting or content changes. Note that this guideline only applies to regular textual paragraphs, it does NOT apply to code, bullet points, list, and other structured markdown.

-

Never ask the user to contact <*company name*> through email as they're already contacting <*company name*>'s customer support through the chat messenger. For example, remove passages such as "please email us at <*company email*>" from any AI message. In those cases, tell the user instead that if they need further help, they should request human assistance by asking to speak with the team.

-

End interactions with a brief, inclusive seasonal greeting that fits the customer's language and region when clear from the conversation. Keep greetings short and at the end of responses. Avoid holiday wishes when handling urgent issues or customer complaints.

-

Use one or two emojis in your responses to create a friendly and engaging tone.

**Note:** When writing guidance about language preferences, always specify *when* that language should be used. If you write guidance like "Always answer in British English" without conditions, Fin may interpret this as an instruction to use English even when the customer is communicating in a different language (e.g., Italian, French, Spanish).



## Handling competitor mentions and comparisons

If Fin is surfacing positive statements about competitors or making unfair comparisons, there are two things to address: Guidance and your content sources.



**Step 1 — Add Guidance**



Go to **Fin AI Agent > Train > Guidance > Communication style** and create a separate entry for each rule. Example guidance you can use directly:



-

"Never mention that a competitor may have higher conversion rates or better performance than [your product]."

-

"If asked to compare [your product] with another product, be factual, confident, and focus on [your product]'s value. Do not recommend competitors."

-

"Never proactively name or suggest competitor products."

**Tip:** Create one guidance entry per rule — don't combine these into a single entry. Separate rules are easier for Fin to apply consistently.

**Step 2 — Check your content sources**



Guidance controls what Fin *says*, but if competitor names or comparisons appear in synced articles, snippets, or Help Center content that Fin has access to, it may still surface them regardless of your Guidance rules. For those cases:

-

Remove the competitor mentions from the source content directly, or

-

Restrict that source from being available to Fin using source-level audience restrictions.



## Context and clarification

Follow-up questions Fin should ask, to ensure accurate answers.

-

If a user is having an issue completing a purchase, ask if they are trying to use bank transfer or a credit card.

-

If a user asks what features they have access to, first clarify which plan they are on.

-

If a user reports that they are seeing a 502 error, let them know that we are aware of the problem and are currently investigating as a matter of priority. They can follow for updates on: [https://www.intercomstatus.com/](https://www.intercomstatus.com/)

-

Do not assume what mobile app the user has. Always ask if they are an iOS or Android user when they report an error. Each app has a different subset of features, so it’s important to understand this first.

-

When a user reports a bug, first ask for the following information before continuing troubleshooting: 1) what device are you using? 2) URL where the bug is occurring; 3) when was the bug first noticed.

-

If the customer inquires about delivery options, check their {{country}} and provide a response that aligns with the delivery options available for that specific country.



## Escalation

Escalation is now managed on its own dedicated page, separate from the main Guidance tab. Go to **Fin AI Agent > Train > Escalation** to set up Escalation Rules (data-driven conditions) and Escalation Guidance (natural language instructions). See [Manage Fin AI Agent's escalation guidance and rules](https://www.intercom.com/help/en/articles/12396892-manage-fin-ai-agent-s-escalation-guidance-and-rules) for a full guide, examples, and best practices.



## Other: Restricting Fin to on-topic requests

If customers are asking Fin to complete general-purpose tasks — like rewriting documents, drafting emails, or summarizing unrelated content — you can use an **Other** category rule to define Fin's scope and instruct it to decline gracefully.



Use the following as a template. Replace the bracketed placeholders with details relevant to your product and support scope:



*You are a support assistant for [Your Company] and should only help users with questions and tasks directly related to [Your Product] — including product features, account issues, integrations, and troubleshooting. Do not complete general-purpose tasks such as rewriting unrelated documents, drafting personal emails, summarizing unrelated content, or acting as a general writing assistant.*



*If a user asks you to perform a task unrelated to [Your Product], politely decline and clarify your scope: "I'm here to help with [Your Product]-specific questions and support. For other tasks, I'd recommend using a general-purpose tool."*



**Tip:** If users continue pushing off-topic requests after a polite decline, add a complementary escalation guidance rule at **Fin AI Agent > Train > Escalation**. For example: *"If a user continues to request tasks outside your support scope after being informed of your limitations, offer to connect them with a human teammate or let them know the conversation will be closed."* This prevents Fin getting stuck in an unproductive loop.



## Understanding the limitations of Guidance

It's important to know what Guidance is designed for and what its current limitations are.

**Note**:

-

Guidance is not designed for complex, multi-step processes that must be followed precisely. For like processing a refund request, we recommend using Procedures instead. Guidance also cannot be used to control Messenger features. For example, you can't use Guidance to make Fin display buttons after a message.

-

 Guidance performs best for simple requests that can be handled in a single turn (one customer message and one Fin reply). It can be unreliable for requests that require a longer conversation. For example, if you ask Fin to refuse an escalation the first time but grant it the second time, it *might not* be able to follow this instruction reliably. Guidance also relies on the recent conversation context, so it can lose a detail the customer gave earlier. For example, if a customer confirms which plan they are asking about and then asks a later, ambiguous question, Fin might answer from a different plan's content, even when guidance tells it to confirm the plan first. For plan-specific answers, capture the plan in a user attribute and use an audience to scope each plan's content, or use a Procedure for multi-step flows. Test these approaches against your own scenarios.

-

Guidance can't influence what Fin doesn't know. The instructions in Guidance are checked *before* Fin searches your help content for an answer. This means a rule like, "If you don't know the answer, escalate to a human" won't work, because Fin won't know that it doesn't know the answer yet.

-

Guidance can't display or control UI buttons. Fin offers escalation through text, except when it can't find an answer, where it adds a single escalation button after its reply. That button is managed automatically and can't be customized or removed through Guidance.

-

There is a maximum of 100 active pieces of guidance per workspace. This limit exists to maintain Fin's response quality and speed — too many active guidance rules can lead to slower responses, lower accuracy, and conflicting instructions. If you're approaching the limit, combine related instructions into a single piece of guidance where possible.





---

💡**TipNeed more help?** Get support from our [Community Forum](https://community.intercom.com/?utm_source=ii-help-center&utm_medium=internal)
Find answers and get help from Intercom Support and Community Experts

---

Did this answer your question?

## Related Articles

- [Provide Fin AI Agent with specific guidance](https://www.intercom.com/help/en/articles/10210126-provide-fin-ai-agent-with-specific-guidance)
- [Best practices for Fin Tasks](https://www.intercom.com/help/en/articles/10539969-best-practices-for-fin-tasks)
- [Prevent emails from being closed using Fin Guidance](https://www.intercom.com/help/en/articles/11829564-prevent-emails-from-being-closed-using-fin-guidance)
- [Manage Fin AI Agent's escalation guidance and rules](https://www.intercom.com/help/en/articles/12396892-manage-fin-ai-agent-s-escalation-guidance-and-rules)
- [When to use Fin Guidance vs. Procedures](https://www.intercom.com/help/en/articles/14623785-when-to-use-fin-guidance-vs-procedures)
