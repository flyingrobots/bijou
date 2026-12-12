---
id: DL-050
title: "Bijou's role in the Wesley-UI portable Scene Hexagon"
summary: "Bijou owns Block meaning and target lowering; WUI owns portable compilation. Preserve DL-038 and retire the bundled SDL parser only after independently verified conformance and explicit migration authorization."
type: decision
visibility: public
status: accepted
stage: accepted
revision: "Editor's Edition"
ratification: owner-adoption-pending
created: 2026-12-11T17:45:00-08:00
updated: 2026-12-11T17:57:00-08:00
related:
  - flyingrobots/bijou#531
  - flyingrobots/bijou#302
  - ./DL-038-wesley-boundary.md
  - ./DL-051-block-as-specialized-bud.md
  - ../adrs/ACCEPT-DL-050-bijou-scene-hexagon-role.md
  - ../adrs/ACCEPT-DL-051-block-as-specialized-bud.md
  - https://github.com/flyingrobots/wesley-ui/blob/main/docs/adr/RFC-wesley-ui-scene-hexagon.md
  - https://github.com/flyingrobots/wesley-ui/blob/main/docs/adr/ADR-wesley-ui-compiler-boundary.md
  - flyingrobots/wesley-ui#7
  - flyingrobots/wesley-ui#11
---

# DL-050: Bijou's role in the Wesley-UI portable Scene Hexagon

**Sponsored decision:** Accept Bijou as a product adapter of the WUI Scene Hexagon, not its shared compiler or compulsory runtime.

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

Acceptance record: [ACCEPT-DL-050](../adrs/ACCEPT-DL-050-bijou-scene-hexagon-role.md).

## Executive summary

Accept **Option A: Bijou as an independent adapter**. Wesley-UI (WUI) owns the logical compile boundary; Bijou owns its product laws, Block APIs, TEA, Surface and target Blooms (lowerings). A conforming Bijou Block participates in a portable Scene as a specialized Bud without imposing Bijou's runtime on another product. [DL-051](./DL-051-block-as-specialized-bud.md) establishes that vocabulary.

Ratification decides the destination, not the date of arrival. The existing parser remains the migration oracle until conformance is demonstrated and retirement is separately authorized. This record neither replaces the DL-038 invocation contract nor permits an incompatible change to `bijou-block/1` or `ui-scene-ir/1`.

| Option | Disposition | Consequence |
| --- | --- | --- |
| A. Independent Bijou adapter; WUI owns compile | Accept | Shared portable contract; product sovereignty; evidence-gated migration. |
| B. Bijou parser as permanent shared compiler | Reject | Retains duplicate SDL extraction and makes Bijou's dialect compulsory. |
| C. Universal `defineBlock` and Bijou runtime | Reject | Collapses product semantics and violates the hexagon. |

_Table 1. Architectural choice; the current parser is an oracle during migration, not an approved permanent alternative._

## Summary

The landed DX-044–046 proofs establish a constrained GraphQL authoring path through `bijou-block/1`, `ui-scene-ir/1`, terminal Surface and debug evidence. They are an asset to preserve, not a reason to promote the temporary `graphql-bijou-block` frontend into the compiler for the ecosystem. WUI consolidates semantic compilation while products independently interpret their domain contracts and lower admitted scenes. [DL-038](./DL-038-wesley-boundary.md) remains binding for Bijou's Wesley integration until explicitly superseded.

## Motivation

Bijou currently has two distinct concerns: a product Block system (`defineBlock`, slots, stories and mode facts) and an SDL-to-artifact frontend. Other Wesley consumers, including the page-contract precedent cited in the draft, already use Wesley for SDL lowering. Multiple extractions can disagree without detection; #531 addresses this problem.

Consolidating extraction does not require consolidating runtime behavior. Moving every product onto `BlockDefinition`, or every compiler invocation into Bijou core, would trade one defect for a compulsory framework. The hexagon exists to prevent that outcome.

## Goals and non-goals

### Goals

- Establish one logical portable compiler authority and independent product lowering authority.
- Preserve `defineBlock`, Standard Blocks, TEA, Surface and existing output-mode contracts.
- Preserve compatibility evidence from DX-044–046 and require an independent endpoint witness before cutover.
- Make the migration, dependency and refusal boundaries explicit for maintainers and agents.

### Non-goals

- Specify WUI packaging, Garden wire formats, Cultivars or shadcn export.
- Force existing TypeScript-authored Blocks through SDL or rename public product identifiers.
- Require identical pixels, cells, or feature sets across endpoints.
- Change any existing artifact encoding, digest, Wesley pin or CLI boundary by implication.
- Authorize implementation, merge, release, or parser removal merely by accepting this document.

## Proposed design

### Ownership law

| Owner | Owns | Does not acquire |
| --- | --- | --- |
| Wesley / WUI | SDL extraction through Wesley, pinned profile application, common validation, canonical portable artifact emission. | Product runtime, presentation, focus, effects or action authority. |
| Bijou | Bijou-owned domain laws and profile declarations, Block APIs, pure product artifact mapping as required by DL-038, TEA, Surface and Bijou Blooms. | Permanent independent SDL extraction or ownership of other products' domain meanings. |
| Other adapters | Their own domain contracts, capabilities, lowering and endpoint evidence. | A requirement to adopt Bijou runtime or `BlockDefinition`. |
| Bunny | Shared deterministic math for applicable consumers. | UI semantics, product authority. |
| VISOR | Cross-repository evidence coordination. | Implementation or runtime authority. |

_Table 2. Compiler authority validates declared law; it does not own all law._

```mermaid
flowchart LR
  SDL["GraphQL / UI SDL"] --> W["WUI compile via Wesley"]
  P["Pinned product profile"] --> W
  W --> S["Portable Scene IR"]
  W -.-> B["Bijou product artifact, when emitted"]
  B --> BP["Bijou product consumption"]
  S --> BL["Bijou Bloom"]
  BP --> BL
  DB["defineBlock product API"] --> BL
  S --> G["Independent Geordi Bloom"]
  S --> O["Other admitted adapters"]
  BL --> H["Surface / web / pipe / accessible modes"]
```

_Figure 1. Conceptual artifact flow, not package imports or a promise that all scene features are supported; the Bijou artifact edge is governed by the versioned profile and DL-038._

Compile authority and product Bloom stay separable; the diagram is a destination shape, not a claim that every edge already ships.

### DL-038 remains binding

DL-038 defines an exact Wesley CLI pin (`0.3.0-alpha.3` in the inspected record), a separate Node/build-side process, L1 IR `version: "1.0.0"`, a pure core emitter to `bijou-block/1`, typed failures, distinct source and semantic digests, compiler provenance and no fallback to the TypeScript parser. Follow that record, including any later explicitly reviewed pin revision. Core remains free of subprocess and native compiler dependencies.

The WUI architecture does not determine the physical packaging of the final compile edge. A future WUI emitter may replace the Bijou emitter or emit Scene IR directly only after a bounded design reconciles that change with DL-038, the frozen artifact contracts and their consumers. Until then, the required pure Bijou emitter is not optional. A temporary pure emitter is not a second SDL parser: it consumes validated Wesley IR and maps product facts under a named, versioned contract.

```mermaid
flowchart TB
  A["Authoring / build"] --> C["Pinned Wesley CLI; DL-038"]
  C --> L["Validated L1 IR and semantic digest"]
  L --> E["Pure Bijou emitter"]
  E --> B["bijou-block/1"]
  B --> S["ui-scene-ir/1"]
  S --> R["Bijou runtime lowering"]
  X["Failure: typed refusal"]
  C -.-> X
  L -.-> X
  E -.-> X
```

_Figure 2. Existing DL-038 implementation contract for #531; the target ownership diagram above does not silently replace this interface._

Until an explicit reconciliation supersedes it, every #531 path must still satisfy this DL-038 contract.

### Dependency and refusal laws

1. Runtime consumers depend on versioned portable contracts or generated DTOs, not on linking a compiler into the render loop.
2. WUI must not import Bijou runtime to discover Block meaning; Bijou-owned laws reach compilation through pinned profile inputs and explicitly contracted validation hooks.
3. Bijou is not a compulsory transit dependency for other adapters; independently justified product integrations remain permissible without changing this law.
4. A Bloom must preflight capabilities, effective settings and required semantic obligations; unsupported required behavior produces a typed refusal rather than an apparently successful degraded result.
5. A declaration of an action is not authority to execute it; static or agent-legible evidence is not proof of live dispatch.
6. Expansion preserves authored identity and accounts for derived nodes and residuals under the WUI identity and evidence ADRs; presentation settings do not rewrite canonical scene content.
7. Garden resolution is a source of pinned semantic inputs, not an ambient runtime service or reason to make the Bijou component library the ecosystem registry.

### Requirements

| ID | Requirement | Acceptance signal |
| --- | --- | --- |
| R1 | Bijou is an independent adapter. | Adoption and teaching records cite DL-050; forbidden compulsory runtime dependencies absent from the proposed migration. |
| R2 | Product API is preserved. | Existing `defineBlock` and Standard Block workflows remain supported without an SDL mandate; any breaking API change follows its own reviewed contract. |
| R3 | DL-038 remains binding. | Exact pin, process isolation, L1 validation, pure emitter, provenance, and typed refusal gates pass; any superseding decision is explicit. |
| R4 | Existing wire law is preserved. | Frozen canonical encodings and digests compared under reviewed versioned contracts; no unversioned compatibility drift. |
| R5 | Migration is earned. | Compile parity, independent endpoint witness, negative tests, release/replay compatibility, and tested rollback reviewed before cutover authorization. |
| R6 | No production fallback. | Missing or invalid compiler input fails according to DL-038; shadow execution is conformance-only. |
| R7 | Domain sovereignty is preserved. | Profiles carry product law without universal Block inheritance or mandatory cross-product runtimes. |

_Table 3. Requirements are not claims that implementation evidence already exists._

## Alternatives and trade-offs

Option A requires coordinating profile ownership, packaging and a real comparison harness. That cost is justified by a single SDL authority without runtime monoculture. Option B preserves familiar authoring but perpetuates independent extraction. Option C offers superficial consistency while erasing domain boundaries. Neither rejected alternative may be reintroduced as a shortcut to compatibility.

## Impact and risks

| Risk | Control |
| --- | --- |
| Premature cutover or regenerated goldens hide drift. | Freeze DX-044–046 corpus and comparators before comparing; retain discrepancies and review them. |
| WUI becomes a second extraction or hidden runtime dependency. | Test dependency direction and preserve DL-038 process contract. |
| Structural equality is mistaken for output equality or live effects. | Compare scoped claims; distinguish compile, structural, Bloom and observed host evidence. |
| "Specialized Bud" triggers mass rename or universal superclass. | Apply DL-051's semantic correspondence, not a type-system mandate. |
| Product profile and common IR rules drift. | Pin profile versions/digests; reject unsupported or invalid contract inputs. |

_Table 4. Main adoption hazards and controls._

## Validation strategy

Freeze the existing DX-044–046 source, artifact, scene, source-map, debug and receipt corpus at identified Git coordinates; record the legacy parser and Wesley/WUI/profile versions and the relevant comparison law before running tests. The source record identifies WUI #7–#14 and Bijou #531 as coordinating trackers; issue closure by itself is not evidence of satisfying a gate.

| Gate | Evidence required before cutover |
| --- | --- |
| Inventory and compatibility freeze | Existing wire fields, encoding, digest and compatibility promises identified; any migration delta explicitly approved and versioned where required. |
| Dual compile | Identical frozen inputs; legacy and proposed paths compared at promised byte/hash boundaries and for required product/scene/debug facts. |
| Refusals and projection | Malformed/unsupported input, duplicate IDs, dangling references, profile and capability failures, invalid settings, expansion/origin coverage and budget cases; no silent omission of required facts. |
| Independent endpoint | A distinct product lowerer, not a wrapper of Bijou's lowering, consumes the same canonical Scene IR and supplies evidence of required structural correspondence. |
| Authority and provenance | Actions remain declarations until host admission; DL-038 provenance and digest separation preserved; receipts assert only observed or established claims. |
| Release and replay | Reviewed consumer compatibility, API migration and changelog, plus a demonstrated rollback before retirement. |
| Owner authorization | Evidence packet reviewed; explicit permission to switch and, separately, retire the old frontend. |

_Table 5. Compile parity and endpoint independence are distinct gates; neither substitutes for the other._

A semantic comparator is admissible only when its version, equivalence relation and permitted differences are reviewed in advance; it cannot waive a promised byte or digest invariant. Unlike target outputs are not compared for byte equality. Any change to the frozen corpus, required comparison, or claimed support must be visible in review.

## Rollout and reversibility

```mermaid
flowchart TD
  A["Accept DL-050 and DL-051"] --> I["Inventory and freeze compatibility"]
  I --> P["Pinned profile and DL-038 path"]
  P --> D["Dual-compile comparison"]
  P --> E["Independent endpoint witness"]
  D --> G["Review all evidence gates"]
  E --> G
  G -->|"Gate fails"| P
  G -->|"All gates pass"| U["Owner authorizes cutover"]
  U --> C["Switch without fallback"]
  C --> T["Verify release and replay; rollback remains available"]
  T --> R["Owner authorizes parser retirement"]
```

_Figure 3. Preparatory work can be staged without enabling the new production path; acceptance of the RFC is not acceptance of any migration gate._

Until cutover, the legacy implementation remains the production path and the comparison oracle; shadow comparison does not select a fallback based on error. A rollback is an explicit reviewed release or configuration reversal, never a per-request fallback. Once the parser is retired, reintroducing independent SDL extraction requires a new decision. Preserve archived evidence and the identified oracle coordinate even after code removal.

Documentation follow-ups may update design vocabulary and the agent skill after adoption; implementation, #531 cutover, and releases remain separate authorized work. The rollout figure therefore ends in owner authorization, not in automatic retirement.

## Open questions

| ID | Deferred question | Resolution boundary |
| --- | --- | --- |
| Q1 | Final WUI distribution and whether the pure Bijou emitter is later replaced. | Reviewed packaging/profile law and explicit DL-038 reconciliation; current emitter requirement stands. |
| Q2 | Exact independent endpoint specimen and comparison law. | WUI evidence work and reviewed conformance packet before cutover. |
| Q3 | How much Standard Block authoring adopts SDL. | Bijou product roadmap; no architectural mandate. |

_Table 6. Open implementation choices do not reopen the adopted ownership law._

## Prior art and references

- [DL-038: Wesley version floor and invocation boundary](./DL-038-wesley-boundary.md)
- [DL-051: Block as specialized Bud](./DL-051-block-as-specialized-bud.md)
- [WUI Bloomin' Onion RFC](https://github.com/flyingrobots/wesley-ui/blob/main/docs/adr/RFC-wesley-ui-scene-hexagon.md)
- [WUI compiler boundary ADR](https://github.com/flyingrobots/wesley-ui/blob/main/docs/adr/ADR-wesley-ui-compiler-boundary.md)
- [WUI identity and expansion ADR](https://github.com/flyingrobots/wesley-ui/blob/main/docs/adr/ADR-wesley-ui-identity-and-expansion.md)
- [WUI evidence and conformance ADR](https://github.com/flyingrobots/wesley-ui/blob/main/docs/adr/ADR-wesley-ui-evidence-and-conformance.md)
- [WUI Bud Garden ADR](https://github.com/flyingrobots/wesley-ui/blob/main/docs/adr/ADR-wesley-ui-bud-garden.md)
- [WUI glossary](https://github.com/flyingrobots/wesley-ui/blob/main/GLOSSARY.md)
- [Bijou #531](https://github.com/flyingrobots/bijou/issues/531); [#302](https://github.com/flyingrobots/bijou/issues/302); [WUI #7](https://github.com/flyingrobots/wesley-ui/issues/7); [#11](https://github.com/flyingrobots/wesley-ui/issues/11).
- DX-042/043 and landed DX-044–046 (Bijou archived design corpus).
- [ACCEPT-DL-050](../adrs/ACCEPT-DL-050-bijou-scene-hexagon-role.md); [ACCEPT-DL-051](../adrs/ACCEPT-DL-051-block-as-specialized-bud.md).

_Editorial note: The WUI compiler and evidence ADRs inspected during this revision carry accepted-form status and owner-adoption-pending metadata. This record adopts the specified law for Bijou when ratified; it does not infer cross-repository owner ratification, current issue completion, or passing implementation gates._

## Appendices

### Colophon

This Editor's Edition was revised on 2026-12-11 for Bijou adoption of the Scene Hexagon, placed under `docs/design/` with companion acceptance under `docs/adrs/ACCEPT-DL-050-bijou-scene-hexagon-role.md`, formatted to `MARKDOWN.md` and `DOCUMENTATION_STANDARDS.md`, verified with `wide-md --check` and Mermaid CLI render of its diagrams, and awaits owner adoption (`ratification: owner-adoption-pending`). Agent-written installation of the reviewed text; not yet human-reviewed as repository ratification.
