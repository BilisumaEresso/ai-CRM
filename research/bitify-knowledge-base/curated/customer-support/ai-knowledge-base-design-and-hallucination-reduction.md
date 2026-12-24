---
category: "customer-support"
document_type: "curated-research-reference"
status: "stage-a-curation"
last_updated: "2026-12-24"
sources:
  - "35 (Intercom: Optimizing content for Fin)"
  - "36 (Intercom: Building a Knowledge Base, 7-step guide)"
  - "37 (Intercom: AI knowledge management workflow)"
  - "38 (Intercom: Mastering knowledge management for AI support)"
  - "39 (Intercom: Optimize your Help Center for Fin)"
  - "40 (Intercom: Fin Guidance best practices)"
  - "41 (IrisAgent: Reducing AI hallucinations in support)"
notice: "Reference-only vendor research (adaptation code X). Guides Stage B/C KB authoring and RAG design."
---

# AI Support: Knowledge Base Design & Hallucination Reduction

> **Source Attribution:** Paraphrased from **Intercom Help Center & Learning Center (#35–#40)** and **IrisAgent (#41)**. These principles guide AVEN's Stage B knowledge-base authoring and future RAG architecture (not implemented in Stage A).

## 1. Content Structure for AI Retrieval (#35, #36, #37, #39)

1. **One task or topic per article:** Keep articles focused and atomic rather than dumping unrelated policies into one giant page.
2. **Answer first:** State the core policy, decision, or fix in the opening sentences before adding edge cases or background.
3. **Self-contained sections:** Every heading/section should make sense on its own when retrieved as an isolated chunk (avoid dangling references like *"as mentioned above"* or *"see previous step"*).
4. **Customer-phrased headings:** Mirror how real buyers ask questions (e.g., *"Why is my paddle board losing air overnight?"* rather than *"Thermal pressure variance"*).
5. **Scannable formatting:** Use short paragraphs, bullet lists, numbered steps, and Markdown tables instead of dense walls of text or image-only diagrams (text in images/PDF screenshots is often invisible to retrieval).
6. **Consistent naming & terminology:** Use one canonical name per product, part, and policy across the entire KB.

## 2. Clarity & Unambiguous Rules (#38, #40)

- **State scope and exceptions explicitly:** Specify *which* product, region, or order type a rule applies to (e.g., *"Applies to replacement parts shipped from Bitify's warehouse; does not apply to primary Amazon orders"*).
- **Avoid conflicting guidance:** Audit old and new articles regularly; two contradictory return windows or warranty periods guarantee inconsistent AI answers.
- **Explicit source-priority rules ("Guidance" pattern — #40):** Define clear rules for when the AI must rely on a specific authoritative document, when it must gather missing inputs before answering, and when it must hand off instead of guessing.
- **No hidden assumptions:** Spell out approval thresholds, mandatory info fields, and disallowed promises directly in plain text.

## 3. Reducing Hallucinations in Support AI (#41)

Key operational safeguards highlighted across the literature:

1. **Grounding & strict KB hygiene:** Remove outdated, duplicate, or draft/research documents from the production retrieval index. (Keep `research/bitify-knowledge-base/` strictly separated from production `knowledge_base/`.)
2. **Confidence-based escalation:** When retrieval relevance or answer certainty drops below a safe threshold, escalate cleanly to a human rather than fabricating a policy, date, or specification.
3. **Clear refusal boundaries:** Instruct the assistant never to invent prices, specs, shipment dates, or warranty exceptions absent from verified sources.
4. **Continuous feedback loop:** Review unresolved queries, escalations, and downvoted replies regularly to identify missing KB articles and close content gaps.
5. **Structured evaluation:** Test changes against golden customer questions (note: AVEN already maintains `evals/golden_emails.py` and evaluators for this purpose).
