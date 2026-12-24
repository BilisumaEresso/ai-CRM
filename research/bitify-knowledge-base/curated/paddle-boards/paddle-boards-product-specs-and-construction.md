---
category: "paddle-boards"
document_type: "curated-research-reference"
status: "stage-a-curation"
last_updated: "2026-12-24"
sources:
  - "1 (Outdoor Tuff — OTF-8254SUP / OTF-94314SUP / OTF-10326SUP)"
  - "3 (SROKA Owner's Safety Manual 2026)"
  - "4 (COSTWAY SUP Instruction Manual)"
  - "5a (Home Depot hosted SUP Manual variant)"
  - "5b (EGGORY SUP Instruction Manual)"
  - "8 (Shopify CDN Inflatable Paddleboards Instructions Manual ENG)"
  - "9 (Badfish Inflatable Board User Manual)"
notice: "Research reference only. Manufacturer specifications below are NOT Bitify specifications."
---

# Paddle Boards: Product Specs, Construction & Materials

> **Scope & Disclaimer:** This document compiles technical reference facts from collected third-party inflatable SUP manuals for AVEN Week 3 Stage A research. **Never copy third-party dimensions, PSI limits, weight ratings, or warranties into Bitify customer answers.** Bitify's own product specs live in `knowledge_base/paddle-boards.md`.

## 1. Confirmed Source Manufacturers & Specifications

During extraction, several PDFs marked *"Brand to confirm"* in `bitify_kb_research.md` were positively identified from inside the source documents:

| Source ID | Confirmed Publisher / Brand | Model(s) / Scope | Materials & Construction | Dimensions & Max Capacity (Source-Specific) | Recommended / Max PSI (Source-Specific) |
| --- | --- | --- | --- | --- | --- |
| **1** | **Outdoor Tuff** (BAC, Miltona, MN) | OTF-8254SUP, OTF-94314SUP, OTF-10326SUP | Laminated UV-resistant PVC | OTF-8254: 8' × 25" × 4" (150 lb); OTF-94314: 9'4" × 31" × 4" (225 lb); OTF-10326: 10' × 32" × 6" (275 lb); paddle adjustable 61.5"–80" | 12–15 PSI (max 15 PSI) |
| **3** | **SROKA** | SROKA Inflatable SUPs | Inflatable drop-stitch SUP (EN/FR manual) | Model-dependent (not enumerated in safety manual) | Max **15 PSI**; long-term inflated storage **8–10 PSI** |
| **4** | **COSTWAY** | COSTWAY SUP board | Inflatable SUP | Model-dependent | Refer to board valve label (temperature fluctuation noted as ~0.06 PSI per °C) |
| **5a** | Brand not named in PDF (Home Depot CDN) | Same manual family as #4/#5b | Inflatable SUP | Model-dependent | Refer to board valve label (temperature fluctuation noted as ~0.06 PSI per °C) |
| **5b** | **EGGORY** | EGGORY SUP board | Inflatable SUP | Model-dependent | Refer to board valve label (temperature fluctuation noted as ~0.06 PSI per °C) |
| **8** | Brand not named in PDF (Shopify CDN) | Inflatable Paddleboards | Inflatable SUP | Model-dependent | Max **15 PSI** unless printed otherwise; **14 PSI** recommended normal, **12 PSI** on very hot/sunny days |
| **9** | **Badfish** | Badfish Inflatable Boards | Inflatable SUP with 3-piece aluminum paddle; fixed tri-fin, 10" fin box + side bites, or removable click-fin tri-fin | Model-dependent | Up to **17 PSI** full pressure; reduce to **12 PSI** when placed in sun/heat or on a roof rack |

## 2. Construction & Component Architecture (Industry Patterns)

Across the extracted manuals, inflatable SUPs share a consistent component set useful for structuring Bitify support documentation:

- **Board hull:** Laminated PVC / UV-resistant outer skin around an air-filled internal chamber (Outdoor Tuff #1).
- **High-pressure valve:** Recessed inflation/deflation valve with spring-loaded center pin, gasket/seal, and protective cap (SROKA #3, #4/#5a/#5b, #8, Badfish #9).
- **Hand pump with gauge:** Dual-action high-volume/low-pressure switchable pump; pressure gauge needle typically does not register until **5–7 PSI** is built up inside the board (#8).
- **Fin systems (Badfish #9):**
  1. *Fixed tri-fin* (permanently attached).
  2. *10" center fin box* (slide-in pin + baseplate + screw) with two Click Fin side bites.
  3. *Removable tri-fin* (three Click Fins with locking tab/screw).
- **3-piece adjustable paddle (Badfish #9, Outdoor Tuff #1):** Shaft sections assemble with telescoping height adjustment; blade angle faces forward on the stroke side.
- **Maintenance kit:** Valve wrench (crown wrench) and PVC patch repair kit.

## 3. Comparison With Existing Bitify Production KB

Existing production file `knowledge_base/paddle-boards.md` documents Bitify's own specs:

| Attribute | Existing Bitify KB (`knowledge_base/paddle-boards.md`) | Note vs. Research Inventory (`bitify_kb_research.md`) |
| --- | --- | --- |
| Models & max rider weight | 10'6" All-round (**150 kg**, confirmed 2026-12-24), 11' All-round (**110 kg**), 12'6" Touring (**130 kg**) | **Resolved in Stage B:** Updated `knowledge_base/paddle-boards.md` from `85 kg` to `150 kg` for `10'6"`. `11'` and `12'6"` remain unchanged pending owner review (see `docs/BITIFY-DECISIONS-REQUIRED.md`). |
| Recommended PSI | **12–15 PSI** (below 12 PSI board bends in the middle) | Matches industry range seen in #1, #3, #8; **never** borrow Badfish's 17 PSI. |
| Included accessories | 3-piece paddle (`PB-PADDLE`), dual-action pump with gauge (`PB-PUMP`), removable center fin (`PB-FIN`), coiled leash (`PB-LEASH`), valve wrench (`PB-WRENCH`), carry bag (`PB-BAG`) | Compatible with industry component structure. |
| Normal overnight loss | 1–2 PSI overnight from cooling is normal, not a leak | Consistent with temperature-pressure guidance (~0.06 PSI/°C noted in #4/#5a/#5b). |
| Warranty | 2 years board/seams/valve; 1 year paddle/pump/fin/leash | Must remain strictly Bitify's terms (see `care-storage-safety-and-warranty.md` for industry comparison). |

## 4. Known Research Gaps

- Sources **#2 (Jobe 2023)**, **#6 (inSPORTline)**, and **#7 (Weekender)** failed to download (network timeout / remote disconnect / DNS error). See `collection-report.md`.
- Detailed drop-stitch fabric denier/seam-welding specs (e.g., iRocker, ISLE, Red Paddle, Bluefin) were not covered in the initial 41-item inventory.
