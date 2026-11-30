---
title: DL-040 Bijou's i18n Packages Become an Independent Localization Toolkit
lane: localization
priority: high
github_issue: 993
status: decided
keywords:
  - localization
  - i18n
  - packaging
  - translation
---

# Bijou's i18n Packages Become an Independent Localization Toolkit

## Linked Work

- Decision issue: flyingrobots/bijou#993
- Plan: container flyingrobots/bijou#992 (24 tasks, flyingrobots/bijou#968 to
  flyingrobots/bijou#991)
- Decided next: the product boundary, name and repository
  (flyingrobots/bijou#968), and the message syntax (flyingrobots/bijou#970)
- Related: [DL-035](./DL-035-translation-glossary.md), the translation glossary;
  DL-039, machine-drafted translations (flyingrobots/bijou#960)

## Sponsors

- **Human:** James Ross — decided on 2026-11-28: "That pitch holds up for me,
  and it's worth doing."
- **Agent:** Claude — wrote the gap analysis and recorded the decision.

## Decision Summary

The four i18n packages (`@flyingrobots/bijou-i18n`, `bijou-i18n-tools`,
`bijou-i18n-tools-node` and `bijou-i18n-tools-xlsx`) become an independent
localization toolkit. Any TypeScript project can adopt it, and it works
especially well with Bijou. Bijou consumes it as an ordinary dependency, and
Bijou-specific behaviour lives in a separate adapter package.

## Context

Bijou is meant to appeal to teams that ship in several languages. Its i18n
packages already have strengths that most i18n libraries lack: catalogs keyed by
namespace and id, a source hash on every translation that marks it `stale` when
the English changes, CSV, TSV, XLSX and JSON exchange, pseudo-localization that
leaves placeholders alone, and a push and pull port for a translation service.

Measured against the leading runtimes (FormatJS, i18next, Lingui, Fluent) and
translation platforms (Crowdin, Phrase, Lokalise), they fall short in these ways:

- No plural or select messages. `interpolate` replaces only `{name}`, so the
  DOGFOOD string `blocks.preview.loweringFacts` (`{count} facts`) renders
  "1 facts".
- No number, date or time formatting inside a message, and fixed styles
  (dates always `medium`, lists always "and").
- One fallback locale instead of a chain, so `pt-BR` cannot fall back to `pt`.
- Direction set by hand rather than derived from the locale.
- No markup inside messages and no generated types for keys and arguments.
- No checks that a translation keeps its source's placeholders and terms, no
  glossary, no translation memory, no extraction of keys from source code, and no
  XLIFF.
- No review states beyond `current`, `stale` and `missing`, which is why DL-039
  had to record machine drafts as `current`.
- No way to translate documents: Markdown cannot enter the string tables.

On 2026-11-28, the README was translated into zh-Hans and Spanish by 13 models
with one fixed prompt and graded by a script and by reading. Every structural
error a model made (broken bold, a wrong heading level, cut alt text, a wrong
language line) would have been impossible with document segmentation and
deterministic checks. The remaining errors, dropped clauses and changed claims,
are what a reviewer still has to catch.

The packages are already independent in code: none of them imports Bijou, and
`bijou-tui` is the only Bijou package that imports them.

## Decision

The toolkit's position is different from a runtime library plus a hosted
platform:

- **Git-native string tables.** Catalogs live in the repository, every
  translation carries a source hash, and every change is reviewable in a pull
  request.
- **Deterministic checks.** Placeholders, glossary terms and document structure
  are checked by code, not by a reviewer's eye.
- **A built-in LLM translation pipeline.** Machine drafts go through a fixed
  prompt, the checks and one targeted retry, and are recorded as machine drafts
  until a person reviews them.
- **Layout-aware checks with Bijou.** Through a render port, the Bijou adapter
  renders each locale's strings in their real components and reports overflow,
  wrapping and direction problems, which no translation platform can see.

These principles govern the work:

1. **The core never imports Bijou.** A Code Dojo check enforces it
   (flyingrobots/bijou#969).
2. **Bijou-specific behaviour lives in the adapter package:** rendering rich-text
   messages as Bijou text styles (flyingrobots/bijou#975) and the layout render
   port (flyingrobots/bijou#990).
3. **Standards before invention.** The message syntax (flyingrobots/bijou#970)
   and XLIFF 2 exchange (flyingrobots/bijou#985) let teams bring existing
   catalogs and translation tools.
4. **Develop in this repository, then move.** New work lands here under the seal
   and CI. The packages move to their own repository (flyingrobots/bijou#991)
   once the message syntax, the placeholder check and document segmentation have
   landed.

## Consequences

- Bijou names and vocabulary leave the toolkit's API and examples. "Block",
  DOGFOOD and the `bijou.dogfood` namespace stay in Bijou's catalogs.
- The current package names are provisional until flyingrobots/bijou#968
  decides the product name. Renaming after the first release under a new name is
  a breaking change.
- flyingrobots/bijou#677 (plural selection) now waits on the message syntax
  decision, because its current design adds a plural value kind and rejects ICU
  MessageFormat.
- The toolkit competes with FormatJS, i18next and Lingui outside Bijou, so the
  message syntax decision weighs compatibility with existing catalogs and tools
  more heavily than a Bijou-only design would.
- Until flyingrobots/bijou#991 lands, the packages release with Bijou, at
  Bijou's version.

## Options Considered

- **Keep the packages as Bijou's own i18n.** Rejected: the work to make them
  top-tier is the same either way, and an independent toolkit reaches teams that
  do not use Bijou, while still giving Bijou users the best integration.
- **Move the packages to their own repository first.** Rejected: feature work
  would stall on release plumbing before any new feature exists, and this
  repository's seal and CI already cover the packages.
- **Adopt an existing runtime such as FormatJS and keep only the tools.**
  Not chosen now: flyingrobots/bijou#970 compares the message syntaxes, and
  adopting a standard syntax keeps that path open without giving up the
  zero-dependency runtime.
