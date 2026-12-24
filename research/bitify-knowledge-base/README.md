# Bitify Knowledge Base Research Collection (AVEN Week 3 — Stage A)

This directory contains the **Stage A research collection** for preparing AVEN's Bitify demonstration store knowledge base. It is strictly separated from the production knowledge base in `knowledge_base/` and is **not** indexed for RAG or served to customers.

## Directory Structure

```text
research/bitify-knowledge-base/
├── source-documents/          # Raw downloaded original PDFs and HTML files (34 files)
│   ├── paddle-boards/
│   ├── shelves/
│   ├── ecommerce/
│   ├── customer-support/
│   └── operations/
│
├── extracted/                 # Converted Markdown with YAML attribution frontmatter (34 files)
│   ├── paddle-boards/
│   ├── shelves/
│   ├── ecommerce/
│   ├── customer-support/
│   └── operations/
│
├── curated/                   # Cleaned, de-duplicated research/reference syntheses (10 files)
│   ├── paddle-boards/
│   ├── shelves/
│   ├── ecommerce/
│   ├── customer-support/
│   └── operations/
│
├── source-manifest.md         # Full inventory of all 42 URLs, statuses, hashes & attribution
├── collection-report.md       # Summary metrics, failed URLs, brand confirmations & gaps
└── README.md                  # This file
```

## Key Documents

- [source-manifest.md](source-manifest.md) — Complete table of all 42 research URLs, HTTP status, word counts, verified publishers, and links to raw and extracted files.
- [collection-report.md](collection-report.md) — Collection outcomes (34 downloaded/extracted, 8 failed), audit of existing `knowledge_base/`, flagged `150 kg` vs `85 kg` discrepancy, and Stage B research gaps.

### Curated Reference Files

- **Paddle boards** (`curated/paddle-boards/`)
  - [paddle-boards-product-specs-and-construction.md](curated/paddle-boards/paddle-boards-product-specs-and-construction.md)
  - [paddle-boards-inflation-valves-and-leak-troubleshooting.md](curated/paddle-boards/paddle-boards-inflation-valves-and-leak-troubleshooting.md)
  - [paddle-boards-care-storage-safety-and-warranty.md](curated/paddle-boards/paddle-boards-care-storage-safety-and-warranty.md)
- **Shelves** (`curated/shelves/`)
  - [shelves-assembly-wall-compatibility-and-load-limits.md](curated/shelves/shelves-assembly-wall-compatibility-and-load-limits.md)
  - [shelves-safety-care-and-warranty.md](curated/shelves/shelves-safety-care-and-warranty.md)
- **Ecommerce** (`curated/ecommerce/`)
  - [returns-cancellations-and-refunds.md](curated/ecommerce/returns-cancellations-and-refunds.md)
  - [delivery-delays-non-delivery-and-disputes.md](curated/ecommerce/delivery-delays-non-delivery-and-disputes.md)
- **Operations** (`curated/operations/`)
  - [shipping-zones-methods-and-fulfillment-ops.md](curated/operations/shipping-zones-methods-and-fulfillment-ops.md)
- **Customer support & AI KB design** (`curated/customer-support/`)
  - [escalation-triage-and-macro-templates.md](curated/customer-support/escalation-triage-and-macro-templates.md)
  - [ai-knowledge-base-design-and-hallucination-reduction.md](curated/customer-support/ai-knowledge-base-design-and-hallucination-reduction.md)

## Rules & Attribution

- **Do not treat external specs or policies as Bitify policy.** Bitify's authoritative production policies live in `knowledge_base/`.
- **Do not copy proprietary manuals verbatim** into production docs; rewrite in Bitify's voice and keep manufacturer attribution in internal references.
- **No RAG/embeddings yet:** Chunking, embeddings, vector storage, and retrieval are intentionally deferred to later Week 3 stages.
