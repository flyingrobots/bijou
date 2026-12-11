---
title: 'ADR — Accept DL-047: Web Lowering and Accessibility Boundary'
summary: Accepts the Editor's Edition of DL-047 to move browser-specific lowering, HTML/CSS emission, DOM realization, and web accessibility projection from @flyingrobots/bijou into @flyingrobots/bijou-web.
type: decision
status: proposed-for-ratification
visibility: public
authors:
  - James Ross
  - ChatGPT
  - Gemini 4 Hydrogen (Medium)
created: 2026-12-06T18:31:09-08:00
updated: 2026-12-06T18:52:00-08:00
related:
  - ../design/DL-047-web-lowering-and-accessibility-boundary.md
  - flyingrobots/bijou#871
  - flyingrobots/bijou#1079
  - ../design/DL-038-wesley-boundary.md
---

# ADR — Accept DL-047: Web Lowering and Accessibility Boundary

**Decision: APPROVE WITH ENHANCEMENTS — accept [DL-047](../design/DL-047-web-lowering-and-accessibility-boundary.md).**

**Status:** Ready for maintainer ratification. On ratification, mark this ADR `accepted` under the repository's normal convention. This document records the recommended binding decision; it does not claim the maintainer has already ratified it or that the implementation has landed. No independent ADR sequence number is assigned without checking the repository's registry.

## Context

Bijou's browser-lowering seam historically lives in `@flyingrobots/bijou`, while native DOM realization and part of the accessibility mapping live in `@flyingrobots/bijou-web`. [PR #1079](https://github.com/flyingrobots/bijou/pull/1079), the project's first external contribution as identified by the maintainer, exposed this split through the accessible-name fix for textbox and switch controls. The underlying ownership ambiguity predates the contribution.

The options were to retain the split, move the complete browser boundary to web, or move only ARIA while leaving HTML in core. Only the complete boundary move resolves the ownership problem without embedding a browser-specific target in the portable contract layer.

## Decision

Adopt Option 2 as specified in [DL-047](../design/DL-047-web-lowering-and-accessibility-boundary.md). `@flyingrobots/bijou` owns portable meaning and contracts, while `@flyingrobots/bijou-web` owns browser-specific projection and realization (HTML, CSS, ARIA, browser profiles, DOM behavior, and browser-specific proofs).

```mermaid
flowchart LR
  Scene[Portable scene IR in bijou core] --> Web[Web projection in bijou-web]
  Scene --> Tui[Terminal projection in bijou-tui]
  Web --> Dom[HTML and DOM realization]
  Dom --> BrowserObs[Independent browser observation]
  Tui --> SurfaceObs[Independent terminal observation]
  BrowserObs --> Parity[Repository integration parity check]
  SurfaceObs --> Parity
```

_Figure 1. Target ownership and observation boundary. Core owns portable scene semantics and the comparator contract, while each target owns its own projection and independent observation._

One authoritative web semantic projection serves each applicable semantic profile; serialization, mounting, and patching consume that authority. Independent observations of the realized artifacts witness the result; a receipt of a projection is not a certificate of accessibility.

This decision authorizes the boundary migration, not an unversioned scene schema revision, unrelated target refactoring, new accessibility certification, or a release-policy exception.

## Binding rules

The following requirements govern the migration and subsequent contract evolution. Every rule is categorized by RFC-style obligation level so implementers and reviewers can separate blocking invariants from preferred follow-ups and prohibited shortcuts.

### MUST — binding requirements

- MUST allow [PR #1079](https://github.com/flyingrobots/bijou/pull/1079) to remain a focused contributor fix, require its normal acceptance gates, preserve attribution and regression intent, and perform architectural cleanup as maintainer-owned follow-up.
- MUST move browser-specific `ui-scene-browser*` implementation, contracts, profiles, serializers, DOM adapters, browser fact extraction, and proof construction to `@flyingrobots/bijou-web`, retaining only truly portable helpers in core.
- MUST keep portable roles, actions, states, identity, text references, and semantic relations conceptually owned by the portable scene contract, without HTML, CSS, DOM, or ARIA mechanisms in that contract.
- MUST enforce an acyclic dependency graph with no core-to-target imports or forwarding exports, including type-only and dynamic imports, public declarations, subpaths, and package dependency metadata.
- MUST keep portable comparison separate from target-specific observation and move cross-target orchestration and tests to a repository-level integration suite.
- MUST independently observe each target's realized output for parity, limit comparisons to the applicable contract and declared capabilities, and distinguish mismatch, unsupported, and unobserved facts instead of treating them as equivalent.
- MUST use one authoritative browser semantic projection for markup, mount, and patch within each applicable semantic profile, while retaining explicit profile-specific capability differences.
- MUST preserve supported native HTML semantics, use ARIA only as appropriate, and implement keyboard, focus, disabled, and state behavior required by the supported widget contract.
- MUST reconcile obsolete attributes, live properties, semantic relations, event behavior, and focus/identity according to the existing host contract, and witness fresh-versus-patched semantic agreement.
- MUST distinguish semantic profiles from visualization-only profiles, and avoid duplicated accessible controls when multiple surfaces represent the same interaction.
- MUST preserve the admitted `ui-scene-ir/1` contract during relocation and preserve the landed #1079 naming behavior, including the existing legacy first-targeted-action rule and all its tested edge cases.
- MUST require separate versioned contract approval before introducing first-class node naming fields, changing action-label precedence, or altering the portable wire schema.
- MUST make any inputs that affect deterministic projection or governed artifact identity explicit, including effective localization inputs when localization is introduced.
- MUST preserve existing deterministic artifact and receipt contracts where unchanged; any intentional difference requires witnessed rationale and the applicable compatibility/version transition.
- MUST demonstrate browser-computed names, roles, descriptions/states where supported, keyboard behavior, relevant patch transitions, and scanner results in the existing real-browser CI gate or its approved equivalent.
- MUST inventory published imports, endpoints, versions, profile promises and consumers, update supported consumers and declarations coherently, and perform breaking removals only in an authorized release window.
- MUST demonstrate a non-DOM core consumer and clean packed-package web consumer using their intended distribution contracts, without monorepo-only assumptions.
- MUST satisfy G1–G9 in [DL-047](../design/DL-047-web-lowering-and-accessibility-boundary.md) with pinned evidence, preserve inherited witnesses and required sealed gates, and record unresolved blockers rather than declaring partial completion as settlement.

### SHOULD — preferred design and follow-up

- SHOULD prefer native elements, visible associated labels and text, and native states over custom roles and redundant ARIA.
- SHOULD model portable control names and descriptions independently of action labels and introduce typed semantic relationships through a separately reviewed contract evolution.
- SHOULD use a shared, deterministic text-resolution contract with explicit locale/catalog/fallback inputs and target-specific context wiring.
- SHOULD diagnose naming ambiguity and visible-label conflicts rather than silently inventing a control name.
- SHOULD maintain explicit role/state/interaction capability documentation backed by independent fixtures and observed behavior.
- SHOULD keep projection computation pure and internal unless a concrete public contract is needed.
- SHOULD split migration work into independently verifiable issues, with a coherent atomic ownership cutover and release-aware scheduling.
- SHOULD help external contributors with maintainers' environment-specific quality gates while preserving normal review standards and credit.

### COULD — explicitly non-blocking enhancements

- COULD introduce an independently observed accessibility evidence artifact that binds scene identity, target/profile, and browser environment to specific semantic observations.
- COULD build a semantic differential debugger and source map to explain divergence from portable intent to projected and observed browser behavior.
- COULD use metamorphic tests to check naming independence from unrelated action order after the new naming contract exists, and fresh-mount versus patch equivalence across supported locales.
- COULD derive capability documentation and fixture coverage from a typed registry while retaining independent oracles.
- COULD prototype a GPU accessibility companion with a single authoritative interaction identity and no duplicate exposure.
- COULD propose an opt-in compatibility adapter or standalone browser projection package above core if an independently demonstrated distribution requirement justifies it.

### DON'T — prohibited shortcuts

- DON'T move browser code into web and leave two independent authorities for the same semantics.
- DON'T put browser-shaped metadata or raw `aria-*` fields into the portable scene contract as a substitute for portable semantic meaning.
- DON'T add a temporary core-to-web re-export, lazy forwarding shim, type-only dependency, or other workaround that violates the package boundary.
- DON'T make array order or arbitrary action selection a new general naming policy; preserve the existing compatibility rule only as specified until a contract transition is approved.
- DON'T apply ARIA indiscriminately, override correct native labels, use `aria-disabled` as the sole behavioral guard, or claim that attribute presence proves the accessible result.
- DON'T compare two copies of the source intent and call that proof of realized target parity.
- DON'T treat unsupported capabilities, missing observations, refreshed goldens, or passing subset tests as acceptance evidence for required facts.
- DON'T silently change schema, endpoint, profile, receipt, artifact identity, or supported API contracts, or relabel old evidence as new evidence.
- DON'T make all targets visually identical or promise WCAG/screen-reader conformance from automated tests alone.
- DON'T saddle the first external contributor with existing architectural debt or waive ordinary merge gates to accelerate the milestone.
- DON'T block a bounded migration on an open-ended accessibility redesign or assume a specific release number is available for breaking changes.

These rules bind both the relocation PRs and any follow-up contract evolutions.

## Implementation and settlement

Use the work-item order and acceptance gates in [DL-047](../design/DL-047-web-lowering-and-accessibility-boundary.md) §§6–7. The contribution and release inventory precede the cutover; pure comparison and inherited witnesses must remain viable; the ownership switch and affected workspace consumers move coherently; browser observations, package integrity, receipt compatibility, and sealed CI must pass at the accepted head. Proposed work items are not yet filed issue IDs.

Public API removal must follow the actual governing release policy. If the next authorized breaking-release window is not available, defer that cutover rather than creating a core-to-web cycle. The decision is settled architecturally upon maintainer ratification; implementation is settled only upon verified G1–G9 evidence. New naming/schema and localization behavior remain separately scoped follow-ups, not implied by the approval.

## Consequences

This decision clarifies package ownership across the workspace while introducing a deliberate, release-gated migration cost.

| Area | Consequence |
| --- | --- |
| Package ownership | Core remains portable while retaining semantic meaning; `@flyingrobots/bijou-web` becomes the single browser projection owner. |
| Public API consumers | Consumers of supported browser-specific exports may need an intentional breaking import migration. |
| Test architecture | Cross-target testing moves to an integration layer, and proofs distinguish portable comparison from target-specific observation. |
| Contributor credit | The first external contribution's behavioral improvement survives the migration and receives explicit credit. |
| Future evolution | Localization, accessibility, and alternative-renderer improvements have a stable architectural home without forcing target vocabulary into core. |

_Table 1. Summary of architectural consequences following acceptance of DL-047._

Overall, the migration trades a one-time, release-coordinated cutover for a clean, enforceable boundary between portable semantics and browser realization.

## Sensei wisdom

A role is a semantic fact; `role="switch"` is one target's representation of that fact. Neither the syntax nor the mechanism owns the meaning.

Two code paths in one package can still disagree. Ownership becomes real when there is one authority, a dependency rule, and an independent witness that detects divergence.

An action names an operation; a control name identifies the object of interaction. Preserve the existing fix, then make that distinction expressible instead of relying on array position.

A compiler cannot prove a renderer correct merely by restating its input. Observe the realized target, compare what is promised, and admit what is not observed.

The proper response to a focused external contribution that exposes architectural debt is gratitude, a clean merge under normal gates, and a maintainer-owned repair.

## Verification limits and colophon

### Verification limits

This ADR is an editorial decision, not an implementation report. The supplied RFC, public PR summary, and accessibility guidance were reviewed; the repository's live source, export inventory, release registry, and CI were not audited or executed. The root integration-suite placement, no-reverse-shim rule, release-aware cutover, and separately governed naming contract are deliberate editorial rulings. Confirm the applicable release policy, actual package/endpoint contracts, and repository ADR numbering before applying the decision.

### Colophon

Written on 2026-12-06 by James Ross, ChatGPT (editorial decision), and Gemini 4 Hydrogen (Medium) (Markdown standards and diagramming pass). Formatted against `MARKDOWN.md` and `DOCUMENTATION_STANDARDS.md` and checked with `wide-md --check`. Human maintainer ratification is pending.
