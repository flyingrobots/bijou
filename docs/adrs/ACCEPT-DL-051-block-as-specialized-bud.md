---
title: "Acceptance of DL-051: Block as specialized Bud"
summary: "Accepts Option A of DL-051: Bijou Block is a specialized Bud; product vocabulary and APIs stay; specialization is correspondence, not inheritance or a mass rename."
type: decision
visibility: public
status: accepted
scope: vocabulary-and-semantic-correspondence-only
ratification: owner-adoption-pending
created: 2026-12-11T17:57:00-08:00
updated: 2026-12-11T17:57:00-08:00
related:
  - ../design/DL-051-block-as-specialized-bud.md
  - ../design/DL-050-bijou-scene-hexagon-role.md
  - ./ACCEPT-DL-050-bijou-scene-hexagon-role.md
  - https://github.com/flyingrobots/wesley-ui/blob/main/GLOSSARY.md
---

# Accepting RFC: DL-051 — Block as specialized Bud

**Disposition: Accept Option A of the [DL-051 Editor's Edition](../design/DL-051-block-as-specialized-bud.md), together with the companion acceptance of [DL-050](./ACCEPT-DL-050-bijou-scene-hexagon-role.md).** This record is written in accepting form for owner adoption; it is not a claim that repository ratification or any documentation or API change has occurred.

## Decision

Bijou Block is a specialized Bud in the semantic model. Bijou retains the product vocabulary and product contracts that give Blocks their meaning. WUI retains the vocabulary of portable semantic composition. An admitted portable representation of a Block preserves the required product facts and authored identity without requiring that every local Block be portable or every adapter implement Bijou's runtime API.

The accepted law is as follows:

1. **Bud** is the portable semantic compositional unit; its atomicity is relative to an observation boundary.
2. **Block** remains Bijou's product term. A Block instance may participate in a Scene through a conforming projection under a pinned profile; a product definition, an authored instance, its portable projection and a realized output are distinct layers.
3. **Component** remains Bijou rendering-helper vocabulary. A Component invocation is not automatically an authored Bud or a Block; a Bud may nevertheless be realized through a Component or composite presentation.
4. **Bloom** names a target-specific realization. Expansion preserves authored identity and the applicable semantic obligations; it neither mutates canonical Scene IR nor grants action authority.
5. **Garden** names the distributable catalog of versioned semantic contracts. Bijou's component library is not thereby the ecosystem Garden.
6. **Scene IR** and `bijou-block/1` keep their existing versioned contract names. `defineBlock`, Standard Blocks, public identifiers, localization keys and historical records are not renamed by this decision.
7. **Specialization is not inheritance.** No universal superclass, public `Bud` alias, shared executable representation or mandatory cross-product authoring API follows from this decision.

Those seven points fix the vocabulary correspondence; they do not claim that every Block already has a portable projection.

## Documentation acceptance checks

| Check | Required outcome |
| --- | --- |
| Vocabulary | Preserve Bijou Block and Component definitions; cross-link WUI glossary and DL-050/051. |
| Agent guidance | Teach product APIs as Bijou APIs and Bud/Bloom/Scene IR at the portable edge; reject universal Block inheritance and mass rename advice. |
| API stability | No source identifier, localized UI string, artifact name or public alias change is required by acceptance. |
| Honest portability | No claim that every existing Block already has a portable projection or that every target supports every Bud. |
| Identity | Distinguish authored semantic facts from derived presentation and do not infer identity equality from the fact that a Block can be a Bud. |

_Table 1. Documentation checks that follow vocabulary acceptance. They do not replace DL-050 migration gates._

The actual conformance gates for exporting Blocks and migrating compilation are governed by DL-050, DL-038 and WUI's evidence ADR, not by this vocabulary checklist.

## Rejected alternatives

Reject mass renaming of Bijou Block APIs to Bud. Reject using bare Block as the universal portable noun. Reject the inverse mistake of treating Bijou Components as categorically incapable of realizing Buds simply because they inhabit the presentation layer.

Rejected paths stay closed so agents and authors keep specialization without collapsing layers.

## Consequences and acceptance boundary

Adopt the terminology and correspondence in the edited DL-051 alongside DL-050. A later authorized documentation pass may add glossary cross-links and refresh skill guidance. Local-only Blocks remain legitimate. Translations, a public `Bud` alias and Components Library presentation remain deferred to separately reviewed decisions. This record does not authorize implementation, migration, publication, package changes or a new issue/PR by itself.

## References

- [DL-051 Editor's Edition](../design/DL-051-block-as-specialized-bud.md)
- [DL-050 acceptance](./ACCEPT-DL-050-bijou-scene-hexagon-role.md)
- [WUI glossary](https://github.com/flyingrobots/wesley-ui/blob/main/GLOSSARY.md)
- [WUI identity and expansion ADR](https://github.com/flyingrobots/wesley-ui/blob/main/docs/adr/ADR-wesley-ui-identity-and-expansion.md)

_Build with Buds. Let them bloom._

## Appendices

### Colophon

This acceptance record was prepared on 2026-12-11 from the owner-reviewed Editor's Edition of DL-051, placed under `docs/adrs/` for Bijou, formatted to `MARKDOWN.md` and `DOCUMENTATION_STANDARDS.md`, checked with `wide-md --check`, and awaits owner adoption (`ratification: owner-adoption-pending`). Agent-written placement; not yet human-reviewed as a repository ratification.
