---
title: DL-045 Locale Ids, Aliases and Fallback for the Seven New DOGFOOD Locales
lane: localization
priority: medium
github_issue: 673
status: decided
keywords:
  - localization
  - dogfood
  - locales
  - bcp47
---

# Locale Ids, Aliases and Fallback for the Seven New DOGFOOD Locales

## Linked Work

- Decision issue: flyingrobots/bijou#673 (container flyingrobots/bijou#738)
- Unblocks: the per-locale scaffold tasks in flyingrobots/bijou#738, and the
  Simplified Chinese README (flyingrobots/bijou#687)
- Related: flyingrobots/bijou#976 (locale fallback chains in the runtime)

## Sponsors

- **Human:** James Ross — accepted the recommendation on 2026-11-28.
- **Agent:** Claude — compared the options and recorded the decision.

## Decision Summary

Each new locale has one canonical BCP 47 id. It carries a script subtag where
the script is the real distinction (`zh-Hans`) and a region subtag where the
region is (`pt-BR`). Aliases are lowercase, as `normalizeDogfoodLocaleTag()` in
`examples/docs/locale.ts` produces them. Every locale falls back directly to
`en`.

`findDogfoodLocale()` already matches a tag's primary subtag (`ar-eg` finds
`ar`), so the aliases below list only the primary subtag and the tags the
primary-subtag match would get wrong or miss.

| Canonical id | Aliases | Direction | Falls back to |
| --- | --- | --- | --- |
| `zh-Hans` | `zh`, `zh-hans`, `zh-cn`, `zh-sg`, `zh-hans-cn` | `ltr` | `en` |
| `ja` | `ja`, `ja-jp` | `ltr` | `en` |
| `ko` | `ko`, `ko-kr` | `ltr` | `en` |
| `pt-BR` | `pt`, `pt-br`, `pt-pt` | `ltr` | `en` |
| `it` | `it`, `it-it`, `it-ch` | `ltr` | `en` |
| `ru` | `ru`, `ru-ru` | `ltr` | `en` |
| `ar` | `ar` | `rtl` | `en` |

_Table 1. The seven new locales._

## Consequences

- File names use the canonical id with its case: `README.zh-Hans.md`,
  `README.pt-BR.md`, `examples/docs/content/i18n/zh-Hans/`.
- `zh-tw`, `zh-hk`, `zh-mo` and `zh-hant` must resolve to `en`, not `zh-Hans`.
  Readers of Traditional Chinese get English until a `zh-Hant` locale exists,
  rather than a script they did not ask for. Today's code would send them to
  `zh-Hans`: the primary-subtag match turns `zh-tw` into `zh`, and
  `normalizeDogfoodLocaleTag()` drops the region of every POSIX tag, so
  `zh_TW.UTF-8` normalizes to `zh`. The `zh-Hans` scaffold task must exclude
  the Traditional tags from the primary-subtag match, and the normalizer must
  keep POSIX regions (flyingrobots/bijou#995). `zh-Hant` can be added later
  without renaming anything.
- European Portuguese readers (`pt-pt`) get Brazilian Portuguese, which is closer
  to what they asked for than English. A `pt-PT` locale can be added later;
  with the runtime's fallback chains (flyingrobots/bijou#976) it would fall back
  to `pt-BR` before `en`.
- Arabic is the first right-to-left DOGFOOD locale. Its layout work is tracked
  separately (flyingrobots/bijou#681 and the RTL tasks).

## Options Considered

- **`zh-CN` instead of `zh-Hans`.** Rejected: it ties the script to one region
  and blocks a clean `zh-Hant` later.
- **`pt-BR` without a `pt-pt` alias.** Rejected: European Portuguese readers
  would get English.
- **Two-step chains such as `pt-PT` → `pt-BR` → `en` now.** Deferred: DOGFOOD
  has one Portuguese catalog, so an alias does the same job until a second one
  exists.
