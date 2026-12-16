---
title: DL-042 Catalog Messages Use Unicode MessageFormat 2
lane: localization
priority: high
github_issue: 970
status: decided
keywords:
  - localization
  - i18n
  - messageformat
  - turnphrase
---

# Catalog Messages Use Unicode MessageFormat 2

## Linked Work

- Decision issue: flyingrobots/bijou#970 (container flyingrobots/bijou#992)
- Changes: flyingrobots/bijou#677 (plural selection), which now builds on this
- Unblocks: flyingrobots/bijou#971 (select), #973 (inline formatting),
  #974 (rich text), #978 (generated types)

## Sponsors

- **Human:** James Ross — accepted the recommendation on 2026-11-28.
- **Agent:** Claude — compared the options and recorded the decision.

## Decision Summary

Turnphrase catalog messages use **Unicode MessageFormat 2** (MF2). Plural, select,
inline formatting and markup are all MF2 syntax. Today's `{name}` placeholders
migrate to MF2's `{$name}` once, mechanically.

## The same messages in each option

**A plural message**, "1 fact" and "5 facts":

- (a) Placeholders with value kinds: the CSV row's value kind is `plural` and its
  value is `{"one":"{count} fact","other":"{count} facts"}`.
- (b) ICU MessageFormat 1: `{count, plural, one {# fact} other {# facts}}`
- (c) MessageFormat 2:

  ```text
  .input {$count :number}
  .match $count
  one {{{$count} fact}}
  *   {{{$count} facts}}
  ```

**A select message**, wording chosen by role:

- (a) A second value kind, `select`, with a JSON object of cases.
- (b) `{role, select, admin {You can change every setting.} other {You can change your own settings.}}`
- (c) MessageFormat 2:

  ```text
  .input {$role :string}
  .match $role
  admin {{You can change every setting.}}
  *     {{You can change your own settings.}}
  ```

**A tagged message**, emphasis the translator can move:

- (a) No form: the emphasis needs its own key, split from the sentence.
- (b) Rich-text tags as FormatJS reads them: `<b>Windows is partly verified.</b> The rest of the suite runs only on Linux.`
- (c) MessageFormat 2 markup: `{#b}Windows is partly verified.{/b} The rest of the suite runs only on Linux.`

## Why MessageFormat 2

- It is the Unicode standard. The specification is final, and the JavaScript
  `messageformat` package (version 4) implements it as of LDML 48 (October 2025)
  and doubles as a polyfill for the proposed ECMA-402 `Intl.MessageFormat`. The
  proposal's current TC39 stage was not confirmed when this was recorded.
- Markup is part of the syntax, so flyingrobots/bijou#974's rich-text tree needs
  no separate tag language.
- Declarations (`.input`, `.local`) give flyingrobots/bijou#978 the argument
  names and types to generate.
- A new toolkit can lead on the coming standard rather than trail on the old one
  (DL-040).

## Migration

- **Today's messages.** `{name}` becomes `{$name}`. A literal brace becomes
  `\{` or `\}`. A one-time script rewrites the source CSV and every translation,
  in the same pull request as the first MF2 runtime, and the runtime then reads
  only MF2.
- **DOGFOOD's CSV.** The columns do not change. Message values change text only;
  the `string` value kind stays.
- **flyingrobots/bijou#677.** Its plural value kind is replaced: it implements
  `.match` on `:number` selectors with `Intl.PluralRules`. Its acceptance checks
  (the ru and ar category tables, fallback to the `*` case, a CSV round trip)
  still apply.
- **Interchange.** Translation platforms that read only ICU MessageFormat 1 get
  an MF1 export from Turnphrase's tools, converted where MF1 can express the message.

## Consequences

- The first MF2 task decides whether to depend on the `messageformat` package or
  write a parser. The core runtime has no dependencies today; a dependency on the
  reference implementation of the coming `Intl.MessageFormat` is an acceptable
  exception, behind the formatter port so it can be replaced.
- Translators see `{$name}` and `.match` blocks. Turnphrase's checks
  (flyingrobots/bijou#979) and translator notes must explain them.
- MF2 support in translation platforms is narrower than MF1 support today; the
  MF1 export covers the gap.

## Options Considered

- **(a) Placeholders with value kinds.** Rejected: every feature needs its own
  value kind, markup has no form, and no translation tool reads it.
- **(b) An ICU MessageFormat 1 subset.** Rejected as the source format: nested
  plural and select are hard for translators, and markup is not part of the
  standard. It stays as an export format.
