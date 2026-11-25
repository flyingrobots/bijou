# Developing Bijou

This is the contributor reference for the workspace, verification commands, localization workflow, and component previews. To try the framework first, use the [README](../README.md); for application authoring, use [Build your first Bijou app](./guides/getting-started.md).

The `examples/` tree is runnable secondary/internal reference material; DOGFOOD is the live documentation application.

## Prerequisites

- Node.js 20.19.0 or newer in the 20.x line, or Node.js 22.12.0 or newer
- Node.js 22.12 or newer is recommended for local development
- npm 8+ (or your preferred npm-compatible package manager)
- A running Docker daemon for all tests; see [sealed test setup](./guides/sealed-tests.md).

The repository development toolchain is tested against Node.js 20 and 22 in
CI. Newer Node.js versions are supported by policy; the repository enforces the
same `^20.19.0 || >=22.12.0` floor before install because Vitest 4.1 and its
Vite/Rolldown runtime require that range.

Core build and unit-test coverage runs on Ubuntu for Node 20/22, with the full
suite split into eight shards per Node version and a focused Ubuntu Node 22
lane for portable path and bootstrap checks. CI no longer runs a native Windows
lane, so Windows is not verified; see
[Platform support](../README.md#platform-support).
Contributor-facing root scripts such as `npm run clean` and
`npm run version` are Node scripts so they do not require a Unix shell.
Maintainers on macOS run the sealed Linux container locally; this does not
establish native macOS runtime coverage. Release, publish, and
benchmark workflows may still use Linux-hosted Bash where the workflow itself is
intentionally platform-specific.

## Running Tests

All test entrypoints use the [sealed Docker runner](./guides/sealed-tests.md).
It copies source into independent Git storage without remotes or host mounts;
tests run with networking disabled. Git hooks use the same boundary.

The test launcher builds the copied workspace before running tests:

```bash
npm test
```

`npm test` runs the unit and contract suite. For the complete local release
sequence, run `npm run release:readiness` (add `-- --milestone v8.0.0` to check
a release milestone). In order, it runs:

- build, lint, code size gate and test typecheck
- design-system docs preflight
- DOGFOOD coverage gate, generated-catalog check and i18n debt ratchet
- workflow shell preflight and release metadata preflight
- frame tests (`npm run test:frames`)
- interactive example smoke checks
- canary smoke tests, which install the packed packages and the packed
  `create-bijou-tui-app` scaffolder in a scratch workspace
- DOGFOOD smoke, which drives DOGFOOD in a pseudo-terminal
- the full test suite

For long-running verification runs:

- `npm run soak`
- `npm run bench`

PTY checks create their terminals inside the sealed container and do not require
an interactive host terminal. Host environment variables that skip tests are
not forwarded into the worker.

The one suite that runs outside the seal is the browser suite of the
[web GPU showcase](../examples/web-gpu/README.md),
`npm run test:browser:web-gpu`, which drives the built showcase in Google
Chrome. See [the one suite outside the seal](./guides/sealed-tests.md#the-one-suite-outside-the-seal).

## Localization And i18n

Localization is split into runtime and tooling packages.

- [`@flyingrobots/bijou-i18n`](../packages/bijou-i18n/) resolves catalog lookup, fallback behavior, and missing-string policy.
- [`@flyingrobots/bijou-i18n-tools`](../packages/bijou-i18n-tools/) handles source tables, hashing, diffing, pseudo-localization, and validation.

DOGFOOD localization source lives in:

```text
examples/docs/i18n/source/dogfood-strings.csv
```

Useful scripts:

```bash
npm run dogfood:i18n:build
npm run dogfood:i18n:check
npm run dogfood:i18n:complete
npm run dogfood:i18n:coverage
```

Runtime uses English as fallback and overlays the selected locale. Development mode keeps missing translations visible instead of silently hiding them.

Policy: when a branch adds, edits, or removes a DOGFOOD localization key, it
must apply the semantic change across every supported DOGFOOD locale (`en`,
`fr`, `es`, and `de`). `npm run dogfood:i18n:complete` checks changed
localization keys against `origin/main` and ratchets the full missing
translation count. `npm run dogfood:i18n:debt` also enforces the touched-file
rule ([DL-037](./design/DL-037-dogfood-touched-file-scope.md)): a branch that
touches a DOGFOOD TypeScript source file must not add or modify raw visible
copy without localizing it, and a touched file that still has raw-string debt
must end with at least one fewer entry than its base. Whole-file cleanup is not
required. Pre-push and CI run those gates with `npm run dogfood:i18n:check` so new
strings cannot land with missing generated catalogs, untranslated
supported-locale rows, or newly touched raw-string debt.

### Localizing a component story

A Component story's docs, variant labels, and preview copy are static fields,
so a story opts in by exporting a factory and a `localize` hook. The
`guidedFlow()` story (`examples/docs/stories-story-guided-flow.ts`) is the
reference:

1. Put every visible string in a sibling `stories-story-<id>-copy.ts` as a
   literal `dogfoodText(localization, 'stories.<storyId>.<key>', 'English')`
   call. The debt scanner only exempts literals passed directly to
   `dogfoodText`, and the sibling file keeps both files inside Code Dojo size
   limits.
2. Export `createXStory(localization?)` that builds the story from that copy,
   set `localize: createXStory` on it, and export the English default as
   `createXStory()`.
3. Add `en`, `fr`, `es`, and `de` rows to `dogfood-strings.csv`, run
   `npm run dogfood:i18n:build`, and lower the story's entry in
   `i18n-debt-baseline-stories.ts`.

The story pane calls `localizeStory(story, localization)`
(`app-story-catalog.ts`), which applies `localize` when present and returns
other stories unchanged. Code names such as `explainability()` stay untranslated.

## BlockLab And Preview Workflow

Run focused previews without entering the full DOGFOOD structure:

```bash
npm run blocklab
npm run blocklab:index
```

`blocklab:index` is especially useful for deterministic fixture capture and
API review. The older `storybook`, `storybook:index`, and `dogfood:storybook`
script names remain as compatibility aliases during the rename window.

## Tests, Soak, and Performance

Useful command set while working:

```bash
npm run lint
npm run typecheck:test
npm test
npm run docs:inventory
npm run verify:interactive-examples
npm run smoke:dogfood
npm run smoke:dogfood:landing
npm run smoke:dogfood:docs
npm run soak
npm run bench
```

`npm run bench` runs core rendering and diff benchmarks for short-cycle comparisons. `npm run soak` keeps the runtime under longer, stress-oriented load. See the [benchmark README](../bench/README.md) for `bench:compare`, `bench:baseline` and the other benchmark scripts.

## Continuous integration

The workflows live in `.github/workflows/`. Every job except the browser suite
runs its commands in the sealed runner (`scripts/docker-seal/run.mjs
--isolated-ci`).

- **CI** (`ci.yml`, on pushes to `main`, version tags and pull requests to
  `main`):
  - `test` (Node 20 and 22): build, lint and code size gate. On Node 22 only:
    design-system docs preflight, the component audit
    (`npm run audit:components -- --all --check`, report uploaded as an
    artifact), and, when the change touches DOGFOOD-relevant paths, the DOGFOOD
    coverage gate and i18n gates.
  - `suite`: the full test suite in eight shards per Node version
    (`BIJOU_VITEST_SHARD=k/8`).
  - `smoke_gates` (Node 22): interactive example smoke, test typecheck, canary
    smoke, and the web-gpu showcase build and typecheck.
  - `browser_web_gpu`: the one suite outside the seal; `npm ci` and
    `npm run test:browser:web-gpu` in the runner's Chrome.
  - `unit_cross_platform`: a focused set of portable tests on Ubuntu, Node 22.
    The Windows entry is switched off ([#788](https://github.com/flyingrobots/bijou/issues/788)).
  - `smoke_dogfood`: DOGFOOD landing and docs smoke, skipped when a pull
    request touches no DOGFOOD-relevant path.
  - `bench_gradient`: an informational gradient benchmark; its summary is
    uploaded as an artifact.
  - `wall_time_summary`: publishes per-job wall time; it never fails the run.
- **Code Dojo** (`code-dojo.yml`, on pull requests and pushes to `main`):
  `npm run code-dojo:verify`.
- **Release** (`publish.yml`, on version tags or manual dispatch with a tag):
  validates release metadata, runs build, lint, test typecheck, DOGFOOD
  coverage, the full suite, example and canary smoke, and `npm pack --dry-run`
  for each published package; runs DOGFOOD smoke; publishes each package to npm
  with provenance through trusted publishing; and creates or updates the GitHub
  release.
- **Release Dry Run** (`release-dry-run.yml`, manual dispatch): the same
  verification, `npm publish --dry-run` for each package, and a release notes
  preview artifact.
- **Tag Guard** (`tag-guard.yml`, on every tag push): refuses tags that are not
  `vX.Y.Z` or `vX.Y.Z-(rc|beta|alpha).N`.

Git hooks are installed by `npm ci` (`core.hooksPath=.githooks`). The
pre-commit hook runs `code-dojo:precommit` and the lockfile check in the sealed
runner. The pre-push hook runs `code-dojo:prepush`, the DOGFOOD i18n gates when
pushed paths are DOGFOOD-relevant, the code size gate, test typecheck, the full
suite and interactive example smoke, also in the sealed runner.

## Script reference

Scripts not covered above, grouped by purpose. Scripts that run tests or smoke
checks go through the sealed runner on their own.

- **Install hooks:** `preinstall` (`scripts/check-node-version.mjs`) refuses a
  Node.js version below `^20.19.0 || >=22.12.0`. `prepare`
  (`scripts/install-githooks.mjs`) sets `core.hooksPath` to `.githooks`, whose
  `pre-commit` and `pre-push` hand `scripts/docker-seal/precommit.sh` and
  `prepush.sh` to the sealed runner. npm runs both on install.
- **Build:** `npm run build` (TypeScript project references), `npm run
  build:watch`, `npm run clean`, `npm run typecheck` (same as
  `typecheck:test`).
- **Canaries:** `npm run smoke:canaries` runs `npm pack` on every publishable
  package, installs the tarballs into the `scripts/canary-fixtures/core-static`
  fixture, scaffolds an app with the packed `create-bijou-tui-app`, and drives
  that app through PTY steps. `-- --skip-build` reuses an existing build,
  `BIJOU_SKIP_PTY_TESTS=1` skips the PTY steps and `BIJOU_KEEP_CANARY_TMP=1`
  keeps the temporary directories. CI, Release Dry Run and Publish run it.
- **Benchmarks:** `npm run bench`, `bench:baseline`, `bench:compare` and
  `bench:gc-observer-repro` are described in the
  [bench README](../bench/README.md). `npm run bench:ci:gradient` runs only the
  `paint-gradient-rgb` and `diff-gradient` scenarios, 30 samples each.
- **Demos:** `npm run hello`, `counter`, `app-frame`, `components`, `hero`,
  `fun`, `markdown-font`, `img` (alias `image-viewer`), `perf`, `dogfood`,
  `blocklab`. Plot views: `npm run plot` (alias `data-viz`) for the synthetic
  showcase, `btop` for the live host monitor, and `scope`, `force-dag` and
  `flame` for single views of the same app. `npm run web-gpu` serves the
  browser showcase. See the [examples inventory](../examples/README.md).
- **Recordings:** `npm run record:hero` and `record:components` write animated
  WebP reels into `examples/hero/` and `examples/components/`, and
  `record:modes` writes one UI in each output mode to `examples/hero/modes/`
  (see the [hero README](../examples/hero/README.md) and the
  [Components Library README](../examples/components/README.md)).
  `npm run record:dogfood:landing`, `record:dogfood:docs` and
  `record:dogfood:gifs` run the DOGFOOD VHS tapes and need
  [VHS](https://github.com/charmbracelet/vhs) installed.
- **Generated data:** `npm run components:data` writes the Components
  Library's and DOGFOOD's generated data; `components:data:check` fails when a
  committed copy is stale. `generate:dogfood:title`, `generate:dogfood:prompt`
  and `generate:components:title` rebuild the font atlases in `assets/` from
  the pinned fonts; each has a `check:` form. `generate:profunctor-page-target`
  and `check:profunctor-page-target` rebuild or check
  `fixtures/profunctor-page/project-keep/generated`.
- **Audits:** `npm run audit:components` prints one component's report card
  (`-- --component alert --variant warning --mode static`) or, with `-- --all
  --check`, compares every combination with the error baseline.
  `npm run paths:guard` refuses committed local absolute paths.
  `npm run workflow:shell:preflight` checks the shell in workflow `run:` steps.
  `npm run docs:design-system:preflight` checks the design-system docs.
- **DOGFOOD localization:** `npm run dogfood:coverage:gate` and
  `dogfood:i18n:export -- --locale <locale> [--format csv|tsv] [--out <dir>]`,
  besides the scripts in [Localization and i18n](#localization-and-i18n).
- **Code Dojo:** `npm run code:size`, `code-dojo:debt`, `code-dojo:report`,
  `code-dojo:strict`, `code-dojo:cycles` (`code-dojo:cycles:write` to update
  the inventory), `code-dojo:verify` (the CI gate), `code-dojo:precommit`,
  `code-dojo:prepush` and `code-dojo:ci` (the full local proof), and
  `lint:eslint`. For quick feedback on a few files: `npm run code-dojo:fast --
  <files>` (cached ESLint, file/context ratchet and code size gate),
  `code-dojo:slice -- <files>` (the same plus test typecheck) and
  `code-dojo:changed -- [base-ref]` (changed files only). `code-dojo:live` and
  `code-dojo:eslint:offenders` report ESLint debt. Policy and the debt ledger
  are in [Code Dojo exceptions](./code-dojo-exceptions.md).
- **Release:** `npm run release:preflight` computes release metadata for the
  current version, `npm run release:readiness` runs the sequence above,
  `npm run release:witnesses` replays the release product witnesses (see the
  [replay record](./releases/8.0.0/product-witness-replay.md)), and
  `npm run version` sets the workspace version.
- **Pull requests:** `npm run pr:review-status` summarizes checks, reviews and
  unresolved findings for a pull request through the `gh` CLI;
  `pr:merge-readiness` adds a merge-readiness verdict.
- **Sealed runner:** `npm run test:sealed -- -- <command>` runs any command in
  the sealed runner, the same as `node scripts/docker-seal/run.mjs -- <command>`;
  see [sealed tests](./guides/sealed-tests.md).

## Contributing

See [`CONTRIBUTING.md`](../CONTRIBUTING.md) for workflow and PR expectations.

- Start with [GitHub issues](https://github.com/flyingrobots/bijou/issues) and
  the current [agent and contributor agreements](../AGENTS.md).
