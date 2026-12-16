---
title: DL-043 Translations Record a Review State and a Separate Stale Flag
lane: localization
priority: medium
github_issue: 981
status: decided
keywords:
  - localization
  - i18n
  - translation
  - review
---

# Translations Record a Review State and a Separate Stale Flag

## Linked Work

- Decision issue: flyingrobots/bijou#981 (container flyingrobots/bijou#992)
- Amends: DL-039, machine-drafted translations (flyingrobots/bijou#960)
- Applied by: flyingrobots/bijou#982 (string tables), flyingrobots/bijou#986
  (machine-translation adapter)

## Sponsors

- **Human:** James Ross — accepted the recommendation on 2026-11-28.
- **Agent:** Claude — compared the options and recorded the decision.

## Decision Summary

A translation records two separate facts:

1. **Its review state**: who stands behind the text.
2. **Whether it is stale**: whether the source changed after the text was
   written.

Today's single status (`current`, `stale`, `missing`) mixes the two.

## Review states

| State | Meaning | Set by | DOGFOOD shows |
| --- | --- | --- | --- |
| `missing` | No translation | The tools, when a row has no value | The source text |
| `machine` | Drafted by a model or an agent; no fluent person has checked it | The machine-translation adapter (flyingrobots/bijou#986), or whoever imports a draft | The translation |
| `reviewed` | A person fluent in the locale checked it against the source | That person, by setting the state in the string table or on import | The translation |

_Table 1. The three review states._

## The stale flag

`stale` is `true` when the source changed after the translation was written.
The tools set it from the source hash, as `markStaleTranslations` does today. A
stale translation keeps its review state, so the record still says who wrote
the old text. DOGFOOD keeps today's behaviour: a stale translation is not shown,
and the source text is shown instead. Updating or reconfirming the translation
clears the flag.

## Migration

| Today | Becomes | Why |
| --- | --- | --- |
| `en` rows, `current` | `reviewed`, not stale | The source |
| `fr`, `es`, `de` rows, `current` | `machine`, not stale | Agent-drafted; DL-035 records their native-speaker review as outstanding |
| Machine drafts under DL-039, `current` | `machine`, not stale | What they are |
| `stale` | `machine`, stale | No row was ever reviewed |
| `missing` | `missing` | Unchanged |

_Table 2. How today's statuses migrate._

Nothing DOGFOOD shows changes: `machine` and `reviewed` are both shown, and
stale translations still fall back to the source.

## Consequences

- DL-039's rule that machine drafts enter as `current` is replaced: they enter as
  `machine`. Its other rules stand.
- The per-locale "native-speaker review outstanding" notes (DL-035, DL-039)
  become visible per row. A native-speaker review task sets `reviewed` on the
  rows it checks.
- The string table gains a `stale` column next to `status`.
  flyingrobots/bijou#982 records the two facts in every exchange format. This
  replaces the single-column design that #982 originally proposed, because the
  two facts change independently.

## Options Considered

- **No new states.** Rejected: machine drafts and reviewed text stay
  indistinguishable.
- **`machine`, `edited`, `reviewed`, `approved`.** Rejected for now: more states
  than a small team uses. A later record can add states without migrating these.
- **A combined status such as `reviewed-stale`.** Rejected: the combinations
  multiply, and every check would have to decode them.
