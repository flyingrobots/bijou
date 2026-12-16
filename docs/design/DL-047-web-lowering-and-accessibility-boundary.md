---
title: DL-047 Web Lowering and Accessibility Boundary
subtitle: Portable semantics, one authoritative browser projection, and independently witnessed targets
summary: Move browser-specific contracts, lowering, HTML and CSS emission, DOM realization, accessibility projection, and browser receipts into @flyingrobots/bijou-web without weakening the portable scene contract or existing witnesses.
type: decision
status: accepted
visibility: public
authors:
  - James Ross
  - ChatGPT
  - Gemini 4 Hydrogen (Medium)
editor: ChatGPT
created: 2026-12-06T18:31:09-08:00
updated: 2026-12-06T19:15:00-08:00
related:
  - ../adr/ADR-DL-047-accept-web-lowering-and-accessibility-boundary.md
  - flyingrobots/bijou#871
  - flyingrobots/bijou#1079
  - ./DL-038-wesley-boundary.md
lane: architecture
keywords:
  - bijou-web
  - ui-scene-ir
  - html-lowering
  - aria
  - accessibility
  - parity
  - deterministic-projection
---

# DL-047 Web Lowering and Accessibility Boundary

**Editor's Edition — accepted by the [companion ADR](../adr/ADR-DL-047-accept-web-lowering-and-accessibility-boundary.md).**

## Table of contents

- [Executive summary](#executive-summary)
- [1. Motivation and scope](#1-motivation-and-scope)
- [2. Decision and architectural invariants](#2-decision-and-architectural-invariants)
- [3. Authoritative browser projection](#3-authoritative-browser-projection)
- [4. Portable accessibility semantics](#4-portable-accessibility-semantics)
- [5. Parity, proofs, and evidence](#5-parity-proofs-and-evidence)
- [6. Migration and release compatibility](#6-migration-and-release-compatibility)
- [7. Definition of done](#7-definition-of-done)
- [8. Follow-up roadmap and cool ideas](#8-follow-up-roadmap-and-cool-ideas)
- [9. Alternatives and consequences](#9-alternatives-and-consequences)
- [Appendices](#appendices)
  - [Glossary](#glossary)
  - [Prior art](#prior-art)
  - [Citations](#citations)
  - [Colophon](#colophon)

The mind map in Figure 0.1 outlines the five pillars of this boundary decision before the executive summary and detailed requirements.

```mermaid
mindmap
  root((DL-047 Web Boundary))
    Ownership
      Core owns portable scene IR
      Web owns HTML CSS ARIA DOM
      Acyclic package graph
    Authoritative Projection
      Single semantic authority per profile
      Native HTML before ARIA
      Fresh and patch convergence
    Portable Semantics
      Preserve ui-scene-ir/1 in move
      Keep #1079 naming compatibility
      Separate versioned naming RFC
    Parity and Proofs
      Split comparator from observers
      Three-level browser witnesses
      Preserve receipt compatibility
    Migration and Gates
      Land #1079 independently
      Atomic ownership cutover
      G1 through G9 acceptance
```

_Figure 0.1. Structure of DL-047 across ownership, projection, portable semantics, parity proofs, and migration gates._

## Executive summary

Adopt Option 2: move the browser-specific `ui-scene-browser*` family and all web accessibility projection into `@flyingrobots/bijou-web`.

The objective is not merely to move code. The objective is to establish an enforceable ownership boundary: core owns portable UI meaning; web owns its browser realization. A semantic fact is authored or derived once under a portable contract and projected through an explicitly selected target. A browser accessibility mechanism is not a portable semantic fact.

Browser markup, DOM construction, and DOM updates MUST consume one authoritative browser semantic projection for each applicable target profile. Target-specific layout or representation differences are permitted only when declared, tested, and consistent with the profile's semantic obligations.

The dependency graph MUST remain acyclic. Independent cross-target observations MUST be compared above the targets. Existing user-facing behavior, including the accessible-name fix contributed in [PR #1079](https://github.com/flyingrobots/bijou/pull/1079), MUST survive the relocation. Published contract changes MUST be versioned and released under the applicable compatibility policy.

This RFC approves the boundary migration and its evidence gates. It does not silently revise `ui-scene-ir/1`, declare all targets equally accessible, or certify WCAG conformance.

## 1. Motivation and scope

This section explains how an external contribution surfaced a preexisting ownership split between core and web, inventories the browser-specific modules currently in core, and bounds what this migration does not attempt.

### 1.1 The contribution that exposed the boundary

[PR #1079](https://github.com/flyingrobots/bijou/pull/1079), submitted by `@attilayener` on 2026-12-06, addresses [issue #871](https://github.com/flyingrobots/bijou/issues/871). The change derives accessible names for textbox and switch nodes from targeted action labels while preserving button naming, and supplies regression coverage for updates, removal, localization fallback, and multiple actions.

This is Bijou's first external contribution, as identified by the maintainer. It exposed preexisting split ownership: the browser lowering seam in core emits attributes and markup, whereas the web host selects native controls and applies additional accessibility semantics. The contributor is not responsible for correcting this historical boundary.

Land the focused contribution independently after its normal acceptance criteria pass. Preserve attribution and test intent through the follow-up. Neither the contribution nor its author is the cause of the architectural debt.

### 1.2 Existing responsibilities

The original RFC identifies nine browser-specific modules in `packages/bijou/src/core/` that belong in `@flyingrobots/bijou-web`. Table 1.1 lists each module's responsibility and intended destination, pending a baseline inventory of actual exports, callers, data formats, and tests.

| Module | Responsibility | Destination |
| --- | --- | --- |
| `ui-scene-browser.ts` | Browser API barrel | `bijou-web` |
| `ui-scene-browser-contract.ts` | Browser descriptors, document, and profiles | `bijou-web` |
| `ui-scene-browser-lowering.ts` | Browser descriptor construction | `bijou-web` |
| `ui-scene-browser-attributes.ts` | Browser attributes and semantic projection | `bijou-web` |
| `ui-scene-browser-style.ts` | CSS projection | `bijou-web` |
| `ui-scene-browser-markup.ts` | HTML serialization | `bijou-web` |
| `ui-scene-browser-dom.ts` | DOM construction | `bijou-web` |
| `ui-scene-browser-target.ts` | Browser-specific profile admission | `bijou-web` |
| `ui-scene-browser-proof.ts` | Browser-specific lowering evidence | `bijou-web` |

_Table 1.1. Browser-specific modules in `packages/bijou/src/core/` and their destination package._

Move browser-specific portions only; extract genuinely portable shared functions to core when necessary. No browser behavior may be smuggled back into core through a newly named generic helper.

### 1.3 Non-goals

Keeping the migration bounded prevents scope creep and protects both the external contribution and existing release schedules. The items below are explicitly out of scope for this migration:

- Redesigning the entire scene IR or adopting a general-purpose accessibility ontology in this migration.
- Implementing every possible browser role, state, or widget interaction.
- Removing the web package's legitimate terminal dependencies in an unrelated refactor.
- Making terminal, browser, and GPU output visually identical or claiming identical assistive-technology capabilities.
- Replacing the platform's accessible-name algorithm with a homegrown implementation.
- Rewriting the contributor's PR as a package migration or bypassing sealed quality gates.
- Mandating a new public projection format, compiler generator, or package for integration tests.

Higher-level web applications built on `@flyingrobots/bijou-web` can compose UI primitives and theme tokens on top of this boundary without pulling browser specifics into core.

## 2. Decision and architectural invariants

The boundary decision rests on strict package ownership and an acyclic dependency graph. This section defines which package owns each concern, how packages may depend on one another, and what prior art informs the split.

### 2.1 Ownership

Every semantic, projection, observation, and orchestration concern has one authoritative owner, summarized in Table 2.1.

| Concern | Authority |
| --- | --- |
| Scene IR, validation, portable roles, action identities, state, text references, semantic relations | `@flyingrobots/bijou` |
| Portable semantic indexing and shared deterministic text-resolution rules, if required by multiple targets | `@flyingrobots/bijou` or an existing lower-layer portable dependency |
| Browser profiles, native HTML selection, ARIA mapping, CSS, DOM operations, browser identity encoding, browser evidence | `@flyingrobots/bijou-web` |
| Terminal-specific projection and observation | `@flyingrobots/bijou-tui` (or the actual terminal target owner) |
| Generic parity fact contract, comparison, finding model, and shared receipt envelope | `@flyingrobots/bijou` |
| Cross-target orchestration, comparison fixtures, and end-to-end witnesses | Repository-level integration tests |

_Table 2.1. Authoritative package ownership for portable contracts, target realizations, and cross-target integration._

Core MUST remain capable of expressing portable semantics; core MUST NOT depend on a browser's vocabulary or APIs to express those semantics. Core may represent a switch or a label as a portable concept even though HTML and ARIA represent those concepts too. The forbidden coupling is to the web mechanism, not the English name of a concept. `@flyingrobots/bijou-web` is the sole authority for translating those semantics into browser mechanisms, without implying that accessibility exists exclusively on the web.

### 2.2 Dependency direction

Package dependencies must flow strictly downward toward `@flyingrobots/bijou` core, with cross-target integration tests sitting above all targets. In Figure 2.1, arrows mean **imports or depends on**, not data flow; the optional existing web-to-terminal dependency is permitted but not mandated.

```mermaid
flowchart TD
  Tests[Root integration tests] --> Web[bijou-web]
  Tests --> Tui[bijou-tui]
  Tests --> Core[bijou core]
  Web --> Core
  Tui --> Core
  Web -. existing dependency if required .-> Tui
```

_Figure 2.1. Acyclic package dependency graph. Core has zero imports or type-only references to web or terminal targets._

Core MUST NOT import or re-export web or terminal target packages, directly or transitively through runtime or declaration dependencies, including dynamic imports, type-only imports, and package subpaths. Core-owned tests MUST NOT import higher target packages; move those tests to integration ownership instead. Target packages MUST NOT introduce reverse dependencies or cycles. Existing legitimate dependencies outside this boundary are not changed by this RFC.

CI MUST enforce the import and package graph, including generated declarations, public barrels, package exports, workspace aliases, and distributable dependency metadata. A passing runtime import test alone does not prove the type boundary.

Core MUST NOT require DOM globals or DOM-only type libraries merely to consume its portable API. Demonstrate this with a clean non-DOM consumer under the existing supported platform matrix. Legitimate unrelated preexisting dependencies must be inventoried rather than assumed away.

### 2.3 Prior art

The Profunctor Optics website's `page-contract` / `page-compiler` / `page-html` separation and [DL-038](./DL-038-wesley-boundary.md) motivate this decision. Portable declarations remain independent of target execution. The analogy is architectural; it does not require a new Bijou compiler package or imply that the website's implementation has been independently audited for this RFC.

## 3. Authoritative browser projection

Within `@flyingrobots/bijou-web`, static markup serialization, initial DOM mounting, and incremental DOM patching must never drift apart on semantic decisions. This section establishes a single projection authority, profile boundaries, native-first HTML semantics, and patch reconciliation rules.

### 3.1 Meaning once, realization many times

For a validated scene, an admitted browser profile, and explicit projection inputs, `@flyingrobots/bijou-web` MUST compute one authoritative description of the supported browser semantics, as shown in Figure 3.1. The implementation may use an existing descriptor, a pure function, a mapping registry, or an internal typed specification; a new public IR is not required.

```mermaid
flowchart TD
  Scene[Validated portable scene] --> Project[Authoritative web projection]
  Context[Explicit profile and resolution inputs] --> Project
  Project --> Markup[HTML serializer]
  Project --> Mount[DOM construction]
  Project --> Patch[DOM patch reconciliation]
  Project --> Receipt[Browser lowering evidence]
  Markup --> Observe[Independent browser observations]
  Mount --> Observe
  Patch --> Observe
```

_Figure 3.1. Single authoritative web projection feeding markup, mount, patch, and lowering evidence, each verified by independent browser observations._

The projection owns semantic element selection, supported names and descriptions, states, relationships, focus and interaction requirements, target-specific identity, and relevant diagnostics. Style/layout projection can remain separately modular. A mapping table is an acceptable implementation strategy, but not a requirement for a single giant source file.

`hostSpec()`, `lowerUiSceneToBrowser()`, `renderUiSceneBrowserMarkup()`, `createUiSceneBrowserDom()`, and `createDomPatcher()` MUST share this authority wherever they realize the same semantic profile. They MUST NOT independently infer competing names, roles, or states. They need not share all low-level construction code or emit byte-identical HTML.

HTML serialization MUST escape text and attributes in their appropriate contexts and MUST preserve existing style/value safety rules. DOM construction MUST use appropriate DOM APIs, not unsafe string insertion. Canonical projected attributes, DOM properties, and host-only behavior MUST be distinguished; for example, a live input's value and checked property cannot be maintained solely by rewriting its initial markup attributes.

### 3.2 Profiles and alternate presentation surfaces

The baseline inventory MUST determine which current browser descriptors, markup endpoints, DOM hosts, and GPU surfaces promise semantic UI versus visualization. Do not equate a `div`/`span` visualization tree with a native-control host merely because both are rendered in a browser.

For a semantic profile, static markup MUST expose the supported static semantic facts even before runtime mounting; live interaction obligations apply when the runtime is attached. A paint-only profile MAY omit interactive accessibility realization only when that restriction is explicit in its contract and a product claiming accessible interaction provides an appropriate accessible companion. Unsupported semantics MUST NOT be described as delivered.

Distinct profiles MAY differ in layout, wrappers, CSS, and declared capabilities. If a visual layer and accessible companion represent the same logical interaction, the host MUST avoid duplicate focus stops, duplicate accessible controls, and contradictory interaction state. Existing endpoint or profile contracts cannot be weakened through relabeling.

### 3.3 Native semantics first

Web realization MUST prefer appropriate native HTML semantics over custom ARIA widgets where native behavior satisfies the contract. ARIA augments or supplies semantics when necessary; it is not a blanket overlay on every element.

The projection MUST define supported role/state combinations and their behavior. For the currently supported controls, establish the correct native element, accessible name mechanism, state representation, focusability, and keyboard/action behavior. Examples: a text input requires a meaningful name; a switch requires a stable name and meaningful checked state; a normal button's visible text ordinarily supplies its name.

Use native `disabled`, `required`, and other supported HTML mechanisms where applicable; use ARIA states where permitted and necessary. `aria-disabled` alone does not suppress activation. `tabindex` is a focus mechanism, not an ARIA attribute. `aria-expanded` is meaningful only when the role and disclosure relationship support it. A switch's name SHOULD remain stable as its checked state changes.

Unsupported or contradictory role/state combinations MUST be rejected or reported by an explicit, tested target capability policy; they MUST NOT be emitted as apparently valid accessibility semantics. Distinguish structural validation, projection diagnostics, and browser observation failures.

### 3.4 Patch semantics

Updates MUST reconcile owned attributes, DOM properties, label and description references, and applicable event/focus behavior. A missing or cleared semantic field MUST remove obsolete owned output when the new projection no longer calls for it. Patching MUST NOT overwrite host-owned attributes outside the declared ownership contract.

A patch MUST preserve existing node identity, focus, selection, and input/composition behavior where the host contract promises them and the semantic change does not require replacement. If a role or element kind changes and replacement is necessary, the host MUST apply a documented focus policy and prevent stale handlers or duplicate actions.

Figure 3.2 illustrates the required convergence invariant: mounting a final state directly and patching to that state incrementally must produce the same observable browser semantics.

```mermaid
sequenceDiagram
  participant S1 as Scene v1
  participant S2 as Scene v2
  participant P as Web Projection
  participant M as Fresh Mount DOM
  participant U as Patched DOM
  participant O as Browser Observer

  S2->>P: project(S2)
  P->>M: createUiSceneBrowserDom
  S1->>P: project(S1)
  P->>U: createUiSceneBrowserDom
  S2->>P: project(S2)
  P->>U: createDomPatcher
  M->>O: observe name, role, state
  U->>O: observe name, role, state
```

_Figure 3.2. Fresh mount versus incremental patch convergence. Both paths consume the same projection authority and must agree on observable browser facts._

For the same admitted final state, fresh construction and an incremental update MUST agree on the relevant projected and independently observable facts, apart from explicitly documented transient or host-owned state. Repeating a no-op projection MUST NOT cause semantic drift or unnecessary element replacement.

## 4. Portable accessibility semantics

Moving the browser lowering code must not smuggle a wire-schema change or alter landed contributor behavior. This section defines how `ui-scene-ir/1` is preserved during migration, how PR #1079's action-label fallback is retained, and how localization inputs must be governed.

### 4.1 Do not hide a schema revision inside a file move

The initial migration MUST preserve the current `ui-scene-ir/1` contract and its admitted behavior. First-class labels, descriptions, and semantic relations belong to the portable model, not in a browser-only metadata escape hatch. Their introduction is a separately tracked contract evolution with schema validation, codec and consumer compatibility, canonicalization, and receipt consequences reviewed under the governing rules.

Listing 4.1 shows an illustrative candidate shape for that subsequent proposal; it is not an approved wire schema.

```ts
// Illustrative only: existing scene types and version policy remain authoritative.
interface PortableNamingIntent {
  label?: UiTextRef;
  description?: UiTextRef;
  // A future typed relation can associate a control with another scene node.
}
```

_Listing 4.1. Illustrative portable naming intent for a future versioned schema evolution._

Consider visible-label and description relationships in addition to direct text. The portable model SHOULD express semantic relations by stable scene identity, never raw DOM IDs or `aria-*` fields. The web target translates those identities into collision-safe document-local references where appropriate. Control identity, action identity, displayed text, accessible name, description, and state are distinct concepts: for example, a textbox can have `Edit email` and `Clear email` actions but should be named `Email address`, not by whichever action happens to appear first.

### 4.2 Existing action-label fallback

PR #1079's existing first-targeted-action naming behavior for supported textbox and switch nodes MUST survive the relocation, including existing literal and i18n fallback behavior, handling of missing or empty labels, and the existing policy for multiple actions. The landed contributor tests are the authoritative migration witness; do not guess their edge behavior or opportunistically change it.

This is a legacy compatibility rule, not a new general-purpose naming algorithm. An action label describes an action; it does not necessarily describe the object receiving that action. Do not extend the first-action convention to read-only regions, meters, or new multi-action controls.

A subsequent portable naming contract MUST define precedence, ambiguity, normalization/empty behavior, and valid relationships; its target projections MUST preserve visible-label expectations. Prefer an appropriate associated visible label or native text mechanism where available. Explicit portable naming intent is authoritative for the intended semantic name; when it conflicts with visible labeling, diagnose the conflict rather than blindly overriding the browser's native name. Legacy action-derived naming is only a documented compatibility fallback under the applicable schema/profile policy.

After that contract is approved, ambiguous unlabeled controls MUST NOT obtain a name by arbitrary array order. A stable designated primary action could be an explicit fallback if the contract supports it and the naming intent actually matches; otherwise surface a missing/ambiguous-name diagnostic. Existing consumers cannot be switched to this rule without the approved compatibility transition.

### 4.3 Localization and reproducibility

The initial migration preserves existing text resolution behavior. Full `UiTextRef` resolution SHOULD be implemented in a dedicated follow-up using a target-neutral resolver contract shared wherever appropriate. The caller supplies the effective locale, catalog or immutable catalog identity, fallback rules, and any other inputs required by the resolver. The web adapter owns browser-context wiring, not a competing translation meaning.

Pure lowering MUST NOT consult ambient browser locale, mutable global catalogs, network services, wall-clock time, or random identifiers without an explicit, governed input boundary. If resolved text affects deterministic artifact identity, its inputs or a canonical sufficient resolution artifact MUST be covered by that identity/evidence contract. A locale change is a new explicit projection input and MUST trigger correct updates of owned semantic output. Missing, malformed, and empty translations require defined behavior and test coverage; do not silently invent labels.

## 5. Parity, proofs, and evidence

Splitting target lowering out of core requires separating target-independent comparison from target-specific observation and maintaining three distinct verification levels. This section specifies parity ownership, browser witnesses, and receipt compatibility.

### 5.1 Separate the comparator from the observers

The current `ui-scene-parity*` files mix portable fact comparison with target-specific fact extraction and cross-target test orchestration. Table 5.1 maps each current family to its target owner.

| Current family | Target owner |
| --- | --- |
| `ui-scene-parity-contract.ts`, `ui-scene-parity-compare.ts`, `ui-scene-parity-findings.ts` | Core, restricted to portable fact types and comparison |
| `ui-scene-parity-terminal-facts.ts` | Terminal target owner for terminal-specific extraction |
| `ui-scene-parity-browser-facts.ts` | Web for browser-specific extraction |
| `ui-scene-parity.ts` | Split portable comparison from target orchestration; move orchestration above targets |
| `ui-scene-parity.part01-04.test.ts` and target-spanning fixtures | Root integration suite, preserving all inherited witnesses |

_Table 5.1. Target ownership for the parity comparator, target extractors, and integration orchestration._

Portable helpers may remain in core when their inputs and behavior are truly target-independent. The comparator MUST NOT import target descriptors, terminal runtime details, or browser types. Target-specific diagnostics may be represented via portable, explicitly discriminated finding data without making the comparator a target renderer.

Each target adapter MUST observe its own realized artifact or surface independently. Do not derive both parity fact sets from the same input scene and call their equality proof of correct lowering. A shared semantic projection is a source of intent; it is not an independent observation of realized output.

Cross-target equality MUST be scoped to the supported common semantic capabilities. Preserve the existing parity contract during migration; evolve it separately if needed. Distinguish matching facts, mismatches, declared unsupported capabilities, unobserved facts, and expected differences. An unsupported or unobserved required fact cannot be treated as a passing match. No implicit assertion of visual or assistive-technology equivalence follows from semantic parity.

### 5.2 Browser witnesses

Browser verification must operate at three distinct levels so projection bugs, DOM host bugs, and real browser accessibility regressions are isolated at the right boundary:

1. Pure projection fixtures exercise descriptor facts and supported diagnostics, including the inherited browser-lowering suites.
2. Host tests exercise serialization, mount, patch, action dispatch, identity, focus and state reconciliation, including the inherited contributor tests.
3. Real-browser integration checks independently observe roles, computed accessible names and descriptions, relevant states, and behavior for semantic profiles.

For real-browser coverage, use Playwright role/name locators, supported accessibility snapshot assertions or equivalent observable assertions, and `@axe-core/playwright` or an equivalent maintained scanner. Assert the expected accessible-name result rather than just the existence of `aria-label`. Assert keyboard operation, disabled behavior, state transitions, label removal, and the absence of duplicate accessible controls where applicable. Static-markup checks MUST cover the pre-mount semantic output where that profile promises it; exercise updates for the same scene through both fresh mount and patch.

Start with the existing Chrome browser gate and the relevant `dom.html` and `dogfood.html` reference surfaces (or their actual replacements). Do not broaden the browser support claim by adding a single Chrome check. Establish explicit expected outcomes for any known preexisting scanner violations; baseline entries require scope, rationale, issue, and removal criteria. No new violations in the covered scope, and no baseline exemption for the accessible-name regression fixed by PR #1079. Automated scanners and browser tests are evidence, not certification of WCAG or actual screen-reader usability.

### 5.3 Receipt and artifact compatibility

Core owns the portable receipt envelope and verification primitives if they are already portable. Web owns browser-specific proof construction, input binding, profiles, and verification of target-specific claims. Keep evidence layers distinct: projection receipts attest their defined computation; browser observations attest a particular observed environment and behavior; neither alone proves universal accessibility.

Inventory `UI_SCENE_BROWSER_ENDPOINT_VERSION`, browser descriptor schemas, receipt formats and digests, serialized artifacts, canonicalization, profile identifiers, verification paths, and existing golden fixtures. A pure package relocation MUST preserve each unchanged public contract and deterministic representation (including hashes and endpoint versions where their contracts require stability). Package source paths alone MUST NOT silently change meaning or identity.

If an intentional output difference is required to converge previously divergent paths, record a narrow before/after witness, explain the change and affected profiles, and apply the governing compatibility/version rules before release. Do not blindly regenerate goldens or relabel a historical receipt. Do not advance an endpoint version for an implementation-only move unless the version contract demands it; do advance it when a governed contract changes incompatibly. Previously supported receipt verification MUST remain available for its documented support lifetime or be retired by an explicitly approved policy. Browser checks record the relevant runtime and test environment; deterministic lowering receipts MUST NOT incorporate ambient browser observations as deterministic inputs.

## 6. Migration and release compatibility

Moving public exports out of core requires a sequenced cutover that protects the contributor's PR, preserves buildable intermediate heads, and honors package release policy. This section defines the work ordering, contributor acceptance rules, and public API policy.

### 6.1 Work ordering

Figure 6.1 and Table 6.1 define the proposed migration boundaries and prerequisite order. These work items are proposed boundaries, not existing Taskalisk issue identifiers; track them through the normal planning system with independently verifiable acceptance.

```mermaid
flowchart LR
  A[A. Contributor fix] --> C[C. Witness and parity prep]
  B[B. Boundary and API inventory] --> C
  C --> D[D. Atomic ownership cutover]
  D --> E[E. Browser and package acceptance]
  D --> F[F. Portable accessibility evolution]
```

_Figure 6.1. Migration dependency graph. A through E complete the boundary move; F evolves portable naming and localization separately._

| Work item | Outcome | Prerequisites |
| --- | --- | --- |
| A. Contributor fix | PR #1079 passes the normal gates and lands with attribution, or a credited maintainer-approved equivalent satisfies G1 | None |
| B. Boundary and compatibility inventory | Pinned map of callers, exports, dependencies, profiles, artifacts, receipts, test baselines, and release requirements | May start independently; refresh after A |
| C. Witness and comparison preparation | Existing witnesses preserved and portable comparison separable from orchestration | A, B |
| D. Atomic ownership cutover | Web owns browser code and shared projection authority; internal consumers and package edges migrate | C; approved release strategy from B |
| E. Browser and package acceptance | Independent browser, clean-package, compatibility, and sealed-suite evidence passes at the cutover head | D |
| F. Separate portable accessibility evolution | Explicit contract proposal and later implementation for naming/localization/expanded semantics | May be designed independently; implementation follows D and required schema decisions |

_Table 6.1. Proposed migration work items, outcomes, and prerequisites._

A, B, C, D, and E constitute the migration. Do not turn F into an unbounded prerequisite for moving the package boundary. Split D into preparatory PRs if useful, but the actual public ownership switch and corresponding internal consumer updates MUST land atomically at a coherent buildable head. If intermediate states are released, they must satisfy their own declared package and compatibility contracts. No knowingly broken integration head may be merged as a migration step.

### 6.2 Contributor acceptance

At the time of review, PR #1079 was open and reported targeted local tests rather than the sealed Docker gate. The original RFC records test-typecheck, lint ratchet, and BOM findings; refresh actual state rather than treating the historical list as current.

The contributor MUST NOT be asked to perform the architectural relocation. Maintain normal acceptance requirements without special exemption. Maintainers SHOULD help with environment-specific checks or offer a narrow follow-up patch when appropriate and with contributor consent where required. Preserve the contributor's commits or normal attribution and carry their regression tests forward. If #1079 cannot land, record the blocker. A remains open until a maintainer explicitly approves an equivalent resolution that credits the contributor and passes the named regression cases required by G1.

### 6.3 Public API and release policy

Inventory at least `lowerUiSceneToBrowser`, `renderUiSceneBrowserMarkup`, `createUiSceneBrowserDom`, `UI_SCENE_BROWSER_ENDPOINT_VERSION`, their companion public types and any public parity orchestration functions. Determine whether these are published public APIs, supported subpaths, or internal-only surfaces; record exact old and new import paths and affected supported consumers.

For browser-specific public exports, the destination is `@flyingrobots/bijou-web`; update examples, documentation, package manifests, export maps, declarations, and workspace consumers such as `examples/web-gpu`. Consumers must be able to install the released artifacts without relying on monorepo aliases or unpublished workspace internals.

Removing a supported public export from core is a breaking API change unless the governing published policy explicitly says otherwise. Do not assume a pre-1.0 package or an unreleased major. If the planned major release is available and its policy permits this cutover, use it; otherwise schedule the next authorized breaking release. Document migration in changelog/release notes and test a clean packed-package consumer against the intended version set. Packages may have distinct versions; publish a compatible set and document the required ranges, not an invented shared version number.

A core-to-web compatibility re-export, including lazy or type-only forwarding, is prohibited. If compatibility requires the old path until a later major, retain the previously shipped release or delay the breaking cutover; a separate opt-in compatibility adapter above both packages may be proposed if there is a demonstrated need, but cannot restore the same core import without violating the boundary. Do not maintain two independently evolving browser implementations as a permanent solution. Never label the cutover complete while supported target-specific implementation or exports remain in core.

The migration is not automatically a release blocker for any already-planned Bijou version; release timing must be explicitly reconciled with its current roadmap and inherited witness gates.

## 7. Definition of done

The migration is complete only when evidence at a pinned accepted head demonstrates every applicable gate in Table 7.1 and regression case in Table 7.2. A GitHub issue closure, file move count, or green unit-test subset is insufficient; record witness locations and the commit or packed artifact identity using the repository's existing evidence mechanisms.

| Gate | Required witness |
| --- | --- |
| G1. Contribution preserved | Merged #1079 or explicit maintainer-approved equivalent resolution with credit; its named regression cases still pass |
| G2. Dependency boundary | Acyclic package/import graph and a clean non-DOM core consumer, including declaration resolution |
| G3. Target ownership | Inventory shows all browser-specific public implementation, contracts, profiles, and target receipts owned by web, with no forbidden core re-export |
| G4. One authority | Projection/host tests show the same semantic decisions drive applicable markup, DOM creation, and patch paths; no independent naming or role tables for the same profile |
| G5. Existing contracts | Inherited browser and cross-target parity witnesses replayed; any intentional deltas are explicitly approved and versioned where necessary |
| G6. Browser semantics | Actual browser role/name/state checks, label update/removal, keyboard and focus checks, fresh-vs-patch comparisons, and applicable accessibility scans pass |
| G7. Receipt compatibility | Existing deterministic receipt/artifact witnesses match or have a documented, approved compatibility transition; verification support is demonstrated |
| G8. Release integrity | Packed-package import and type checks, examples, exports, compatible version ranges, changelog and migration instructions verified under the chosen release policy |
| G9. Repository quality | Required sealed CI, ratchets, review and inherited release gates pass; no unapproved exemptions or hidden acceptance reductions |

_Table 7.1. Acceptance gates G1–G9 required at the migration cutover head._

At minimum, include the regression matrix in Table 7.2. Where a case depends on a future schema feature, track it in work item F instead of claiming it is covered by the current contract.

| Case | Migration expectation |
| --- | --- |
| Named textbox and switch | Names computed by the browser match the landed fix |
| Button with visible label | Existing accessible name preserved, not overwritten by a new action-derived name |
| Literal/i18n fallback, empty label, multiple actions | Exact existing behavior retained and witnessed |
| Changed or removed action label | Correct name update or removal; no stale `aria-label` |
| Switch toggle and disabled control where supported | Meaningful state and correct keyboard/activation behavior |
| Fresh mount versus patch | Equivalent relevant observable facts for the final state |
| Semantic markup versus mounted output | Same supported static semantic facts; runtime behavior tested separately |
| Different target profile or paint-only surface | Explicit capability difference, no false parity pass or duplicate interaction surface |
| Deterministic inputs | Stable projection and governed proof identity where unchanged |
| Clean consumer | Core compiles without DOM-only requirements; web works from its intended published entry points |

_Table 7.2. Minimum regression matrix required to verify behavioral preservation across the boundary move._

Meeting all nine gates and ten regression cases ensures the relocation is verified end-to-end without weakening any inherited guarantee.

## 8. Follow-up roadmap and cool ideas

These proposals are non-blocking unless independently required by an existing contract. They do not authorize new public wire fields or expansion of release scope.

### 8.1 SHOULD — portable naming and text resolution

The follow-up items below establish first-class portable naming and localization once the boundary move is settled:

- Propose first-class portable labels, descriptions, and typed semantic relationships, with an explicit legacy action-label transition.
- Establish deterministic localization inputs, shared resolution rules, and locale-change reconciliation across applicable targets.
- Extend the supported role/state/interaction matrix under versioned capability rules, adding native semantic mechanisms before custom ARIA widgets.

These items belong in work item F and should be specified as separately reviewed contract evolutions.

### 8.2 COULD — semantic witnesses and developer experience

The ideas below are optional enhancements that build on the clean target boundary without blocking migration:

- **Accessibility receipt:** a separate observation artifact binds scene/profile identity and an explicit test environment to observed names, roles, states, and interaction results; it does not claim general accessibility certification.
- **Semantic differential debugger:** show expected portable facts, projected web facts, independently observed browser facts, and the exact scene identity or state transition responsible for divergence.
- **Metamorphic parity suite:** after the explicit naming contract ships, permute unrelated actions and assert names stay stable; vary supported locales, compare fresh mount with patch, and permute independent updates only where the scene contract says order is irrelevant.
- **Capability matrix as executable documentation:** derive human-readable target support and machine-readable fixture coverage from an authoritative typed mapping where practical, without using generated expectations as the only oracle.
- **Semantic projection source map:** trace an observed accessible control or diagnostic to the portable node, text reference, naming rule, and target profile that produced it.
- **GPU accessibility companion:** explore a single semantic DOM overlay or companion surface for GPU rendering, synchronized by scene identity, with focus, hit testing, and duplicate-exposure tests.

Each enhancement can be proposed and evaluated independently after work item E lands.

## 9. Alternatives and consequences

Evaluating the architectural alternatives clarifies why moving the entire browser boundary into `@flyingrobots/bijou-web` is the only option that eliminates split authority without polluting core.

### 9.1 Options considered

Table 9.1 compares the five options evaluated for the core/web boundary.

| Option | Ruling | Reason |
| --- | --- | --- |
| 1. Keep split HTML and ARIA ownership | Reject | Preserves divergent authority and target leakage into core |
| 2. Move full browser boundary to web | Adopt with invariants | Preserves portable meaning and gives the target one projection authority |
| 3. Leave HTML in core but strip ARIA from it | Reject | HTML, CSS, and browser contracts still pollute core; incomplete ownership fix |
| 4. Add a separate browser-lowering package now | Defer | May be justified by independent distribution later, but adds a package boundary without a demonstrated present need |
| 5. Make every renderer share the same physical output or a web-shaped IR | Reject | Confuses portable semantic intent with one target's realization |

_Table 9.1. Architectural options evaluated for the browser lowering boundary._

Option 2 resolves both the dependency cycle risk and the split semantic authority while deferring unnecessary package proliferation.

### 9.2 Consequences

Consequences include intentional migration effort, a possible major-version API break, moving cross-target tests to a higher layer, and a small amount of new boundary tooling. In exchange, core remains portable, web has an unambiguous owner for browser semantics, future target support can grow independently, and the existing proof and parity story becomes more credible rather than less.

## Appendices

The appendices record canonical terminology, architectural prior art, IEEE-style citations, and the production colophon for this RFC.

### Glossary

Table A.1 defines the canonical terms used across this RFC and its companion ADR, combining Bijou's design vocabulary with the browser-lowering boundary terms.

| Term | Meaning |
| --- | --- |
| Portable scene IR | Target-independent UI model (`ui-scene-ir/1`) owned by `@flyingrobots/bijou` core |
| Authoritative projection | Single per-profile semantic projection in `@flyingrobots/bijou-web` consumed by markup, mount, patch, and proof |
| Semantic profile | Browser target profile that promises interactive or static accessibility semantics |
| Paint-only profile | Visualization surface profile that omits interactive accessibility realization unless paired with an accessible companion |
| Independent witness | Observation extracted from realized target output (DOM, browser accessibility tree, terminal Surface) rather than source intent |
| Lowering | Translating portable UI meaning to fit a specific target or output mode (`interactive`, `static`, `pipe`, `accessible`) |
| Surface | Grid of styled terminal cells used by `@flyingrobots/bijou` and `@flyingrobots/bijou-tui` for terminal rendering |
| Component | Primitive UI unit in Bijou's design system that lowers across output modes |

_Table A.1. Key terms used in DL-047 and its companion ADR._

Using one canonical term per concept prevents browser mechanisms (such as `aria-label` or `role="switch"`) from being conflated with portable semantic intent.

### Prior art

Several existing architectures and Bijou design records shaped this boundary split. Table A.2 summarizes what each precedent contributed and where DL-047 diverges or stays bounded.

| Precedent | What it did | What DL-047 adopts or does differently |
| --- | --- | --- |
| Profunctor Optics website (`page-contract` / `page-compiler` / `page-html`) | Separated portable page declarations from compilation and HTML emission | Adopts the declaration-vs-target split architecturally without introducing a new compiler package |
| [DL-038 Wesley Boundary](./DL-038-wesley-boundary.md) | Separated generated schema contracts from target host execution | Adopts the acyclic dependency rule and explicit contract boundary |
| Bijou terminal lowering (`@flyingrobots/bijou-tui`) | Lowered portable Components across `interactive`, `static`, `pipe`, and `accessible` modes outside core | Aligns `@flyingrobots/bijou-web` with the same target-owned lowering model without forcing visual parity |
| [PR #1079](https://github.com/flyingrobots/bijou/pull/1079) (issue [#871](https://github.com/flyingrobots/bijou/issues/871)) | Derived accessible names for textbox and switch controls from targeted action labels | Preserves the landed naming behavior and regression tests as a compatibility rule during relocation, while deferring first-class naming fields to a versioned schema follow-up |

_Table A.2. Prior art and architectural precedents informing DL-047._

Each precedent reinforces the same rule: portable contracts express what an interface means, while target packages decide how a platform realizes it.

### Citations

The numbered citations below record the standards, repository artifacts, and guidance that anchor the requirements in this RFC.

- [1] A. Yener (`@attilayener`), "fix(web): name textbox and switch controls from action labels," *GitHub Pull Request #1079* (for Issue #871), Dec. 6, 2026. [Online]. Available: https://github.com/flyingrobots/bijou/pull/1079 — Supports the motivation, legacy action-label fallback rule, and contributor regression witnesses in §§1.1, 4.2, 6.2, and 7.
- [2] J. Ross, "DL-038 Wesley Boundary," *Bijou Design Library*, 2026. [Online]. Available: ./DL-038-wesley-boundary.md — Supports the acyclic package boundary and contract-vs-target separation in §§2.2 and 2.3.
- [3] J. Ross, ChatGPT, and Gemini 4 Hydrogen (Medium), "ADR — Accept DL-047: Web Lowering and Accessibility Boundary," *Bijou Architecture Decision Records*, Dec. 6, 2026. [Online]. Available: ../adr/ADR-DL-047-accept-web-lowering-and-accessibility-boundary.md — Records the binding MUST/SHOULD/COULD/DON'T acceptance ruling for this RFC.
- [4] W3C, "Accessible Rich Internet Applications (WAI-ARIA) 1.2," *W3C Recommendation*, Jun. 2023. [Online]. Available: https://www.w3.org/TR/wai-aria-1.2/ — Supports native-first semantics, role/state constraints, and `aria-disabled` / `aria-expanded` rules in §3.3.
- [5] W3C, "Providing Accessible Names and Descriptions," *ARIA Authoring Practices Guide (APG)*, 2026. [Online]. Available: https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/ — Supports distinguishing visible labels, accessible names, and descriptions in §§3.3, 4.1, and 4.2.
- [6] W3C, "Accessible Name and Description Computation 1.1," *W3C Recommendation*, Dec. 2018. [Online]. Available: https://www.w3.org/TR/accname-1.1/ — Supports relying on browser-computed accessible names rather than custom name algorithms in §§1.3, 4.2, and 5.2.
- [7] Microsoft Playwright, "Accessibility testing," *Playwright Documentation*, 2026. [Online]. Available: https://playwright.dev/docs/accessibility-testing — Supports real-browser role/name locators and `@axe-core/playwright` verification gates in §5.2.

Together, these sources ground both the package-boundary architecture and the browser accessibility invariants without conflating automated scans with full assistive-technology certification.

### Colophon

Original draft dated 2026-12-06; editorial revision dated 2026-12-06 by James Ross, ChatGPT (editorial revision), and Gemini 4 Hydrogen (Medium) (Markdown standards, captions, and Mermaid diagrams). Acknowledgments: this RFC traces directly to [PR #1079](https://github.com/flyingrobots/bijou/pull/1079) by Attila (`@attilayener` on GitHub), Bijou's first external contribution, which exposed the split browser-lowering boundary between core and web while fixing accessible naming for textbox and switch controls. Formatted against `MARKDOWN.md` and `DOCUMENTATION_STANDARDS.md` and checked with `wide-md --check`. The original draft's formatting-pass claim does not transfer to this revision. James Ross ratified the companion ADR on December 16, 2026. The editor reviewed the supplied RFC and public PR summary and checked accessibility reference guidance; the repository source, current package API/release inventory, full CI, and local documentation tooling were not executed. The inventory and witness gates above deliberately require implementers to verify those facts.
