---
title: DL-041 Turnphrase Is the Independent i18n Toolkit, and Its Core Never Imports Bijou
lane: localization
priority: high
github_issue: 968
status: decided
keywords:
  - localization
  - i18n
  - packaging
  - turnphrase
---

# Turnphrase Is the Independent i18n Toolkit, and Its Core Never Imports Bijou

## Linked Work

- Decision issue: flyingrobots/bijou#968 (container flyingrobots/bijou#992)
- Follows: DL-040, the independent i18n toolkit (flyingrobots/bijou#993)
- Enforced by: flyingrobots/bijou#969
- Applied by: flyingrobots/bijou#991 (own repository)

## Sponsors

- **Human:** James Ross — accepted the recommended boundary on 2026-11-28, and
  chose the name Turnphrase on 2026-11-29 after Glossa proved too crowded.
- **Agent:** Claude — proposed the options and recorded the decision.

## Decision Summary

The independent i18n toolkit is called **Turnphrase**: to turn a phrase is to
put it well, and the toolkit turns phrases from one language into another. It is
developed in this repository under new package names, then moves to its own
repository, `flyingrobots/turnphrase`, once the core features exist
(flyingrobots/bijou#991). A separate adapter
package carries everything that needs Bijou.

## Packages

| Package | Comes from | Holds |
| --- | --- | --- |
| `@flyingrobots/turnphrase` | `@flyingrobots/bijou-i18n` | The runtime: catalogs, message formatting, fallback, direction |
| `@flyingrobots/turnphrase-tools` | `@flyingrobots/bijou-i18n-tools` | String tables, exchange formats, checks, translation memory, segmentation |
| `@flyingrobots/turnphrase-node` | `@flyingrobots/bijou-i18n-tools-node` | File-system loaders and the command-line tools |
| `@flyingrobots/turnphrase-xlsx` | `@flyingrobots/bijou-i18n-tools-xlsx` | XLSX workbook exchange |
| `@flyingrobots/turnphrase-bijou` | new | The Bijou adapter: rich-text rendering as Bijou text styles and the layout render port |

_Table 1. Turnphrase's packages and where each comes from._

The first four are the **core**. The adapter stays in this repository after the
core moves, because it depends on Bijou and releases with it.

## The import rule

Enforced by flyingrobots/bijou#969, as one checkable sentence:

> No source file and no `package.json` dependency in a core package imports or
> depends on a package whose name starts with `@flyingrobots/bijou`, except the
> four core packages' own former names while the rename is in progress.

## Where the planned work lands

- **Core:** flyingrobots/bijou#970 to flyingrobots/bijou#974, #976 to #978,
  #979 to #989, and the render port's interface from #990.
- **Adapter (`turnphrase-bijou`):** flyingrobots/bijou#975 (rich text as Bijou
  styles) and the render port's implementation from flyingrobots/bijou#990.
- **Repository infrastructure:** flyingrobots/bijou#969 (the import check) and
  flyingrobots/bijou#991 (the move).

## Consequences

- The rename from `bijou-i18n*` to `turnphrase*` is its own task. The old package
  names get one final release that re-exports Turnphrase and is marked deprecated,
  so existing users are not broken at once.
- `bijou-tui` imports `@flyingrobots/turnphrase` after the rename, and
  `@flyingrobots/turnphrase-bijou` where it renders rich text.
- Bijou vocabulary leaves the core's API, examples and docs (DL-040).
- The scoped names are the published form. The unscoped npm name `turnphrase`
  holds a placeholder that points to them, and the repository name
  `flyingrobots/turnphrase` is reserved; on 2026-11-29 neither npm, GitHub nor a
  web search showed any other software of that name.

## Options Considered

- **Keep the `bijou-i18n*` names in this repository.** Rejected: the name tells
  teams outside Bijou that the toolkit is not for them.
- **Move to its own repository now.** Rejected in DL-040: feature work would
  stall on release plumbing.
- **Glossa**, chosen on 2026-11-28. Dropped: the name is already in wide use,
  and the unscoped npm name `glossa` is a security holding package.
- **Other names:** Phrasebook, Parlance and Lexis were offered; Rosetta,
  Dialect, Lingua and Polyglot were skipped because i18n libraries already use
  them.
- **Adapter inside Bijou's own packages instead of a separate package.**
  Rejected: a separate package keeps Bijou's core free of i18n rendering code
  for apps that do not localize.
