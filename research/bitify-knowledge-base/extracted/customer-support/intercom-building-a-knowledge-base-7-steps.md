---
source_id: "36"
title: "Intercom: Building a Knowledge Base, 7-step guide"
publisher: "Intercom"
original_url: "https://www.intercom.com/learning-center/building-a-knowledge-base"
final_url: "https://www.intercom.com/learning-center/building-a-knowledge-base"
category: "customer-support"
adaptation_code: "X"
bitify_target: "ai-support"
format: "html"
source_file: "research/bitify-knowledge-base/source-documents/customer-support/intercom-building-a-knowledge-base-7-steps.html"
retrieved_date: "2026-12-24"
extraction_status: "extracted"
notice: "External source reference only. NOT a Bitify policy or specification. Do not copy wholesale into production KB."
---

# Intercom: Building a Knowledge Base, 7-step guide

> **Attribution:** Intercom — [https://www.intercom.com/learning-center/building-a-knowledge-base](https://www.intercom.com/learning-center/building-a-knowledge-base)  
> **Retrieved:** 2026-12-24 | **Adaptation code:** `X` | **Bitify target:** `ai-support`

Learning Center›Building a Knowledge Base

# Building a Knowledge Base: A 7-Step Guide for Support Teams

Insights from Fin Team•Updated October 30, 2026

Building a knowledge base means turning your team's repeat answers into a searchable library of help articles that customers and AI agents can use without contacting support. Start by mining support conversations for the top questions, set a simple category structure, write one task per article, add search and feedback, then review content on a fixed schedule.

## What is a knowledge base?

A knowledge base is an organized, searchable library of articles that explains how your product or service works, so customers, employees, or AI agents can find answers on their own. A customer-facing knowledge base is usually published as a help center, while an internal one documents processes for your team. For the full definition, read [what is a knowledge base](https://www.intercom.com/blog/what-is-a-knowledge-base).

## How to build a knowledge base in 7 steps

The sequence below runs from audience to measurement, the order most teams get wrong when they start by writing articles. Each step ends with a concrete output and a rough time estimate for a support team of two to ten people.

1. **Decide who it's for.** Choose whether the knowledge base serves customers, employees, AI agents, or all three, because that decision shapes everything that follows.
2. **Find the questions to answer first.** Audit tickets, chat logs, search logs, and unresolved AI conversations to rank the topics that generate the most repeat contacts.
3. **Choose a knowledge base platform.** Pick software against a short list of criteria such as search quality, access controls, analytics, and AI readiness.
4. **Plan your structure and categories.** Design a taxonomy of no more than two levels, with category names that match the words customers use.
5. **Write articles customers (and AI) can use.** Cover one task per article, answer in the first sentence, and follow a shared template.
6. **Publish, add search, and connect it to support.** Put the content where people already look for help: your help center, your product, and your AI agent.
7. **Measure, review, and update.** Track a handful of knowledge base metrics, assign owners, and review articles on a schedule.

### 1. Decide who it's for: customers, employees, or AI agents

Most knowledge base projects stall because nobody agreed on the audience. An external knowledge base answers customer questions publicly so people can solve problems without opening a ticket. An internal knowledge base documents policies, escalation paths, and troubleshooting steps for your own team, so the content can be more technical. The third audience is newer: an AI agent that reads your articles to answer customer questions directly, which demands content written so software can retrieve the right article and lift an accurate answer from it.

You can serve all three from one knowledge base, as long as you separate public and private content with permissions and decide which collection your AI agent draws from. Most teams start with the customer-facing knowledge base and add internal articles once the structure exists.

**Output:** a one-page scope statement naming the audience, what the knowledge base will and will not cover, and who owns it. **Time:** half a day.

### 2. Find the questions to answer first

Don't guess which articles to write. Your support conversations already hold the answer. Pull the last 90 days of tickets and chat transcripts and tag each one by topic, or use your helpdesk's conversation topics to do it for you. If you already have a help center, export its search logs and look for terms that return zero results or get searched but never clicked. If you run an AI agent, export the conversations it could not resolve or had to hand off, because each one is a question your content failed to answer.

Rank the topics by volume and by how easy they are to self-serve. A password reset belongs at the top of the list; a billing dispute that needs human judgment does not. Aim for a first batch of 20 to 40 articles that would have resolved the largest share of last quarter's repeat contacts.

**Output:** a prioritized content backlog in a spreadsheet, with topic, estimated monthly volume, and a proposed article title for each row. **Time:** one to two days.

### 3. Choose a knowledge base platform

Options range from general wiki tools to dedicated help center software, but the right choice depends on criteria, not brands. Score your options against this list, and see our [guide to knowledge base software](https://www.intercom.com/learning-center/knowledge-base-software) for a comparison of specific products.

- **Search quality.** Does search handle typos and synonyms, and can you see what people searched for?
- **Audience and permissions.** Can you publish some articles publicly, keep others internal, and restrict content by segment or plan?
- **Editing and templates.** Can non-technical teammates write and publish from a shared template without a developer?
- **Feedback and analytics.** Does every article collect a helpfulness vote, with reporting on views, searches, and content gaps?
- **AI readiness.** Can an AI agent read the same content, and does the platform show which articles answered which questions?
- **Integration with your helpdesk.** Can your team insert articles into replies and see which conversations an article resolved?
- **Multilingual support and versioning.** Can you translate articles and roll back a bad edit?

For customer-facing content, [help center software](https://www.intercom.com/helpdesk/help-center) that lives alongside your inbox usually scores best on the last three criteria. [Intercom Help Center](https://www.intercom.com/help/en/) publishes articles customers can search, and [Knowledge Hub](https://www.intercom.com/helpdesk/knowledge-hub) centralizes the content so Fin, Copilot, and your help center all draw from the same source.

**Output:** a shortlist of two or three tools scored against the criteria, with a decision. **Time:** one week, including trials.

### 4. Plan your structure and categories

Great articles with poor structure still fail. Keep the taxonomy to two levels at most: six to ten top-level collections, each with a short list of categories underneath. Name them with the words customers use, not internal product names, so "Billing and invoices" rather than "Commerce Module."

Group articles by what the customer is trying to do, which usually means a mix of lifecycle stages (Getting started, Account settings) and product areas (Reports, Integrations). Avoid a catch-all "Other" category. Before you write anything, assign every article from your step 2 backlog to a category and check that none holds more than about 15 articles or fewer than three.

**Output:** a category map with every planned article assigned to a category. **Time:** half a day.

### 5. Write articles customers (and AI) can use

Writing is where most of the time goes, so a template pays for itself quickly. Every article covers one task or question; if a draft needs the word "also" in its title, split it. State the answer or outcome in the first sentence, then the steps, then the exceptions. Write in the language customers use when they contact support, which you captured in step 2, and keep sentences short enough to follow while switching between the article and your product.

Plain language matters more now that AI agents read the same content. An AI agent cannot interpret a screenshot or watch a video, so every step that appears in an image must also appear in text. Make conditions explicit ("If you're on the Pro plan, you'll see a Billing tab"), because an AI agent will otherwise apply the instruction to everyone. Date any policy that changes, and remove contradictions between articles, since an AI agent will surface whichever version it finds first.

**Output:** the first 20 to 40 articles, written to the template below. **Time:** two to four weeks, depending on how many writers you have.

### 6. Publish, add search, and connect it to support

Put your help center where customers already look: your product navigation, your website footer, and the Messenger or chat widget, so people can search articles before they start a conversation. Add in-product help on the screens that generate the most tickets, so the answer appears next to the problem.

Then connect the knowledge base to support itself. Give your team a way to insert articles into replies, so every answer teaches customers where to look next time. Connect the knowledge base to an AI agent like Fin, which answers customer questions directly from your articles and hands off to a human when it can't resolve the issue. When you train Fin on your knowledge, the same articles that serve your help center also power the AI agent, so you maintain one source of truth. For more on this setup, see our guide to a [chatbot with a knowledge base](https://www.intercom.com/learning-center/chatbot-with-knowledge-base).

Before you announce anything, test the top 20 questions from your backlog in search and confirm the right article appears first. Add synonyms where it doesn't.

**Output:** a live help center, linked from your product and chat widget, with the first batch of articles searchable and connected to your AI agent. **Time:** two to three days.

### 7. Measure, review, and update

A knowledge base decays from the day it launches, because the product keeps changing and the articles do not. Assign an owner to every category, set a review date on every article, and put a monthly content review on the calendar. Knowledge-Centered Service (KCS) formalizes this: agents fix or flag articles as part of solving tickets, rather than treating documentation as a separate project.

Track the metrics in the table below. The most useful signal is one only AI makes possible: if an AI agent resolves most questions on a topic an article covers, the article is working, and if it resolves few, rewrite that article before you write anything new. Use unresolved and escalated AI conversations as next month's content backlog, so the knowledge base improves from real failures instead of guesses.

**Output:** a metrics dashboard, a review calendar, and a standing backlog of articles to fix or write. **Time:** one day to set up, then two to four hours a month.

| Metric | Definition | Formula | What to do if it's low |
| --- | --- | --- | --- |
| Article views | How often each article is opened | Count of views per article per month | Check whether the article is findable from search and linked from the product |
| Search success rate | Share of searches that led to an article | Searches followed by an article click ÷ total searches | Review zero-result and no-click searches, then add synonyms or write the missing article |
| Self-service rate | Share of help center visits that did not become a ticket | Help center sessions without a ticket ÷ total help center sessions | Look at which articles precede tickets and rewrite them |
| Helpfulness score | Share of readers who marked an article helpful | Positive votes ÷ total votes | Read the negative-vote comments and fix the step people get stuck on |
| AI resolution rate by topic | Share of AI agent conversations resolved on topics an article covers | Resolved AI conversations on topic ÷ total AI conversations on topic | Rewrite the article in plainer language, add explicit conditions, or split it |
| Content gaps | Questions with no matching article | Count of unresolved AI conversations and zero-result searches by topic | Add the top gaps to next month's writing backlog |
| Article freshness | Share of articles reviewed within their review window | Articles reviewed on time ÷ total articles | Reassign owners or shorten the review list |

### 7-step summary

| Step | What you do | Output | Owner |
| --- | --- | --- | --- |
| 1. Decide who it's for | Choose customers, employees, AI agents, or all three | Scope statement | Support lead |
| 2. Find the questions to answer first | Audit tickets, chats, searches, and unresolved AI conversations | Prioritized backlog | Support lead or analyst |
| 3. Choose a knowledge base platform | Score tools against criteria | Platform decision | Support lead with ops |
| 4. Plan your structure and categories | Build a two-level taxonomy | Category map | Content owner |
| 5. Write articles customers (and AI) can use | Draft to the template, one task per article | First 20 to 40 articles | Writers and subject experts |
| 6. Publish, add search, and connect it to support | Launch the help center, in-product help, and AI agent | Live knowledge base | Support lead and product |
| 7. Measure, review, and update | Track metrics, assign owners, review monthly | Dashboard and review calendar | Content owner |

## Key components of a knowledge base

Whatever platform you pick, a working knowledge base has the same core components. The first three are the essentials; the remaining four separate a knowledge base that stays useful from one that quietly goes stale.

- **Categories.** The collections and categories that group articles by topic, so people can browse when they don't know what to search for.
- **Articles.** The content itself: one task or question per article, written in the customer's language and kept current.
- **Search functionality.** Search that handles synonyms and typos, surfaces the right article first, and records what people looked for.
- **Article templates.** A shared structure, so readers and AI agents know where to find the answer, the steps, and the exceptions.
- **Feedback widget.** A helpfulness vote and comment field on every article.
- **Analytics.** Reporting on views, searches, helpfulness, and content gaps, connected to your support conversations.
- **Permissions and versioning.** Controls over who can see and edit each article, and the ability to roll back a change.

## How to build a knowledge base for AI agents

An AI agent uses the same knowledge base as your customers, but it reads differently. It retrieves the articles most relevant to a question and composes an answer from them, so it is only as accurate as the clearest article it finds. Three rules make existing content AI-ready: state the answer early and plainly with explicit conditions, keep answers in text rather than images, PDFs, or videos, and audit for conflicting content, because two articles that disagree will produce inconsistent answers.

The upside is a tighter feedback loop. Every unresolved AI conversation points to an article that is missing or unclear, and resolution rate by topic becomes a direct measure of content quality. Fin AI Agent resolves 76% of queries on average, including complex, multi-step work, and the knowledge base is the main input your team controls to move that number. For how AI knowledge bases work and what software to consider, read the [guide to an AI knowledge base](https://www.intercom.com/learning-center/chatbot-knowledge-base).

| Human-ready article | AI-ready article |
| --- | --- |
| Clear title and headings | Title written as the question customers ask, so retrieval matches it |
| Answer somewhere in the article | Answer in the first sentence, before any context |
| Screenshots show the steps | Every step also written in text, with UI labels spelled out |
| Assumes the reader knows their plan or role | States conditions explicitly ("If you're an admin on the Pro plan...") |
| Related articles linked at the bottom | One topic per article, no overlap or contradiction with other articles |
| Updated when someone notices a problem | Dated, owned, and reviewed on a schedule |
| Helpfulness votes | Helpfulness votes plus AI resolution rate by topic |

## Knowledge base benefits

- **Higher customer satisfaction.** Customers get an answer in the moment, at any hour, without waiting in a queue. In the 2026 Customer Service Transformation Report, 58% of support teams named improving customer experience as their top priority for 2026, up from 28% the year before, and self-service is the most direct way to deliver that at scale.
- **More questions resolved without a ticket.** Articles that answer the top repeat questions, whether read by a customer or an AI agent, remove those conversations from your team's queue.
- **More time for the work that needs a person.** Your team stops retyping the same answer and spends its time on complex conversations, which also improves morale and speeds up onboarding new teammates.

For how a knowledge base fits into a broader strategy, see our guide to [self-service customer support](https://www.intercom.com/learning-center/self-service-customer-support).

## Knowledge base template

Use this template for every article, so readers and AI agents always know where to look.

**Title:** [Write it as the question or task, e.g. "How do I change my billing email?"]

[One-sentence answer or outcome. If the answer depends on plan or role, state the condition here.]

**Before you start**

- [Permission, plan, or setup the reader needs]

**Steps**

1. [Action, with the exact button or menu label]

2. [Action]

3. [Action]

[Screenshot, with the same steps described in text above]

**If something doesn't work**

- [Common exception and what to do]

**Related articles**

- [Link]

- [Link]

Last reviewed: [Month Year] by [Owner]

**Category starter list for a software product:** Getting started · Account and settings · Billing and invoices · [Core feature area 1] · [Core feature area 2] · Integrations · Troubleshooting · Security and privacy. For a lighter-weight alternative to a full knowledge base, see [FAQ vs knowledge base](https://www.intercom.com/learning-center/faq-vs-knowledge-base).

## Building a knowledge base FAQ

### How do I create my own knowledge base?

Start by deciding whether the knowledge base is for customers, employees, or an AI agent, then pull your most common support questions from tickets and chats. Choose a platform, build a two-level category structure, write one article per task using a template, publish it where customers look for help, and review the content monthly.

### What does a knowledge base do?

A knowledge base lets people find answers without contacting support. For customers, it reduces waiting and lets them solve problems at any hour. For support teams, it removes repeat questions from the queue. For AI agents, it provides the source content they use to answer questions accurately and hand off when they can't.

### What should a knowledge base include?

A knowledge base should include clear categories, articles that each cover one task, and a search function that handles synonyms. Beyond those essentials, add a shared article template, a feedback widget on every article, analytics for views and search success, and permissions with version history so you can control who sees and edits content.

### What is the difference between a knowledge base and a knowledge management system (KMS)?

A knowledge base is the library of articles itself. A knowledge management system is the broader set of tools and processes for capturing, organizing, sharing, and maintaining knowledge across an organization, which may include several knowledge bases, internal wikis, and review workflows such as Knowledge-Centered Service (KCS).

### How long does it take to build a knowledge base?

A support team of two to ten people can launch a first version in four to eight weeks: a few days to scope and audit, a week to choose a platform, two to four weeks to write 20 to 40 articles, and a few days to publish and connect it. Maintenance then takes a few hours a month.

### How do you build a knowledge base for AI agents?

Write the same articles you would for customers, but hold them to stricter rules: state the answer in the first sentence, spell out conditions, keep every step in text rather than images, and remove contradictions between articles. Then connect the knowledge base to the AI agent and use its unresolved conversations to decide what to write next.

Ready to put your knowledge base to work? [Fin AI Agent](https://fin.ai/) answers customer questions directly from your help articles, and [Intercom Help Center](https://www.intercom.com/help/en/) and [Knowledge Hub](https://www.intercom.com/helpdesk/knowledge-hub) keep that content in one place for customers, your team, and Fin.
Knowledge Hub

### One knowledge base for your team and Fin

Write help content once in the Knowledge Hub and use it to power your help center, your agents' answers and Fin.
[See the Knowledge Hub](https://www.intercom.com/helpdesk/knowledge-hub)[Start free trial](https://www.intercom.com/signup/email?solution_id=29)

## Related articles

-

### Ecommerce Help Desk Software: What to Look For

-

### Cloud-Based Help Desk Software: What to Look For

-

### How to Choose Helpdesk Software: Criteria and Checklist

-

### Shared Inbox Software: What to Look For and When to Outgrow One

## Ask AI about Intercom

-
-
-
-
-
