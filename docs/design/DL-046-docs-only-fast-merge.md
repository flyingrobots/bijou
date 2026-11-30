---
title: DL-046 Docs-Only Pull Requests Merge on the Fast Lane
lane: bad-code
priority: medium
github_issue: 1019
status: decided
keywords:
  - ci
  - verification
  - docs
---

# Docs-Only Pull Requests Merge on the Fast Lane

## Linked Work

- Decision issue: flyingrobots/bijou#1019
- Amends: DL-030, fast and full verification lanes (flyingrobots/bijou#608)
- Applied by: flyingrobots/bijou#1020 (CI wiring), using the DL-030 classifier
  (flyingrobots/bijou#610)

## Sponsors

- **Human:** James Ross — chose "Docs-only diffs" on 2026-11-29, after seven
  design-record pull requests each waited on the full CI suite.
- **Agent:** Claude — offered the options and recorded the decision.

## Decision Summary

A pull request whose **every** changed path classifies `docs-only` under the
DL-030 rule table merges on the **fast lane**. Every other pull request still
needs the full lane to merge, as DL-030 says. `main` and release tags always run
the full lane.

`docs-only` is the DL-030 class as #610 implements it: `docs/**` and root
`*.md`, after the full rules have taken release notes (`docs/releases/**`,
`README.md`, package READMEs), the generated book assets, and the Code Dojo
exception ledger. That includes non-Markdown files under `docs/` that no full
rule takes, such as a generated report; the doc-reading tests run whatever reads
them. A diff that mixes a docs path with any other path is not docs-only. A
deleted docs path, an unknown path, or a classifier that fails means the full
lane.

## What the fast lane runs for a docs-only pull request

Markdown under `docs/` ships no code, but some tests read it: the book corpus,
the changelog, design-record and release-readiness checks, and DOGFOOD, which
renders `docs/`. The fast lane runs what can notice a broken document:

| Check | Why |
| --- | --- |
| `npm run build`, `npm run lint`, the test typecheck | The tree still builds and lints. |
| Every test file that reads `docs/` by path, chosen by a script | The checks a document can break. The script's own test pins how it chooses. |
| The DOGFOOD smoke tests | DOGFOOD renders `docs/`. |
| Code Dojo (reusable workflow) | CI includes the existing standards checks in the Verification gate. |

_Table 1. The fast lane for a docs-only pull request._

It skips the full Vitest suite, the smoke gates, the browser suite, the
cross-platform and Windows unit jobs, and the bench. One always-reporting
`Verification gate` job states which lane ran, and passes only when every job of
that lane passed.

## Consequences

- A design record, guide or changelog-only pull request waits minutes, not the
  full suite. On 2026-11-29 the full lane's wall time was about nine minutes.
- Test-only and script-tooling diffs, which DL-030 also classifies fast, still
  need the full lane to merge. A script change can alter a gate, so it keeps the
  full suite.
- **DL-030's local rules are superseded.** Since flyingrobots/bijou#956 the
  hooks run no tests and there is no pre-push hook, so the receipt-checking
  pre-push that DL-030 describes does not exist. Its classifier and its CI lanes
  stand, as amended here.

## Options Considered

- **Every fast-classified diff merges on the fast lane** (docs, tests, script
  tooling). Rejected: a script change could land without the full suite.
- **Keep DL-030 as decided** (the fast lane only for draft pushes). Rejected: a
  docs-only pull request would still wait for the full suite to merge.
