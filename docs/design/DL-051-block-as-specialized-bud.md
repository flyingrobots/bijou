---
id: DL-051
title: "Block as specialized Bud: Bijou vocabulary in the Scene Hexagon"
summary: "Preserve Bijou Block and Component as product vocabulary; use Bud for portable semantic composition. Specialization is a contract correspondence, not universal inheritance, automatic portability, or an API rename."
type: decision
visibility: public
status: accepted
stage: accepted
revision: "Editor's Edition"
ratification: owner-adoption-pending
created: 2026-12-11T17:50:00-08:00
updated: 2026-12-11T17:57:00-08:00
related:
  - ./DL-050-bijou-scene-hexagon-role.md
  - ../adrs/ACCEPT-DL-051-block-as-specialized-bud.md
  - ../adrs/ACCEPT-DL-050-bijou-scene-hexagon-role.md
  - ../topics/design-vocabulary.md
  - https://github.com/flyingrobots/wesley-ui/blob/main/GLOSSARY.md
  - https://github.com/flyingrobots/wesley-ui/blob/main/docs/adr/RFC-wesley-ui-scene-hexagon.md
  - flyingrobots/bijou#531
  - flyingrobots/wesley-ui#7
---

# DL-051: Block as specialized Bud

**Sponsored decision:** Preserve Bijou's product vocabulary while establishing a precise semantic correspondence with WUI's portable vocabulary.

## Table of contents

- [Executive summary](#executive-summary)
- [Summary](#summary)
- [Motivation](#motivation)
- [Goals and non-goals](#goals-and-non-goals)
- [Proposed design](#proposed-design)
- [Alternatives and trade-offs](#alternatives-and-trade-offs)
- [Impact and risks](#impact-and-risks)
- [Validation strategy](#validation-strategy)
- [Rollout and reversibility](#rollout-and-reversibility)
- [Open questions](#open-questions)
- [Prior art and references](#prior-art-and-references)
- [Appendices](#appendices)

Acceptance record: [ACCEPT-DL-051](../adrs/ACCEPT-DL-051-block-as-specialized-bud.md).

## Executive summary

Accept **Option A: Bud at the portable boundary; Block in Bijou's product domain**. A Bijou Block is a specialized Bud in the semantic model. An instance may participate in a portable Scene when its applicable profile supplies a valid representation of the required product facts. The local definition, implementation, and realized Surface are not thereby the same artifact as the portable semantic node.

This preserves `defineBlock`, Standard Blocks, and Component terminology. It creates neither a universal Block superclass nor an automatic claim that every existing Block has an interoperable representation. [DL-050](./DL-050-bijou-scene-hexagon-role.md) governs ownership and migration; this record governs naming and semantic correspondence.

| Option | Disposition | Consequence |
| --- | --- | --- |
| A. Block as specialized Bud | Accept | Product identity retained; shared vocabulary at the portable edge. |
| B. Rename every Block to Bud | Reject | Unnecessary API and teaching churn; conflates product and portable contracts. |
| C. Use Block for every portable node | Reject | Conflicts with WUI vocabulary and subordinates independent adapters to Bijou. |

_Table 1. Specialization is a semantic relationship, not a rename program._

## Summary

**A Bud declares what it is, not what it looks like when it blooms.** The [WUI glossary](https://github.com/flyingrobots/wesley-ui/blob/main/GLOSSARY.md) owns that portable vocabulary; Bijou's design vocabulary owns its product terms. The relationship between them preserves identity and meaning without forcing the same implementation or representation everywhere.

## Motivation

Bijou's Blocks carry product-specific semantics, data contracts, slots, stories and mode facts. WUI's Bud is the general semantic compositional unit, opaque or open relative to an observation boundary. Those are related concepts, not interchangeable wire types or APIs.

Without an explicit mapping, an agent might infer that every Block must become a Bud-named TypeScript export, every Component is prohibited from having a portable semantic counterpart, or every other adapter must implement `defineBlock`. All three inferences confuse vocabulary with architecture.

## Goals and non-goals

### Goals

- Keep Bijou's Block and Component names where their product meanings apply.
- Use Bud, Scene IR, Bloom and Garden consistently at the portable boundary.
- Define the semantic correspondence and its capability limits without requiring new code or types.
- Teach the distinction consistently in design, migration and agent guidance.

### Non-goals

- Rename `defineBlock`, Standard Blocks, existing API identifiers, localization keys or artifact schemas.
- Prescribe a universal superclass, a generic Bud wire format, or automatic export for all Blocks.
- Replace DL-050 ownership, DL-038 invocation, or the WUI glossary.
- Define Garden/Cultivar distribution formats, shadcn export or new presentation modes.
- Claim all target Blooms are identical or supported.

## Proposed design

### Normative vocabulary

| When you mean | Prefer | Do not imply |
| --- | --- | --- |
| Bijou product unit, definition or contract | Bijou Block / Block | Every portable Bud is a Bijou Block. |
| Portable semantic compositional unit | Bud | A Bud is necessarily a leaf, UI helper, or runtime class. |
| Versioned composition of authored semantic nodes | Scene IR (`ui-scene-ir/1` initially) | Every scene root is a `bijou-block/1` artifact. |
| Target-specific realization of a Bud | Bloom | Rendering and host interaction are universally supported. |
| Operation under `LoweringSettings` | Lower / lowering | Lowering edits canonical authored Scene IR. |
| Catalog of distributable semantic Bud contracts | Garden | Bijou's component library is the shared registry. |
| Bijou rendering helper (`alert()`, `table()`) | Component | A helper invocation is itself a portable semantic declaration. |
| Versioned Bijou artifact profile | `bijou-block/1` | The artifact must be renamed to match a glossary noun. |

_Table 2. Prefer terms according to the layer and contract being described; ordinary target-specific rendering language remains valid._

### Semantic specialization law

1. Bijou Block is a specialization of the Bud concept; a portable Block instance must satisfy the applicable pinned profile and preserve the required authored identity, domain kind, properties, composition and semantic obligations.
2. A local Block definition or instance may exist without an admitted portable projection; absence of such a projection is not a defect in a local-only API or permission to invent one.
3. Not every Bud is a Bijou Block; other products declare their own domain contracts and adapters may refuse unsupported kinds or requirements.
4. Semantic specialization does not require TypeScript inheritance, a `Bud` superclass, a common runtime object shape or lossless conversion of executable product behavior.
5. A Component is a Bijou rendering helper, not automatically an authored Bud or a Block; a separately declared Bud may lower through a Component, and a helper may implement composite presentation structure without changing its layer.
6. Atomicity is relative to an observation boundary; no intrinsic leaf/container taxonomy may be inferred from the words Block, Bud or Component.
7. Lowering produces a Bloom with explicit origin correspondence; it does not mutate the canonical scene or create additional action authority, and unsupported required facts must be refused rather than silently dropped.
8. Brick is a legacy WUI alias; prefer Bud in new portable prose and preserve historical citations and unrelated existing identifiers.

```mermaid
flowchart TB
  D["Bijou Block definition / product contract"] --> I["Authored Block instance"]
  P["Pinned portable profile"] --> V{"Admitted semantic projection?"}
  I --> V
  V -->|"Yes"| B["Bud in portable Scene IR"]
  V -->|"No"| L["Local-only Block path or typed refusal at portable boundary"]
  B --> X["Bijou lower with settings"]
  B --> O["Other capable adapter"]
  I --> N["Local Bijou lowering"]
  C["Bijou Components"] --> X
  C --> N
  X --> H["Bijou Bloom / host output"]
  N --> H
```

_Figure 1. Semantic projection, not class inheritance: product APIs and rendering helpers remain distinct from admitted portable authored facts._

Local Blocks may stop at refusal or a local-only path; portability is earned under a pinned profile, not assumed from the word Block.

### Relative atomicity and identity

```mermaid
flowchart LR
  S["Authored Bud: button"] --> C["Compact Bloom"]
  S --> T["Expanded Bloom"]
  T --> B["Chrome"]
  T --> L["Label"]
  T --> F["Focus presentation"]
  C -.->|"Origin"| S
  B -.->|"Origin"| S
  L -.->|"Origin"| S
  F -.->|"Origin"| S
```

_Figure 2. An opaque authored unit can realize a tree; presentation node identities do not replace authored identity. The button is illustrative, not a new wire kind or API._

A Block may represent a single unit to a parent and expose a composition at another boundary. The product profile specifies which composition is authored semantic content; target-only structure belongs to the Bloom. The identity and expansion ADR, not the vocabulary table, determines the projection and digest laws. Relative atomicity therefore stays an observation, not a fixed taxonomy of leaf versus container kinds.

### Teaching rules

| Surface | Rule |
| --- | --- |
| Bijou design vocabulary | Retain Block and Component definitions; add a short cross-link to DL-050/051 and WUI glossary. |
| Bijou skill / agent guidance | Teach `defineBlock` and Standard Blocks as product APIs; teach Bud, Bloom and Scene IR at the portable boundary. |
| Migration issues and RFCs | Name the product profile or `bijou-block/1` when the product artifact is meant; use Bud when the portable unit is meant. |
| Dogfood UI, translated copy and identifiers | Leave existing names and localization intact; any user-facing terminology change is a separate reviewed decision. |
| WUI glossary | Remains the source of truth for portable terms; Bijou links to it rather than maintaining a competing definition. |

_Table 3. Vocabulary adoption changes explanation, not behavior or identifier compatibility._

### Requirements

| ID | Requirement | Acceptance signal |
| --- | --- | --- |
| R1 | Specialized Bud is a semantic relationship, not universal inheritance. | No required new superclass, alias or mass-rename issue follows from acceptance. |
| R2 | A portable projection is earned under a profile. | Teaching and future migration documents distinguish local Blocks, portable instances and target Blooms; unsupported facts are not fabricated. |
| R3 | Product names remain first-class. | Design vocabulary retains Block and Component; `defineBlock`, Standard Blocks and copy remain unchanged by this decision. |
| R4 | Portable vocabulary has one owner. | Cross-links cite WUI glossary; no competing universal definitions. |
| R5 | Agent guidance respects adapter sovereignty. | Skill updates cite DL-050/051 and explicitly reject mandatory cross-product `defineBlock` usage. |

_Table 4. Documentation acceptance checks; future conformance evidence belongs to DL-050._

## Alternatives and trade-offs

Option A deliberately carries two words because two concepts exist. Option B optimizes glossary uniformity at the cost of API stability and product meaning. Option C preserves local habit at the cost of interoperability. The additional vocabulary is cheaper than imposing an incorrect shared abstraction on the ecosystem.

## Impact and risks

| Risk | Control |
| --- | --- |
| Every Block is assumed already portable. | Require explicit admitted profile projection; preserve the local-only path. |
| Relative atomicity becomes a fixed leaf/container classification. | Distinguish authored composition, observation boundary and derived presentation. |
| Agents rename or introduce universal classes. | Teach semantic correspondence, no API churn, no inheritance mandate. |
| Two glossaries drift. | Link to the WUI vocabulary owner; use the Bijou glossary for product meaning. |

_Table 5. Vocabulary mistakes that would have architectural consequences._

## Validation strategy

Review DL-050 and DL-051 together. Check that the definitions and diagrams distinguish authored semantic units from derived representations and do not imply all Blocks already have portable projections. Once authorized, the documentation follow-up should add the glossary cross-links and agent teaching rules while preserving existing public names and product definitions. Negative checks should confirm that acceptance has not become a mass rename, a superclass requirement, or an implicit compatibility claim. Actual projection support is verified later under DL-050 and the WUI conformance ADR.

## Rollout and reversibility

Accept DL-050 and DL-051 as a docs-only decision pair. Follow with an authorized vocabulary cross-link and skill update; leave source identifiers, i18n keys, public API aliases and artifact versions unchanged. Local-only Blocks do not need to be converted to satisfy this record. A future proposal to replace product vocabulary, introduce a public Bud alias, or make projection mandatory requires a separate reviewed product decision.

## Open questions

| ID | Deferred question | Resolution boundary |
| --- | --- | --- |
| Q1 | Translation of Bud and Bloom in localized documentation. | DL-035 and explicit localization review. |
| Q2 | Any public `Bud` TypeScript alias. | Separate product API decision; default is no alias. |
| Q3 | How the Components Library presents portable Scenes. | Design-system documentation pass once WUI packaging and actual support are known. |

_Table 6. Deferred teaching and API questions do not reopen the specialization law._

## Prior art and references

- [DL-050: Bijou's role in the Scene Hexagon](./DL-050-bijou-scene-hexagon-role.md)
- [Bijou design vocabulary](../topics/design-vocabulary.md)
- [DL-035: Translation glossary](./DL-035-translation-glossary.md)
- [WUI glossary](https://github.com/flyingrobots/wesley-ui/blob/main/GLOSSARY.md)
- [WUI Bloomin' Onion RFC](https://github.com/flyingrobots/wesley-ui/blob/main/docs/adr/RFC-wesley-ui-scene-hexagon.md)
- [WUI identity and expansion ADR](https://github.com/flyingrobots/wesley-ui/blob/main/docs/adr/ADR-wesley-ui-identity-and-expansion.md)
- [WUI evidence and conformance ADR](https://github.com/flyingrobots/wesley-ui/blob/main/docs/adr/ADR-wesley-ui-evidence-and-conformance.md)
- DX-031 and DX-042–046 (Bijou archived design corpus); [Bijou #531](https://github.com/flyingrobots/bijou/issues/531).
- [ACCEPT-DL-051](../adrs/ACCEPT-DL-051-block-as-specialized-bud.md); [ACCEPT-DL-050](../adrs/ACCEPT-DL-050-bijou-scene-hexagon-role.md).

_UI is a garden. Bijou need not rename its flowers to participate._

## Appendices

### Colophon

This Editor's Edition was revised on 2026-12-11 for Bijou vocabulary correspondence with the Scene Hexagon, placed under `docs/design/` with companion acceptance under `docs/adrs/ACCEPT-DL-051-block-as-specialized-bud.md`, formatted to `MARKDOWN.md` and `DOCUMENTATION_STANDARDS.md`, verified with `wide-md --check` and Mermaid CLI render of its diagrams, and awaits owner adoption (`ratification: owner-adoption-pending`). Agent-written installation of the reviewed text; not yet human-reviewed as repository ratification.
