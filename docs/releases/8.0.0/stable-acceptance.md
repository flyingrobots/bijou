# Bijou 8.0.0 stable acceptance

This is the live acceptance packet for [#527](https://github.com/flyingrobots/bijou/issues/527).
**Stage: preparation; final acceptance requires human release review and exact-merge replay.**
Workspace version `8.0.0` does not assert a published tag or npm release.
GitHub [milestone scope](https://github.com/flyingrobots/bijou/milestone/6)
remains authoritative. The historical RC packet is preserved as R261 in the
book corpus; this packet does not rewrite its inherited evidence or dates.

## Exact candidate evidence

The following observations belong to clean source commit
`f1d1ebc928b360d84d9f2af29b7ce7075b808c5c`, version `8.0.0`, Node `v24.18.0`:

- [Product witness receipt](./stable-candidate-product-witnesses.json): all nine
  pinned files and all five replay steps passed.
- [Runtime dependency audit](./stable-candidate-runtime-audit.json): zero
  reported vulnerabilities, including zero high and critical findings.
- [Validation receipt](./stable-candidate-validation.json): all fifteen
  `release:readiness` steps passed, including 4,282 tests in 957 files,
  frame checks, localization gates, interactive examples, packed canaries,
  and both DOGFOOD smoke routes.

These are candidate receipts. Later documentation commits and the eventual
merge commit have different identities and require their own replay. The
product receipt covers only the three product families below; it does not
stand in for the dependency audit, documentation review, or milestone state.

## Five inherited rows

Every row below was executed on the named candidate. Final stable-commit
verification remains pending until the same checks pass on the exact merge
commit selected for release. No candidate receipt may be relabeled.

| Family | Candidate observation | Canonical input and expected result | Replay |
| :--- | :--- | :--- | :--- |
| DX-050 | Verified here on the candidate | `fixtures/profunctor-page/project-keep/input/` and pinned generated artifacts; byte-exact regeneration, deterministic scene/map/receipt/text, and fail-closed unsupported input | `npm run --silent release:witnesses` |
| DX-049 | Verified here on the candidate | `examples/docs/fixtures/graphql/navigation-list.graphql`; matching GraphQL/block/scene/debug/replay hashes, stable semantic hashes for whitespace edits, rejected contradictory artifacts | Same product replay; runs `tests/cycles/DX-049` separately |
| RE-036 | Verified here on the candidate | `tests/fixtures/RE-036/packed-bijou-cells.v1.json`; validated bytes and side tables survive Surface adaptation; malformed dimensions, glyphs, colors, scene and focus facts fail | Same product replay; runs `tests/cycles/RE-036` separately |
| WF-166 | Verified here on the candidate | Committed workspace manifests and `package-lock.json`; dependency-floor regressions pass, fresh runtime audit has zero high/critical findings | `npm run test:run -- tests/cycles/WF-166`; `npm audit --omit=dev --audit-level=high --json` |
| WF-167 | Verified here on the candidate | Current tracker policy and preserved design corpus; executable authority contract passes | `npm run test:run -- tests/cycles/WF-167` |

The WF regressions ran in the full suite. Their focused commands above allow
independent replay. The nine SHA-256 pins are in
[`release-product-witness-files.ts`](../../../scripts/release-product-witness-files.ts)
and the product receipt. See the [replay procedure](./product-witness-replay.md)
for the complete contract.

Generated artifacts receive no normalization. Test timings, console ordering,
temporary paths, process IDs and wall-clock timestamps are not acceptance
assertions. The product receipt retains the actual Node version and commit.
Audit acceptance compares vulnerability severity counts, not registry response
formatting or a promise about future advisories. No physical-terminal visual
inspection is claimed by the automated results.

## Current architecture and DOGFOOD posture

The pure core retains its ports-and-adapters boundary. Profunctor Page and
VISOR consume explicit artifacts; packed-cell adaptation validates boundary
facts before constructing a Surface. These proofs do not establish a general
browser engine or an external native renderer.

Raster font geometry belongs to `@flyingrobots/bijou-tui`. Font-file decoding
and Google downloads belong to the Markdown example adapter; the library
consumes validated immutable coverage. Essential text and mode selection stay
with the enclosing component. Raster artwork is not its accessible transcript.
Code-point layout does not perform shaping, bidi or kerning.

DOGFOOD uses bundled Jacquard 12 title geometry and a Space Grotesk prompt.
Its book-matched themes are application defaults, independent of library
presets. Current Release Story follows the running release line in all four
supported locales. The live Latest Features and MCP guides describe current
behavior; archive-backed articles retain their historical labels. Existing
font and book-theme captures retain their original source coordinates.

The twelve remaining Code Dojo file/context exceptions were removed through
module extraction with public entrypoints preserved. The aggregate ceiling is
now zero. This does not mean localization debt is zero: the owner ruling
accepts the verified 2,240 raw-string (ratchet baseline 2,244) and 78
missing-Markdown baselines (`npm run dogfood:i18n:debt`; `0` changed/missing
translations via `npm run dogfood:i18n:complete`) under a no-regression policy.
Ongoing localization work remains in the tracker, including
[#206](https://github.com/flyingrobots/bijou/issues/206).

AppShell width (`#1049`): minimal reproduction and contract classification
confirmed `renderSurfaceBounds` (`30..120` columns), `framedInnerWidth(78) = 74`,
and `regionSurface` clipping match existing public layout/rendering contracts;
cosmetic nested clipping at 78 columns is deferred to post-release issue
[#1049](https://github.com/flyingrobots/bijou/issues/1049).

## Documentation review disposition

Owner Ruling (2026-12-03, "APPROVED WITH AMENDMENTS") approved all nine
documentation surfaces in scope and policy conditional upon factual
verification against the current repository state. Discrepancies identified
and repaired during Wave 1 verification: added `@flyingrobots/bijou-web` to
the lock-step package list in `docs/CHANGELOG.md`, updated the package README
count from ten to eleven, and updated the verified i18n raw-string count from
2,289 to 2,240 (baseline 2,244). Wave 1 acceptance evidence is distinct from
final release-candidate evidence, which must identify the exact immutable
release commit and artifact digests in external receipts.

| Surface | Agent preparation | Human disposition |
| :--- | :--- | :--- |
| Root README | Current release framing, API ownership, verification commands and live packet link verified against `README.md` | Approved (conditional on factual verification) |
| Changelog | Dated stable preparation boundary; history and RC entry retained; added `@flyingrobots/bijou-web` to lock-step list | Approved (conditional on factual verification) |
| Architecture | Archived R4/R5 assessed; current rendering/package addendum above; frozen sources unchanged | Approved (conditional on factual verification) |
| VISION | Archived R1 read in full; no rewrite of its historical claims; current package boundaries and explicit limitations recorded here | Approved (conditional on factual verification) |
| BEARING / METHOD / ROADMAP | Retired mirrors are not recreated. R261's tracker transition supersedes their review with GitHub scope and current AGENTS/standards | Approved (conditional on factual verification) |
| DOGFOOD | Archived R40 assessed; current live guides, `examples/docs/content/release-story-active*.md`, and automated landing/docs smoke evidence reviewed | Approved (conditional on factual verification) |
| Package READMEs | All eleven package READMEs (`packages/*/README.md`, including `@flyingrobots/bijou-web`) verified; core override types and Node startup example corrected | Approved (conditional on factual verification) |
| API / migration / design-system references | Theme and detection declarations checked; live core guide corrected; historical references retain original scope; design-system preflight passed | Approved (conditional on factual verification) |
| Release evidence and residuals | Wave 1 receipts retained (`bijou-sealed-node22:local` digest `sha256:ff044533a1bd9bc6b94925bcfec236a6cefb9c50c003ad31e63be221176fc32e`, `npm audit --omit=dev` 0 vulnerabilities, `#1049` AppShell cosmetic residual); final immutable release commit & artifact digests stored externally | Approved (conditional on factual verification) |

Final release-candidate evidence and exact-merge replay remain required on the
versioned `8.0.0` commit, with final receipts stored externally to the release
revision.

## Replay and final acceptance

From a clean exact checkout, install the committed lockfile, then keep receipts
outside the repository:

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run --silent release:witnesses > /tmp/bijou-product-witnesses.json
npm audit --omit=dev --audit-level=high --json > /tmp/bijou-runtime-audit.json
npm run code-dojo:verify
npm run release:readiness
```

On this shared workstation, tests and builds run in the guarded reusable Docker
worker under the repository's resource and coordination agreements (`bijou-sealed-node22:local`,
digest `sha256:ff044533a1bd9bc6b94925bcfec236a6cefb9c50c003ad31e63be221176fc32e`,
built from `node:22-bookworm@sha256:63538dfe497cc29dfafdda25ada09b46db68a3f4cc205abf1f5d6bf0913f3384`).
The recorded candidate used two CPUs, a 3 GiB memory/swap limit, read-only root,
bounded tmpfs outputs and a fail-closed monitor. A written budget alone is not enforcement.

Before final acceptance: finish the review disposition above; run the normal
push/CI and Release Dry Run workflow on the reviewed head; obtain the required
current-head Code Lawyer and independent review; merge normally; then replay
on clean `main` exactly matching `origin/main`. Check live target and earlier
milestones, open PRs and release-blocking issues. Run
`npm run release:readiness -- --milestone v8.0.0` only when the live milestone
has no open items. Retain the final commit-bound receipt in the release PR or
[#527](https://github.com/flyingrobots/bijou/issues/527), with the exact source
commit and commands. Tagging and registry publication are separate operations.
