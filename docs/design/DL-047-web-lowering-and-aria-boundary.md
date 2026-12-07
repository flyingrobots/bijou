---
title: DL-047 Web Lowering and Accessibility Boundary
subtitle: Moving HTML lowering and ARIA projection out of @flyingrobots/bijou into @flyingrobots/bijou-web
summary: Proposal to move ui-scene-ir browser lowering and all ARIA attribute projection from @flyingrobots/bijou core into @flyingrobots/bijou-web so core remains target-agnostic.
type: decision
status: draft
visibility: public
authors:
  - James Ross
  - Gemini 4 Hydrogen (Medium)
created: 2026-12-06T18:31:09-08:00
related:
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
---

# DL-047 Web Lowering and Accessibility Boundary

## Table of Contents

- [Mind Map](#mind-map)
- [Executive Summary](#executive-summary)
- [1. Problem Statement](#1-problem-statement)
- [2. Architectural Target](#2-architectural-target)
- [3. Refactoring Plan](#3-refactoring-plan)
- [4. Parity and Dependency Impact](#4-parity-and-dependency-impact)
- [5. Accessibility Roadmap](#5-accessibility-roadmap)
- [Appendices](#appendices)

## Mind Map

The refactoring separates Bijou's target-agnostic scene IR in `@flyingrobots/bijou` from the web/HTML target boundary in `@flyingrobots/bijou-web`.

```mermaid
mindmap
  root((DL-047 Web Lowering Boundary))
    Core (@flyingrobots/bijou)
      ui-scene-ir/1 contract
      Schema validation & receipts
      Target-agnostic parity contract
      Zero HTML, CSS, or ARIA
    Web Target (@flyingrobots/bijou-web)
      IR to HTML lowering
      All ARIA & accessible names
      i18n label resolution
      DOM mount & patcher
    Parity & Testing
      Browser parity moves to bijou-web
      Axe & Playwright role checks
      No circular package deps
```

_Figure 1. Mind map of the package boundary split between `@flyingrobots/bijou` and `@flyingrobots/bijou-web`._

The core package owns portable contracts, while `@flyingrobots/bijou-web` owns every browser, HTML, and ARIA concern.

## Executive Summary

Bijou should move browser HTML lowering (`ui-scene-browser*.ts`) and all ARIA projection out of `@flyingrobots/bijou` into `@flyingrobots/bijou-web`, leaving `@flyingrobots/bijou` strictly focused on core contracts, validation, and target-agnostic lowering primitives.

| Option | Pros | Cons | Remarks |
| --- | --- | --- | --- |
| Keep HTML lowering in `@flyingrobots/bijou` and ARIA split across `bijou` and `bijou-web` | Zero immediate file moves; keeps `ui-scene-parity` inside `packages/bijou` | Core leaks HTML tags, inline CSS, and `aria-label`, while `dom-elements.ts` owns `role` and `aria-checked`; two owners for accessibility | Current state as of PR #1079 |
| Move HTML lowering and all ARIA projection into `@flyingrobots/bijou-web` | One owner for HTML, CSS, and ARIA; matches `page-contract` / `page-html` boundary; keeps core target-agnostic | Requires relocating `ui-scene-browser*.ts` and browser parity witnesses out of `packages/bijou` | **Recommended** |
| Keep `ui-scene-browser*.ts` in `bijou` emitting only `data-bijou-*` and map all ARIA in `bijou-web` | Keeps ARIA in `bijou-web` without moving `ui-scene-browser*.ts` | HTML tag selection (`div`/`span`), inline CSS, and `UiSceneBrowserDocument` still live in core | Half-measure; core still owns HTML markup |

_Table 1. Options for owning browser HTML lowering and ARIA projection._

**Recommendation:** Adopt Option 2 in a dedicated refactoring PR after landing PR #1079. Let PR #1079 land its `aria-label` fix without architectural churn for an external contributor, then consolidate all IR-to-HTML and ARIA projection into `@flyingrobots/bijou-web`.

---

## 1. Problem Statement

### 1.1 Split ownership of ARIA and HTML

Browser lowering and DOM accessibility are split across two packages with contradictory boundaries. During review of [flyingrobots/bijou#1079](https://github.com/flyingrobots/bijou/pull/1079) (fixing [flyingrobots/bijou#871](https://github.com/flyingrobots/bijou/issues/871)), `ui-scene-browser-attributes.ts` in `@flyingrobots/bijou` added `aria-label` emission for `textbox` and `switch` nodes, while `packages/bijou-web/src/dom-elements.ts` already owned HTML tag selection (`<button>`, `<input>`) and other ARIA attributes (`role="switch"`, `aria-checked`, `tabindex="0"`).

```mermaid
flowchart LR
  IR["ui-scene-ir/1 (packages/bijou)"] --> BrowserAttr["ui-scene-browser-attributes.ts (packages/bijou)<br/>emits data-bijou-* AND aria-label"]
  BrowserAttr --> Markup["ui-scene-browser-markup.ts (packages/bijou)<br/>emits div/span markup + inline style"]
  BrowserAttr --> DomHost["dom-elements.ts (packages/bijou-web)<br/>maps to button/input + role/aria-checked"]
```

_Figure 1.1. Current split boundary where `@flyingrobots/bijou` emits HTML markup and `aria-label` while `@flyingrobots/bijou-web` emits element tags, `role`, and `aria-checked`._

In fact, `packages/bijou-web/src/dom-elements.ts` explicitly documents that *"The browser seam maps no role to ARIA, so the host does"*, which PR #1079 had to break because `scene.actions` (`UiAction.label`) was only indexed inside `packages/bijou/src/core/ui-scene-browser-attributes.ts`.

### 1.2 Core pollution

`@flyingrobots/bijou` currently ships browser-specific HTML, CSS, and DOM abstractions inside `packages/bijou/src/core/`. Table 1.1 lists the browser modules currently housed in core.

| Module in `packages/bijou/src/core/` | Responsibility | Belongs in core? |
| --- | --- | --- |
| `ui-scene-browser.ts` | Public browser lowering barrel | No (`bijou-web`) |
| `ui-scene-browser-contract.ts` | `UiSceneBrowserElement`, `UiSceneBrowserDocument`, target profiles | No (`bijou-web`) |
| `ui-scene-browser-lowering.ts` | Lowers `UiSceneIr` to `UiSceneBrowserElement` tree | No (`bijou-web`) |
| `ui-scene-browser-attributes.ts` | Collects scene facts and lowers `data-bijou-*` and `aria-label` | No (`bijou-web`) |
| `ui-scene-browser-style.ts` | Builds inline CSS strings from node styles and token colors | No (`bijou-web`) |
| `ui-scene-browser-markup.ts` | Serializes `UiSceneBrowserElement` trees to HTML strings | No (`bijou-web`) |
| `ui-scene-browser-dom.ts` | Builds DOM nodes via host `document.createElement` | No (`bijou-web`) |
| `ui-scene-browser-target.ts` | Validates browser target profiles and node kinds | No (`bijou-web`) |
| `ui-scene-browser-proof.ts` | Generates browser lowering proof receipts | No (`bijou-web`) |

_Table 1.1. Browser-specific modules currently located inside `packages/bijou/src/core/`._

Keeping HTML tag generation, inline CSS serialization, and ARIA semantics in core violates the separation established in [DL-038](./DL-038-wesley-boundary.md), where core owns portable contracts and pure emitters while target runtimes own platform-specific execution.

---

## 2. Architectural Target

### 2.1 Prior art in `profunctor-optics-website`

The `profunctor-optics-website` repository demonstrates the target three-layer separation for GraphQL-authored UI blocks lowered to HTML[^1]. In that system, `page-contract` defines portable, renderer-free IR (`page-blocks.graphql` lowered via Wesley L1 IR), `page-compiler` compiles authored pages into validated IR artifacts, and `page-html` owns the entire semantic HTML target boundary—tree traversal, HTML element/attribute emission, landmarks, and source-map identity.

```mermaid
flowchart LR
  GraphQL["GraphQL Blocks / App DSL"] --> Core["@flyingrobots/bijou<br/>ui-scene-ir/1, validation, receipts"]
  Core --> Web["@flyingrobots/bijou-web<br/>IR -> HTML/DOM, all ARIA, i18n labels, patching"]
  Core --> Tui["@flyingrobots/bijou-tui<br/>Terminal lowering & runtime"]
  Core --> Geordi["Geordi / GPU hosts<br/>Cell & shader projection"]
```

_Figure 2.1. Target package architecture aligning Bijou with `page-contract` (core IR) and `page-html` (`@flyingrobots/bijou-web`)._

Applying this boundary to Bijou makes `@flyingrobots/bijou-web` the single owner of the IR-to-HTML target boundary, just as `page-html` is for Profunctor Pages.

### 2.2 Single owner for HTML and ARIA

Under this target, `@flyingrobots/bijou` has zero knowledge of HTML tags, CSS properties, `DOM` document interfaces, or ARIA attributes. `@flyingrobots/bijou-web` owns:

1. Lowering `UiSceneIr` directly to semantic HTML elements (`<input type="text">`, `<button type="button">`, `<div role="region">`) or `UiSceneBrowserElement` trees.
2. All ARIA semantics (`aria-label`, `aria-describedby`, `aria-checked`, `aria-disabled`, `aria-required`, `aria-invalid`, `role`, `tabindex`) in one mapping table.
3. Live DOM mounting and patching (`mountBijouDom()`, `createDomPatcher()`).
4. Browser target proof receipts and HTML serialization (`renderUiSceneBrowserMarkup()`).

Consolidating these four responsibilities into `@flyingrobots/bijou-web` eliminates the split between `ui-scene-browser-attributes.ts` and `dom-elements.ts`.

---

## 3. Refactoring Plan

### 3.1 Phase 1: Land PR #1079 cleanly

Land [flyingrobots/bijou#1079](https://github.com/flyingrobots/bijou/pull/1079) on its current architecture once the contributor resolves the `npm run typecheck:test` error (`dispatchAction` in `dom-accessible-name.test.ts`), the two Code Dojo ESLint ratchet errors, and the UTF-8 BOMs. Asking an external contributor to reorganize package boundaries mid-PR would add unnecessary friction for a well-scoped bug fix.

### 3.2 Phase 2: Relocate `ui-scene-browser*` to `@flyingrobots/bijou-web`

Move the `ui-scene-browser*.ts` implementation files, their test suites (`ui-scene-browser.part01-05.test.ts`), and `ui-scene-browser.test-support.ts` from `packages/bijou/src/core/` into `packages/bijou-web/src/`. Merge the attribute lowering in `ui-scene-browser-attributes.ts` with `dom-elements.ts` so `hostSpec()` and `lowerUiSceneToBrowser()` share a single HTML/ARIA projection table without an intermediate `aria-label` pass in core.

### 3.3 Phase 3: Deprecate and remove browser exports from `@flyingrobots/bijou`

Check all workspace and downstream consumers of `lowerUiSceneToBrowser`, `renderUiSceneBrowserMarkup`, `createUiSceneBrowserDom`, and `UI_SCENE_BROWSER_ENDPOINT_VERSION` from `@flyingrobots/bijou`. Re-export them temporarily from `@flyingrobots/bijou` only if a pre-1.0 deprecation shim is needed, or update internal consumers (`packages/bijou-web`, `examples/web-gpu`) in the same PR and remove the exports from `packages/bijou/src/index.ts`.

---

## 4. Parity and Dependency Impact

### 4.1 Resolving the `ui-scene-parity` dependency

The primary reason `ui-scene-browser*.ts` lived in `packages/bijou` is that `packages/bijou/src/core/ui-scene-parity.ts` and `ui-scene-parity-browser-facts.ts` compare terminal lowering against browser lowering inside `packages/bijou` tests. Because `@flyingrobots/bijou-web` depends on `@flyingrobots/bijou` and `@flyingrobots/bijou-tui`, `packages/bijou` cannot import `@flyingrobots/bijou-web` without creating a circular dependency.

| Component | Current location | Target location | Reason |
| --- | --- | --- | --- |
| `ui-scene-parity-contract.ts`, `ui-scene-parity-compare.ts`, `ui-scene-parity-findings.ts` | `packages/bijou/src/core/` | `packages/bijou/src/core/` | Target-agnostic parity comparison engine |
| `ui-scene-parity-terminal-facts.ts` | `packages/bijou/src/core/` | `packages/bijou/src/core/` (or `bijou-tui`) | Extracts facts from terminal surface/proof |
| `ui-scene-parity-browser-facts.ts` | `packages/bijou/src/core/` | `packages/bijou-web/src/` | Extracts facts from `UiSceneBrowserElement` |
| `ui-scene-parity.part01-04.test.ts` (browser vs terminal checks) | `packages/bijou/src/core/` | `packages/bijou-web/src/` or `tests/` | Sits above both `bijou-tui` and `bijou-web` |

_Table 4.1. Relocation of browser parity witnesses to avoid circular dependencies between `bijou` and `bijou-web`._

Moving `ui-scene-parity-browser-facts.ts` and the cross-target parity tests up to `packages/bijou-web` (or root `tests/`) keeps the dependency graph strictly acyclic: `bijou` → `bijou-tui` → `bijou-web` → `tests/`.

---

## 5. Accessibility Roadmap

### 5.1 Immediate contract improvements in `@flyingrobots/bijou-web`

Once HTML lowering and ARIA projection live together in `@flyingrobots/bijou-web`, four improvements become straightforward:

1. **First-class `label` / `description` on `UiNode`:** Add optional `label?: UiTextRef` and `description?: UiTextRef` fields to `UiNode` in `ui-scene-ir/1` (falling back to the first targeted `UiAction.label` when absent) so multi-action controls, read-only meters/regions, and `aria-describedby` hints do not depend on action ordering.
2. **Full `i18n` `UiTextRef` resolution:** Replace the fallback-only `label.fallback` read introduced in PR #1079 with full `i18n` catalog resolution through the active web context.
3. **Extended ARIA state mapping:** Map `disabled`, `required`, `invalid`, and `expanded` node states uniformly to `aria-disabled`, `aria-required`, `aria-invalid`, and `aria-expanded` in the unified `bijou-web` element/attribute table.
4. **Automated Chrome accessibility checks:** Add `@axe-core/playwright` (or Playwright `getByRole(..., { name })` and aria-snapshot assertions) to the `Browser Suite (web-gpu, Chrome)` CI job on `dom.html` and `dogfood.html` so missing accessible names fail CI automatically.

These four steps turn PR #1079's point fix into a durable accessibility contract across all web-mounted Bijou scenes.

---

## Appendices

### Glossary

| Term | Meaning |
| --- | --- |
| `ui-scene-ir/1` | Bijou's target-agnostic declarative UI scene intermediate representation defined in `packages/bijou/src/core/ui-scene-contract.ts`. |
| Browser seam | The boundary in `ui-scene-browser*.ts` that lowers `UiSceneIr` to browser element descriptors, attributes, styles, and markup. |
| DOM host | The runtime in `packages/bijou-web/src/` (`mountBijouDom()`, `dom-elements.ts`, `dom-patch.ts`) that instantiates and patches real DOM nodes. |
| Accessible name | The W3C AccName string exposed by an HTML element to screen readers and automated tools (`aria-label`, `<label>`, or button text). |

_Table A.1. Glossary of terms used in this document._

### Prior Art

- **`profunctor-optics-website` (`page-contract` / `page-compiler` / `page-html`)**: Separates GraphQL-defined block contracts (`page-blocks.graphql` → Wesley L1 IR) from semantic HTML target lowering (`page-html`), keeping renderer and DOM assumptions out of the contract layer.
- **[DL-038](./DL-038-wesley-boundary.md)**: Established the same pattern for GraphQL/Wesley in Bijou by moving SDL parsing and subprocess invocation out of `@flyingrobots/bijou` core into Node-only modules.

### References

[^1]: J. Ross, "Profunctor Page Contract and HTML Boundary (`packages/page-contract/README.md`, `packages/page-html/README.md`)," *profunctor-optics-website*, 2026. Supports the three-layer contract/compiler/HTML-target separation in Section 2.1.

### Colophon

- **Date:** 2026-12-06
- **Authors:** James Ross, Gemini 4 Hydrogen (Medium)
- **Standards applied:** `/Users/james/.agents/MARKDOWN.md`, `/Users/james/.agents/DOCUMENTATION_STANDARDS.md`, `/Users/james/.agents/WEB_STYLE.md`
- **Formatting check:** `wide-md --check` passed (`0 would change, 1 unchanged, 0 failed`)
- **Review status:** Agent-written draft; pending human review
