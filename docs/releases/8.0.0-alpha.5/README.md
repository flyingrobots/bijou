# Bijou 8.0.0-alpha.5 release evidence

This candidate adds an optional Gantt import for offline consumers.
The [release milestone](https://github.com/flyingrobots/bijou/milestone/11)
covers [issue 1242](https://github.com/flyingrobots/bijou/issues/1242) and
[the release change](https://github.com/flyingrobots/bijou/pull/1243).
Use the release change for signed-off reviews, exact commit IDs and job links.
This packet alone does not authorize tagging.

## Changes since v8.0.0-alpha.4

| Area | Landed changes and inputs | Evidence to replay |
| --- | --- | --- |
| Terminal hosts | #1233, shared terminal host and Bun adapter | Host conformance in CI and packed canaries |
| Mermaid | #1054, #1215, #1213 and #1241, including the #1240 lane fixtures | Mermaid renderer, accessibility and grouped lane tests |
| Runtime | #1053 and #1219, framed example and clock ordering | Interactive examples and runScript tests |
| Delivery and documentation | #1051, #1052, #1058, #1211, #1217, #1223, #1227, #1228 and #1236 | Inspect the first-parent diff, including DL-048 through DL-051 and the review configuration change in 02c13cac |
| Consumer | #1242, one public subpath, Pele revision 3a2f075ee0c3d914f0fad3545fc0f193693975ac | Compile and run the tarball consumer in scripts/gantt-pack.test.ts |

_Table 1. The previous tag and the candidate commit bound the comparison. Design records describe proposals independently of shipped exports._

## Automated evidence

Use a clean checkout of the candidate and the committed npm lockfile.
Record Node, npm, OS, commit and workflow run IDs alongside each result.
Repeat verification on the exact merge before tagging.

| Gate | Reproduction | Required observation |
| --- | --- | --- |
| Diff | `git log --first-parent v8.0.0-alpha.4..HEAD` | Reconcile all entries with the changelog |
| Consumer | `npm run test:run -- scripts/gantt-pack.test.ts packages/bijou-mermaid/src/gantt-lanes.test.ts` | Strict TypeScript, offline rendering at two widths, selection and marker geometry |
| CI | Inspect all jobs on the final head | Required checks green, including host conformance and browser tests |
| Rehearsal | Dispatch Release Dry Run on the release ref | Sealed gates, canaries, DOGFOOD, notes and all 13 package dry runs pass |
| Final checkout | `npm run verify:sealed` and `npm run release:readiness -- --milestone v8.0.0-alpha.5` | Retain receipts and confirm no open or work-in-progress milestone items |

_Table 2. Required checks. A command in this table is not a passing result._

## Human review before tagging

Record each decision, reviewer and revision on the release change. Review
the [changelog](../../CHANGELOG.md), installation guidance and Gantt example.
Check the core package boundary and third-party notice against the tarball.
Review milestone scope, design records, the unchanged MCP surface, migration
guidance, DOGFOOD copy, theme changes, and the host split. Confirm the
[stable acceptance record](../8.0.0/stable-acceptance.md) remains separate.
No review or product evidence exceptions are assumed.

## Registry and recovery

Confirm trusted publishing for all packages, including the first release of
the terminal host and Bun adapter. A missing publisher blocks the tag.
Use the [release procedure](../../book/chapters/11-release-history-and-migration/0274-release.tex) and an annotated
`v8.0.0-alpha.5` tag on the verified main commit. Check GitHub marks the
release as a prerelease. Verify all 13 npm versions on `alpha` and compare
`latest` and `next` with their preflight values. Install the exact alpha
in a fresh consumer and replay the packed example without network access.

A partial publish can strand exact internal dependencies. Stop consumer
rollout, record the affected packages on #1242 and reconcile the registry
before retrying. Never move a public tag or overwrite a published version.

## Milestone verification

From a clean checkout of the pushed release revision, run
`npm run release:readiness -- --milestone v8.0.0-alpha.5`. Alternatively,
select Release Dry Run on that revision and enter `v8.0.0-alpha.5` in the
milestone field. A blank field skips the milestone gate. Record the
workflow URL, checked revision and Sealed milestone readiness result.

The host uses GitHub CLI to read the Bijou milestone and every page of
issues and pull requests. The offline worker checks the clean checkout, version, milestone link, counts,
labels and item identities. Evidence must reach the worker within ten
minutes. The host reads the milestone again after a successful run.
If the checkout or evidence changes, repeat verification on the intended
revision. Open items and work-in-progress labels block the release.
