---
title: "Acceptance of DL-050: Bijou as a Scene Hexagon adapter"
summary: "Accepts Option A of DL-050: Bijou is an independent Scene Hexagon adapter; WUI owns portable compile; migration remains evidence-gated and separately authorized."
type: decision
visibility: public
status: accepted
scope: architecture-only
ratification: owner-adoption-pending
created: 2026-12-11T17:57:00-08:00
updated: 2026-12-11T17:57:00-08:00
related:
  - ../design/DL-050-bijou-scene-hexagon-role.md
  - ../design/DL-051-block-as-specialized-bud.md
  - ./ACCEPT-DL-051-block-as-specialized-bud.md
  - ../design/DL-038-wesley-boundary.md
  - flyingrobots/bijou#531
---

# Accepting RFC: DL-050 — Bijou as an independent Scene Hexagon adapter

**Disposition: Accept Option A of the [DL-050 Editor's Edition](../design/DL-050-bijou-scene-hexagon-role.md), together with the companion acceptance of [DL-051](./ACCEPT-DL-051-block-as-specialized-bud.md).** This record is written in accepting form for owner adoption; it is not a claim that a repository decision, implementation, merge or release has occurred.

## Decision

Bijou adopts the Wesley-UI portable Scene Hexagon. The logical compile authority belongs to Wesley/WUI; Bijou retains its product semantics, domain profile declarations, Block APIs, Surface, TEA, and target Blooms. Neither `defineBlock` nor Bijou's runtime becomes a mandatory interface for other products. Bunny remains the shared math substrate where applicable, and VISOR remains a coordination surface.

The accepted law is as follows:

1. **One SDL authority.** WUI uses Wesley for semantic compilation; Bijou's constrained TypeScript frontend is not the permanent compiler for portable scenes.
2. **Product sovereignty.** Bijou supplies versioned product law to compilation, not the Bijou runtime itself; product meaning, presentation and host action authority remain distinct.
3. **Existing contracts stand.** DL-038 remains binding, including its exact reviewed pin, build-side CLI process, L1 validation, pure Bijou emitter, provenance and typed failures; a future direct WUI emission path requires an explicit reconciliation decision rather than an implicit repeal.
4. **Compatibility is versioned.** Preserve the `bijou-block/1` and `ui-scene-ir/1` contracts and existing digest promises; new fields, encodings or comparator semantics require reviewed compatibility law and versioning where required.
5. **Independent realizations.** Adapters lower the same admitted semantic scene under explicit settings; no endpoint inherits an unsupported capability, host observation, or action authority from another endpoint.
6. **No production fallback.** The old parser may remain the frozen comparison oracle and the pre-cutover production path; after cutover it must not be selected in response to a compiler error.
7. **Retirement is earned.** Separate owner authorization is required for cutover and retirement after the applicable conformance evidence is reviewed; an issue's closure, green CI alone, or existence of a replacement compiler is insufficient.

The seven points above are the architecture law this acceptance installs for Bijou; they do not mark any migration gate as already satisfied.

## Conditions for later migration approval

These conditions are cumulative; none is declared satisfied by this acceptance.

| Gate | Required record |
| --- | --- |
| G1 — Inventory and freeze | Pinned DX-044–046 corpus, existing contract law, toolchain/profile coordinates, and a reviewed comparison rule. |
| G2 — Compile parity | Dual-compile results on the same corpus, with required byte/hash equality and explicit, preapproved comparison of any permitted semantic differences. |
| G3 — Refusal and projection | Negative fixtures; required capabilities, settings, bounds, authored identity, origins and semantic obligations accounted for. |
| G4 — Independent endpoint | A separate product lowerer consumes the same canonical scene and establishes the scoped structural claims; wrapping Bijou does not count. |
| G5 — Boundary integrity | DL-038 invocation and provenance, absence of forbidden dependencies, and separately admitted action authority. |
| G6 — Compatibility and reversibility | Consumer and replay compatibility, breaking API/changelog review where applicable, and demonstrated rollback without a per-request fallback. |
| G7 — Owner decision | Review the complete evidence packet; explicitly authorize cutover; verify the switched path before separately authorizing retirement. |

_Table 1. Cumulative migration gates. Acceptance of DL-050 is not satisfaction of any gate in this table._

Cutover and parser retirement remain blocked until every gate has its required record and the owner authorizes each step separately.

## Rejected alternatives

Reject the permanent Bijou-specific SDL compiler and a universal Bijou runtime as architectural destinations. Reject silent fallback, unexplained golden regeneration, screenshot-only parity and inferred capabilities as substitutes for the conformance contract.

Those rejections close the architectural debate; they do not invent a schedule for the accepted path.

## Consequences and acceptance boundary

Adopt the edited DL-050 and DL-051 as a coordinated architecture and vocabulary pair. Their documentation follow-ups are identifiable but must proceed under the owner's normal authorization process. No code, package, issue, PR, merge, release, parser deletion or schema migration is authorized by this record alone. The existing work in Bijou #531 and WUI's inventory, profile and parity tracks remains subject to its actual gates and owner instructions.

Open questions about WUI packaging, exact independent endpoint fixtures, and adoption of SDL by existing Standard Blocks remain deferred. They do not reopen the ownership decision.

## References

- [DL-050 Editor's Edition](../design/DL-050-bijou-scene-hexagon-role.md)
- [DL-051 acceptance](./ACCEPT-DL-051-block-as-specialized-bud.md)
- [DL-038](../design/DL-038-wesley-boundary.md)
- [WUI compiler boundary ADR](https://github.com/flyingrobots/wesley-ui/blob/main/docs/adr/ADR-wesley-ui-compiler-boundary.md)
- [WUI evidence and conformance ADR](https://github.com/flyingrobots/wesley-ui/blob/main/docs/adr/ADR-wesley-ui-evidence-and-conformance.md)

## Appendices

### Colophon

This acceptance record was prepared on 2026-12-11 from the owner-reviewed Editor's Edition of DL-050, placed under `docs/adrs/` for Bijou, formatted to `MARKDOWN.md` and `DOCUMENTATION_STANDARDS.md`, checked with `wide-md --check` and Mermaid CLI validation of related design diagrams, and awaits owner adoption (`ratification: owner-adoption-pending`). Agent-written placement; not yet human-reviewed as a repository ratification.
