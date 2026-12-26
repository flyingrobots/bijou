# Changelog

All notable changes to this project will be documented in this file.

All packages (`@flyingrobots/bijou`, `@flyingrobots/bijou-terminal-host`, `@flyingrobots/bijou-bun`, `@flyingrobots/bijou-node`, `@flyingrobots/bijou-tui`, `@flyingrobots/bijou-tui-app`, `@flyingrobots/bijou-web`, `create-bijou-tui-app`, `@flyingrobots/bijou-i18n`, `@flyingrobots/bijou-i18n-tools`, `@flyingrobots/bijou-i18n-tools-node`, `@flyingrobots/bijou-i18n-tools-xlsx`, `@flyingrobots/bijou-mcp`) are versioned in lock-step.

## [Unreleased]

## [8.1.0-alpha.2]

### Fixed

- The Canvas2D presenter in `@flyingrobots/bijou-web` now draws underlines and strikethroughs on spaces, keeping underline cursors visible over whitespace (#1067).

## [8.1.0-alpha.1]

### Fixed

- `@flyingrobots/bijou-web` now sizes the built-in Canvas2D grid and pointer area in CSS pixels on HiDPI displays, including after fallback and backend switches. Atlas presenters retain physical cells (#1059).

## [8.0.0] - 2026-12-16

The thirteen lock-step packages listed above are available on npm under `latest`.

### Added

- Import the offline Mermaid Gantt renderer from `@flyingrobots/bijou/gantt`.
- The Node and Bun adapters share a terminal host. Bun applications can import `@flyingrobots/bijou-bun`.

- The `bijou_mermaid` MCP tool detects 33 diagram kinds and renders Unicode diagrams or accessible descriptions over stdio. The server bundles the private Mermaid renderer and Pele, with MIT notices in the package.

### Changed

- The local test lane runs the workspace build, including the MCP bundle, before starting Vitest. The packed server starts without Vitest installed.

### Fixed

- Framed apps (`createFramedApp`) now pass their own `BijouContext` to `shouldUseShellQuitConfirm()` when routing `q` and opening the quit-confirmation dialog, instead of reading the process-wide default context (flyingrobots/bijou#917).

- Every entry on the DOGFOOD Blocks page renders its live `interactive` block drawing instead of framed slot boxes, and the `AppShell` preview sizes its nested `ReaderSurface` and `InspectorPanel` to fit inside the shell's regions without clipping (flyingrobots/bijou#942).

- DOGFOOD, BlockLab, Storybook, and other terminal examples resolve workspace packages from the current checkout. They can launch after `npm ci` even when package build output is absent or stale.

- The key parser reads arrow, `Home` and `End` keys sent with modifiers in the
  `CSI 1;modifier` form (for example `ESC [1;6D`, Ctrl+Shift+Left). Before,
  they parsed as `unknown`, so the frame's `Ctrl+Shift` dock keys and any other
  modified arrow binding could not be typed in a terminal
  (flyingrobots/bijou#572).

- Transition animations play only in `interactive` mode (flyingrobots/bijou#1011). A framed app built with a `static`,
  `pipe` or `accessible` context switches pages and toggles its footer at once, with no transition, and the components
  library's variant carousel and family slide neither animate nor wait on an animation timer outside `interactive`.
  In `interactive` nothing changes.

- Surface text accepts wide graphemes. `createTextSurface`, `createSegmentSurface` and `segmentSurfaceText` used to
  throw on any grapheme wider than one cell, so every surface Component threw on East Asian or emoji text
  (flyingrobots/bijou#859). A wide grapheme now takes its lead cell and an empty continuation cell, the convention
  `writeSurfaceGrapheme` and the packed cell format already use, so `createTextSurface('漢字')` is four cells wide.
  `segmentSurfaceText` returns one entry per cell and no longer takes a purpose argument. The new
  `clipSurfaceCells` clips without cutting a wide grapheme in half, and the separator, box title, UI scene lowering
  and its parity witness use it. Surfaces that rendered before are unchanged.
- `DividerBlock` draws a divider. In `interactive` and `static` mode it now draws one labelled rule at the requested
  width, instead of one framed box per slot (flyingrobots/bijou#935). `style` picks the line (`rule`, `heavy`,
  `double` or `dashed`), and `density: 'spacious'` adds a blank row above and below it. Its `pipe` and `accessible`
  output and its facts are unchanged. `renderStandardSectionBlock` takes an optional drawing function for
  `interactive` and `static` mode, which the other standard blocks will use to draw themselves
  (flyingrobots/bijou#934).
- `TextEntryBlock`, `SingleChoiceBlock`, `MultipleChoiceBlock` and `BinaryDecisionBlock` draw form controls. In
  `interactive` and `static` mode, instead of one framed box per slot, `TextEntryBlock` draws its field label, a
  bordered input holding the value (or the dimmed placeholder when the value is empty) and its validation line;
  `SingleChoiceBlock` draws one radio row per option with the selected option filled; `MultipleChoiceBlock` draws a
  checkbox row for every checked and unchecked option; and `BinaryDecisionBlock` draws yes and no choices with the
  selected one emphasised, then its consequence, confirmation and disabled reason (flyingrobots/bijou#937). Long slot
  text wraps at the requested width, and a Surface slot value is drawn with its own styles. Their `pipe` and
  `accessible` output and their facts are unchanged.
- `AppShell`, `ReaderSurface` and `InspectorPanel` draw their regions. In `interactive` and `static` mode they now draw
  one framed layout instead of one framed box per slot (flyingrobots/bijou#941). `AppShell` puts navigation beside the
  content and the inspector on the trailing side, then lists the overlays and the status row below a rule.
  `ReaderSurface` puts navigation and outline columns beside the content. `InspectorPanel` shows the selection as a
  heading, the details one per row and the actions as one cue row. Below 44 columns the regions stack. A Surface slot
  value, such as a nested block, is placed cell by cell. Text wraps at its words. Their `pipe` and `accessible` output
  and their facts are unchanged.
- The navigation standard blocks draw themselves. In `interactive` and `static` mode, instead of one framed box per
  slot, `PeerNavigationBlock` draws previous, current and next on one row with direction marks, `PathProgressBlock`
  draws a stepper that marks the step named by `current`, `ProgressiveDisclosureBlock` draws a disclosure that shows
  `details` only when `state` is `open`, and `LinkDestinationBlock` draws a link with its destination, kind and
  status (flyingrobots/bijou#938). Long slot text wraps instead of being cut, a slot that holds a nested block's
  Surface is drawn cell by cell, and rows start at the logical start edge under right-to-left. Their `pipe` and
  `accessible` output and their facts are unchanged.
- The document blocks draw formatted content. In `interactive` and `static` mode, `FormattedDocumentBlock` draws its
  heading, wrapped body, callout as an info alert and code as an indented code block; `ExplainabilityWalkthroughBlock`
  draws its title, numbered steps and labelled evidence, decision and next step; `FramedGroupBlock` draws one frame
  titled with its `title`, marking the selected item; and `BrandEmphasisBlock` draws the brand, an accent rule and the
  tagline (flyingrobots/bijou#939). Slot text wraps to the width, a nested Surface slot keeps its own cells, and
  their `pipe` and `accessible` output and facts are unchanged.
- The six status standard blocks draw as status Components. In `interactive` and `static` mode, `InlineStatusBlock`
  draws a status badge with its label and message, `InFlowStatusBlock` an alert whose variant follows `severity`,
  `TransientOverlayBlock` a framed notice, `ActivityStreamBlock` one entry per event with the selected one marked,
  `ShortcutCueBlock` a row of key cues, and `ProgressIndicatorBlock` a progress bar whose filled length follows
  `percent`, instead of one framed box per slot (flyingrobots/bijou#936, flyingrobots/bijou#934). Slot text wraps to
  the width instead of being cut, and a Surface slot is drawn with its cells unchanged. Their `pipe` and `accessible`
  output and their facts are unchanged.
- The data standard Blocks draw their data. In `interactive` and `static` mode `DenseComparisonBlock` draws its title
  over a table with one header row and one data row, `HierarchyBlock` a tree with the selected node marked,
  `ExplorationListBlock` its facet as a badge and its items with the selected one marked above the preview,
  `TemporalDependencyBlock` a timeline of its events with the dependency below, and `ModeAwarePrimitiveBlock` its
  primitive as a badge with its fact and value, instead of one framed box per slot (flyingrobots/bijou#940). Long slot
  text wraps at words, and a slot that holds a Surface is drawn cell by cell. Their `pipe` and `accessible` output and
  their facts are unchanged.
- Shatter's debris settles. A falling glyph now lands in its own cell when the cell under it is the floor or the
  pile, where it used to land one cell above. That jump made settling glyphs climb in a column forever, which looked
  like cells left behind. A glyph that the pile grew around, or whose cell was taken while it fell, moves to the
  nearest free cell that has support under it, so no glyph is trapped or left resting on air.

### Changed

- `graphemeClusterWidth()` and `measureGraphemeCluster()` now measure clusters composed solely of zero-width code points (such as lone `U+0301`, `U+200B`, or `U+3099`) as `0` cells while keeping `U+00AD` (soft hyphen) at `1`, and `surfaceCells()` skips 0-width clusters so `Surface` widths match `graphemeWidth()` (flyingrobots/bijou#930).

- `graphemeClusterWidth()` and `measureGraphemeCluster()` now add one cell for each attached spacing mark extender after the base: `General_Category=Mc` vowel signs (such as Devanagari `U+093F` and Bengali `U+09BF`) as well as Thai `SARA AM` (`U+0E33`) and Lao `U+0EB3` (except inside emoji ZWJ sequences, which remain 2 cells) (flyingrobots/bijou#929).

- `isWideChar()` and every width built on it (`graphemeClusterWidth()`,
  `graphemeWidth()`, wrapping, truncation and table widths) follow UAX #11
  East_Asian_Width from the Unicode Character Database 18.0.0: W and F are two
  cells, everything else one. The table is generated by
  `npm run unicode:wide-table` from the vendored `EastAsianWidth.txt`
  (Unicode License v3) into
  `packages/bijou/src/core/text/generated/east-asian-wide.ts`, and a test
  holds it to the generator. Emoji-presentation symbols such as `⌚` and `☕`,
  Yi, Tangut, Khitan, Nushu and the kana supplements are now two cells;
  Ambiguous U+3248..U+324F, U+303F and text-presentation emoji-block symbols
  such as U+1F321 are now one cell (two with U+FE0F). Regional indicators stay
  two cells by policy, so flags are unchanged. The same generated file lists
  the UAX #11 H (Halfwidth) ranges that `graphemeClusterWidth()` counts as a
  cell when they extend a cluster. `npm run unicode:width-report` lists every
  change (#860).
  `packed-bijou-cells/1` validation follows the new widths without a new
  format id, so a receipt that was valid can now be rejected and the reverse:
  `isSafeUnitGlyph()` now rejects a direct glyph that became two cells, such as
  `☕` (U+2615) or `ᄀ` (U+1100), with `invalid-glyph`, and accepts a side-table
  glyph that became one cell, such as `🌡` (U+1F321), that it used to reject.
  A consumer that stores or checks packed receipts sees this change.

- A pull request whose every path is `docs-only` runs only CI's fast lane (DL-046, flyingrobots/bijou#1020): the
  build, lint, the docs and DOGFOOD gates, the DOGFOOD smoke and the tests that read `docs/`, instead of the full
  suite, the browser suite, the cross-platform and Windows units and the bench. One `Verification gate` job reports
  which lane ran and passes only when that lane passed. Any other pull request, `main` and tags run the full lane.

- DL-046 records that a pull request whose every path classifies `docs-only` merges on CI's fast lane, which runs
  the build, lint, the tests that read `docs/` and the DOGFOOD smoke (flyingrobots/bijou#1019). It amends DL-030;
  every other pull request, `main` and release tags keep the full lane.

- The web-gpu showcase page fits the window from the `lg` width up and never scrolls: the Surface fills the space
  beside one panel that holds Controls, HUD and Keys (flyingrobots/bijou#1008). The panel is compact enough for a
  1440 × 900 window, and a shorter one scrolls the panel, not the page. The fallback and problem alerts moved to the
  top of the panel, so nothing that appears resizes the canvas. The DOM check and gallery pages are unchanged.

- DL-039 records that machine-drafted translations enter the catalogs as `current`, as the French, Spanish and
  German translations did, with an outstanding native-speaker review noted once per locale
  (flyingrobots/bijou#960).

- `npm run test:local -- <files>` runs the Vitest unit tests directly on this machine, outside the seal and outside
  CI, for a quick answer while working (flyingrobots/bijou#1012). It builds with `tsc -b`, then runs Vitest with
  `scripts/vitest-local.config.ts`, which shares the sealed config's settings without its guard. It is not a gate:
  CI still gates merges and `npm run verify:sealed` releases, and `npm test` stays sealed.

- DL-040 records that Bijou's i18n packages become an independent localization toolkit that works especially well
  with Bijou: the core never imports Bijou, Bijou-specific behaviour moves to an adapter package, and the plan is
  container flyingrobots/bijou#992 (flyingrobots/bijou#993).

- The web-gpu showcase switches the cell font while the app runs, from a Cell font select above the Surface:
  JetBrains Mono, now the default, Sometype Mono, Geist Mono, Space Mono or VT323, each bundled from fontsource
  (flyingrobots/bijou#1006). The demo is chosen from a select beside it, which replaces the Controls card's App
  buttons. The app keeps its model and backend and every cell redraws at once; each font has a size that fits the same 9 × 18 cell, so the grid never
  changes. A HUD row names the font, the command palette lists the five, and `?font=` picks the first.

- DL-041 names the independent i18n toolkit Turnphrase: the core packages `turnphrase`, `turnphrase-tools`,
  `turnphrase-node` and `turnphrase-xlsx` never import Bijou, and `turnphrase-bijou` carries the Bijou adapter
  (flyingrobots/bijou#968).

- The web-gpu gallery has a Four Modes demo: any other showcase app in all four output modes at once, a 2×2 grid of
  `interactive`, `static`, `pipe` and `accessible` panes driven by the same keys (flyingrobots/bijou#1009).
  `?app=four-modes&of=<id>` picks the app, and F8 and Shift+F8 step through the others. The bottom row says when an
  app looks the same in every mode. The components library's previews now start in the context's mode, which is
  `interactive` on the showcase page as before.

- DL-042 records that catalog messages use Unicode MessageFormat 2 for plural, select, inline formatting and markup,
  with today's `{name}` placeholders migrating to `{$name}` (flyingrobots/bijou#970).

- The web-gpu showcase draws its cells and its monospace chrome in Sometype Mono, bundled from
  `@fontsource-variable/sometype-mono` as Geist already is, so the demos look the same on every machine instead of
  using whichever of Menlo, DejaVu Sans Mono or Liberation Mono the host has (flyingrobots/bijou#1003). A mount waits
  up to three seconds for the face, then draws with those fonts as fallbacks; box-drawing, block and braille
  glyphs, which Sometype Mono lacks, still come from them.

- DL-043 records that each translation carries a review state (`missing`, `machine`, `reviewed`) and a separate
  `stale` flag; existing French, Spanish and German values migrate to `machine` (flyingrobots/bijou#981).

- Git hooks no longer run the sealed suite. The pre-commit hook runs only the dependency-free Code Dojo checks
  (staged-file size, core purity, the mock ban and graft receipts) on the host, in seconds, and there is no pre-push
  hook (flyingrobots/bijou#956). GitHub CI on the exact head gates every merge. `npm run verify:sealed` runs the
  former commit and push gates in the seal and is the local release gate; the publish workflow runs the suite
  sealed on GitHub. AGENTS.md, CONTRIBUTING.md and `docs/guides/sealed-tests.md` say so.
- DL-044 records how documents are translated: one segment per Markdown block, inline markup replaced by numbered
  tokens, ids that survive edits elsewhere, and the string-table and XLIFF 2 mapping (flyingrobots/bijou#987).

- The local sealed test worker uses the CPUs and memory Docker has. It was fixed at 2 CPUs, 4 GiB and 2 Vitest
  workers. It now takes Docker's CPUs minus 2 (between 2 and 8) and its memory minus 2 GiB (between 4 and 8 GiB),
  and runs one Vitest worker per CPU, never more than one per GiB (flyingrobots/bijou#953). On a 10-CPU workstation
  with an 8 GB Docker VM the pre-push full suite took 271 s instead of 467 s. A 4-CPU GitHub runner keeps 2 CPUs.
  The worker is renamed `bijou-sealed-tests-v2`; `docs/guides/sealed-tests.md` records the sizing.
- DL-045 records the ids, aliases and fallback of the seven new DOGFOOD locales (`zh-Hans`, `ja`, `ko`, `pt-BR`,
  `it`, `ru`, `ar`); Traditional Chinese tags resolve to English until a `zh-Hant` locale exists
  (flyingrobots/bijou#673).

- CI tests Windows again. The new job "Focused Unit Tests (windows, Node 22, outside the seal)" runs the Linux focused
  lane's tests on a fresh GitHub-hosted Windows runner, outside the sealed runner, because the sealed Windows worker
  ran out of storage before any test started (flyingrobots/bijou#932, flyingrobots/bijou#788). Its config, `scripts/vitest-windows.config.ts`,
  refuses to load anywhere else, and `tests/ci-windows-job.test.ts` holds the job to its install, build, typecheck and test
  commands and its list to the Linux lane's. `docs/guides/sealed-tests.md` and `AGENTS.md` record it as the second
  exception to the seal. The suite's Vitest settings move to `scripts/vitest-shared-config.ts`, which both configs use.
  The sealed Windows launcher (`scripts/docker-seal/windows.mjs`, its worker, image and bootstrap, and their tests) is
  removed. The guards now refuse any Windows execution, and the local-path policy no longer admits Windows paths.

- `createSurface` encodes its fill cell once and copies those bytes, instead of encoding every cell: a 210x50
  Surface is created in about 0.6 ms instead of 8 ms, which makes every full-screen Surface and composite cheaper.
  The landing page's frame drops from about 100 ms to 13 ms at 210x50. Its wordmark is rasterized once per screen
  size and stamped onto the picture. The 3D Wave Surface evaluates its wave once per vertex, takes normals from
  neighbouring heights, renders into one flat colour buffer and paints one sample per half-block pixel.

- The published site's front page is a framed Bijou app (`createFramedApp`): the
  new 3D Wave Surface demo (after laotzunami's Three.js graph) turns behind the
  Bijou wordmark, centred with `placeSurface` and stamped onto the picture.
  The frame brings the usual chrome: key hints, `?` help, `F2` settings
  (wordmark, motion, open the demos) and `q` to quit. Enter opens the demo
  gallery. The card grid and the random background are gone.

- The tests of the fun shell, the gallery entries and the browser entry run on a fixture catalog of fakes
  (`tests/helpers/fun-fixture.ts`), and no test holds the number, the list or the order of the real fun demos; the
  browser tests read the cards from the page. Adding a demo is now its module, one catalog entry and its own recorded
  frames, as `examples/fun/README.md` says. The build test finds each demo's code by the chunk that holds its module,
  so it fails when a demo, or the fun demos' loader, loads another demo's code. Tests and docs only; no behaviour
  changes. Origin: flyingrobots/bijou#920, from the review of flyingrobots/bijou#919.

- The showcase gallery gives each bijou-fun demo a card and a page of its own, at `gallery.html?app=fun-<id>`, where
  it runs alone with one row for its keys and no demo switcher. The single "Bijou Fun" entry is gone, and its address,
  `?app=fun`, now opens the gallery. `examples/fun/registry.ts` is a catalog: each entry has a demo's id, name and
  description and imports its module on demand, so each demo is a chunk of its own and opening one downloads no
  other's. `demos`, `demosWithFonts`, `funBuild` and `loadFunBuild` are replaced by `catalog`, `loadDemos`,
  `createSoloApp` (`examples/fun/solo.ts`) and `loadSolo`. `npm run fun` lists and switches every demo as before.
  Origin: flyingrobots/bijou#902.

- The sealed runner takes `--no-consumer-graphs`, which skips warming npm's
  cache for the consumer graphs after the lockfile install. CI's full-suite
  shards use it: the suite's only packed install, the CLI test of
  `create-bijou-tui-app`, has no external runtime dependencies, so it needs
  nothing from that cache, and the suite passed in the sealed runner with the
  warm-up skipped. A test fails if `create-bijou-tui-app` gains a runtime
  dependency. The packaging smoke jobs keep the warm-up. Origin:
  flyingrobots/bijou#907.
- The full test suite runs most files with Vitest's isolation off, so the files
  in a worker share the modules they load; loading them once per file was about
  three quarters of the suite's time. A file that changes shared state (a
  module mock, a stub, fake timers, a spy, `process.env`, `globalThis`, the
  working directory or the Node host package), or that is measured at two
  seconds or more, keeps a module graph of its own. `scripts/vitest-setup.ts`
  clears the default context before every test file, so one file cannot hand
  it to the next. A file can ask for isolation with a
  `// vitest: isolate` comment, and `BIJOU_VITEST_ISOLATE=all` isolates every
  file. In the sealed runner the whole suite passed three times in a row in
  171 to 215 s on two workers; fully isolated, a quarter of it took 120 s. See `docs/guides/sealed-tests.md`. Origin:
  flyingrobots/bijou#907.
- CI no longer runs the native Windows lane ("Focused Unit Tests (windows,
  Node 22)"). Its sealed worker ran out of storage before any test started, so
  it was red on every run (flyingrobots/bijou#788). `README.md` has a
  "Platform support" section that says Windows is not supported at present and
  why. The Windows launcher, its tests and the policy check that a Windows lane
  must use the native runner all remain, so the lane can be restored by adding
  its matrix entry back.
- CI's full-suite shards are dealt by measured weight and there are eight of
  them for each Node version. With shards cut by position the four took 156 to
  341 s, because ten test files were 46% of the suite's time. Now the heaviest
  file goes first, each to the shard that is lightest so far, using the
  per-file times in `scripts/vitest-weights.json` (measured by
  `scripts/measure-vitest-weights.mjs`). A stale weight only makes the shards
  less even: every file is still in exactly one shard. Origin:
  flyingrobots/bijou#907.
- CI runs the full test suite as four parallel shards for each Node version
  (job `suite`), where one job ran its 25 chunks in series in 13 to 15 minutes.
  `BIJOU_VITEST_SHARD=k/n` makes `scripts/run-vitest.mjs` run the k-th of n
  shares of the chunks; unset, the whole suite runs as before. The interactive
  smoke, test type-check, canary smoke and showcase build move from the Node 22
  `test` job into a job of their own (`smoke_gates`) that runs beside it.
  `scripts/ci-workflow-policy.ts` refuses a workflow whose shard list is not 1
  to N or whose command names another N. See `docs/guides/sealed-tests.md`.
  Origin: flyingrobots/bijou#907.
- The whole-tree ESLint ratchet (`npm run lint:eslint`) lints one target per
  process and merges the results, where it ran one process over every target.
  That one process held the typed program for the whole tree and ran out of V8
  heap, at about 2,000 MB, in hosted CI (job "Verify TypeScript doctrine") and
  in the sealed worker. Each target has a cache file of its own under
  `.cache/eslint/`. The findings counted are the same; a file two targets match
  is counted once.
- Test-only: the slowest test files run faster, with every case kept. Measured
  alone in the sealed runner: `tests/web-gpu/app-cell-widths.test.ts` 22.8 s
  to 11.0 s (library slides split into four parts, part k takes every fourth
  slide, and one assertion proves the parts cover the deck),
  `tests/dogfood-book-theme-localization.test.ts` 47.7 s to 14.6 s (one file
  per locale), `bench/src/soak-host.test.ts` 16.6 s to 9.4 s (two files), and
  the two Markdown CLI resize cases now run side by side. Refs
  flyingrobots/bijou#907.

- The soak bench (`npm run soak`) takes its options, memory readings and log
  through host ports (`bench/src/soak-ports.ts`) instead of reading
  `process.argv`, `process.memoryUsage()` and `node:fs`, so its app module
  reaches no Node API. `bench/src/soak-node.ts` is the Node adapter and keeps
  the arguments, log lines and frames of `npm run soak`. A host that cannot
  measure memory gets no heap or resident row and no such field in the log,
  never a zero. The context the scenarios render with is a further host
  port, `scenarioContext`: the Node adapter supplies the interactive test
  context each scenario's `setup` used to build for itself, one per `setup`
  call, so the scenarios render as before. `Scenario.setup(ctx)` now requires
  its context and `component-app` builds none; the wall-time harness child
  creates the same context. A log sink that throws still ends the run with its error,
  as a failed append always did.
- Four DOGFOOD modules no longer read Node files: `app-ids.ts` and
  `app-prompt-font.ts` import their JSON, and the landing logo and the
  translated guides are generated JSON copies (`examples/docs/generated/`,
  written by `npm run components:data`, held to their files by
  `tests/dogfood-browser-data.test.ts`). Terminal output is unchanged.
- DOGFOOD reads its Markdown documents through one seam,
  `examples/_shared/documents.ts` (the live file, then the verified corpus,
  as before). The web GPU showcase's build resolves it to a browser adapter
  that serves a table of exactly the documents the app reads, made from the
  files at build time and never committed, so `examples/docs/app.ts` reaches
  no Node API.

### Added

- A framed app reports key binding conflicts once at start, as
  `runtime-issue` warnings in the frame notification stack, before any key is
  pressed. Under the default `keyPriority: 'frame-first'` it reports every
  combo a page binds that the frame also binds; under either priority it
  reports duplicates inside one page. Each warning names the combo, every
  claimant and which one is checked first. A page that overrides a frame key
  under `keyPriority: 'page-first'` is a chosen override and stays silent, as
  does one key reused on two pages. The press-time collision warning no longer
  repeats a conflict already reported at start. Conflicts are warned, never
  fatal, follow the `runtimeNotifications` switch and add no option (#507).

- `README.zh.md` adds a Simplified Chinese README, and every README's language
  bar now links to it.

- `npm run verify:lane` classifies changed paths into the fast or full
  verification lane of DL-030, with the rule that decided each path. The diff
  is the merge base with `origin/main` to `HEAD`, or a `--paths-from` list.
  Unknown paths, empty change sets, invalid paths, deletions, renames and every
  error classify full; the sealed runner, gate scripts, schemas and nested
  manifests are full in addition to the DL-030 table. Output is JSON Lines
  against `schemas/bijou.verify-lane.event.v1.schema.json`, with `--human`
  prose. Nothing reads the lane yet, so no required check changes
  (flyingrobots/bijou#610).

- Five original fun demos, in the Demos menu, the gallery and `npm run fun`:
  Gargantua (a geodesic-raytraced Schwarzschild black hole with a lensed
  accretion disk, photon ring and Doppler beaming); Shatter (a live dashboard of
  real Bijou Components breaks into glyph physics and rewinds exactly into
  place); Butterfly Effect (three universes of double pendulums, 1e-12 and 1e-9
  apart, diverging, with a time scrubber and forking); Lenia (Bert Chan's
  continuous cellular automaton, Orbium creatures on a torus); and Four Ways to
  See (one comet simulation lowered live into all four output modes).

- The fun demos are one framed Bijou app (`examples/fun/fun-app.ts`): Home shows
  the 3D wave surface behind the Bijou wordmark, and Demos lists every demo beside
  the selected one running. On Demos, the arrows or `j`/`k` choose, Enter plays
  full-pane (Escape comes back), and Tab focuses the demo pane, which then gets
  the demo's own keys and the pointer. `npm run fun:app` runs it in the terminal
  and `npm run fun:web` in the browser; the published site's front page is the
  same app.
- `createFramedApp` has a key inspector (F9): the active layer and key priority,
  the last keys and the route each took, every binding that can never fire and
  what takes its key, and each key source in routing order. `debug: true` halts
  the app with a dialog when the active page has such bindings, naming the
  binding that takes each key, why it wins, and a fix (including a free key).
- Eleven more fun demos ported from Observable sketches: 3D Wave Surface
  (laotzunami), Adaptive Contours (Ricky Reusser, seven steppable stages),
  Endless Loop, Random Bitmap, Voronoi Incircles, Line Integral Convolution
  (stwind), Generative Painting (Karim Douieb), Noise Trails and Dashed Rings
  (makio135), Oil Brushstrokes (akngs) and Periodic Tilings (Claudio Esperança).

- `ReplayOutbox` records `bijou-replay-event/1` events (DL-033). It assigns
  `seq` in append order, rejects non-plain payload values (functions, class
  instances, `NaN`, cycles and the rest of the DL-033 list) before a `seq` is
  used, and writes canonical JSONL with keys sorted by code point.
  `createMemoryReplayOutbox()`, `createReplayOutbox(sink)`, `canonicalJson()`
  and `surfaceFrameHash()` are pure and exported from `@flyingrobots/bijou`
  (they run in a browser) and re-exported from `@flyingrobots/bijou-node`,
  which adds `createReplayFileOutbox()`: one `fsync`ed line per append,
  exclusive create unless `overwrite`, and byte-identical output to the memory
  mode. It reads only own data fields, never invokes accessors, and refuses a
  reentrant append or close with `busy`, so a sink cannot reorder `seq`.
  Failures are typed `ReplayOutboxError` codes. The line schema is
  `schemas/bijou-replay-event.v1.schema.json`. No host path emits to it yet
  (#600).

- `npm run fun` and the published site have eleven more generative demos, ported
  from Observable sketches: Seamless Squares (after cdr6934), Truchet Tiles,
  Some Triangles, Shapes on a QuadTree, Dancing to the Noise, Seeded Needles and
  x ^ y mod n (after Saneef Ansari), and Tumbling Box Grid, Lenses, Noise Plane
  Partition and Partition Peel (after Claudio Esperança). Each credits its
  original in its file header.

- The published site's front page is a Bijou app (`examples/fun/landing.ts`): a
  fun demo picked at random runs behind the Bijou wordmark in Jacquard 12 and
  one card per demo; arrows or the pointer choose, Enter or a click opens it.
  `examples/web-gpu/landing.html` mounts it, and the Pages deploy publishes it
  as `index.html` (the showcase page moves to `showcase.html`).
- `npm run fun` has four generative demos: Star Field (after Mike Bostock),
  Directional Tiles and Deformed Rectangles (after Saneef Ansari; the second
  after Okazz) and Doyle Spiral (after Robin Houston), with shared half-block
  pixel painting, seeded 3D noise and embedded palettes.

- GitHub Pages publishes the web GPU showcase from `main`
  (`.github/workflows/pages.yml`): the showcase, the demo gallery with the
  bijou-fun demos (`gallery.html?app=fun`), DOGFOOD full-window and the DOM host
  page, at <https://flyingrobots.github.io/bijou/>. The bundle is built in the
  sealed runner and deployed unchanged; the README links the gallery in all four
  languages.

- The showcase gallery lists a second entry, `fun` ("Bijou Fun"), at
  `gallery.html?app=fun`: the `examples/fun` shell with its three demos, in
  the browser, answering keys and the pointer (the metaballs follow it with no
  button held). `examples/fun/browser.ts` is the seam: `funBuild(seed, entries)`
  builds the shell from the registry, so a demo added to
  `examples/fun/registry.ts` appears in the gallery with no change under
  `examples/web-gpu`, which `tests/web-gpu/gallery-fun.test.ts` shows with a
  stub demo. The shell and its demos are one on-demand chunk (about 10 KB), not
  one chunk per demo. A demo that throws in `view` now paints
  `<name> failed: <reason>` in its pane and leaves the header, footer and the
  other demos working. Origin: flyingrobots/bijou#892.
- `examples/fun/` brings three demos from the owner's bijou-fun project (a
  rainbow gradient, a wormhole and colour-blending metaballs) into the
  repository, ported from Bijou 7.1. Each demo is a typed `Demo<S>` that owns
  its state, its `update` for keys, pointer and pulses, and a `view` that
  returns a Surface; there is no shared options bag. A small shell lists and
  switches demos and routes pointer input. Run it with `npm run fun`. Frames
  are driven by frame and elapsed arguments and a seed, and no demo or shell
  module reaches a Node API, so a later browser host can mount them. The
  terminal entry asks for `mouseMode: 'any'`, so the metaballs follow the
  pointer with no button held (flyingrobots/bijou#888).
- The web GPU showcase gallery lists the soak bench (`?app=soak`), loaded in
  its own on-demand chunk through a browser adapter of the bench's host ports
  (`bench/src/soak-browser.ts`): options from the address (`cycles`, `fps`,
  `dwell`, `scenario`; an invalid value is refused with a message), a heap
  reading only where Chrome measures one and never a resident figure, and a
  log sink that keeps the last lines in memory. Scenarios render with
  `createWebContext()`, not the test adapter. The panel's FPS is still the
  inverse of CPU frame cost (flyingrobots/bijou#885).
- The web GPU showcase has a demo gallery: `/gallery.html` lists a registry of
  demos (`examples/web-gpu/src/gallery/demos.ts`, DOGFOOD first), each loaded
  on demand into its own chunk and opened full-window at `?app=<id>`. A Back
  button and `Esc` return; an unknown id shows the gallery with a message; a
  demo that fails to load shows its error and leaves the gallery usable.

- The web GPU showcase mounts DOGFOOD, the documentation app: `?app=dogfood`
  on the showcase page, and `/dogfood.html`, a page with no chrome whose
  Surface fills the window and resizes with it. The app and its document table
  load on demand, so the page's entry chunk does not carry them. The browser's
  language picks DOGFOOD's locale, and the choice stays in the page.
- The web GPU showcase can present one app on either host and keep its state.
  A Host switch beside the backend switch (`Space` then `m`) stops the canvas
  mount and starts `mountBijouDom()` with the same model, and back again. The
  new dual-host counter example has both projections; apps with no scene
  projection keep the DOM choice disabled and say why (flyingrobots/bijou#869).

- The `bijou-tui` raytrace vector helpers (`raytraceAdd`, `raytraceSub`,
  `raytraceScale`, `raytraceCross`, `raytraceNormalize`, `raytraceReflect`)
  accept an optional `target` of the new `RaytraceVector3Mutable` type. The
  result is written into it and returned, so CPU-bound loops allocate nothing
  per call; the target may alias any input, and results equal the allocating
  form bit for bit. Calls without a target are unchanged (#348).
- Regression tests prove East Asian wide-character layout in `wrapToWidth()`,
  `constrain()` truncation and `table()` in `interactive` and `static` modes,
  for Han, kana, halfwidth katakana, precomposed Hangul, fullwidth forms and
  emoji between ideographs, with a property test over widths 2..120. The
  narrow East Asian Ambiguous policy is now stated and pinned. The reference is
  `docs/topics/text-width/`. The tests found five defects, filed as #851,
  #852, #853, #854 and #855 (#678).

- `npm run code-dojo:cycles` holds the repository's runtime import cycles to a
  checked-in inventory, `scripts/code-dojo/baselines/runtime-scc.json`: the
  strongly connected components of the runtime import graph, built from
  TypeScript's syntax tree with type-only imports and re-exports left out. A
  new, grown or merged component, or a new edge inside one, fails; a component
  that shrinks or disappears fails as stale until `npm run
  code-dojo:cycles:write` records it. The check is a step of `code-dojo:verify`
  and `code-dojo:ci`. Today's inventory holds 16 components and 49 modules.
  Output is JSON Lines with schemas in `schemas/` (#638).

- `npm run code-dojo:report` writes the Code Dojo debt aggregate, next goalpost
  target, per-source counts, top ESLint rules and optional live ESLint data to
  `docs/code-dojo/debt-report.json` as a `code-dojo.debt-report.v1` document,
  with `--check` for drift and `--live-input`/`--out` for a live artifact. The
  numbers come from the same `summarizeCodeDojoDebt()` the `code-dojo:debt`
  gate uses, which is unchanged. JSON Schemas are in `schemas/` (#603).
- `npm run code-dojo:live` runs the ESLint ratchet's own analysis and writes a
  `code-dojo.eslint-live.v1` file (default `.cache/code-dojo/eslint-live.json`)
  for `code-dojo:report --live-input`. It prints one JSON Lines event with the
  stored ESLint ceiling, the live count, the signed slack and the next legal
  ceiling (`--human` for prose, `--schema` and `--help` for the contract). The
  total uses `summarizeEslintResults`, the function `lint:eslint` uses. It is
  not wired into CI, hooks or any gate, and no baseline or verdict changed
  (#369).
- `examples/fun` gains two fluid demos ported from the owner's bijou-fun
  project: `fluid` (a particle fluid tank around a hidden well) and
  `flip-fluid` (a FLIP dam break with a movable obstacle). Their simulation
  state lives in the demo's model and advances one fixed step per pulse,
  pouring draws from the seeded generator, and the pour, source side, obstacle,
  shake and reset keys are handled in each demo's own `update`. The shell's
  digits and left and right arrows switch demos, so the shake keys are `z`,
  `x`, `c` and the obstacle moves with `w a s d`. Both appear in the browser
  gallery through the registry alone. The fluid tank follows the pane: the
  demo contract gains a `resize` message (`width`, `height`) that the shell
  sends to every demo before its first pulse and whenever the screen changes;
  existing demos ignore it. See `docs/topics/fun-demos/README.md`.
  Origin: flyingrobots/bijou#889.
- `npm run fun` has two more demos: the outline font renderer and the 3D text
  cylinder, ported from bijou-fun. Both draw Space Mono Bold Italic
  (`assets/fonts/space-mono`, SIL Open Font License 1.1, with its licence text,
  listed in the new `NOTICE`) parsed with `opentype.js`, which was already a
  development dependency and is in no published package. The font reaches the
  demos through a port: the terminal entry reads the file by a path from its own
  module and the gallery's `fun` entry fetches it (`loadFunBuild`), so a demo
  module reads no file and nothing is read at import. A missing or unparseable
  font shows a message in the demo's pane and leaves the shell and the other
  demos working. A demo may take text (`captures` in the contract): the shell
  then sends it every key but `ctrl+c`, and the font demos type, delete, clear
  and hide the HUD in their own `update`.

- The fun demos gain the raymarcher, the raycaster game and the raytracer, ported from the owner's bijou-fun
  project to the demo contract (`examples/fun/demos/`) and registered in `examples/fun/registry.ts`, so the browser
  gallery lists them with no change under `examples/web-gpu`. The raycaster owns its player, movement, wall
  collision, monsters and shooting in its own `update`; the raytracer owns its camera distance and pointer tilt, and
  draws its lens jitter and soft-shadow samples from the seeded generator, so a frame is a pure function of the
  model. The shell has no scroll-wheel message, so the raytracer zooms on `+` and `-`. Frame digests, text frames and
  the raycaster's walking, collision and shooting are held by `tests/examples-fun-3d.test.ts` and
  `tests/examples-fun-raycaster.test.ts`; each demo's frame cost at 177 by 53 is in `examples/fun/README.md`.
  Origin: flyingrobots/bijou#890.

### Fixed

- A framed app run through `run()` (as the browser canvas host does) now feeds
  measured frame timings to its perf HUD. `App` gains an optional
  `runtimeHooks(ctx)`, which `run()` applies; `createFramedApp` supplies its
  timing hooks that way, and `controlApp` in `@flyingrobots/bijou-web` passes
  them through. The HUD's `frame`, `view` and `diff` had read 0.00 ms.
- The sealed toolchain image builds with the legacy Docker builder as well as
  BuildKit: the seal marker gets its read-only mode from the build context, not
  `COPY --chmod`.

- `graphemeClusterWidth()` measures a grapheme cluster as the cells of its
  base plus one cell for every extender that is itself a spacing character.
  A Hangul syllable written as conjoining jamo (`U+1112 U+1161 U+11AB`) and a
  lone leading jamo are now two cells, because `isWideChar()` covers the
  UAX #11 Wide leading jamo `U+1100..U+115F` and `U+A960..U+A97C`; vowel and
  final jamo still add nothing. A halfwidth katakana letter with the halfwidth
  sound mark `ﾞ` or `ﾟ` (`ｶﾞ`) is now two cells, one per halfwidth character.
  Emoji ZWJ, flag, skin-tone, keycap, VS16 and tag sequences keep two cells
  (flyingrobots/bijou#854, flyingrobots/bijou#855). Combining marks that
  UAX #11 classes Wide, U+302A..U+302D and U+3099..U+309A, no longer widen a
  narrow base: `ｶ` with U+3099 is one cell. A surface background now keeps
  every continuation cell of a grapheme wider than two cells, such as `ｶﾞﾞ`,
  instead of filling the third cell with a space.

- `main` is green again after the showcase and fun-demo merges
  (flyingrobots/bijou#926). The lens demo's wave-front fallback typechecks; the
  fun catalog's types live in `examples/fun/catalog-entry.ts`, under the
  150-line Code Dojo threshold; a catalog entry says `needsFont`, so the
  showcase's landing page leaves the font demos out of its random background
  without naming them; the fourteen newest demos draw the separator row under
  their panel title; and the showcase's tests count the `Landing` app.
- The sealed runner admits a worker on Docker Desktop, whose kernel lists
  fallback tunnel devices (`tunl0`, `sit0`, `gre0` and their relatives) and the
  `bonding_masters` control file under `/sys/class/net` even with
  `--network none`. Every run there was refused with `network interface beyond
  loopback`, which also stopped the `pre-commit` hook. The seal now reads each
  entry (`scripts/docker-seal/network-entries.mjs`) and admits loopback, that
  control file, and a named fallback tunnel device that is down. Any other
  device, and a fallback tunnel device that is up, is still refused (#910).
- Workspace installs resolve `minimatch` 11.0.1 or later through a root
  override, which clears the moderate denial-of-service advisory
  GHSA-g3hv-75wg-m249 reached through `eslint`, `typescript-eslint` and
  `shadcn`. `npm audit` reports no findings. The root manifest also approves
  the install scripts of `esbuild@0.28.1` and `fsevents@2.3.3` in
  `allowScripts`, so `npm install` no longer warns about them. Development
  tooling only; no published package changes.
- The sealed runner's local launchers (`scripts/docker-seal/run.mjs` and
  `bootstrap.mjs`) no longer wrap each run in `git locks with`, so `npm test`,
  `npm run soak` and every other local command run on a machine without
  `git-locks`. A second concurrent local run is refused at once with a message
  saying another run holds the worker; callers that want queueing wrap their
  own command (flyingrobots/bijou#865).

- `mountBijouCanvas()` paints the last frame again after a container resize
  that leaves the grid unchanged. Resizing the presenter clears the canvas, and
  with no change of columns or rows the app rendered nothing, so the canvas
  stayed blank until the next key (flyingrobots/bijou#867).

- `npm run dogfood:i18n:debt` prints each logical surface once. The inventory's
  per-surface rows are now aggregated from the entries by surface through
  `aggregateDogfoodI18nDebtSurfaces()`, so a surface split across part files
  (`counter-block-demo`, `release-title`, `storybook-app`) is no longer repeated
  once per file. Totals, per-surface counts and baselines are unchanged (#490).

- The Windows sealed runner's toolchain context measurement no longer fails
  when a running step removes a directory after the walk listed it and before
  it was read. Such a directory now counts as empty; a missing root or any
  other error (`ENOTDIR`, `EACCES`) still fails, and the entry and byte limits
  are unchanged. This is the Windows counterpart of the Linux supervisor fix
  (flyingrobots/bijou#820) and does not address the Windows storage allowance
  (flyingrobots/bijou#788) (flyingrobots/bijou#826).

- The Theme Lab draft theme keeps its rule provenance. `cloneThemeForThemeLabEditor()`
  no longer hand-copies each token family: it copies through
  `renameRuleAuthoredTheme()`, so a field added to `Theme` later is carried
  and `ruleAuthoredDefinitions(draft)` returns the base theme's definitions.
  The "Why this value" panel now inspects the draft being edited rather than
  the unedited base, and reset restores value and provenance together (#503).

- `scripts/record-gifs.ts` settles each VHS job exactly once. A spawn `error`
  followed by `close` no longer appends a second result or counts a second
  completion; the first outcome wins and spawn failures are still reported.
- `npm run audit:components` no longer measures a backdrop that
  `compositeSurface()` dimmed under an overlay as unreadable text. The
  compositor records, internally and without a new export or Surface field,
  the rectangles its overlays covered; a cell outside them that still carries
  the compositor's `dim` is skipped by the contrast check. Text an overlay
  draws, dim or not, and dim text drawn without a dimming compositor are still
  measured. The baseline shrinks from 48 to 32 errors: the 16 `modal/*`
  entries were each its 158-cell dimmed backdrop (#581).
- `wrapToWidth()` no longer returns a line one cell wider than the width when
  a line starts with a one-cell whitespace (space, tab or no-break space), a
  run fills the width, and the next grapheme is two cells:
  `wrapToWidth(' aaa。', 4)` is now `['aaa', '。']` instead of `['aaa。']`.
  The wide grapheme moves to the next line. Output that already fit the width
  is unchanged (flyingrobots/bijou#853).

### Added

- `breadcrumb()` mirrors under right-to-left layout (#615). With
  `direction: 'rtl'` or an `rtl` context, `interactive` and `static` output
  reads right to left, keeps the current item (the last logical one) styled,
  and mirrors a directional separator glyph (`›` to `‹`). ASCII separators,
  labels, paths and IDs are never changed, and `pipe` and `accessible` output
  keep logical order. `ltr` output is unchanged. The Component Library heading
  uses it instead of drawing the trail by hand.

- `progressBar()` mirrors under right-to-left layout (#619). It takes
  `direction` (or reads `ctx.direction`); in `interactive` and `static` output
  the fill grows from the right edge, the gradient's leading edge is the
  rightmost cell and the percentage label moves to the right of the bar. Fill
  stays whole cells, so there is no partial-block glyph to mirror; caller fill
  glyphs go through `mirrorGlyphs()`. `pipe` and `accessible` output and every
  left-to-right render are unchanged.

- `box()`, `headerBox()`, `boxSurface()` and `headerBoxSurface()` align the
  border title to the logical start edge of the resolved direction: the right
  edge under `rtl` in `interactive` and `static` modes. `ltr`, `pipe` and
  `accessible` output is byte-identical to before; title text is never
  reversed (flyingrobots/bijou#626).

- The Components Library's `r` toggle now reaches every story preview.
  `createStoryProfileContext()` in `examples/_stories/protocol.ts` takes an
  optional `direction`, and the library passes `ltr` or `rtl` from the toggle,
  so a component that reads `ctx.direction` through `mirrorsLayout()` mirrors
  in `interactive` and `static` previews and keeps logical order in `pipe` and
  `accessible`. A story's own `direction` option still wins. At `ltr` every
  existing frame is unchanged, and no story file gains copy
  (flyingrobots/bijou#840).

- CI publishes a per-job wall-time summary to the run's job summary, slowest
  finished job first, with skipped, in-progress and cancelled jobs labelled.
  The new `Wall time summary` job is read-only, non-blocking and required by
  no other job (flyingrobots/bijou#609).

- A regression test builds a temporary repository with several unpublished
  commits and runs the pre-push hook's own `changed_paths_for_push` and
  `is_dogfood_relevant_path` against a first publication (all-zero remote
  object id), asserting paths from every commit are detected, a branch with
  unrelated files stays non-relevant, and an existing remote branch diffs
  against the remote object (#552).

- `stepper()` and `paginator()` mirror under right-to-left layout (#617). With
  `direction: 'rtl'` or an `rtl` context, `interactive` and `static` output
  runs the steps and page dots right to left: the first step or page is
  rightmost and the logically next one sits to its left. Step markers, labels,
  step numbers, the `──` connector and the `Page X of Y` text are never
  reversed or altered, and neither component emits a directional glyph, so no
  glyph mapping applies. `pipe` and `accessible` output keep logical order.
  `ltr` output is unchanged.

- Split panes and grids follow the inline direction
  (flyingrobots/bijou#572). Under `rtl` in `interactive` and `static` output,
  each `row` split puts pane A on the physical right, with exactly the `ltr`
  pane and divider sizes, and each grid reads its column tracks and area
  strings from the right; `column` splits never mirror. In `createFramedApp()`
  the direction is the frame `i18n` runtime's direction, else the context's
  (including the context given to `app.run()`), and it applies at every
  nesting depth. Drawing and mouse hit-testing share one placement, and the
  hit-test cache is keyed on the resolved direction and output mode, so a
  context change before the next view cannot route a click to the wrong pane.
  `Tab` order stays logical, the `Ctrl+Shift+Left`/`Right` dock keys stay
  physical, and a saved split ratio keeps meaning pane A's share. A new optional
  `inlineDirection` field on `split` and `grid` layout nodes pins a subtree's
  direction; `'ltr'` keeps a physical order. `splitPane()`,
  `splitPaneSurface()`, `splitPaneLayout()`, `grid()`, `gridSurface()` and
  `gridLayout()` take new optional `ctx` and `inlineDirection` options, and the
  workspace-layout story mirrors with the Components Library `r` toggle.
  `pipe`, `accessible`, every `ltr` render and every call without the new
  options are unchanged.

### Added

- `ui-scene-ir/1` nodes can declare an optional `state.checked` boolean,
  validated by `validateUiSceneIr()` (`invalid-node-state`). The browser seam
  lowers it as `data-bijou-checked`, and `mountBijouDom()` writes
  `role="switch"` and `aria-checked` for a `switch` node, patched in place. A
  scene that declares no state keeps its canonical bytes and hash. The parity
  witness records the state as a `browser-only-fact` gap (#807).

### Added

- The web GPU showcase mounts the Components library and the hero app, and
  its browser suite switches `counter -> components -> hero` and toggles the
  three ten times. Both apps now import in a browser: their fonts, DOGFOOD
  catalogs, example snippets and design-system families are imported instead
  of read from disk at module load (the snippets and families as generated
  JSON, kept current by `npm run components:data` and a drift test), and the
  hero perf overlay reads memory through a port with a Node and a browser
  adapter. Their terminal output is unchanged (#809).

- `tree()`, `enumeratedList()` and `accordion()` mirror under right-to-left
  layout (flyingrobots/bijou#622). With `direction: 'rtl'` (a new option on
  each, as on `breadcrumb()`) or an `rtl` context, `interactive` and `static`
  output indents from the right: tree connectors mirror by explicit mapping
  (`├` to `┤`, `└` to `┘`), list markers keep their text and sit on the right
  edge, and the accordion disclosure glyph follows the title (`▶` to `◀`; `▼`
  is not directional). Lines are padded to the widest line by display width, so
  no width option exists. Labels, paths and IDs are never changed, `pipe` and
  `accessible` output keep logical order, and `ltr` output is unchanged.

### Changed

- `graphemeClusterWidth()` and `measureGraphemeCluster()` now measure clusters composed solely of zero-width code points (such as lone `U+0301`, `U+200B`, or `U+3099`) as `0` cells while keeping `U+00AD` (soft hyphen) at `1`, and `surfaceCells()` skips 0-width clusters so `Surface` widths match `graphemeWidth()` (flyingrobots/bijou#930).

- `graphemeClusterWidth()` and `measureGraphemeCluster()` now add one cell for each attached spacing mark extender after the base: `General_Category=Mc` vowel signs (such as Devanagari `U+093F` and Bengali `U+09BF`) as well as Thai `SARA AM` (`U+0E33`) and Lao `U+0EB3` (except inside emoji ZWJ sequences, which remain 2 cells) (flyingrobots/bijou#929).

- The DOGFOOD docs SVG path parser (`examples/docs/svg-path.ts`) is total and
  no longer loops forever on a number after `Z` (for example
  `M0 0 L1 0 L1 1 Z 2 2`). Malformed input now throws
  `SVG path: ... at offset N.`: a number after `Z`, a command with too few
  numbers, and any unsupported character (lowercase commands, exponents,
  unsupported command letters), which were previously dropped or reinterpreted
  under the previous command. Valid uppercase `M`, `L`, `Q`, `Z` paths render
  unchanged (#473).

- DOGFOOD story documentation shows canonical family Content guidance and
  Ownership, matching the Components Library while preserving the story's own
  summary and usage advice (#586).
- The `guidedFlow()` story's docs, variant label, and preview copy resolve
  through the DOGFOOD catalogs in `en`, `fr`, `es`, and `de`. Stories can opt in
  through a `localize` hook, documented in `docs/development.md`.

### Fixed

- `runScript()` records each frame as a snapshot of the screen at that update.
  A framed app, DOGFOOD among them, repaints one reused Surface, and every
  entry of `frames` was that one Surface, so every entry showed the last frame
  and a test reading an earlier frame or searching all frames saw only the
  final screen. A Surface view is now copied once per recorded frame, with
  `Surface.clone()`; the frame passed to `onFrame` is the same snapshot, and
  `testRuntime()` snapshot frames get the same fix. `recordDemoGif()` GIFs no
  longer repeat the final frame for such apps. The result's shape is unchanged
  (flyingrobots/bijou#822).
- `npm run version` rejects versions with leading-zero numbers such as
  `01.0.0` and `1.0.0-rc.01` before it edits any manifest or runs npm, using
  the same canonical integer rule as release preflight. Stable and
  `-(rc|beta|alpha).N` versions behave as before
  (flyingrobots/bijou#553).
- A sealed Linux run no longer fails with exit status 2 when a test removes a
  temporary directory while the supervisor is measuring generated bytes. The
  supervisor's walk of `/tmp` could see a directory such as a fixture
  repository's `.git/refs/tags` and then find it gone before reading it
  (`ENOENT ... scandir`). A directory that vanishes after it was listed now
  counts as empty; a missing root or any other error still fails the run, now
  with a message saying the supervisor's measurement failed, not a test
  (flyingrobots/bijou#820).
- DOGFOOD's "Language set to ..." notice now appears in the language just
  chosen in settings, not the one being left: choosing Spanish from French
  shows "Idioma establecido en español / Español." The notice is localized
  with the target locale's catalogs, including any `extraI18nCatalogs`
  (flyingrobots/bijou#582).
- The DOGFOOD locale ratchet's language-cycle cases no longer time out on hosted
  runners. Each rendered 79 settings-toast ticks, each a full page render, and
  took 10 to 15 s hosted against a 15 s limit. They now use a scripted clock
  that lets the toast expire in two ticks (`tests/helpers/scripted-compressed-time.ts`),
  and take about 4 to 5 s per file hosted. No assertion changed; a new case pins
  that the compressed run ends on the same frame as real-time ticking (#778).
- The DOGFOOD touched-file rule compares a touched split lineage, such as a
  story helper of `examples/docs/stories.ts`, against the whole lineage at the
  base. It had read only the changed files at the base, so every raw string of
  their unchanged siblings was reported as added copy (#809).
- The web GPU showcase's page chrome, on both its pages, is now a Vite + React
  app built only from shadcn components installed from the `@flyingrobots`
  registry, with a theme-book light, dark and system theme that persists, big
  type, a layout from phone width to extra-wide, Skeleton and Spinner loading,
  GSAP motion, and vim-style keys with `Kbd` hints (`Esc` opens a command
  palette). While focus is in a Bijou mount every key goes to the app, and
  chrome styles never reach the canvas or the `mountBijouDom()` elements; the
  counter's frame digest is unchanged on all three backends (#815).
- The web GPU showcase is pinned to Geordi `52ba6bb`, which ships its
  procedural glyph table (flyingrobots/geordi#205) and pins the canonical WGSL
  digest inside the WebGPU presenter (flyingrobots/geordi#189). The vendored
  `procedural-glyphs.json`, its digest check and its `proceduralTable` argument
  are gone. The counter's frame digest is unchanged on all three backends; the
  Canvas 2D receipt's `executedArtifactSha256` changes, because the package now
  hashes `createCanvas2DSurfacePresenterCore` (#810).
- A click on a canvas mounted by `mountBijouCanvas()` now leaves keyboard focus
  in its hidden textarea. Chrome's `mousedown` default action moved focus off
  the canvas after the `pointerdown` handler had focused the textarea, so no
  key reached the app; the mount now focuses the textarea again on
  `pointerup`. The web GPU showcase's browser suite found it (#797).
- `lowerUiSceneToSurface()` resolves a token color only from an own entry of
  `tokenColors`, as `lowerUiSceneToBrowser()` does. A token named
  `constructor`, or a `tokenColors` object that inherits entries, no longer
  colors a cell. The parity witness found the difference (#443).

### Removed

- DOGFOOD no longer ships the unrendered `release-story-current*.md` sources that
  described v7.2 as current. The Current Release Story renders
  `release-story-active*.md`, and its tests assert that source (#585).

### Added

- DOGFOOD docs pages have a contextual drawer (#627). `i` opens it and moves
  focus into it; `Esc` or `i` closes it and returns focus to the pane that had
  focus, or to the page's content pane if a resize has hidden that pane. The
  drawer is a layout pane in all four layout variants, not an Overlay, so it
  never dims the frame. It is closed by default and closes on page change.
  `bijou-tui` adds a `context-drawer` frame layer directly above `workspace`.
  A page declares it through `layers()` with the drawer `paneId`, and the
  frame puts it in the layer stack only while that pane has focus.
- The DOGFOOD Components reading path shows the active variant, its position
  and the variant count, and the active profile inline in the story pane
  (#624), at every layout width and in all four locales. The facts no longer
  depend on the wide-only variants pane, so the contextual drawer migration can
  remove that pane without removing a required fact.
- Framed apps reuse the focused-pane scroll measurement across consecutive
  scroll actions (#589, DL-032). Each runtime owns one single-entry cache keyed
  by a frame input revision, page, pane, columns and rows. Any message other
  than a scroll action invalidates it, as does initializing the app again.
  The measurement Surface is no longer module-global. Scroll behaviour is unchanged.
- Components can resolve a layout direction (#612). `BijouNodeOptions` and
  `BijouContext` gain `direction?: 'ltr' | 'rtl'`, and `createBijou()` and
  `createTestContext()` accept it. `resolveDirection()` lets the explicit
  option override the context and defaults to `'ltr'`; `mirrorsLayout()`
  keeps `pipe` and `accessible` output in logical order. `directionalSide()`,
  `orderForDirection()`, `mirrorGlyph()` and `mirrorGlyphs()` map logical
  edges, sequences and directional glyphs (‹ ›, ▸ ◂, → ←) for right-to-left
  layout. No Component mirrors yet; the family tasks under #573 adopt it.
- Design record DL-029 decides the DOGFOOD Code Dojo debt dashboard: a
  `release` page guide that renders a committed `code-dojo.debt-report.v1`
  snapshot and an append-only `code-dojo.debt-history.v1` ledger, with no live
  computation at render time (#601). The proposed contracts keep report checks
  optional, distinguish unavailable live data, and preserve cited history with
  idempotent recording and explicit unknown or zero-debt goalpost states.

- Design record DL-036 decides which book edition to translate first: the
  teaching book (about 13,600 lexical tokens). Planned translations will live
  in `bijou-job-monitor` under `book/locales/<locale>/` and build to per-locale
  PDFs after #618. The English
  hash pins do not change. Each language's translation splits into two tasks
  of about 4.5 hours (#616).
- DL-038 decides the Wesley boundary (#663). Bijou pins `wesley-cli`
  exactly to `0.3.0-alpha.3` and spawns the CLI at build time over its
  `--json` output. Core gets a pure emitter over Wesley L1 IR. A missing or
  mismatched Wesley is a hard error with no fallback parser.
- `examples/web-gpu`, a Vite page that mounts the counter and the component
  showcase with `mountBijouCanvas()` on Geordi's WebGPU, WebGL2 and Canvas 2D
  presenters, with a HUD of backend, fallback reasons, grid, cell size, device
  pixel ratio, frame time and receipt evidence, and controls for backend
  switching, WebGL2 context loss and atlas reset (#797). Geordi's packages are
  vendored as tarballs pinned to one commit and installed offline. A
  Playwright suite, `npm run test:browser:web-gpu`, drives the page in Google
  Chrome; it is the one test lane outside the sealed runner. The build refuses
  every Node.js built-in, so `examples/components` and `examples/hero`, which
  read files at module load, are listed as refused rather than mounted.
- `mountBijouCanvas()` takes an app factory, called once with the run's
  context, and a `css` option passed to the run (#797).
- The browser suite also checks `mountBijouDom()` in Google Chrome on
  `examples/web-gpu/dom.html`: one dispatch per click, Enter and Space on a
  `<button>`, and an `<input>` that keeps its element, focus and selection
  through typing and an IME commit (#797).
- `@flyingrobots/bijou-web` has `mountBijouDom()` (#796). It runs a
  `SemanticSceneApp` in a DOM container as native elements: a `button` or
  `switch` role becomes a `<button>`, and a `textbox` becomes an `<input>`.
  Each scene is lowered with `lowerUiSceneToBrowser()` and patched in place,
  keyed by `data-bijou-node-id`, so an input keeps its element, value, and
  selection across re-renders. Delegated `click`, `keydown`, `input`, and
  composition events become action requests; a native button activates once.
  Focus that loses its node moves to a declared node, an ancestor, or the
  root. Theme tokens are `--bijou-semantic-*`, `--bijou-surface-*`, and
  `--bijou-border-*` custom properties that update live, and `dir` follows
  the model. `stop()` removes every listener and stops the app. The tests use
  an in-memory document; no browser runs them. Reference:
  `docs/topics/bijou-web-dom/README.md`.
- `mountBijouCanvas()` in `@flyingrobots/bijou-web` runs a TEA app on a
  `<canvas>` it owns inside a container (#795). Presenters are injected per
  backend through a structural `BijouCanvasPresenter` interface that Geordi's
  presenters satisfy, so the package does not depend on Geordi. `'auto'` tries
  `webgpu`, `webgl2`, then `canvas2d`, each on a fresh canvas, records
  `fallbackReasons`, and falls back only on unavailability; a renderer fault
  or a forced backend's unavailability rejects. Frames coalesce onto
  `requestAnimationFrame`; the container's device-pixel box and DPR set the
  grid; a zero-size container defers the mount. `switchBackend()` swaps canvas
  and presenter while the run, model, focus and input stay; `stop()` is
  idempotent and leaves nothing attached. `createWebInteractiveContext()`
  composes a context around `createWebInteractiveIO()`. The package now has
  `@flyingrobots/bijou-tui` as a peer dependency. Tested with in-memory fakes
  only, not in a real browser.
- `createWebInteractiveIO()` in `@flyingrobots/bijou-web` reads browser input
  through a hidden `<textarea>` and a surface element (#793): keys, IME
  composition (delivered once in either `compositionend` and `input` order),
  single-line paste (multi-line paste is rejected), pointer and wheel with
  0-based cells and SGR packets on `rawInput()`, a platform-aware shortcut
  pass-through, and idempotent `dispose()`. It uses structural DOM interfaces
  and has not run in a real browser.
- `@flyingrobots/bijou-tui` has a semantic scene app contract (#794).
  `SemanticSceneApp` is an `App` that also projects its model to a
  `ui-scene-ir/1` scene and maps a declared action to a message.
  `createSemanticSceneController()` validates each scene, dispatches only
  action ids that the current scene declares, and sends each message through
  the `EventBus` to `update()`. An undeclared or removed action id gives a
  typed diagnostic and no state change. Listeners get each frame once, in
  commit order, also when a listener invokes an action. The terminal runtime
  is unchanged. Reference: `docs/topics/semantic-scene-app/README.md`.
- `@flyingrobots/bijou-web` is a new workspace package for browser hosts
  (#792). `createWebContext()` composes `createWebClock()`,
  `createWebRuntime()`, `createWebStyle()`, and `createWebOutputIO()` into a
  `BijouContext` for all four output modes, with no runtime dependencies and
  no Node.js imports. Output goes to caller-supplied sinks or in-memory
  buffers. `readFile`, `readDir`, `question`, and `rawInput` refuse with a
  typed `WebUnsupportedCapabilityError`. The package is not published to npm.
- `SurfacePresenter` is a synchronous host seam in `@flyingrobots/bijou-tui`
  for hosts that are not terminals (#791). Pass one to `run()` as
  `RunOptions.presenter`. In `interactive` mode the runtime then calls
  `enter?()`, `present(current, target, ctx)`, `onResize?(cols, rows)`, and
  `exit?()`, and writes no frame, screen, cursor, or mouse bytes to `ctx.io`.
  A run without a presenter is unchanged. The `static`, `pipe`, and
  `accessible` output modes ignore the presenter. The contract does not cover a
  hardware cursor overlay, OSC 8 hyperlinks, or a window title.
- `@flyingrobots/bijou` has a browser renderer seam for `ui-scene-ir/1`
  (#442). `lowerUiSceneToBrowser()` lowers a scene with a `geordi-browser`
  target profile to a deterministic element tree and HTML markup that hold only
  scene facts. `createUiSceneBrowserDom()` builds the tree through a host
  document, and `createUiSceneBrowserReceipt()` fills `outputs.browser` in a
  `ui-scene-receipt/1`. The terminal renderer is unchanged. Reference:
  `docs/topics/ui-scene-browser/README.md`.
- `@flyingrobots/bijou` has a terminal and browser parity witness for
  `ui-scene-ir/1` (#443). `witnessUiSceneParity()` lowers one scene on both
  targets and reports each fact as `equal`, a named `gap`, or a `mismatch`.
  `compareUiSceneLowerings()` compares two lowerings that already exist. The
  witness compares the element tree with the terminal cells; no test loads the
  markup in a browser. Reference: `docs/topics/ui-scene-parity/README.md`.
- Translation glossaries for French, Spanish, and German
  (`docs/topics/glossary.<locale>.md`) fix one rendering per Bijou term:
  Block, Surface, Stories, core, and TUI stay English; graceful lowering is
  abaissement maîtrisé, reducción controlada, and kontrolliertes Absenken;
  address form is vous, tú, and du. DL-035 records the decision (#588).
- DL-037 sets the scope of the DOGFOOD localization touched-file rule (#664).
  A touched file must not add or modify raw visible copy without localizing
  it, and must lower its raw-string debt by at least one entry. Whole-file
  cleanup is no longer required. `npm run dogfood:i18n:debt` now rejects a
  touched file that adds a raw string, even when its net count falls.
- DL-031 records the DOGFOOD contextual drawer contract (#623). A page-owned
  drawer participates in layout and does not dim the frame. It holds variant
  and guide metadata, takes focus on open, restores focus to a visible pane on
  close, and supplies footer hints and help while it has focus.
- The Components Library (`npm run components`) is a 58-slide deck: a title,
  one slide per section followed by its components, and an end slide. `h`/`l`
  step one slide at a time and stop at both ends; `PgUp`/`PgDn` move between
  sections. Each component shows its variants as `tabs()`, its output modes as
  `tabs()`, and an info panel (`i`) with the family guidance and when to use
  each variant. Command-line options open it on any slide, variant, mode,
  theme, or scheme (`--slide title|family|component|end`).
- `npm run record:components` records the Components Library with every
  variant in all four output modes, slide by slide, so the 6.5-minute
  recording stays in bounded memory. Recordings draw text in JetBrains Mono
  and write H.264 MP4, full-colour animated WebP, or GIF by output
  extension, through one encoder port with an adapter per codec
  (`examples/hero/encoders/`). WebP output needs `img2webp`
  (`brew install webp`); MP4 output needs `ffmpeg`.
- DOGFOOD is translated into French, Spanish, and German: every UI string in
  `examples/docs/i18n/source/dogfood-strings.csv` and every guide article
  (`examples/docs/content/i18n/<locale>/<guide id>.md`). An article shows the
  English-source notice only when no translation exists. The translations are
  agent-drafted and awaiting review by native speakers.
- A Bijou skill for coding agents (`.claude/skills/bijou/`) teaches building
  Bijou apps: the app runtime, all 36 component families and when to use
  each, theming and BCSS, motion and transitions, output modes, localization,
  and testing. `AGENTS.md` points to it.
- The README opens with the hero reel and shows the Components Library
  walkthrough (`assets/recordings/`).
- `npm run audit:components` renders every component variant in each output
  mode, and in every shell theme for `interactive` and `static`. It checks that
  the output fits its mode, measures text contrast (WCAG 2: errors below 3:1,
  warnings below 4.5:1, dim text as drawn), and flags colours outside the
  theme. One combination prints a report card; `--all` writes one Markdown
  report with ERRORS and WARNINGS sections. CI runs `--all --check`, which fails
  only on errors not in `scripts/component-audit/baseline.json`, and uploads the
  report.


### Changed

- `graphemeClusterWidth()` and `measureGraphemeCluster()` now measure clusters composed solely of zero-width code points (such as lone `U+0301`, `U+200B`, or `U+3099`) as `0` cells while keeping `U+00AD` (soft hyphen) at `1`, and `surfaceCells()` skips 0-width clusters so `Surface` widths match `graphemeWidth()` (flyingrobots/bijou#930).

- `graphemeClusterWidth()` and `measureGraphemeCluster()` now add one cell for each attached spacing mark extender after the base: `General_Category=Mc` vowel signs (such as Devanagari `U+093F` and Bengali `U+09BF`) as well as Thai `SARA AM` (`U+0E33`) and Lao `U+0EB3` (except inside emoji ZWJ sequences, which remain 2 cells) (flyingrobots/bijou#929).

- New GitHub issues use issue-dag/2 card templates (feature, bug, decision,
  investigation, research, spike): the first block is the Taskalisk
  frontmatter (`.dag`, `.id`, `.kind`, `.type`, `.blocked_by`,
  `.size_hours`), then the card for that type. Open issues were converted
  to the same format, and cards over 8 hours were split into containers of
  single-outcome tasks.
- Published option and record types state `| undefined` where callers pass
  `undefined` explicitly, so code compiled with `exactOptionalPropertyTypes`
  type-checks. The repository now passes `tsconfig.code-standards.json` except
  seven DOGFOOD files waiting on localization.
- The Components Library calls its groupings sections, which group related
  component families. "Family" means one semantic job (R52), as in DOGFOOD's
  36 canonical families; the design vocabulary defines Section.
- The hero reel opens on the Bijou title, then shows the render lab, a
  dashboard, one component in four output modes, DOGFOOD switching to
  Spanish, `guidedFlow()` and `explainability()`, the plot grammar, theme
  changes, and an end card with the repository and install command. The
  opening and closing each hold for 3 seconds.

### Fixed

- A regression test pins component family entries to exactly the eight R52
  fields, so no comparison or analogue field can return.

- The Markdown CLI resize test drains PTY output during shutdown, preventing
  macOS terminal restoration from blocking behind unread output. Its five-second
  shutdown deadline and process-group cleanup remain unchanged (#746).
- Scrolling a maximized pane (ctrl+f) now clamps to the full body size the
  frame paints, so the last line is reachable (#669). Scroll measurement used
  the pane's normal split rectangle before.
- The Components Library no longer renders dimmed. The app frame dims
  everything beneath any overlay, so the Library draws its progress bar inside
  the page instead of as an overlay.
- DOGFOOD marks the V7 Product Truth and V7 Launch Wake release titles as
  historical reference, so they no longer read as the current release.
- The showcase's `gradientText()` entry passes the theme's brand gradient
  instead of an options object, so it renders instead of throwing; its
  `tabs()` and `stepper()` entries pass the required `active` and `current`
  indexes.
- The plot examples import package sources, so the strict ESLint ratchet
  passes without a build; `scaleOklch()` calls pass the two stops it reads.
- Recording a framed app no longer stalls when a command sleeps on the
  recorder's mock clock (for example, after changing the language or theme in
  settings).

- The app frame's help overlay scrolls with the up and down arrows as well as
  the frame's scroll keys.

- The app frame omits the one-column focus gutter on a page whose layout is a
  single pane, where there is no other pane to focus.

- Theme Lab wraps complete picker labels, hints and editor context before
  painting, retaining long Book theme names in narrow columns. Column content
  budgets include both the border and horizontal padding.

- Theme Lab paints complete grapheme clusters at their terminal cell widths,
  preserving wide-character continuation cells and combining marks.

- Reverse theme dependency scopes use authored tokens and preserve parent
  background edges when an explicit dotted token shadows the virtual field.

- Release Dry Run rejects missing or blank `version` and `notes_tag` outputs in
  the verification job, with a specific diagnostic before downstream jobs run
  (#533; signed integration of PR #535).

- DOGFOOD smoke scenarios refuse captures above 1 MiB across stdout and stderr,
  stop retaining output after settlement, and report the capture limit instead
  of validating truncated output or collecting it without a bound (#523).
- DOGFOOD smoke failures include a normalized capture tail, limited to 40 lines
  and 4096 characters, so startup errors show the failing path and stack (#523).
  Documented the release-line path rule and cross-checked readiness against
  DOGFOOD for alpha, beta, release-candidate, and stable versions.

- PR review reporting recognizes CodeRabbit quota notices even when its status
  check succeeds. Only later review-completion evidence supersedes a notice;
  edited notices use their updated timestamp, and active limits keep merge
  readiness pending without changing the human-review requirement.

- The supported Node 20/22 CI matrix rejects dependency engine mismatches.
  Dependency refreshes retain the Node-20-compatible Vitest 4 line rather than
  silently accepting an unsupported test-runner upgrade (PR #548).

- Wrap Theme Lab provenance entries before painting so candidate scores and
  contrast ratios remain complete in narrow panels.

- Keep foreground and background dependencies separate during transitive theme
  provenance traversal, so an unchanged field cannot create false propagation.

- Dependency provenance retains direct and transitive consumers of background
  colors authored as `TokenValue` literals, while absent backgrounds remain
  unresolved (PR #516).

- Reject overflowing perceptual-to-RGB conversions while preserving ordinary finite gamut clipping.
- Reject unsupported hue interpolation paths instead of silently selecting the shorter arc.
- Reject explicit null Sapphire hue seeds instead of silently selecting default hues.

### Added

- **Guided flows component family** — the component-families guidance gains a
  Guided flows entry for `guidedFlow()` with the R52 fields, distinguishing it
  from Explainability walkthroughs and Path and progress. The `guidedFlow()`
  story now maps to that family, so the Components Library covers 36 of 37 families
  (#586).

- **Replay event envelope decision** — DL-033 fixes `bijou-replay-event/1`:
  canonical JSONL, per-kind plain-data payloads, one `seq` order, logical
  `tick`/`atMs` time, and full-Surface frame events as the capture barrier,
  with contracts for the ReplayOutbox, `runScript()` emission, replay-driven
  `recordDemoGif()` and the GIF fixture (#599).

- DL-034 records the pre-push verification receipt decision (#648). The witness
  runs the policy that DL-030 selects (`fast` or `full`). The receipt binds that
  versioned policy identity, the verified Git tree, `classificationBase`, installed
  dependencies, toolchain and command set. The base binding applies to full
  receipts too; a full receipt satisfies fast only when all other bindings match.
  Dependency and generated-input manifests bind actual file bytes; ignored input
  coverage and cooperative exclusive custody are required for reusable receipts.
  It lives under the Git common directory and expires after 24 hours. Pre-push
  rejects a missing, stale or forged receipt and prints the witness command.

- DL-030 records the fast and full verification policies
  (`bijou.verify.fast.v1`, `bijou.verify.full.v1`). One tested path classifier
  selects the policy. Both receipt policies bind the classification base because
  both run base-sensitive localization gates. Local pushes are authorized by a
  DL-034 witness receipt with actual dependency/generated-input bindings and
  declared input coverage. Build precedes the remaining verification gates.
  The receipt is
  for that policy, the fast lane runs on draft pull requests, and the unchanged
  release-grade full lane is required at merge through a single
  `Verification gate` check (#608).

- DL-032 records the scroll-measurement cache contract: a runtime-owned frame
  input revision, a one-entry cache per framed-app runtime, and the
  acceptance probes for the implementation and its evidence (#587).

- **Inspectable theme provenance and key-binding conflicts** — rule-authored
  presets retain their definitions when renamed, token graphs expose
  mode-aware direct and transitive reverse dependents without resolving cyclic
  values, and Theme Lab can explain a token's rule, winner, rejected
  candidates, score, contrast, and direct draft override. `@flyingrobots/bijou`
  adds `renameRuleAuthoredTheme()`, `ruleAuthoredDefinitions()`,
  `collectTokenDependents()`, `collectTransitiveTokenDependents()`, and
  `tokenDefinitionPaths()`; `@flyingrobots/bijou-tui` adds
  `findKeyBindingConflicts()` and `describeKeyBindingConflict()` with
  runtime-accurate enabled/disabled claim reporting.

- **Perceptual color and Sapphire reference APIs** — `@flyingrobots/bijou`
  now exports dependency-free sRGB/OKLAB/OKLCH conversion, sRGB gamut-shell,
  gamut-relative chroma, fast OKLAB distance, and circular hue-interpolation
  helpers. `createSapphireReferencePalette()` exposes the deterministic seed
  and mode references behind the first-party presets without broadening this
  slice into the deferred interactive theme generator.

### Changed

- `graphemeClusterWidth()` and `measureGraphemeCluster()` now measure clusters composed solely of zero-width code points (such as lone `U+0301`, `U+200B`, or `U+3099`) as `0` cells while keeping `U+00AD` (soft hyphen) at `1`, and `surfaceCells()` skips 0-width clusters so `Surface` widths match `graphemeWidth()` (flyingrobots/bijou#930).

- `graphemeClusterWidth()` and `measureGraphemeCluster()` now add one cell for each attached spacing mark extender after the base: `General_Category=Mc` vowel signs (such as Devanagari `U+093F` and Bengali `U+09BF`) as well as Thai `SARA AM` (`U+0E33`) and Lao `U+0EB3` (except inside emoji ZWJ sequences, which remain 2 cells) (flyingrobots/bijou#929).

- **Sapphire Theme Lab interaction pass** — DOGFOOD now opens Theme Lab with
  its full shell-theme picker and a live component specimen above the fold,
  applies draft colours to the preview, marks edits across every editable
  path, keeps provenance honest about direct overrides, and stacks complete
  panels below the two-column width floor. Editor controls are declared as a
  real key map, use `n`/`p` and `1`/`2`/`3` without stealing frame keys, and
  publish matching localized editor and footer guidance.

- **Sapphire Noir first-party palette** — `BIJOU_DARK` and `BIJOU_LIGHT` now
  compile from one hue-anchored, gamut-relative reference system. Graphite and
  ice lead dark mode; warm porcelain and sapphire ink lead light mode; focus,
  warning, information, success, and error remain contrast-safe and distinct
  in truecolor, ANSI-256, and ANSI-16 output. Legacy vivid presets are
  unchanged.

### Earlier 8.0.0 preparation (2026-10-24)

The historical `8.0.0-rc.1` entry below is preserved.

#### Added

- DOGFOOD publishes translated Latest Features and MCP package guides, labels
  archive-backed reader articles, and follows the running release version in
  its Current Release Story. Orientation distinguishes live references from
  frozen evidence and preview features from publication.

- DOGFOOD’s interactive title-screen “Press [Enter]” prompt uses offline Space
  Grotesk glyphs with theme-color animation, and retains localized text in
  static, pipe, accessible, small, and unsupported-glyph presentations.

- The Markdown typography demo accepts independent fonts and pixel sizes for
  H1–H4 and paragraphs through `--configure` or per-element font/size flags.
  Its interactive view cycles font colors through the active theme’s brand
  gradient, with scrolling, pause/resume, resize reflow, and static output options.

- `npm run markdown-font -- <document.md>` demonstrates font-rendered H1s with a
  searchable Google Fonts selector, local TTF/OTF loading, bundled Space Grotesk
  for offline use, and text headings for pipelines and accessible output.

- `@flyingrobots/bijou-tui` exports immutable raster fonts, code-point text layout, RGBA text rasterization and font-to-surface rendering through the existing raster pipeline.

- DOGFOOD's V8 landing title rolls actual Jacquard 12 glyphs around a cylinder, with offline font geometry and readable release facts in lower presentation modes.

- DOGFOOD now defaults to a book-matched coral/warm-ink theme pair, with dark
  and light shell modes and landing colors that follow the selected mode.
  Previous neutral and alternate themes remain available.

### Fixed

- Release readiness requires a live release evidence packet. Archived editions
  no longer satisfy that check; a live `stable-acceptance.md` takes precedence
  over the legacy release-directory `README.md`, and the report names its path.
  Directories with those names do not count as evidence files.

- DOGFOOD's actual landing route uses semantic release text in static, pipe
  and accessible modes. Language changes invalidate the interactive prompt
  cache immediately. Glyph construction validates an owned snapshot of every
  required metric, including values supplied through JavaScript accessors.

- DOGFOOD's shell-theme picker, mode descriptions, Theme Lab and Inspector now
  follow each app's live locale. Theme selection and resolved colors retain
  their identity when the locale changes (#549).

- Raster-font minification preserves thin stems and horizontal bars that fell
  between pixel-center samples, including Markdown font rendering. Coverage
  projection remains subject to the existing raster-text work budget. Braille
  and quadrant text fitting retains nonzero coverage by default; explicit
  renderer thresholds and custom charset density mappings remain available.

- Animated Markdown typography now expands when a terminal widens after a
  narrow start. An explicit `--width` still caps the document width.

- Raised the fast-uri workspace floor to 3.1.9 and added regressions for
  encoded hostname normalization and scheme rejection (PR #530).

- DOGFOOD's Current Release Story now shows the running version and release line
  in English, German, Spanish and French. The live reader explains preview and
  evidence boundaries while the original V7.2 text remains archived unchanged.
  Localization checks watch the live source and each translated target.

- Raised the MCP SDK and affected runtime dependency floors, refreshed the
  lockfile, and added a real stdio client/server compatibility check (#536).
  Preserved the patched fast-uri floor from merged dependency PR #530.

- Moved MCP validation to patched Zod 4, raised body-parser to 2.4.0+ and
  ip-address to 10.7.4+, and added public stdio schema regressions for newer
  runtime advisories. Tool names, input fields and output modes are retained;
  validation error wording may change with Zod 4 (#536).

- The pre-commit version gate validates staged metadata, preserving partial
  staging while rejecting stale index contents hidden by repaired working files
  (#526).

- Release version bumps update workspace manifests and lock metadata together,
  refresh npm's cached workspace metadata, and restore the original manifests
  and lock if regeneration fails. Pre-commit and release preflight now reject
  stale or missing workspace lock versions and internal dependency pins,
  including peer, dev and optional dependencies (#526).

- MCP hyperlinks now honor the selected plain-text fallback in text and
  structured rendered output, preserving Unicode layout in other tools (#545).

### Added

- Added `release:witnesses` to replay the inherited V8 product witness families
  in separate sequential commands with pinned inputs, byte-exact generated
  artifacts, and a commit-bound receipt.
  Dirty checkouts, fixture drift, or failed checks prevent a success receipt;
  final stable-release acceptance remains tracked separately.

### Documentation book consolidation

- Added a general Preface, seven reader-facing parts with introductions, and
  guidance on the design-record format; preserved all 426 original chapter
  bodies while updating reading order, chapter links, and the Reader edition.

- Expanded the book to 426 documents, 32 native TikZ diagram conversions, and
  42 actual DOGFOOD component specimens; delivered the PDF to Reader before
  retiring the compiled Markdown sources.
- Preserved exact archived text with verified hashes for DOGFOOD and tooling,
  retaining live engineering policy, changelog, and the edited tutorial.

### Changed

- `graphemeClusterWidth()` and `measureGraphemeCluster()` now measure clusters composed solely of zero-width code points (such as lone `U+0301`, `U+200B`, or `U+3099`) as `0` cells while keeping `U+00AD` (soft hyphen) at `1`, and `surfaceCells()` skips 0-width clusters so `Surface` widths match `graphemeWidth()` (flyingrobots/bijou#930).

- `graphemeClusterWidth()` and `measureGraphemeCluster()` now add one cell for each attached spacing mark extender after the base: `General_Category=Mc` vowel signs (such as Devanagari `U+093F` and Bengali `U+09BF`) as well as Thai `SARA AM` (`U+0E33`) and Lao `U+0EB3` (except inside emoji ZWJ sequences, which remain 2 cells) (flyingrobots/bijou#929).

- Cleared the final twelve Code Dojo file/context exceptions through focused
  module extraction, preserving public entrypoints, and tightened the aggregate
  standards-debt ceiling from twelve to zero.

- Retired the duplicated filesystem backlog after verifying all 44 planning
  files against existing GitHub issues and preserving historical source text.
  Removed METHOD process/release placeholders, both legend directories, the
  outdated technical teardown, and the redundant completed-milestones ledger.
  Added the complete design-book PDF and LaTeX edition with source provenance,
  TikZ diagrams, and actual DOGFOOD component specimens.

- Retired repository direction/roadmap mirrors and METHOD doctrine. GitHub
  issues and milestones own roadmap and release scope; Linear execution
  migration is pending connection and workspace/team selection. Release
  readiness uses milestone items and release evidence without planning files.

## [8.0.0-alpha.5] - 2026-12-14

The [candidate](releases/8.0.0-alpha.5/README.md) targets the npm alpha channel.

### Added

- Import the offline Mermaid Gantt renderer from `@flyingrobots/bijou/gantt`.
- The Node and Bun adapters share a terminal host. Bun applications can import `@flyingrobots/bijou-bun`.

- The experimental Mermaid workspace renders diagrams to Bijou Surfaces. Its showcase includes Risque headings, a title and closing slide, progress, dissolve transitions, theme selection, and a toggleable TypeScript listing with Graft syntax highlighting.
- The Google Fonts specimen deck supports live text, face and color controls, custom sizes, random picks, gradient sweeps, and center-out grid stagger.
- `@flyingrobots/bijou-tui` exports `SplitText` for raster text entrances, Surface gradients, and numeric property tweens with easing, repeats, yoyo, and grid stagger.
- [Mermaid Gantt lanes](../packages/bijou-mermaid/GANTT.md) group intervals by task and expose selected cells, time labels and duration labels.

### Changed

- The release dry run covers every package in the publish matrix.
- Scripted TUI runs preserve external mock clock ordering. ESLint ratchet failures include file and line locations.

- The Mermaid showcase offers ten light and dark theme pairs. Press **F3** to browse families and **Ctrl+T** to switch light or dark within a family. Pie slices use colored Braille dots with matching legend entries.
- `bijou-dark` and `bijou-light` use the Theme Book survey’s median page and body text colors. Focus and status colors use adjusted contrast and separation.
- A sweep for old repository and language names found no maintained-doc line to change. The remaining `jedit` mentions name the editor app in generated book files, release history or accepted decision records, so they stay unchanged.

## [8.0.0-rc.1] - 2026-08-21

Release candidate for `8.0.0`. Published so downstream consumers can validate the
breaking theme and detection changes before the stable tag. The entries below are
the accumulated `main` work since `7.2.0`; the stable `8.0.0` header will
consolidate them.

### Added

- **Profunctor Page terminal inspection target** —
  `lowerProfunctorPageArtifacts()` validates the canonical Keep
  `profunctor-page/0` family and emits deterministic
  `ui-scene-ir/1`, `Surface`, target-map, receipt, cell-source-map, and text
  evidence. Six inspection modes preserve page, composition, override,
  template, content, source-occurrence, token, reading-order, outline,
  landmark, and action identities. Unsupported browser semantics remain
  explicit capability residuals; semantic-document sources, application
  islands, and visible unsupported blocks fail closed; hidden unsupported
  blocks receive explicit target residuals. Generated evidence uses staged,
  rollback-safe directory replacement that preserves the prior authoritative
  output when installation fails, refuses to overwrite existing recovery
  evidence, and treats cleanup after successful installation as best-effort.
  Canonical route validation rejects whitespace and control characters before
  action or terminal evidence can be emitted. Profiled source spans reject end
  positions that precede their declared starts. Derived line identities use a
  namespace disjoint from page render identities. Every planned node region,
  including zero-line obstruction views, must fit within the terminal target.
  Lines must also fit the width and height of their assigned regions. Visible
  text fails closed when terminal sanitization would alter it.
- **VISOR artifact bundle proof** — `@flyingrobots/bijou` now exports
  `createVisorArtifactBundleFromGraphql()`, `createVisorArtifactBundle()`, and
  `visor-artifact-bundle/1` types for #458 / [`DX-049`](book/bijou-designs.pdf#page=915).
  The builder wraps the checked-in DOGFOOD GraphQL fixture path,
  `bijou-block/1`, `ui-scene-ir/1`, `graphql-bijou-block-debug/1`, replay
  metadata, visual scene facts, raw and semantic source hashes, and stable
  receipts while leaving #459 packed-cell validation and external
  renderer/debugger work out of scope.
- **RE-036 packed-cell receipt validation and `Surface` adaptation** —
  [`RE-036`](book/bijou-designs.pdf#page=1017) defines the
  fail-closed `packed-bijou-cells/1` shape, canonical packed-byte and
  side-table laws, scene-node provenance, focus and chroma metadata, typed
  diagnostics, and byte-exact `Surface` adapter boundary for #459.
  `parsePackedBijouCellsReceipt()` rejects malformed or non-canonical receipts
  before `Surface` allocation while producing normalized arrays;
  `adaptPackedBijouCellsToSurface()` then copies validated bytes and side-table
  entries without re-encoding cells.

### Changed

- `graphemeClusterWidth()` and `measureGraphemeCluster()` now measure clusters composed solely of zero-width code points (such as lone `U+0301`, `U+200B`, or `U+3099`) as `0` cells while keeping `U+00AD` (soft hyphen) at `1`, and `surfaceCells()` skips 0-width clusters so `Surface` widths match `graphemeWidth()` (flyingrobots/bijou#930).

- `graphemeClusterWidth()` and `measureGraphemeCluster()` now add one cell for each attached spacing mark extender after the base: `General_Category=Mc` vowel signs (such as Devanagari `U+093F` and Bengali `U+09BF`) as well as Thai `SARA AM` (`U+0E33`) and Lao `U+0EB3` (except inside emoji ZWJ sequences, which remain 2 cells) (flyingrobots/bijou#929).

- **BREAKING: `NO_COLOR` no longer changes the detected output mode** —
  [`DX-052`](book/bijou-designs.pdf#page=928) removes the
  `NO_COLOR` branch from `detectOutputMode()`. The variable is a statement about
  colour, not about capability ([no-color.org](https://no-color.org): "prevents
  the addition of ANSI color"), so mapping it to `'pipe'` took a real terminal
  out of interactive mode entirely — a user who exported `NO_COLOR=1` in a shell
  profile got no TUI rather than a monochrome one, with every component lowered
  to its single-frame form and `shouldUseShellQuitConfirm()` returning
  `'immediate'`. Colour output is unchanged: `NO_COLOR` is read independently by
  `createBijou`, `createNodeContext`, and `isNoColor()`, none of which consult the
  mode. `TERM=dumb`, a non-TTY stdout, `CI`, and `BIJOU_ACCESSIBLE=1` keep their
  previous results. A property test now asserts the stronger contract: adding
  `NO_COLOR` to any environment leaves the detected mode unchanged.
- **BREAKING: an unknown status key no longer resolves to a struck-through
  token** — the `status()` accessor and `inkStatus()` fall back to
  `semantic.muted` instead of `status.muted`. Both carry the same hex in every
  shipped preset, but `status.muted` also carries `strikethrough`, so a mistyped
  or undefined key rendered text with a line through it — reading as "cancelled"
  when the caller had said nothing of the kind. The new target matches the
  sibling `ui()` accessor, which already falls back into `semantic`.
  `status('muted')` itself is unchanged, strikethrough intact.
- **`release:preflight` actually runs now** — `scripts/release-metadata.ts` is the
  CLI entry point but was a pure re-export shim that imported
  `release-metadata.part04.js` for the side effect of that module's main guard.
  The guard compares `import.meta.url` against `process.argv[1]`, which never
  match when the process starts on the shim, so `npm run release:preflight`
  exited 0 having validated nothing and written no `GITHUB_OUTPUT`.
  `REL-META-VERSION-LOCKSTEP` is the release gate assigned to that command, so
  version-mismatch detection was unenforced — `--version 9.9.9` against an
  `8.0.0-rc.1` workspace exited 0. It surfaced only because the Release Dry Run's
  notes job read the missing output as an empty tag and failed with
  `gh: Missing tag_name parameter (HTTP 400)`. Every unit test of
  `runReleaseMetadata()` passed throughout, because the function was correct and
  nothing called it; the new
  `tests/cycles/DX-052/release-metadata-entrypoint.test.ts` invokes the real entry
  point as a child process. `part04`'s own guard also now resolves `argv[1]`, so
  direct relative invocation works.
- **DOGFOOD resolves release docs by release line, not exact version** — the docs
  app read `docs/releases/${BIJOU_VERSION}/whats-new.md`, so cutting the first
  prerelease crashed it on startup with an unhandled `ENOENT` before the first
  frame: no `docs/releases/8.0.0-rc.1/` directory exists, and none should. A
  prerelease is a candidate *for* a line and shares its What's New and migration
  guide, and `release:readiness` keys the evidence-packet path off the target
  milestone, which is the line too. `releaseLineOf()` in the new
  `examples/docs/app-release-line.ts` strips `-(alpha|beta|rc).N`, and
  `tests/cycles/DX-052/dogfood-release-line-docs.test.ts`
  asserts the derived paths exist on disk without booting the app — the check
  that would have caught it, since `smoke:dogfood` reported only `exited with
  code 1`. `defaultMarkdownTemplateValues()` resolves `BIJOU_RELEASE_LINE` as
  well as `BIJOU_VERSION`, because the i18n scanner turns templated path
  literals into real files and an unresolvable token makes documents *vanish*
  from the inventory instead of failing: the first cut of this fix dropped the
  release What's New and migration guide and moved measured Markdown debt from
  78 to 72, which reads as a six-point improvement while two documents go
  unwatched. Both the resolution and the inventory membership are now asserted.
  Release guide titles and ids in the DOGFOOD Release page also key off the line
  rather than the exact version: they open the line's docs, and at 120x40
  `What's New in v8.0.0-rc.1` overflowed the nav column and rendered as
  `What's New in v8.0.0-rc.`. Document bodies keep the precise version.
- **`extendTheme()` reaches all six token groups** — `border` and `semantic` join
  `status`, `ui`, `gradient`, and `surface` in the extension parameter. Both are
  overridable rather than extensible, since `Theme` fixes their key sets. This is
  additive and breaks nothing. It closes a gap that mattered because the shipped
  presets alias heavily across groups: `bijou-dark` uses one amber for
  `status.warning`, `status.active`, `semantic.warning`, `semantic.accent`,
  `ui.cursor`, `ui.focusGutter`, `ui.sectionHeader`, `ui.logo`,
  `border.secondary` and `border.warning`, so an app that could only replace
  `status` silently kept that amber for every heading, cursor and border.

- **V8 dependency-security closeout** — WF-166 replaces the vulnerable exact
  Hono override with the patched `^4.13.0` line and regenerates the workspace
  lock through npm. The resolved graph now carries
  `@modelcontextprotocol/sdk@1.30.0`, `@hono/node-server@2.0.12`,
  `body-parser@2.3.0`, `brace-expansion@5.0.9`, `fast-uri@3.1.5`,
  `hono@4.13.2`, `ip-address@10.5.0`, `nanoid@3.3.18`, and
  `postcss@8.5.25`. A deterministic regression binds their patched floors and
  the manifest override; a clean `npm ci` reproduces a zero-vulnerability
  audit. The integrated local gate passes `930` test files / `4,104` tests,
  DOGFOOD smoke, documentation preflight, and four scripted interactive
  examples.
- **WF-167 roadmap milestone authority** — GitHub and the durable roadmap now
  share one release model: V8 is the landed Runtime Graph contract plus
  dependency-security closeout; V8.1 owns replay and render evidence; V8.2 owns
  quality, reliability, diagnostics, and tracker synchronization; V9 combines
  Product Workbench with the Sapphire Design Language, compositional
  interaction recipes, and State Atlas proof; and V10 owns renderer, Geordi
  native-GPU host, and systems integration. All open issues and pull requests
  have explicit milestones, retargeted issues carry migration comments, and
  stale `[Beyond]` title and contradictory lane/priority residue is removed.
- **WF-165 Code Dojo goalpost, tranche E** — The TUI runtime, table,
  framed-app, DOGFOOD application, and DOGFOOD story catalog preserve their
  public entrypoints as typed facades over focused sub-150-line modules. Exact
  public-export and family manifests bind the compatibility surface, context
  limits, and repository runtime-cycle proof. The ordered story catalog remains
  semantically identical across all `42` definitions, while one typed package
  identity replaces repeated literals and lowers the story localization lineage
  from `1,453` to `1,427` raw strings. File/context debt falls from `17` to
  `12`, code-size debt falls from `5` to `0`, and aggregate debt reaches the
  WF-165 goalpost at `12`.
- **WF-165 Code Dojo goalpost, tranche D** — `Surface`, DOGFOOD i18n-debt
  analysis, framed-app overlays, `ui-scene-ir/1`, and the terminal differ now
  preserve their public entrypoints as typed facades over focused
  sub-150-line modules. Exact public-export and family manifests bind the
  compatibility surface, context limits, and repository runtime-cycle proof.
  The `Surface` extraction preserves allocation-free numeric RGB writes and
  adds deterministic coverage for clipped blits whose source rectangle begins
  outside the source surface. The DOGFOOD scanner excludes its extracted
  implementation family, preserves `.partNN` surface aggregation, and retains
  exactly `2,347` raw strings and `78` missing Markdown localizations.
  File/context debt falls from `22` to `17`, code-size debt falls from `10` to
  `5`, and aggregate debt falls from `32` to `22`; the active goalpost remains
  `12` or lower.
- **WF-165 Code Dojo goalpost, tranche C** — The canonical workbench,
  Notifications, Image Viewer, PR review-status tool, and framed-app renderer
  now preserve their original entrypoints as typed facades over focused
  sub-150-line modules. Exact public-export and family manifests bind the
  compatibility surface, context limits, and repository runtime-cycle proof.
  Focused suites preserve example construction, notification input, image
  navigation and rendering, merge-readiness classification, and frame-render
  behavior. Review hardening unifies notification rendering and hit-test
  spacing, preserves RGB-only active-tab backgrounds, localizes the default
  frame title, preserves divider grapheme contracts, and removes the orphan
  image-viewer mode message. Bounded caches now reuse derived active-tab tokens
  and rendered image previews while invalidating previews when the source file
  changes. Historical tranche witnesses assert the measured debt totals and
  prove their debt stays absent as later tranches lower the aggregate ceiling.
  File/context debt falls from `27` to `22`, code-size debt falls from `15` to
  `10`, and aggregate debt falls from `42` to `32`; the active goalpost remains
  `12` or lower.
- **WF-165 Code Dojo goalpost, tranche B** — The TUI runtime, performance
  gradient, scripted driver, DAG renderer, and TUI-app skeleton now preserve
  their public entrypoints as typed facades over focused sub-150-line modules.
  Exact family manifests bind export, size, and repository runtime-cycle
  evidence without sweeping unrelated prefix matches into a split family.
  Focused behavioral suites preserve interactive runtime, driver, DAG, and
  skeleton behavior. Review hardening makes synchronous render clocks safe,
  consumes rejected shutdown drains, preserves the first crash surface and
  error, reuses differ output capacity, clamps narrow quit modals, renders the
  intended footer separator, and preserves performance-chart reference colors
  while right-aligning warm-up samples. The review witness also preserves
  same-column DAG detours, middleware-replaced render targets, the original
  deterministic noise field, empty-badge omission in every DAG lower mode, and
  harness initialization timing. File/context debt falls from `32` to `27`,
  code-size debt falls from `20` to `15`, and aggregate debt falls from `52`
  to `42`; the active goalpost remains `12` or lower.
- **WF-165 Code Dojo goalpost, tranche A** — The event bus, frame actions,
  example smoke runner, i18n runtime, and timeline now keep their public
  entrypoints as typed facades over focused sub-150-line modules. Exact export
  witnesses and repository-wide runtime-cycle analysis preserve their
  contracts. Event-bus subscriber failures remain isolated across every
  fan-out path, and synchronous throws or asynchronous rejections from the
  optional error reporter cannot escape the reporting boundary. Default date
  and time formatting also follows changes to the host's default time zone
  instead of retaining a locale's first observed zone. The file/context ledger
  refuses missing paths, stale line or byte counts, and entries that no longer
  exceed its threshold. File/context debt falls from `37` to `32`, code-size
  debt falls from `25` to `20`, and aggregate debt falls from `62` to `52`; the
  active goalpost remains `12` or lower.
- **DX-050 Code Dojo prerequisite, tranche B** — `24` additional production
  and repository-tooling entrypoints are now stable compatibility facades over
  focused sub-150-line modules. File/context debt falls from `61` to `37`,
  code-size debt falls from `26` to `25`, and aggregate debt falls from `87`
  to `62`. Together, tranches A and B remove the required `50` counted
  violations from the `112` goalpost while preserving public exports,
  behavior, and acyclic runtime imports.
- **Touched DOGFOOD localization debt** — The counter fixture accepts a
  `LocalizationPort` in its render configuration, and the standalone BlockLab
  accepts one in its application options. Their counter titles and catalog
  pane title now resolve through the generated DOGFOOD catalogs in English,
  German, Spanish, and French. Raw-string debt falls from `48` to `46` for the
  counter root and from `32` to `31` for the BlockLab root.
- **DOGFOOD split-source debt identity** — Numbered `*.partNN.ts` extraction
  modules now retain their canonical root path in touched-file debt
  comparisons, preventing physical module splits from resetting per-source
  localization debt. The release-title split also moves its first visible
  title fallback through the existing catalog boundary, lowering that surface
  from `33` raw strings to `32`.
- **DX-050 Code Dojo prerequisite, tranche A** — `25` production and
  repository-tooling entrypoints are now stable compatibility facades over
  focused sub-150-line modules. File/context debt falls from `86` to `61`, and
  aggregate debt falls from `112` to `87` without changing the code-size,
  mock-ban, or ESLint baselines. The worker extraction also removes the
  package-barrel runtime cycle between `bijou-node` context construction and
  worker utilities. The goalpost remains open until tranche B reaches `62`
  aggregate violations or lower.
- **Focused Code Dojo ratchet** — WF-163 preserves public entrypoints while
  extracting coherent responsibilities across examples, core, TUI, Node, i18n
  tooling, benchmarks, and repository scripts. File/context debt falls from
  `136` to `86`; code-size debt holds at `26`; mock-ban and ESLint debt remain
  `0`; and aggregate Code Dojo debt falls from `162` to `112`.
- **Documentation contract** — Bijou now defines task-oriented documentation
  types, corpus ownership, example safety, accessibility expectations, and the
  documentation-upkeep step that precedes final review.
- **Future release milestone triage** — The GitHub backlog is now assigned to
  explicit `v8.0.0`, `v8.1.0`, `v8.2.0`, `v9.0.0`, and `v10.0.0` horizons;
  `Beyond` and open unmilestoned issue queues are empty; and
  `docs/ROADMAP.md` / `docs/BEARING.md` mirror the tracker counts and release
  sequence.
- **V8 Runtime Graph contract shaping** — `docs/BEARING.md` now treats #457 as
  the immediate post-`v7.2.0` target,
  [`DX-048`](book/bijou-designs.pdf#page=909) records the
  GraphQL Blocks, `bijou-block/1`, `ui-scene-ir/1`, receipts, source maps,
  lower modes, debug facts, and DOGFOOD round-trip contract, and the `v7.2.0`
  release packet now records the completed tag, publish, GitHub Release, and
  npm registry verification evidence.

## [7.2.0] - 2026-07-05

### Added

- **DOGFOOD release-story reader path** — DOGFOOD's Release section now keeps
  the current release story, real NavigationListBlock GraphQL proof chain, and
  CHANGELOG version boundaries in the main reader flow so the v7.2 demo can
  explain What's New, `bijou-block/1`, `ui-scene-ir/1`, terminal proof, and
  `graphql-bijou-block-debug/1` facts without relying on hidden side metadata.
- **Blocks app-binding snippets** — DOGFOOD's Blocks docs now show how
  `CounterDemoBlock` binds to application-owned state, key-driven command
  intents, update routing, render-time config, and pipe/accessible lower modes
  so the release demo can explain how a reusable Block becomes app code.
- **DOGFOOD Theme Lab editor graph UX** — DL-022 turns Theme Lab from a static
  swatch reference into a bounded editor surface with selectable theme color
  rows, RGB channel nudging, reset behavior, draft-token swatches, and a live
  token relationship graph that updates from the same in-memory draft theme.
- **Theme rule selection and inspection** — DL-019 adds Bijou-native selector
  rules for contrast, vividness, closest-color, and ordered palette choices,
  plus `TokenGraph.inspect()` facts that explain selected and rejected
  candidates without adding an external design-token dependency.
- **Rule-authored first-party themes** — DL-020 moves the owned `bijou-dark` and
  `bijou-light` presets onto primitive palettes plus selector rules while
  preserving the public `Theme` shape, DTCG round trips, and resolved theme
  accessors.

### Fixed

- **WF-165 runtime and harness review repairs** — Concurrent locale loads now
  coalesce per locale, rejected loads remain retryable, and the newest
  `setLocale()` request remains authoritative when loaders settle out of
  order. Event-bus event, quit, and pulse subscribers now report failures
  independently without aborting sibling fan-out. Empty dynamic settings can
  still close, timeline tracks receive only their active fraction of an
  activation frame, notification-center availability avoids redundant custom
  provider calls, and static-TTY smoke commands quote executable paths.
- **DOGFOOD Theme Inspector token proof** — The Theme Inspector drawer now
  themes its own border, surface, summary copy, palette labels, and scroll
  chrome from the active DOGFOOD docs theme, and shows a live DOGFOOD usage
  proof before the reference token palette. The Start Here guide title and
  summary now use the DOGFOOD string catalog, lowering docs-app raw string debt.
- **DOGFOOD Theme Lab readability** — DOGFOOD docs now render Markdown prose
  with the active semantic foreground, choose contrast-filtered docs chrome
  colors for light shells, and show the active shell palette first in Theme
  Lab.
- **DOGFOOD docs validation** — Local pre-push and CI path classification now
  treat all `docs/*` changes as DOGFOOD-relevant, so documentation edits run
  the DOGFOOD i18n policy gates instead of only `docs/DOGFOOD.md` doing so.
- **Theme rule inspection** — `minContrastWith()` candidates below the contrast
  floor now report `contrast-too-low` inspection reasons instead of looking
  eligible, and rule dependencies now include `mix` transform references used
  by target or `against` colors. Path candidates that resolve to invalid colors
  are now inspected as invalid candidates instead of looking eligible, while
  circular candidate references remain deterministic graph errors. Rule target
  and `against` colors now fail deterministically when they resolve to
  non-colors instead of scoring candidates against an undefined ratio. Exact
  token paths ending in `.bg` now take precedence over virtual background-slot
  fallback references.
- **Focused Code Dojo ratchet** — WF-162 splits the remaining oversized
  deterministic test/support files from the WF-161 tranche and extracts
  declaration-boundary core, TUI, and standard-block modules behind stable
  facades, lowering file/context debt from `217` to `136`, code-size debt from
  `45` to `26`, and aggregate Code Dojo debt from `262` to `162`.
- **Focused Code Dojo ratchet** — WF-161 splits `91` oversized deterministic
  test/spec files into grouped sub-spec files below the file/context thresholds,
  removing `91` file/context entries and `9` matching code-size entries while
  preserving the original assertions. Aggregate Code Dojo debt drops from
  `362` to `262`, with the next goalpost target set to `212` or lower.
- **Project Big Extraction: DOGFOOD Blocks Breakout** — BE-001 splits
  `examples/docs/dogfood-blocks.ts` into a `97` line compatibility facade plus
  focused sub-150-line registry, schema, render, and block-family modules,
  preserving the `./dogfood-blocks.js` public import path while removing the
  former `2,637` line / `92,020` byte monolith from both the file/context and
  code-size baselines. The code-size hard-limit count drops from `4` to `3`,
  DOGFOOD raw-string debt is ratcheted from `2,415` to `2,365`, and aggregate
  Code Dojo debt drops from `364` to `362`.
- **Focused Code Dojo ratchet** — WF-160 clears the final `6` ESLint findings,
  removes all `22` mock-ban baseline violations with deterministic
  writer/platform fakes and pipeline observer seams, hardens Node host IO
  overrides, and removes `22` file/context entries through focused type and
  test-support extraction, lowering aggregate Code Dojo debt from `414` to
  `364` with the next goalpost target set to `314` or lower.
- **PR review hardening** — `mockClock.runAll()` now drains future one-shot
  timers in deadline order instead of treating them like active intervals,
  selection owner freezing rejects unsupported content kinds with a
  deterministic domain error, and frame regression loading rejects modules that
  expose an `app` key with an `undefined` value.
- **Focused Code Dojo ratchet** — WF-159 removes `51` more type-aware ESLint
  findings across the i18n runtime and localization port boundary, DOGFOOD
  localization fallback interpolation, MCP package metadata parsing, TUI
  browsable-list renderer typing, test clocks, selection policy validation,
  theme token access and exports, GraphQL block tests, design-system docs
  preflight parsing, and malformed active-binding test inputs, lowering
  aggregate Code Dojo debt from `465` to `414` with the next goalpost target
  set to `364` or lower.
- **Focused Code Dojo ratchet** — WF-158 removes `53` more type-aware ESLint
  findings across form defaults and fuzz fixtures, DOGFOOD frame-text helpers,
  benchmark no-op and JSONL parsing, core component fallback handling, DAG
  overloads, progress and confirm escape assertions, TUI command/file/panel
  checked reads, screen formatting, runtime viewport typing, and smoke helpers,
  lowering aggregate Code Dojo debt from `518` to `465` with the next goalpost
  target set to `415` or lower.
- **Focused Code Dojo ratchet** — WF-157 removes `52` more type-aware ESLint
  findings across i18n catalog/freezing boundaries, MCP docs example coercion,
  TUI key/navigation/drawer/motion/notification/pager/split-pane helpers,
  runtime-support and subapp command mapping, binding-frame and DOGFOOD block
  registry tests, and example app bootstraps, lowering aggregate Code Dojo debt
  from `570` to `518` with the next goalpost target set to `468` or lower.
- **Focused Code Dojo ratchet** — WF-156 removes `53` more type-aware ESLint
  findings across TUI runtime/list/notification/DAG/layout helpers, core
  block-tree/grapheme/timer utilities, create-app CLI parsing, release-readiness
  tracker parsing, release metadata tag handling, and smoke canary package/env
  handling, lowering aggregate Code Dojo debt from `623` to `570` with the next
  goalpost target set to `520` or lower.
- **Focused Code Dojo ratchet** — WF-155 removes `51` more type-aware ESLint
  findings across Storybook/BlockLab fixtures, the counter block demo, TUI app
  shell tests, focus-area and collection-surface helpers, surface primitive
  tests, split-editor bootstrap, i18n localization fixtures, and Node IO resize
  handling while keeping touched file/context ceilings flat or lower, lowering
  aggregate Code Dojo debt from `674` to `623` with the next goalpost target set
  to `573` or lower. The same pass also splits standard block docs, live block
  preview rendering, and Theme Inspector state out of `examples/docs/app.ts`,
  lowering that DOGFOOD entrypoint to `3,306` physical lines / `114,890` bytes
  and DOGFOOD raw-string debt from `2,415` to `2,373`.
- **DOGFOOD app landing extraction** — DF-077 splits the landing
  surface/theme/quality/rendering subsystem plus the docs shell theme and theme
  token diagnostics out of `examples/docs/app.ts` into focused sub-150-line
  modules, lowers the DOGFOOD main app from `5,793` to `4,165` enforced lines,
  tightens its file/context baseline from `5,793` split-counted lines /
  `201,982` bytes to `4,166` split-counted lines / `147,799` bytes, tightens
  its code-size baseline to `4,165` lines, lowers DOGFOOD raw-string debt from
  `2,644` to `2,415` with `docs-app` raw-string debt down from `256` to `185`,
  and ratchets aggregate Code Dojo debt from `725` to `674` with the next
  goalpost target set to `624` or lower.
- **DOGFOOD block/capture ratchet** — LX-023 cleans the next DOGFOOD
  standards cluster by removing all `67` current ESLint findings from
  `examples/docs/dogfood-blocks.ts` and `examples/docs/capture-main.ts`,
  tightening their file/context baselines to `2,638` lines / `92,020` bytes
  and `188` lines / `5,472` bytes respectively, lowering DOGFOOD raw-string
  debt from `2,654` to `2,644`, lowering `dogfood-blocks` raw-string debt from
  `681` to `679`, lowering `capture-main` raw-string debt from `17` to `9`,
  and ratcheting aggregate Code Dojo debt from `792` to `725` with the next
  goalpost target set to `675` or lower.
- **DOGFOOD app main ratchet** — LX-022 starts breaking up
  `examples/docs/app.ts` by extracting row-format and Markdown document helpers
  into small focused modules, removes all `118` current ESLint findings from
  the primary DOGFOOD app file, lowers the app file-context baseline from
  `5,794` lines / `203,093` bytes to `5,793` lines / `201,982` bytes, lowers
  DOGFOOD raw-string debt from `2,656` to `2,654`, lowers `docs-app` raw-string
  debt from `258` to `256`, and ratchets aggregate Code Dojo debt from `910` to
  `792` with the next goalpost target set to `742` or lower.
- **DOGFOOD string-debt ratchet** — LX-021 makes partial cleanup of large
  DOGFOOD TypeScript sources possible by changing the touched-file i18n debt
  gate from all-or-nothing cleanup to a merge-base ratchet: newly touched
  files with legacy raw strings must now reduce their per-file count instead
  of merely holding flat. The first string-focused slice extracts localized
  component-story preview helpers from `examples/docs/stories.ts`, adds 94
  catalog-backed DOGFOOD story keys, regenerates runtime catalogs, lowers
  DOGFOOD raw-string debt from `2,761` to `2,656`, lowers
  `component-stories` from `1,631` to `1,526`, keeps Markdown localization
  debt flat at `78`, and also ratchets Code Dojo ESLint findings from `543` to
  `502` with aggregate Code Dojo debt lowered from `951` to `910`.
- **Code Dojo iteration loop** — PR verification avoids duplicate test builds
  by using `npm run test:run` after explicit build steps, the Code Dojo workflow
  now runs the standards-only `code-dojo:verify` lane while the full local
  `code-dojo:ci` lane remains available on demand, and local pre-push skips
  DOGFOOD i18n gates when pushed paths do not affect DOGFOOD policy and runs
  the full Vitest suite through `npm run test:run` to avoid the `pretest`
  rebuild. Set `BIJOU_FULL_PUSH=1` to force the full pre-push DOGFOOD gate.
  The local burndown loop also exposes `code-dojo:eslint:offenders` and
  `code-dojo:slice` for focused standards cleanup, adds cached
  `code-dojo:fast` and `code-dojo:changed` lanes for edit-loop and
  changed-file cleanup, lets local Vitest runs raise
  `BIJOU_VITEST_MAX_WORKERS`, enables incremental test typecheck metadata, and
  removes duplicate pre-commit lint and code-size checks that were already
  covered by `code-dojo:precommit`.
- **Respecting the Dojo burndown** — WF-135/WF-154 lower live type-aware ESLint
  findings from `4,517` to `543`, cutting `3,989` counted Code Dojo
  violations across the initial 1000-count pass and follow-on fake-async,
  dead-fixture, explicit-formatting, script/example, MCP docs, flame, and
  app-frame render/settings/shell-layer/notification fixture cleanups, plus
  render differ packed-byte and legacy cell-path cleanup and typed DOGFOOD
  Blocks/BlockLab, AppFrame modal/tail, schema-block, and active-binding test
  accessors, shader middleware state fixtures, responsive DOGFOOD layout
  witnesses, release-title model access, and grid-layout example bootstrap
  cleanup, plus docs-preview page-model helper typing and locale helper
  cleanup, AppFrame routing/theme test harness cleanup, runtime interactive
  pipeline rejection cleanup, core surface packed-buffer safe-read cleanup,
  table/markdown parsing cleanup, small utility cleanup, compact component and
  example cleanup, runtime/example/TUI/i18n cycle cleanup,
  surface-diff/timeline/component-metadata typed formatting cleanup, and
  block-metadata plus notification demo contract cleanup, small benchmark,
  example, CSS, worker, chart, i18n runtime cleanup, and MCP fake-async plus
  example bootstrap cleanup, plus image codec, table layout, and grid geometry
  safe-indexing cleanup, bench report parsing, app-frame palette, runtime
  interactive command, inspector style helper cleanup, app-frame action/input
  shell assertion cleanup, bench CLI formatting cleanup, focus-map text
  formatting cleanup, key parser regex/assertion cleanup, and node style test
  regex cleanup, plus app-frame core/overlay retained-layout and shell-command
  narrowing cleanup, TUI command type, smoke-example orchestration, wall-time
  runner parsing, DTCG token test guard, and app-shell malformed-input cleanup,
  plus command-contract return cleanup and eventbus fixture cleanup, plus core
  binding runtime-brand, snapshot clone, and unchecked fixture cleanup, plus TUI
  runtime binding brand/dispatch cleanup and
  core schema-block inert-data, brand, and bind-output cleanup, plus worker IPC
  data guard cleanup, DAG renderer safe-indexing cleanup, and preference-list
  iteration cleanup, plus DTCG token import guards, canvas shader typing, i18n
  exchange import validation, shared DTCG JSON validation, overlay surface
  safe-read, render pipeline state, and runtime lifecycle/error formatting
  cleanup, plus soak-runner scenario/index formatting, markdown wrapped-line
  and table-width reads, textarea editor line access, and typed record-gifs
  recorder import cleanup, plus UI scene IR, active-binding collection, layout
  envelope, TUI flex checked-read cleanup, perf-gradient safe-read and
  explicit-formatting cleanup, DAG edge-grid checked reads, box defensive-call
  cleanup, perf overlay size formatting, theme builder/graph runtime guards,
  DAG source checked traversal, image-viewer app/test surface typing, and
  notification history formatting, DAG layout, flex layout, theme color/extend,
  panel dock, and surface layout checked-read cleanup, plus runtime-engine and
  driver test checked-read cleanup, single-select option indexing, DOGFOOD i18n
  completeness formatting/cause preservation, transition/packed-cell import
  cleanup, app-frame render page/model guards and scratch-key formatting,
  transition shader character indexing, deterministic animate test callbacks,
  multiselect option indexing, enumerated-list safe reads and explicit
  formatting, DOGFOOD smoke scenario/env narrowing, frame command typing, BCSS
  text/focus style token cleanup, driver runtime state narrowing, binding
  lifecycle brand/guard cleanup, DOGFOOD shell theme clone/localization
  cleanup, DOGFOOD i18n debt scanner cleanup, localized shell cycle test
  typing, DTCG fuzz fixture typing, binding lifecycle malformed-input tests,
  i18n Node adapter cycle import cleanup, i18n delimited adapter boundary
  guards, runtime loader fixture cleanup, GIF recorder import validation,
  TUI layout/viewport indexing cleanup, and GraphQL block parser capture
  guards, plus checked rendering text/border reads, notification stack entry
  resolution, pipeline and worker proxy test fakes, runtime binding guard
  tests, differ ANSI/CUP test cleanup, app-frame input overlay/settings tests,
  TUI subapp mount command typing, docs-preview landing quit commands,
  smoke-example orchestration fakes, DOGFOOD light-theme formatting, DOGFOOD
  locale frame/model helpers, block metadata loose-consumer fixtures, canonical
  app checked reads and formatting, i18n string-table value guards, event bus
  dispatch/backpressure cleanup, block-tree render branding, markdown/table
  defensive input typing, app-frame/showcase explicit formatting and action
  handling, node style cache typing, TUI CSS resolver/media guards,
  shader/raster/layout safe reads, form filter and standard-block render guards,
  workflow preflight indexing, cleanup handle test fakes, runtime resize/frame
  overlay/pager/split-pane cleanup, test I/O no-op handle cleanup, form utility
  formatting, binding-frame narrowing, DAG edge safe-indexing, and notification
  plus DOGFOOD block-preview regression cleanup, plus DOGFOOD terminal guard
  localization and small MCP, AppFrame, form, component, script, and example
  strict-typing cleanup. The aggregate debt ceiling now ratchets from `4,940`
  to `951`, with the next goalpost target set to `901`
  or lower, while touched file/context budgets remain held under their stored
  ceilings, three file/context exceptions are removed, and the DOGFOOD
  raw-string debt baseline drops from `2,772` to `2,761`.
- **Code Dojo ESLint ratchet 1** — the first standards burndown pass lowers
  live type-aware ESLint findings from `5,121` to `4,563`, updates the
  aggregate Code Dojo debt ceiling from `5,768` to `4,986`, removes unsafe
  docs-preview test casts, lets `wizard()` steps return synchronous values as
  well as promises, and applies a second bounded ESLint autofix pass across TUI
  tests and core theme/schema helpers. Code Lawyer review cleanup then lowers
  the stored ESLint ceiling to `4,517` and the aggregate debt ceiling to
  `4,940`.
- **Respectful Repo Code Dojo** — the verbatim
  [TypeScript Code Standards Editor's Edition](./typescript-code-standards.editors-edition.md)
  artifact is now installed as an enforced Code Dojo gate. File/context
  threshold debt, legacy mega-file debt, and existing mock-ban exceptions are
  captured as ratcheting baselines, `npm run code-dojo:debt` reports the
  aggregate exception count, and every met goalpost must burn down at least 50
  counted violations until zero. Current debt may hold or shrink while new or
  growing violations fail pre-commit, pre-push, and CI.
- **AppShell theme-mode shortcut** — apps that opt into mode-aware stock shell
  themes now inherit `Ctrl+T` from the shared frame shell to toggle the active
  theme family between dark and light modes without opening Settings.
- **First-party theme variant coverage** — DOGFOOD first-party shell themes now
  have deterministic paired versus single-mode spec coverage, the shared
  AppShell theme metadata exposes the same declaration to agents, and `Ctrl+T`
  on a single-mode theme now reports that no alternate mode exists instead of
  silently doing nothing.
- **DOGFOOD localization policy hardening** — `npm run dogfood:i18n:complete`
  now treats any localization-row edit as a changed key that must keep all
  supported locales current, ratchets the full missing-translation count, and
  `npm run dogfood:i18n:debt` now fails when a branch touches a DOGFOOD
  TypeScript source file that still carries raw visible-copy debt.
- **Theme Lab light-mode readability** — DOGFOOD Theme Lab and Theme Inspector
  token swatches now render diagnostic label/value text with the active shell
  theme's readable foreground tokens while preserving the inspected token
  colors in the swatch bars.
- **DOGFOOD light theme readiness** — modal and drawer chrome now paint
  explicit panel backgrounds behind border cells instead of inheriting
  terminal-default background. The Bijou light theme has darker muted border
  and scroll-track tokens, the dark theme's subtle chrome now clears the same
  cross-mode diagnostic floor, and DOGFOOD's theme safe-pair diagnostics cover
  chrome tokens used by borders, scrollbars, focus gutters, and modal surfaces.
- **Dependency security patch** — the lockfile now resolves `esbuild@0.28.1`,
  clearing the GitHub/npm audit advisories reported against the development
  tooling path for `esbuild@0.28.0`.
- **Framework mouse fallthrough** — framed workspace mouse movement, releases,
  and non-left presses now fall through to the active page instead of being
  swallowed by the shell router. `@flyingrobots/bijou-tui` also exposes
  package-root page-scoped frame message helpers and scripted mouse driver
  helpers for deterministic pointer regressions.
- **Mouse hover tracking** — `RunOptions.mouseMode` now lets interactive apps
  request `press`, `drag`, or `any` SGR mouse tracking. The runtime and worker
  host both support any-event `1003` tracking for hover-driven surfaces, and
  the event bus now splits bundled SGR mouse packets before parsing so multiple
  mouse moves delivered in one raw input chunk are not dropped.
- **BlockLab navigation ownership** — `npm run blocklab` now lets the
  workbench's `up` / `down` and `j` / `k` story navigation bindings win over
  generic framed-shell scroll bindings, so the release-demo workbench moves the
  selected story instead of surfacing key-shadowing behavior.
- **DOGFOOD shell polish** — repeated `Tab` presses no longer trigger a hidden
  footer hide/show gesture, the quit confirmation now renders as a compact
  themed modal with readable action keys, and the Blocks section now opens the
  interactive `CounterDemoBlock` preview first.
- **DOGFOOD locale demo readiness** — DOGFOOD no longer enables high-visibility
  missing-localization markers by default in the user-facing docs app, so
  incomplete non-English locales fall back to source copy instead of leaking
  marker text during release demos. Non-English documentation views now label
  intentionally untranslated Markdown as English-source content while keeping
  the maintainer-facing i18n completeness and debt gates intact.

### 🧭 Planning

- **v7.2.0 release-gate sync** — `docs/ROADMAP.md` and `docs/BEARING.md` now
  mark #335 as landed, refresh the GitHub milestone counts, stage the new
  `v8.0.0` VISOR tracker separately from the v7.2 stabilization lane, and
  recorded #354 release-readiness/preflight closure as the final release-gate
  step before the version/tag release prep.
- **v7.2.0 stabilization train** —
  `docs/ROADMAP.md`, `docs/BEARING.md`, `docs/release.md`, and
  `docs/design/RE-041-v72-framework-input-stabilization.md` now select
  `v7.2.0` as a narrow demo-integrity and framework-input stabilization
  release, with #354 as the goalpost and #344, #345, and #353 as the first
  implementation pull.
- **DOGFOOD post-release polish shaping** —
  `docs/design/DF-075-dogfood-post-release-polish.md` scopes a bounded #334
  follow-up for disabling the hidden double-`Tab` footer toggle, restyling the
  quit confirmation, and making Blocks lead with `CounterDemoBlock`.
- **DOGFOOD locale demo-readiness shaping** —
  `docs/design/LX-020-dogfood-locale-demo-readiness.md` scopes a bounded #340
  repair for keeping non-English DOGFOOD release-demo paths free of missing
  localization markers while labeling English-source docs honestly.
- **DOGFOOD light-theme readiness shaping** —
  `docs/design/DL-017-dogfood-light-theme-readiness.md` scopes a bounded #341
  repair for light-theme settings/menu/modal background ownership, chrome
  contrast, and DOGFOOD theme diagnostics.
- **First-party theme variant coverage shaping** —
  `docs/design/DL-018-first-party-theme-variant-coverage.md` scopes a bounded
  #343 repair for DOGFOOD shell theme inventory, paired versus single-mode
  declarations, AppShell mode-toggle feedback, and deterministic dark/light
  switch coverage.
- **Blocks app-binding snippets shaping** —
  `docs/design/DX-047-blocks-app-binding-snippets.md` scopes a bounded #342
  repair for showing how DOGFOOD's `CounterDemoBlock` binds to application
  state, command-intent routing, render-time config, and lower-mode output.
- **DOGFOOD release-story surfaces shaping** —
  `docs/design/DF-078-dogfood-release-story-surfaces.md` scopes #335 into a
  bounded v7.2 DOGFOOD release-story repair: a visible release entry point,
  current What's New path, real NavigationListBlock GraphQL proof walkthrough,
  and changelog viewer with version boundaries.

## [7.1.0] - 2026-06-14

### Documentation

- **Forward-looking roadmap refresh** — `docs/ROADMAP.md`, `docs/BEARING.md`,
  and `docs/release.md` now treat `v7.1.0` as the current shipped public
  release, record that `v6.0.0` was skipped as a public package release, move
  complete milestone-lane history into lineage, declare that there is no planned
  feature `v7.2.0`, reserve `v8.0.0` for the Runtime Graph and Scene IR product
  contract, reserve `v9.0.0` for Product Workbench and operator surfaces, and
  foreground DX-046, current unmilestoned triage, and the open dependency PR
  outside release horizons.
- **Roadmap review follow-up** — `docs/ROADMAP.md` now routes unmilestoned
  issues only toward the selected `v7.1.0` / `v8.0.0` / `v9.0.0` / `v10.0.0+`
  train, marks dependency PR #326 as candidate-only until release-packet
  selection, and the project markdownlint config disables the Markdown
  line-length rule so links and tables are not wrapped by policy.
- **Post-DX-045 roadmap signposts** — `docs/BEARING.md` and `docs/ROADMAP.md`
  now mark DX-045 as landed, set DX-046 as the next #302-derived pull for a
  real GraphQL-authored DOGFOOD block fixture, refresh the Beyond milestone
  counts from GitHub, and move the closed legacy-theme cleanup issue into
  closed Beyond lineage.
- **Release policy evidence gates** — `docs/release.md` now adapts the
  release-runbook pattern to Bijou's npm-only workspace publishing model,
  requires branch-first release prep, release evidence packets, human review
  dispositions, deterministic replay records, GitHub milestone gates, and
  final tagging from the exact merged `origin/main` commit.

### ✨ Features

- **DOGFOOD GraphQL navigation fixture** —
  `examples/docs/fixtures/graphql/navigation-list.graphql` now checks in the
  first real DOGFOOD GraphQL SDL fixture for `NavigationListBlock`. Focused
  DX-046 tests compile it into `bijou-block/1`, lower it into `ui-scene-ir/1`,
  prove terminal output, assert `graphql-bijou-block-debug/1` facts for groups,
  fields, source maps, i18n keys, token refs, actions, bindings, lower modes,
  and hashes, and reject malformed fixture facts before terminal proof. This
  closes issue #329 and keeps parent issue #302 as the broad V8 tracker.
- **Portable UI scene IR seed** — `@flyingrobots/bijou` now exports the first
  `ui-scene-ir/1` runtime contract for portable Bijou block and component
  proof: deterministic SHA-256 scene hashing, structural receipts, validation of node,
  action, binding, token, and i18n references, text-only `Surface` lowering with
  visible-cell source-map facts, terminal lowering receipts that bind layout and
  rendered full-cell surface hashes back to `ui-scene-receipt/1`, lower modes
  for node, i18n, and token inspection, and fail-loud target requirement
  checks. This starts issue #302.
- **GraphQL-authored Bijou block artifact proof** — `@flyingrobots/bijou` now
  exports `compileGraphqlBijouBlock()` and `lowerBijouBlockToUiScene()` for the
  first constrained GraphQL SDL authoring slice. The compiler emits a stable
  `bijou-block/1` artifact with semantic source anchors, i18n fallbacks, token
  refs, action commands, target-profile facts, and a whitespace-stable source
  hash, then lowers the artifact into `ui-scene-ir/1` for terminal proof and
  receipt generation. This advances issue #302.
- **GraphQL-authored Bijou block groups and debug facts** —
  `compileGraphqlBijouBlock()` now supports repeated `@bijouGroup(...)` type
  directives and `@bijouText(group:)` field membership, preserving grouped
  hierarchy when lowering into `ui-scene-ir/1`. The public
  `createGraphqlBijouBlockDebugSummary()` helper emits deterministic
  `graphql-bijou-block-debug/1` artifact, scene, group, field, source-map,
  token, i18n, action, binding, and lower-mode facts so agents can inspect a
  grouped GraphQL block without scraping terminal screenshots. This advances
  issue #302.
- **Theme token builder API slices** — `@flyingrobots/bijou` now exports the
  first runtime slices for the DL-013 design token builder: `defineTheme()`
  creates immutable theme definitions with required dark/light token maps,
  theme-scoped token registration rejects duplicate and missing mode values,
  and `tokenRef()` / `resolveThemeColorRef()` resolve semantic color slots
  through the selected theme mode while preserving raw-color and fallback facts.
- **DOGFOOD token library retuning** — DOGFOOD now uses an explicit
  high-contrast shell theme family with dark and light modes for the docs
  surface instead of relying on the landing-screen palette ramp as the default
  shell theme. The theme-token
  doctrine now documents every built-in token with "use when / do not use when"
  guidance, audits the default dark/light UX posture, and records the bounded
  Theme Inspector / Theme Lab debugging path.
- **First-party theme defaults and inspector** — `@flyingrobots/bijou` now
  exports `BIJOU_DARK` and `BIJOU_LIGHT` and registers them as the
  `bijou-dark` and `bijou-light` presets. The DOGFOOD shell family now consumes
  those presets directly through `dark` and `light` modes, the docs shell adds
  a `Themes` / Theme Lab page with token swatches, color-reuse diagnostics, and
  safe-pair diagnostics, and `F10` opens a bounded Theme Inspector drawer for
  the active DOGFOOD shell choice. This addresses the Theme Lab direction in
  #315 and advances #311.
- **Mode-aware app-frame shell themes** — `@flyingrobots/bijou-tui` now exports
  `FrameShellThemeFamily` and `FrameShellThemeSpec` so concrete
  `FrameShellTheme` entries keep their single-`theme` contract while shell
  families can expose concrete `modes`. The frame resolves mode-aware families
  into stable choice ids such as `dogfood:dark`, settings can cycle those
  choices, and `FrameShellThemeChange` keeps `shellTheme` as the concrete
  selected theme while reporting the original `shellThemeSpec`, shell-family
  ids, and mode facts alongside the fresh context. DOGFOOD now presents one
  `dogfood` family instead of peer `dogfood-dark` and `dogfood-light` shell
  themes. This closes issue #313.
- **Theme safe-pair contracts** — `@flyingrobots/bijou` now exports
  `defineThemeSafePairs()` so theme authors can declare reusable
  foreground/background contrast matrices grouped as readable, status, or
  chrome pairs. `doctorTheme()` now validates contrast paths that target token
  background slots such as `surface.primary.bg`, and DOGFOOD exports its dark
  and light shell safe-pair matrix for docs tests and future Theme Inspector
  UX. This closes issue #314.
- **DOGFOOD release-title gallery** — DOGFOOD now keeps release-title
  treatments as a latest-first artifact gallery, adds a unique post-release
  `V7 Launch Wake` title screen with lower-mode motif facts, and preserves the
  original `V7 Product Truth` treatment as historical release identity. This
  closes issue #289.
- **Raster-to-glyph DOGFOOD title art** —
  `@flyingrobots/bijou-tui` now exposes a deterministic raw-RGBA-to-`Surface`
  renderer with charset, Braille, and quad modes, including custom density
  character sets, centered `fit` crop semantics, and optional terminal
  cell-aspect correction. DOGFOOD now paints a procedural stacked sine-wave
  wake as the V7 landing background with wake colors in the cell background
  channel, applies the committed `Bijou.svg` wordmark as a background-transparent
  glyph mask in complementary colors, and renders the lower FlyingRobots wordmark
  from `assets/flyingrobotslogo.txt`
  while treating the asset's Braille blank cells as transparent. Visible
  FlyingRobots cells now preserve the underlying cell background and paint their
  foreground as the opposite of that preserved background, so modal dimming does
  not leave colored logo-background patches behind; the FlyingRobots mark now
  fades away after the first three seconds, the Bijou SVG letters ride a
  staggered sine wave with animated fill color, the `Press [Enter]` prompt
  emphasizes `Enter` with a foreground gradient, and pressing Enter hard-cuts
  directly into the DOGFOOD docs while all other non-title keys stay on the title
  screen. Existing landing quality buckets and lower-mode release facts are
  preserved. This closes issue #303.
- **Image-to-glyph side app** — `npm run img` / `npm run image-viewer` opens a runnable
  side app with a `filePickerSurface()` sidebar and a main preview that renders
  selected SVG, PNG, and PPM/PNM image files through `rasterToGlyphSurface()`.
  Users can hot-swap between Braille and ASCII glyph rendering with `m` or
  `Tab`, pan the preview viewport with arrow keys, zoom with `+` / `-`, and
  distinguish file-picker focus from the rendered image through `>` and `*`
  row markers. The preview can now preserve sampled image colors, including
  light samples as cell backgrounds instead of terminal-default bleed-through,
  adjust Braille threshold and contrast, and enable deterministic ordered
  dithering from the keyboard. This closes issue #305.

### 🧭 Planning

- **DX-046 DOGFOOD GraphQL fixture shaping** —
  `docs/design/DX-046-graphql-authored-dogfood-block-fixture.md` now scopes
  the `v7.1.0` implementation item to issue #329, a child of the broad #302
  tracker, and selects `NavigationListBlock` as the first real DOGFOOD surface
  to prove GraphQL SDL -> `bijou-block/1` -> `ui-scene-ir/1` -> terminal proof
  -> `graphql-bijou-block-debug/1` facts.
- **GraphQL block groups and debug facts** —
  `docs/design/DX-045-graphql-block-groups-and-debug-facts.md` recorded the
  grouped #302 slice after the GraphQL-authored block proof: explicit
  SDL-authored group nodes, grouped `bijou-block/1` lowering into
  `ui-scene-ir/1`, deterministic debug summary facts, lower-mode witnesses, and
  duplicate/missing group validation.
- **GraphQL-authored Bijou block IR proof** —
  `docs/design/DX-044-graphql-authored-bijou-block-ir-proof.md` now defines the
  first implementation slice after the portable `ui-scene-ir/1` runtime seed:
  constrained GraphQL SDL authoring into a `bijou-block/1` artifact, lowering
  into `ui-scene-ir/1`, terminal `Surface` proof, deterministic receipts, and
  source-map facts. This advances issue #302.
- **Fluid triangle title-screen direction** —
  `docs/design/DF-074-fluid-triangle-title-screen.md` now records a future
  DOGFOOD title-screen concept inspired by ASCII fluid rendering: a
  deterministic Bijou CPU glyph renderer first, with Geordi-backed GPU
  rendering as the high-quality endpoint once packed-cell or image witnesses are
  ready. This starts issue #321.
- **Shared UI scene IR boundary** —
  `docs/design/DX-042-shared-ui-scene-ir-and-bijou-render-target.md` now links
  the #302 GraphQL-authored scene idea to the Runtime Graph And Scene IR
  roadmap candidate. The document records that Bijou `Surface` is the terminal
  render target for a future portable UI scene IR and does not claim compiler or
  renderer implementation in this release slice.

### 🐛 Fixes

- **Terminal resize repaint recovery** — Interactive resize now invalidates the
  next front buffer so the first post-resize diff repaints blank cells as well
  as visible content. DOGFOOD and other full-screen TUIs recover cleanly after
  sleep, laptop-open, or external-display geometry changes instead of leaving
  stale terminal cells until a later overlay or keypress touches them.
- **DOGFOOD Blocks preview navigation** — The Blocks guide navigation now lets
  Up move focus from the first `Block Preview` child back to the `Block Preview`
  parent row instead of snapping focus back to `AppShell`.
- **Surface ANSI reset handling** — `parseAnsiToSurface()` now honors scoped
  SGR foreground/background resets (`39`/`49`) so styled list markers no longer
  leak muted or accent colors into following DOGFOOD navigation labels.
- **Shell quit confirmation copy** — The shell quit confirmation modal now
  renders `Y quit • N stay` only once by keeping the question in the modal body
  and the controls in the modal hint/footer instead of duplicating the same
  controls in both places.
- **DOGFOOD title perf HUD key ownership** — Pressing backtick on the DOGFOOD
  landing title screen now toggles the shell perf HUD in place instead of
  entering the documentation shell. A second backtick dismisses the HUD while
  staying on the title screen. The title screen now uses the same shell perf HUD
  renderer as the documentation shell and hydrates root render timings so the
  frame-time row reports the latest measured frame instead of staying at `0`.

### 🛠 Maintenance

- **Milestone-aware release readiness report** — `npm run release:readiness`
  now accepts `-- --milestone v7.1.0`, prints a release-readiness report before
  the local gauntlet, and blocks when the target milestone still has open
  tracker issues, lingering `work-in-progress` labels, stale release docs, a
  missing versioned release evidence packet, or missing package-smoke
  coverage. This addresses issue #270.
- **DOGFOOD i18n debt source discovery** — `npm run dogfood:i18n:debt` now
  discovers DOGFOOD TypeScript modules under `examples/docs/**/*.ts` by
  default, keeps tooling-only exclusions explicit, and updates the raw-string
  baseline to cover newly scanned DOGFOOD block, shell-theme, guard, and helper
  modules. This addresses issue #312.
- **Design token and theme builder planning** —
  `docs/design/DL-013-design-token-theme-builder-api.md` now specifies the
  first official fluent-builder shape for semantic color tokens, dark/light
  theme modes, token-backed style rendering, lower-mode color resolution, and
  inspectability facts. `docs/ROADMAP.md` now tracks issue #308 as the Beyond
  candidate goalpost for Design Tokens And Theme Modes.
- **Roadmap goalpost policy** — `docs/method/releases/README.md` now defines
  Bijou release packets, versioned releases, goalposts, umbrella issues,
  user-story issues, slice budgets, release gates, proof policy, and authority
  order. `docs/ROADMAP.md` is refreshed from the live GitHub milestone counts
  as of 2026-06-06 and groups the open Beyond backlog into candidate goalposts.
  The Method issue template now captures roadmap role, linkage, slice budget,
  and release-gate impact; GitHub now has `roadmap`, `goalpost`, and
  `user-story` query labels; and cycle-start docs are aligned back to non-draft
  pull requests.
- **Node 26 tsx deprecation cleanup** — The workspace now uses `tsx` 4.22.4
  so `node --import tsx` prefers Node's `module.registerHooks()` path when
  available instead of emitting the Node 26 `DEP0205` `module.register()`
  deprecation warning. A toolchain regression test runs both the loader and CLI
  paths with runtime deprecations promoted to failures.
- **DOGFOOD Markdown localization ratchet** —
  `npm run dogfood:i18n:debt` now counts missing localizations for Markdown
  files read by DOGFOOD, honors optional `dogfood.localization` YAML
  frontmatter for source locale, required locale scope, and explicit translated
  file paths, and runs in both pre-push and CI beside the existing DOGFOOD i18n
  completeness checks. DOGFOOD now strips Markdown frontmatter before rendering
  prose so metadata does not leak into the reader.
- **CI runner cost trim** — The focused Node 22 portable-unit lane now runs on
  Ubuntu and Windows instead of macOS and Windows, keeping non-POSIX coverage
  while avoiding the higher-cost macOS GitHub runner. macOS validation remains
  a local maintainer-machine responsibility through the same root scripts.

## [7.0.0] - 2026-06-03

### 🐛 Fixes

- **Live notification word wrapping** — active `@flyingrobots/bijou-tui`
  notification stack entries now wrap rendered title, body, and action rows at
  word boundaries when possible instead of hard-splitting words in the live
  overlay path. Long unbroken words still hard-wrap to stay inside the
  notification width. This closes issue #292.
- **DOGFOOD CI path gates** — CI now classifies changed paths before test jobs
  run, skips DOGFOOD coverage/i18n policy steps and expensive DOGFOOD
  docs/landing smoke steps on pull requests that do not touch
  DOGFOOD-relevant paths, and still runs the full DOGFOOD proof path for `main`
  pushes and tags. This closes issue #293.
- **Safe GitHub comments and milestone item mirrors** —
  `docs/WORKFLOW.md`, `docs/METHOD.md`, `AGENTS.md`, and `CONTRIBUTING.md`
  now prefer `--body-file` with quoted heredocs for Markdown-heavy GitHub
  comments so review summaries preserve backticks, commands, and tables
  literally. `docs/ROADMAP.md` now labels release snapshot counts as milestone
  items and states that those totals include issues plus pull requests assigned
  to the milestone. This closes issues #287 and #288.
- **V7 tracker docs sync** — BEARING, ROADMAP, and WF-126 now mirror the
  issue-complete V7 milestone after the post-merge review follow-up: zero open
  milestone items, twenty-seven closed milestone items after this cleanup
  closes, and release-readiness validation as the next action. This closes
  issue #285.
- **V7 review regression fixes** — DOGFOOD release-title interactive rendering
  now stays within the requested width for compact viewports, and fitted
  `tableSurface()` string cells preserve word boundaries by default instead of
  hard-splitting words when width fitting shrinks a column. This closes issue
  #283.

### 📚 Documentation

- **v7 closeout tracker and workflow evidence** — BEARING and ROADMAP now track
  the active V7 Product Truth closeout around `tableSurface()` width parity,
  scoped Node I/O realpath semantics, CI workflow policy evidence, BlockLab,
  and the DOGFOOD release title screen instead of pointing at the already
  merged late-family Block six-pack.
- **Scoped Node I/O symlink semantics** — `@flyingrobots/bijou-node` package
  docs now spell out that scoped path helpers return realpath-normalized paths,
  resolve symlinks before root validation, reject symlink escapes outside the
  scoped root, and do not trust lexical prefix checks as a security boundary.
- **Draft-first cycle workflow** — `AGENTS.md`, `docs/METHOD.md`,
  `docs/WORKFLOW.md`, `CONTRIBUTING.md`, and the Method work-item issue
  template now define the cycle-start sequence as fetch/sync merge target,
  branch, write the GitHub Issue and design doc, commit and push shaping
  artifacts, open a draft PR to `main`, link the issue/design/PR, and apply
  `work-in-progress` before implementation begins. PRs move to ready-for-review
  only after implementation, validation, and self-review pass. This closes
  issue #279.
- **Design-document-ready Method intake** — The GitHub Method work-item issue
  template now guides new work through the standard design document shape:
  decision summary, sponsored human and agent perspectives, current truth,
  problem, scope, non-goals, product shape, lower modes, runtime/API contract,
  accessibility, localization, inspectability, implementation slices, tests to
  write first, validation, playback, risks, follow-on debt, and Method
  artifacts. `docs/METHOD.md` now makes issue templates the default shaping
  enforcement and explicitly avoids blanket branch-name-to-design-doc commit
  blocking for hotfixes, CI repairs, dependency repairs, and small maintenance
  work. This closes issue #275.
- **DX-034 data binding closeout** — BEARING, ROADMAP, the v6 backlog
  evidence, and cycle tests now mark declarative view data binding as landed
  through issue #182. The closeout records immutable binding frames, provider
  scopes, AppShell composition, active binding lifecycle facts, provider-update
  frame assembly, command intent routing, provider-bound AppShell proof, and
  DOGFOOD binding-state evidence as the shipped v6 data-binding floor.
- **DX-031 standard blocks closeout** — BEARING, ROADMAP, the v6 backlog
  evidence, and cycle tests now mark the standard block release floor as
  landed through issue #181. The closeout records `AppShell`, `ReaderSurface`,
  and `InspectorPanel` as the first shipped block set with public metadata,
  schema-bound contracts, rendered multi-mode proof, block-tree rendering, and
  DOGFOOD Blocks preview evidence.
- **RE-035 layout envelope closeout** — BEARING, ROADMAP, the v6 backlog
  evidence, and cycle tests now mark the mandatory layout envelope floor as
  landed while keeping text measurement, viewport overflow, hit testing,
  responsive fallbacks, accessible layout lowering, and workspace behavior in
  their explicit follow-on cycles.
- **Issues-first Method intake** — Contributor and Method docs now describe
  GitHub Issues as Bijou's live work tracker, define the `lane:*` and
  `work-in-progress` labels for contributors, and reframe
  `docs/method/backlog/`, `retro/`, and `graveyard/` as evidence and archive
  surfaces rather than the first intake path.
- **Day 0 onboarding bridge** — The README now exposes the documentation map
  and GUIDE earlier, explains the first-app package imports and staged Surface /
  TEA / Cmd / Msg concepts, adds `npm run app-frame`, and links a framed-app
  tutorial that sits between the counter and DOGFOOD.
- **DOGFOOD terminal guardrails** — The DOGFOOD entrypoint now requires both
  stdin and stdout to be attached to a TTY, points non-interactive callers to
  `npm run smoke:dogfood`, and prints explicit quit controls before launching
  the full-screen docs app.
- **Node bootstrap diagnostics** — `@flyingrobots/bijou-node` docs now explain
  `BijouBootstrapError` reason, hint, and cause fields, common startup failure
  modes, and when tests should use an explicit context instead of ambient Node
  process state.
- **Cross-platform contributor path** — README and CONTRIBUTING now state the
  supported OS verification posture, distinguish Node-first contributor scripts
  from Linux-hosted release/benchmark jobs, and call out macOS/Windows Node 22
  CI coverage.

### ✨ Features

- **DOGFOOD V7 Product Truth title screen** — DOGFOOD now publishes a release
  title guide for `V7 Product Truth` as the first Release page. The guide
  renders a TUI-style title card, lower-mode release facts, proof lanes for
  table parity, scoped Node I/O, BlockLab, and the release title itself, and
  localized copy for every supported DOGFOOD locale. This closes issue #281.
- **BlockLab workstation rename** — The current story and component preview
  surface now presents itself as BlockLab through `npm run blocklab`,
  `npm run blocklab:index`, visible DOGFOOD labels, Block registry metadata,
  command intents, and docs. The older `storybook`, `storybook:index`, and
  `dogfood:storybook` script names remain as compatibility aliases during the
  migration window. This closes issue #271.
- **`tableSurface()` width parity** — `tableSurface()` now honors explicit
  width and layout options with the same bounded-width posture as string
  `table()`: columns fit the target width, wrapped cells respect fitted column
  widths, and intrinsic layout remains opt-in. This closes issue #245.
- **CI workflow policy parser** — The pre-push/CI localization policy is now
  backed by a YAML parser test that verifies checkout happens before the
  DOGFOOD i18n policy gate and that CI runs the same generated-catalog and
  completeness checks as local pre-push. This closes issue #267.
- **DOGFOOD late-family standard Blocks** —
  `@flyingrobots/bijou` now exports the remaining open v7 DOGFOOD
  component-family Blocks: `BrandEmphasisBlock`,
  `ModeAwarePrimitiveBlock`, `DenseComparisonBlock`, `HierarchyBlock`,
  `ExplorationListBlock`, and `TemporalDependencyBlock`, with matching
  lower-camel block definitions, schema adapters, and schema-bound block
  exports. The slice adds ready stories, standard catalog and package manifest
  entries, DOGFOOD Blocks preview sample data, command intents, typed schema
  validation, deterministic visual/static output, pipe/accessible lowerings,
  stable semantic facts for branding, primitive, comparison, hierarchy, list,
  and graph families, and translated DOGFOOD preview copy for every supported
  locale. This closes issues #238 through #243.
- **DOGFOOD choice and navigation standard Blocks** —
  `@flyingrobots/bijou` now exports the next six first-party DOGFOOD
  component-family Blocks: `SingleChoiceBlock`, `MultipleChoiceBlock`,
  `BinaryDecisionBlock`, `PeerNavigationBlock`,
  `ProgressiveDisclosureBlock`, and `PathProgressBlock`, with matching
  lower-camel block definitions, schema adapters, and schema-bound block
  exports. The slice adds ready stories, standard catalog and package manifest
  entries, DOGFOOD Blocks preview sample data, command intents, typed schema
  validation, deterministic visual/static output, pipe/accessible lowerings,
  stable semantic facts for input choice, decision, navigation, disclosure,
  and path-progress families, and translated DOGFOOD preview copy for every
  supported locale. The slice also adds a `dogfood:i18n:complete` policy gate
  to pre-push and CI so newly added or source-changed localization keys must
  carry current values for `en`, `fr`, `es`, and `de` before merging. This
  closes issues #232 through #237.
- **DOGFOOD component-family standard Blocks** —
  `@flyingrobots/bijou` now exports six first-party Blocks for the next
  DOGFOOD component-family slice: `FramedGroupBlock`,
  `ExplainabilityWalkthroughBlock`, `FormattedDocumentBlock`,
  `LinkDestinationBlock`, `DividerBlock`, and `TextEntryBlock`, with matching
  lower-camel block definitions, schema adapters, and schema-bound block
  exports. The slice adds ready stories, standard catalog and package manifest
  entries, DOGFOOD Blocks preview sample data, command intents, typed schema
  validation, deterministic visual/static output, pipe/accessible lowerings,
  and stable semantic facts for grouping, explainability, document,
  navigation, structure, and input families. This closes issues #226 through
  #231.
- **DOGFOOD docs surface Block** — DOGFOOD now publishes
  `DogfoodDocsSurfaceBlock` as the canonical docs workspace surface for
  navigation, reader content, search state, and proof artifacts. The Block adds
  `docs-surface` metadata at `workspace` scale, typed view data requirements,
  schema-bound boundary validation, command intents for navigation/search/proof
  actions, stable route/heading/search/proof lowering facts, DOGFOOD registry
  inventory coverage through `docs.surface`, a code-backed DOGFOOD inventory
  preview, localized inventory copy, and a DF-030 Method design doc with TUI
  and lower-mode sketches. This closes the current Block-shaped scope of issue
  #244.
- **Status and feedback standard Blocks** —
  `@flyingrobots/bijou` now exports six first-party status and feedback
  Blocks: standard block names `InlineStatusBlock`, `InFlowStatusBlock`,
  `TransientOverlayBlock`, `ActivityStreamBlock`, `ShortcutCueBlock`, and
  `ProgressIndicatorBlock`, with public lower-camel definitions
  `inlineStatusBlock`, `inFlowStatusBlock`, `transientOverlayBlock`,
  `activityStreamBlock`, `shortcutCueBlock`, and `progressIndicatorBlock`.
  The slice adds `inline` and `overlay` block scales, data contracts,
  schema-bound `*SchemaAdapter` and `*SchemaBlock` exports, command intents,
  ready story ids, standard catalog and package manifest entries, surface
  output for interactive/static modes, text output for pipe/accessible modes,
  and stable lowering facts for block identity, family, variant, selected
  identity, concrete mode, and semantic values. This moves issues #220 through
  #225 into explicit v6 block-catalog work instead of treating status feedback
  as a deferred v7 audit.
- **DX-030 boundary-aware selection and copy** —
  `@flyingrobots/bijou` now exports pure selection/copy primitives for
  retained-geometry UI surfaces: `SelectionOwner`, `SelectionRegion`,
  viewport-aware `SelectionRange` records, semantic prose/surface/table
  extraction, ordered mixed-region extraction inside one owner,
  `coordinateSelection()` owner arbitration, higher-priority blockers,
  terminal-native fallback, and clipboard-effect records. The first slice
  deliberately keeps OS clipboard IO and framed-app drag capture in host
  adapters while making copied text deterministic and inspectable.
- **Mandatory layout envelope primitives for `bijou`** —
  `@flyingrobots/bijou` now exposes the first RE-035 layout-envelope contract:
  immutable constraints, preferences, assigned rectangles, direction, fit
  policy, content extent measurement seams, parent-owned assignment, minimal
  stack and place resolution, render-facing assigned-rect gating, and
  inspector-friendly explanation facts. The first slice stays pure and
  shell-agnostic, leaving text flow, viewport chrome, hit testing, responsive
  variants, accessible lowering, and workspace behavior to later cycles.
- **Runtime guardrails for queues and pipeline middleware** —
  `@flyingrobots/bijou-tui` now exposes EventBus command diagnostics, emits
  command backpressure warnings when pending commands cross a configurable
  threshold, and diagnoses async render middleware so accidental Promise-based
  render stages cannot silently stall or resume the frame pipeline out of order.
- **Responsive `table()` layout and variants** — `table()` now fits human-mode
  output to the available terminal width by default, wraps constrained cells at
  word boundaries, and exposes `layout: "intrinsic"` for the old content-sized
  behavior. The string table renderer now supports `box`, `ascii-grid`,
  `ruled`, `header-rule`, `plain`, `markdown`, `definition`, and `expanded`
  variants, plus explicit `pipeFormat` lowerings for TSV, CSV, Markdown, and
  ASCII grid while keeping TSV as the default pipe format. DOGFOOD now
  demonstrates every visual table variant and pipe serialization in the
  `table() / navigableTableSurface()` story. Headerless inferred-column tables
  now render data rows without fake blank header bands or leading pipe rows.
- **DOGFOOD documentation jump search** — `/` in DOGFOOD now opens a global
  documentation search across component stories and documentation pages, ranks
  direct label matches ahead of incidental body matches, and can activate the
  correct top-level section before opening the selected result. The table
  component story is reachable with `/`, `table`, `Enter` without expanding the
  component accordion first. `@flyingrobots/bijou-tui` command palette items
  now also support hidden `searchText`, and framed command/search entries can
  target another page before dispatching their action.
- **Input feature action maps for `bijou-tui`** — `@flyingrobots/bijou-tui`
  now exports `createInputGestureRecognizer()` and `createInputActionMap()` so
  apps and shells can map raw key features to semantic events such as `tap`,
  `double-tap`, and compound patterns like `ctrl held + tab double-tap`. The
  recognizer uses caller-provided timestamps instead of owning a timer, keeping
  gesture behavior deterministic under test.
- **AppFrame double-Tab footer toggle** — `createFramedApp()` now treats a
  double tap of plain `Tab` as a frame-level footer visibility toggle while
  preserving single-Tab pane cycling. The footer slides offscreen by one footer
  height over 0.2 seconds with ease-out timing and slides back onscreen over 0.2
  seconds with ease-in timing.
- **DOGFOOD block-authored shell surfaces** — DOGFOOD now routes footer hint
  text through `FooterHintBlock`, routes frame search title text through
  `SearchPanelBlock`, and publishes registry-backed block contracts for
  notifications, the performance HUD, keyboard help, the command palette, and a
  generated DOGFOOD surface inventory page. Generic `AppFrame` renderers still
  own the frame overlays; DOGFOOD owns the semantic surface contracts, data
  requirements, command intents, and inspection inventory.
- **Word-aware prose surfaces for `bijou-tui`** — `@flyingrobots/bijou-tui`
  now exports `proseSurface()` for paragraph-like text that should wrap at
  word boundaries before entering surface-land. Existing `contentSurface()`
  remains the raw/preformatted bridge for tables, boxes, and caller-managed
  line breaks.
- **DOGFOOD documentation article block rendering** — DOGFOOD article panes now
  route documentation bodies through `DocumentationArticleBlock` before
  rendering markdown into the reader surface, so the semantic article Block owns
  the product content path instead of remaining only a registry contract.
- **DOGFOOD navigation block rendering** — `NavigationListBlock` now accepts
  concrete navigation rows and selected item ids, and DOGFOOD routes guide
  navigation through that block-owned row shape before rendering the interactive
  list surface.
- **DOGFOOD locale preference persistence** — DOGFOOD locale changes now save
  the selected language through the injected locale port. The Node adapter
  persists that preference in a small state file when a preference path can be
  resolved, keeping persistence behind the host adapter instead of the app
  reading process globals directly. Preference writes are best-effort, so a
  host storage failure cannot block the already-activated runtime locale from
  updating the DOGFOOD model, and unreadable preference files fall back to the
  environment-derived locale.
- **DOGFOOD guide-info localization coverage** — The guide inspector title,
  section headings, fallback summary, and posture copy now come from the
  DOGFOOD string table and generated runtime catalogs, reducing raw visible
  English debt in the Blocks/docs side panel.
- **DOGFOOD Blocks preview posture** — Standard block preview cards now use the
  block name as the primary title and present lower-mode output as a compact
  lowering summary, reducing debug-flavored page framing while preserving the
  same rendered examples, facts, and documentation sections.
- **Block-authored DOGFOOD surface contracts** — DOGFOOD now has a local,
  branded block registry for semantic product surfaces and publishes block
  contracts for the title screen, navigation list, documentation article, block
  preview, guide inspector, settings menu, and BlockLab workbench. The
  interactive BlockLab entrypoint now runs through the AppFrame shell instead
  of a parallel bespoke TUI, while registry discovery remains render-free and
  does not introduce provider handles, subscriptions, command dispatch, or a
  hidden global block registry.
- **Localization port contract for `bijou-i18n`** —
  `@flyingrobots/bijou-i18n` now exports `LocalizationPort`,
  `LocalizationRequest`, `LocalizedObject`, localization status/issue/fact
  types, and `createRuntimeLocalizationPort()`. Runtime-backed localization
  resolution returns immutable structured objects that preserve key, locale,
  direction, entry kind, translated/fallback/missing status, value, issues, and
  facts instead of exposing only naked strings. DOGFOOD now routes ordinary
  docs text lookup through the localization port while keeping catalog loading
  and locale activation at the app composition boundary. Missing-localization
  marker strings are limited to message entries so resource/data payloads keep
  their structured value contracts, and `$ref` resolution propagates referenced
  fallback/missing status metadata through the returned localized object. The
  localized resource/data freeze boundary now rejects sparse arrays so portable
  structured payloads cannot carry array holes across adapter boundaries.
  Adapter authors can call `isJsonShapedLocalizedValue()` before constructing
  catalogs to verify that resource/data payloads satisfy the same portability
  rules the runtime enforces.
- **Runtime localization fallback posture** — Generated string-table runtime
  catalogs now keep non-source locale files language-specific instead of
  embedding English source strings in every selected-locale payload. The i18n
  runtime accepts explicit fallback catalogs for production fallback behavior
  and an injectable missing-localization formatter for development builds.
  DOGFOOD now loads English as a separate fallback catalog, loads the selected
  locale catalog independently, and renders bright missing-localization markers
  for untranslated selected-locale strings outside production.
- **String-table i18n workflow** — `@flyingrobots/bijou-i18n-tools` now
  supports a standard source string-table workflow that converts CSV/TSV rows
  into authoring catalogs and selected-locale runtime catalogs, while
  `@flyingrobots/bijou-i18n-tools-node` can read/write string tables and
  generated per-locale catalog JSON files. DOGFOOD now keeps its string source
  in `examples/docs/i18n/source/dogfood-strings.csv`, builds
  `examples/docs/i18n/catalogs/<locale>/bijou.dogfood.json`, and loads only the
  selected locale's generated JSON catalog at runtime. `npm run
  dogfood:i18n:build`, `npm run dogfood:i18n:check`, `npm run
  dogfood:i18n:export`, and `npm run dogfood:i18n:coverage` cover the workflow.
  DOGFOOD also publishes an in-app i18n workflow guide covering the package
  split, source table, generated runtime catalogs, selected-locale loading, and
  language-addition checklist.
- **DOGFOOD i18n debt inventory** — `npm run dogfood:i18n:debt` now scans
  DOGFOOD source surfaces for remaining localizable raw UI strings, groups the
  count by source surface, and ratchets the current baseline at `2219` strings
  across `docs-app`, `dogfood-locale`, `component-stories`, and Storybook-style
  DOGFOOD entrypoints. The scanner filters ids, file paths, import paths, and
  catalog-backed fallback calls so review sees the remaining localization debt
  without scraping terminal render output. It also filters machine-only key
  names, event discriminants, mode literals, pane policy tokens, tone tokens,
  and internal thrown-error strings so framed Storybook protocol data does not
  inflate visible-copy debt. `release:readiness` now runs the i18n debt ratchet
  alongside the existing DOGFOOD coverage gate.
- **DOGFOOD locale preference and i18n ratchet** — DOGFOOD now resolves its
  initial language through an explicit locale port with a Node adapter that
  reads operating-system locale signals, exposes a Settings drawer language
  preference, and syncs the chosen locale across docs pages. The first LX-011
  ratchet covers the language settings surface and supported language catalog
  entries so new DOGFOOD localization work stays behind the i18n runtime instead
  of adding another hard-coded English settings seam. Supported explicit locale
  aliases such as `fr-FR` normalize to their catalog ids, while partial catalog
  overrides fall back through the language-label helper instead of crashing the
  Settings drawer.
- **Rendered standard block proof for `bijou`** —
  `AppShell`, `ReaderSurface`, and `InspectorPanel` now render deterministic
  first-party block output across interactive, static, pipe, and accessible
  modes with stable lowering facts. This replaces definition placeholders with
  live semantic region/content/selection output while still avoiding provider
  subscriptions, active runtime traversal, command dispatch, cache policy,
  rendered production AppShell behavior, or catalog expansion.
- **Explicit block-tree rendering for nested blocks** —
  `@flyingrobots/bijou` now exports `blockRenderNode()`,
  `isBlockRenderNode()`, and `renderBlockTree()` so callers can explicitly
  render nested block declarations into parent slots. Ordinary `block.render()`
  remains a local single-block render contract, while the tree renderer
  resolves branded child render nodes, inherits output mode, aggregates lowering
  facts, bounds recursive depth, and avoids provider subscriptions, refresh,
  command dispatch, active hierarchy traversal, and DOGFOOD-specific branches.
- **Blocks section in DOGFOOD** — DOGFOOD now has a first-class Blocks section
  beside Components, with pages for what blocks are, how to author them,
  pre-made first-party blocks, a live surface-backed preview of standard block
  pages, and how block declarations lower across modes. The preview renders one
  selectable side-nav page per standard block with a live example surface, live
  lowering preview, and live documentation generated from the public
  `standardBlocks`, `standardBlockStories`, and package-manifest exports rather
  than copied tables, so DOGFOOD no longer stacks every block preview into one
  giant reader document. Guide content scroll now resets when a selected guide
  page changes, so block previews open at their live example instead of
  inheriting a stale scroll offset from the previous page. Standard block rows
  in the Blocks side navigation now select their preview when focused, and
  opening the `Block Preview` group lands on the first concrete block preview
  instead of a prose inventory page. Lower-mode preview output is summarized as
  mode/fact data instead of rendering clipped nested mini-surfaces inside the
  main preview. Standard block visual sections also fit oversized nested child
  surfaces to the parent section so rendered child blocks do not overrun
  AppShell preview regions. DOGFOOD also publishes a non-shipping
  `CounterDemoBlock` fixture preview that proves bounded counter state,
  animated interactive progress, `-`/`+` Command intent emissions, static
  lowering without controls, pipe/screenreader text, and a JSON snapshot
  without provider subscriptions or runtime command dispatch. The counter
  fixture animation tick is scoped to the active counter preview so inactive
  DOGFOOD guide pages do not continue advancing fixture state. The counter
  fixture preview now sizes nested live/example/documentation cards to the
  outer page content width, preventing boxed surfaces from wrapping their
  borders across rows at normal DOGFOOD viewport sizes. Blocks preview pages
  now remove redundant `Live ...` wrapper labels so the rendered block,
  mode-lowering, and documentation cards carry the section titles directly,
  while the Pre-made Blocks page presents a curated first-party catalog instead
  of raw package/metadata summary strings.
- **Shell-owned performance HUD toggle** — `createFramedApp()` now owns a
  built-in perf HUD surface toggled by the backtick key. The HUD reads the
  frame model's timing telemetry, works from workspace and active shell layers
  such as help, and DOGFOOD routes the same shell toggle from its landing screen
  instead of shipping a separate overlay path.
- **First-party standard block definitions for `bijou`** —
  `@flyingrobots/bijou` now exports `appShellBlock`, `readerSurfaceBlock`,
  `inspectorPanelBlock`, `standardBlocks`, `standardBlockStories`,
  `standardBlockPackageManifest`, and schema-bound Reader/Inspector helpers for
  the DX-031C definition slice. These are real `defineBlock()` outputs with
  metadata, data contracts, command intents, story declarations, schema-bound
  wrappers, and package visibility. This does not implement rendered AppShell,
  provider subscriptions, active runtime traversal, command dispatch, DOGFOOD
  captures, or the full standard block catalog. First-party block schema
  adapters reject accessor-backed and non-plain boundary inputs without invoking
  getters, so schema validation stays a data-shape boundary check.
- **Schema-bound block contract for `bijou`** — `@flyingrobots/bijou` now
  exports adapter-first schema-bound block primitives:
  `BlockSchemaAdapter`, `defineBlockSchemaAdapter()`, `defineSchemaBlock()`,
  `parseBlockSchema()`, and `bindSchemaBlockInput()`. Blocks can validate
  unknown boundary data into immutable typed data or deterministic issues before
  producing immutable block render input and binding facts. This does not add a
  hard Zod dependency, provider subscriptions, command dispatch, rendered
  AppShell, DOGFOOD integration, or a broad block catalog. Schema-bound bind
  outputs now reject unsupported render-input/backchannel keys and malformed
  untyped scalar/list inputs with deterministic domain errors. Schema adapter
  callbacks are snapshotted at definition time, and schema-bound bind outputs
  must be plain objects so class instances and built-ins cannot normalize to
  empty render input.
- **Runtime binding loop proofs for DX-034** —
  `@flyingrobots/bijou-tui` now exports runtime binding-source collection over
  the existing `RuntimeViewStack`, using `blocksBelow` to decide which declared
  view data contracts are active without rendering, subscribing, refreshing,
  dispatching, or resolving provider handles. `@flyingrobots/bijou` now exports
  `bindingFrameUpdateFromSnapshots()` to turn explicit provider snapshots into a
  new immutable `BindingFrame` plus lifecycle invalidation facts without
  mutating prior frames or records. `@flyingrobots/bijou-tui` also exports
  command intent emissions, explicit intent routes, and dispatch helpers that
  map declared `CommandIntent` metadata into the existing runtime command
  buffer while business logic applies commands later. Provider subscriptions,
  active hierarchy lifecycle management, rendered AppShell, schema binding,
  cache retention, and DOGFOOD integration remain follow-on work.
- **Runtime binding loop hardening for DX-034** — Runtime binding sources now
  normalize, copy, and freeze provider assignment objects instead of retaining
  caller-owned references. Command intent emissions now copy and deeply freeze
  inert payload data before routing, rejecting hidden mutation channels before a
  command reaches the runtime buffer. `bindingFrameUpdateFromSnapshots()` now
  treats explicit active binding provider assignments as authoritative and
  reports deterministic `provider.assignment-mismatch` issues instead of
  accepting snapshots from a different provider resolved by resource alone. The
  new public binding-loop helpers also reject non-object inputs with
  deterministic domain errors instead of raw `TypeError`s. Runtime binding layer
  collection now preserves the existing `blocksBelow` semantics used by input
  routing, and repeated frame updates with the same provider snapshot version do
  not duplicate lifecycle invalidations.
- **Active binding collection primitives for `bijou`** —
  `@flyingrobots/bijou` now exports `ActiveBindingEntry`,
  `ActiveBindingCollection`, `activeBindingEntry()`,
  `activeBindingCollection()`, `collectActiveBindings()`, and runtime checkers
  for the DX-034F collection slice. Collections bind declared data requirements
  to explicit lifecycle owners, preserve optional provider id metadata, collapse
  repeated owner/requirement declarations into one logical binding unless
  provider ids conflict, report malformed contract/provider assignment inputs
  with deterministic domain errors, and can produce active lifecycle records
  without rendering, subscribing, dispatching, caching, resolving provider
  handles, traversing the active TUI runtime tree, binding schemas, or
  integrating DOGFOOD.
- **Binding lifecycle primitives for `bijou`** — `@flyingrobots/bijou` now
  exports lifecycle owners, immutable lifecycle records, deterministic
  `active`/`suspended`/`disposed` transitions, invalidation records, and
  lifecycle facts for the DX-034E transition-algebra slice. These are pure
  contract/value-object primitives: provider subscriptions, active hierarchy
  traversal, command dispatch, rendered AppShell, schema binding, cache
  retention, and DOGFOOD integration remain follow-on work. Runtime brand checks
  require own constructor markers, and rehydrated transition histories must
  remain contiguous.
- **Binding frame primitives for `bijou`** — `@flyingrobots/bijou` now exports
  `DataRequirement`, `BindingSnapshot`, `BindingFrame`, `BindingStatus`,
  `BindingIssue`, `BindingFact`, `DataProvider`, `ProviderScope`,
  `ProviderScopeEntry`, `CommandIntent`, and helper constructors for the first
  DX-034 runtime-truth slices. Snapshots normalize provider and requirement ids,
  copy and freeze inert plain snapshot data without freezing caller objects,
  reject mutable built-ins, executable values, and hidden property channels,
  carry versioned ready/loading/empty/stale/error status, and bind into
  immutable frames with `require()`, `get()`, `status()`, `issues()`, and
  `facts()` accessors. Provider scopes are explicit local registries built with
  `defineDataProvider()`, `provide()`, and `providerScope()`; they reject
  duplicate resources and provider ids without registering globals.
  `resolveProviderRequirement()` and `resolveProviderRequirements()` turn a
  requirement plus an explicit scope into frozen resolution metadata, including
  deterministic required-provider-missing issues. `bindingFrameFromSnapshots()`
  assembles immutable render frames from resolved provider metadata and supplied
  snapshots, reporting missing or provider-mismatched snapshots as deterministic
  issues without exposing provider handles. `defineViewData()` declares frozen
  named view data contracts so blocks/views can expose required resources before
  binding to providers. Command intents are inspectable metadata only.
  `defineAppShellComposition()` adds the first structural AppShell composition
  contract: semantic navigation/content/inspector/status/overlays slots can hold
  runtime-backed block definitions, attach an explicit provider scope, and expose
  nested view data contracts and command intents without rendering, subscribing,
  refreshing, or walking the active hierarchy. Subscriptions, active hierarchy
  traversal, hierarchical provider resolution, schema adapters, and AppShell
  rendering remain follow-on work.
- **Block metadata contract for `bijou`** — `@flyingrobots/bijou` now exports
  `BlockMetadata`, `BlockDefinition`, `BlockPackageManifest`, `defineBlock()`,
  `defineBlockPackage()`, validation/report helpers, and compact summaries so
  reusable block packages can declare slots, variants, config, mode support,
  composed components, semantic facts, stories, docs, tags, DX-034 view data
  contracts, command intents, and Bijou peer compatibility without hidden global
  registration. This lands the first
  metadata-only DX-031 slice; schema-bound blocks and the rendered standard
  block catalog remain follow-on work.
- **Standalone Storybook workbench** — `npm run storybook` now launches a
  dedicated interactive Storybook-style development and testing TUI over the
  DOGFOOD story catalog instead of deep-linking into the DOGFOOD docs shell.
  The workbench has its own catalog navigation, live preview, profile/variant
  switching, and test-matrix pane, while `npm run storybook:index` remains the
  deterministic text-first index and capture path.
- **Raytrace shader kernel for `bijou-tui`** — `@flyingrobots/bijou-tui`
  now exports small pure helpers for shader-authored ray scenes: look-at and
  orbit camera rays, vector math, sphere and plane intersections, nearest-hit
  selection, and reflection. Apps keep their own material, lighting, and
  palette policy while sharing the geometry math used by canvas title screens
  and procedural previews.
- **Cell glyph fitting for shader experiments** — `@flyingrobots/bijou-tui`
  now exports `fitCellGlyph()` with Unicode geometry candidates and an ASCII
  density ramp. Apps can collapse 2x4 coverage samples into block, half-block,
  line, diagonal, or plain ASCII glyphs without committing to Braille.
- **Glyph-fit canvas resolution** — `canvas()` now accepts
  `resolution: 'glyph'` plus `glyphFit` options, sampling the same 2x4 grid as
  Braille while collapsing coverage through `fitCellGlyph()`. Shader authors can
  render geometry-aware Unicode glyphs or ASCII density output and keep the
  existing high-resolution color averaging path.
- **Motion and shader DOGFOOD audit** — the DOGFOOD component explorer now
  proves the motion/shader family with quad shader waves, Braille fields,
  glyph-fit raytraced geometry, and a deterministic spring/timeline preview
  across rich, static, pipe, and accessible profiles.
- **Surface diff viewer for `bijou-tui`** — `@flyingrobots/bijou-tui` now
  exports `diffSurfaces()`, `surfaceDiffSurface()`, and `surfaceDiffText()` so
  tests and debug surfaces can inspect changed cells, char deltas, style-only
  deltas, changed bounds, side-by-side views, and overlay views without ad hoc
  surface dumps.
- **Layout inspector overlay for `bijou-tui`** — `@flyingrobots/bijou-tui` now
  exports `layoutInspectorOverlay()` and `layoutInspectorText()` for
  development-only geometry debugging. Apps can draw clipped region bounds and
  labels over an existing surface, mark focused regions, and log a deterministic
  report of ids, roles, rects, clip rects, scroll offsets, focus, and layers.
- **Surface budget warnings for `bijou-tui`** — `@flyingrobots/bijou-tui` now
  exports `evaluateSurfaceBudget()` and accepts `run(..., { surfaceBudget })`
  for opt-in, non-fatal runtime warnings. Budgets can cover width, height,
  surface area, styled cells, total frame duration, and per-stage duration, with
  runtime violations routed through the existing `routeRuntimeIssue` hook.
- **Theme contrast doctor for `bijou`** — `@flyingrobots/bijou` now exports
  `doctorTheme()` and `themeContrastRatio()` so theme authors can detect invalid
  token colors, weak foreground/background contrast, and suspicious color reuse
  through structured reports instead of manual visual inspection.
- **Focused gutter UI token** — `@flyingrobots/bijou` now includes
  `ui.focusGutter` as a built-in theme token, and `@flyingrobots/bijou-tui`
  focus-area defaults use shell UI tokens for focused gutters and scrollbars
  instead of borrowing generic semantic accent/muted colors.
- **Input routing inspector for `bijou-tui`** — `@flyingrobots/bijou-tui` now
  exports `appendInputRoutingRecord()`, `inputRoutingInspectorText()`, and
  `inputRoutingInspectorSurface()` so apps and tests can inspect recent
  `RuntimeInputRouteResult` facts, including visited views, handlers, hit
  targets, commands, effects, swallowed input, and no-op handlers.
- **Focus map surface for `bijou-tui`** — `@flyingrobots/bijou-tui` now exports
  `inspectFocusMap()`, `focusMapText()`, and `focusMapSurface()` so apps and
  tests can inspect focus ownership, tab order, focused-disabled nodes, missing
  focus, multiple focused nodes, and duplicate tab indexes as deterministic
  text or bounded surfaces.
- **Mode-lowering linter for `bijou`** — `@flyingrobots/bijou` now exports
  `lintModeLowering()` and `modeLoweringReportText()` so component authors can
  compare semantic facts across `interactive`, `static`, `pipe`, and
  `accessible` output without pixel-matching rendered text. Reports include
  missing required facts, changed fact values, duplicate facts, and custom
  assertion failures.
- **Component metadata contract for `bijou`** — `@flyingrobots/bijou` now
  exports `ComponentMetadata`, `defineComponentMetadata()`,
  `validateComponentMetadata()`, `componentMetadataSummary()`, and
  `componentMetadataReportText()` so docs, DOGFOOD, MCP payloads, and agent
  workflows can share one validated component description with modes, args,
  variants, invariants, examples, source paths, and semantic facts.
- **Story capture matrix for `bijou`** — `@flyingrobots/bijou` now exports
  `captureStoryMatrix()` and `storyCaptureMatrixText()` so docs, tests,
  DOGFOOD, and MCP tooling can render every profile/variant pair from one
  story renderer, track missing required output modes, attach component
  metadata, and print deterministic multi-mode captures.
- **Fixture-to-docs promotion records for `bijou`** — `@flyingrobots/bijou`
  now exports `createFixturePromotionRecord()`,
  `reverseFixturePromotionRecord()`, and `fixturePromotionText()` so fixtures,
  docs, stories, examples, and MCP payloads can share deterministic provenance
  with component metadata, story matrices, tags, and notes.

### 📝 Documentation

- **End-to-end terminal scenarios guide** — Added
  `docs/guides/terminal-scenarios.md` with Mermaid-backed walkthroughs for
  colored CLI output, interactive form flows, basic retained TUI apps, and
  Braille-resolution shader renderers.

### 🐛 Bug Fixes

- **Animation command source docs** — `createSpringCmd()` and
  `createTweenCmd()` internals now describe the current pulse-driven runtime
  path instead of the old timer-based `setInterval` / `Date.now()` model.
- **Node development floor for Vitest 4.1** — The root workspace preinstall
  guard, engine metadata, README, and CI matrix now require Node.js
  `^20.19.0 || >=22.12.0`, matching Vitest 4.1's Vite/Rolldown runtime instead
  of advertising a Node 18 test lane that cannot start the new test runner.
- **Node version support policy** — The repository preinstall guard rejects
  unsupported Node releases before install while accepting newer supported
  majors, so local contributors see the same runtime floor that CI proves.
- **Node preinstall gate portability** — The repository preinstall guard now
  runs through a checked-in Node script instead of a shell-fragile inline
  command, so unsupported Node versions report the intended guidance without
  shell interpolation failures.
- **DOGFOOD block surface inventory localization** — The DOGFOOD surface block
  inventory page now resolves its title, summary, body copy, headings, and
  detail labels/descriptions through the DOGFOOD string table and generated
  runtime catalogs instead of accepting new raw visible English into the i18n
  debt baseline.
- **DOGFOOD landing theme ownership** — The animated DOGFOOD title screen now
  paints landing background, logo, wordmark, and panel cells with explicit
  Bijou-owned backgrounds, so custom terminal-profile background colors do not
  leak through the landing renderer.
- **AppFrame foreground ownership** — Frame-rendered panes now apply the
  paired surface foreground when they paint a Bijou-owned background behind
  unstyled cells, so DOGFOOD and other framed apps do not inherit unreadable
  terminal-profile foreground colors after users customize their terminal
  theme.
- **Localization loader activation staging** — Loader-backed locale activation
  now stages third-party catalog bundles and rebuilds the candidate entry table
  before swapping loader catalogs or committing locale/direction changes, so a
  conflicting catalog bundle cannot leave the runtime half-switched.
- **Localized array payload validation** — `freezeLocalizedValue()` now applies
  the same portable boundary checks to array-owned properties as plain objects,
  rejecting symbol, non-enumerable, accessor, named, and self-referential
  non-index properties instead of silently dropping them while cloning indexed
  array items.
- **DOGFOOD locale page labels** — Framed page tab, layer, palette, and search
  labels can now resolve from the active page model instead of being snapped at
  app construction, and no-loader locale switches commit synchronously so
  DOGFOOD language cycling refreshes visible shell labels in the next frame
  without ignored asynchronous locale work.
- **DOGFOOD locale catalog overrides** — Language cycling now reloads
  caller-provided extra i18n catalogs after generated DOGFOOD catalogs, so
  host and test catalog overrides survive selected-locale changes.
- **Atomic locale switching** — Loader-backed `setLocale()` now commits locale,
  direction, and loader-managed catalogs only after the selected locale catalogs
  load successfully, so failed locale switches leave the runtime on its previous
  locale state.
- **Localization resource immutability** — `I18nRuntime.resource()` now returns
  cloned, deeply frozen resource values through the same portable localized
  value boundary used by `localize()`, so callers cannot mutate catalog-backed
  runtime state by retaining resource objects or arrays.
- **Localization value boundary validation** — `freezeLocalizedValue()` now
  enforces the documented portable catalog boundary with deterministic errors
  for cyclic graphs, symbol-keyed properties, non-enumerable properties,
  accessors, class instances, functions, symbols, and bigint values instead of
  silently dropping metadata, shallow-freezing mutable objects, or overflowing
  the stack.
- **Block render node cycle rejection** — `blockRenderNode()` now rejects cyclic
  plain slot/config records with deterministic contract errors while preserving
  existing snapshot behavior for inert plain data.
- **DOGFOOD localization failure visibility** — DOGFOOD text lookup no longer
  catches every localization-port failure and falls back to English copy, so
  unexpected adapter/catalog failures remain observable instead of being hidden
  behind fallback text.
- **Counter fixture terminal width** — The DOGFOOD `CounterDemoBlock` fixture
  now sizes its preview card with ANSI-aware grapheme width so styled progress
  bar output does not inflate the card width.
- **Localization runtime method binding** — `I18nRuntime.t()` now resolves
  messages through closure-owned runtime state so callers can destructure or
  pass the helper as a function without losing access to localization state.
- **Nested block visual composition** — Standard block visual rendering now
  preserves child `Surface` output as surface-native content instead of
  flattening nested block output to plain text and recreating cells without
  styling.
- **Block render node snapshots** — `blockRenderNode()` now snapshots plain
  slot/config records at construction time, so mutating caller-owned input
  objects after node creation no longer changes later render output.
- **DOGFOOD block preview readability** — Selected block preview pages now keep
  raw compact metadata summaries, source paths, and embedded preview scrollbars
  out of the live TUI documentation surface. The overview stays an index of
  available blocks and stories, while selected block pages show a live example,
  clipped lowering preview, and concise human-readable block documentation.
- **Standard block TUI rendering** — First-party standard blocks now return
  surface-backed output in interactive and static modes while preserving text
  output for pipe and accessible modes, so DOGFOOD can display the actual block
  render result instead of a hand-written preview mock.
- **DOGFOOD Blocks preview rendering** — The Blocks preview now composes live
  block example `Surface`s directly instead of flattening them into accordion
  text before render, preserving TUI styling and bordered example surfaces.
- **Spring example API drift** — `examples/spring` no longer passes the removed
  `fps` option to `animate()`, keeping the interactive spring comparison aligned
  with the current pulse-driven animation command API.
- **Stable spring animation under slow pulses** — `animate()` spring commands
  now integrate with bounded fixed timesteps instead of applying large runtime
  pulse deltas directly to spring physics. Slow terminal frames may delay spring
  progress, but they no longer turn one delayed pulse into a large position or
  velocity spike.
- **High-resolution canvas color averaging** — `canvas()` in `quad` and
  `braille` resolution now averages available foreground and background RGB
  values across sampled subpixels instead of borrowing the first lit
  subpixel's style. Empty Braille cells can now retain averaged background
  color, so shader-authored procedural images no longer need app-local
  post-render color correction loops.

## [5.0.0] - 2026-04-16

### ✨ Features

- **Frame-owned hosted runner for `createFramedApp()`** —
  `createFramedApp()` now returns a self-running framed shell with
  `app.run(...)`, and `runFramedApp(...)` provides a one-call hosted
  entry point that defaults shell mouse support on. `@flyingrobots/bijou-node`
  `startApp(app)` now delegates to that hosted runner when present. The
  framed runner composes the shared runtime loop instead of forking it,
  uses the run-time `ctx` as the shell-owned rendering context, and folds
  committed pipeline timings back into `FrameModel.frameTimeMs`,
  `FrameModel.viewTimeMs`, `FrameModel.diffTimeMs`, and budget telemetry
  so shell-owned UI can read the frame's own bookkeeping.
- **One-line programmatic custom-theme selection for Node hosts** —
  `@flyingrobots/bijou-node` now accepts theme-selection options at the
  host bootstrap layer. `createNodeContext({ theme })`,
  `initDefaultContext({ theme })`, and `startApp(app, { theme })` now
  let apps opt into a custom theme without dropping down to raw
  `createBijou(...)` assembly.
- **Automatic light/dark theme-set selection for Node hosts** —
  `@flyingrobots/bijou-node` now also supports named theme sets through
  `themes`, `themeMode`, and `themeOverride`. Node hosts can pair a
  light and dark theme, let `themeMode: 'auto'` follow terminal
  color-scheme detection, and still apply an app-owned override that
  wins when explicitly provided.
- **Root `npm run perf` entrypoint for the visual gradient demo** —
  the workspace now exposes the interactive `examples/perf-gradient`
  workload as `npm run perf`, so operators have a first-class root
  script for the visual performance demo alongside `bench` and `soak`.

### 🐛 Bug Fixes

- **Crash-mode auto-exit without keyboard TTY** — the interactive runtime
  now exits fatal crash mode automatically after rendering the crash
  surface when `stdin` is not a TTY, so scripted hosts and CI-style
  environments no longer hang waiting for Enter after update/view/render
  failures.
- **Scoped Node I/O symlink hardening** — `scopedNodeIO()` now resolves
  symlinked prefixes before enforcing the root boundary, rejecting
  escaped file reads and write destinations that tunnel outside the
  declared root through symlinked files or directories.
- **Patched transitive `hono` runtime dependency** — the workspace now
  pins `hono` to `4.12.14` through root `overrides`, closing the MCP
  server's transitive exposure to GHSA-458j-xx4x-4375 in server-side
  JSX rendering.
- **Deterministic scripted-example smoke harness** — interactive example
  smoke no longer depends on Vitest's default timeout or global
  `console.*` monkeypatching. Scripted examples now accept an explicit
  writer callback for captured output, the harness applies its own
  timeout budget, and the real interactive example run moved into a
  dedicated `verify:interactive-examples` integration lane that runs
  separately from the main unit suite.
- **`markdown()` now renders GFM-style pipe tables** — the core markdown
  renderer recognizes bounded pipe-table blocks and lowers them through
  Bijou's `table()` component instead of leaking raw markdown separators
  into DOGFOOD and other prose surfaces. Interactive/static output now
  shows boxed tables, pipe mode lowers to TSV, and accessible mode
  linearizes rows as labeled key-value pairs.
- **Focused browsable rows can marquee overflowing labels** — the shared
  browsable-list surface now supports a deterministic marquee mode for
  the highlighted row, and DOGFOOD uses it in the left navigation lanes
  so long focused guide and family labels can be read without losing the
  fixed pane width or scrollbar chrome.

## [4.4.1] - 2026-04-11

### ✨ Features

- **Stock shell theme cycling in framed apps** — `createFramedApp()`
  now accepts `shellThemes`, pre-resolves those themes once against the
  active Bijou context, adds a frame-owned shell-theme choice row to the
  stock settings drawer, and exposes the current selection on
  `FrameModel.activeShellThemeId`. Apps with explicit page-rendering
  contexts can pass `ctx` and sync `onShellThemeChange` without mutating
  the original `BijouContext`. DOGFOOD uses that shared state to keep
  its title screen and docs shell on one theme setting and adds the new
  `Verdant Plum` palette.

### 🐛 Bug Fixes

- **Framed app background fill regression** — `createFramedApp()` now
  fills the frame body with `surface.primary.bg` and preserves that
  background through pane composition, gutters, scrollbars, split
  dividers, minimized pane bars, and frame-owned placeholder surfaces.
  Custom themed shells no longer fall back to the terminal default
  background on unstyled cells. Added a regression test that asserts the
  full frame body keeps the primary surface background.
- **Shell chrome background fill** — framed app header and footer rows
  now inherit the frame background when BCSS does not provide an
  explicit shell background, so themed shells no longer render black
  chrome bars over colored surfaces.
- **Quit-confirm uppercase input** — the stock shell quit dialog now
  accepts uppercase `Y` / `N` alongside lowercase `y` / `n`.

## [4.4.0] - 2026-04-10

### ✨ Features

- **Data visualization toolkit** — four new components in `@flyingrobots/bijou`:
  - `sparkline(values, opts?)` — compact inline trend graph using Unicode block characters (▁▂▃▄▅▆▇█). Values are normalized between min/max and resampled to fit a target width.
  - `brailleChartSurface(values, opts)` — high-density filled area chart using Unicode Braille characters. Each terminal cell is a 2×4 sub-pixel grid (8 dots per character), giving smooth curves in tight space.
  - `statsPanelSurface(entries, opts)` — titled bordered panel with aligned key-value metric rows and optional inline sparklines after each value.
  - `perfOverlaySurface(stats, opts?)` — prebuilt FPS + memory dashboard composing `statsPanelSurface` and `brailleChartSurface` into a single drop-in overlay.
- **New bench scenarios** — `flame` (doom fire effect, full-screen palette interpolation, ~2.6 ms/frame) and `component-app` (realistic TUI using real bijou components, ~564 µs/frame). All scenarios now support dynamic sizing via optional `columns`/`rows` in `setup()`.
- **Soak runner rewrite** — the soak runner is now built on `createFramedApp` + `run()`. Perf overlay toggles with backtick. Rolling average frame time display.

### ⚡ Performance

- **Zero-alloc framed app header/footer** — `paintStyledTextSurfaceWithBCSS` repaints in-place instead of creating new surfaces each frame.
- **Scoped pane scratch pool** — `framePaneScratchBySize` moved from module-level into the `createFramedApp` closure, resolving RE-010.

### 📦 Infrastructure

- **DOGFOOD data-viz stories** — sparkline, brailleChartSurface, statsPanelSurface, and perfOverlaySurface stories added to the component gallery. Component-family reference grows from 35 to 36 families at 100% coverage.
- **Backlog cleanup** — closed stale backlog items for RE-008, RE-007, RE-009, RE-010, RE-015 (code fixes shipped in earlier releases; backlog trackers administratively closed). Added RE-021 (frame owns the pump) as a cool idea. Removed PLAN.md.
- **Stale test fixes** — 22 cycle tests updated: removed assertions against deleted PLAN.md, pointed RE-007 backlog refs to landed design doc, bumped coverage ratchets from 35 to 36 families.

## [4.3.0] - 2026-04-10

### ⚡ Performance

- **RE-008 byte-packed surface representation** — the internal `Surface` data structure is now backed by a packed `Uint8Array` (10 bytes per cell) instead of an array of heap-allocated `Cell` objects. Colors are stored as raw RGB bytes, modifiers as a flags bitfield, and characters as uint16 code points with a side table for multi-codepoint graphemes. The differ compares cells via 10-byte equality checks instead of string comparison, and emits ANSI SGR escape sequences directly from buffer bytes with a cached style lookup — bypassing chalk entirely on the hot diff path. Surface composition (`blit`) copies bytes directly between packed buffers. `fill()` and `clear()` use a template-stamp approach. A new `setRGB()` API writes numeric RGB values directly into the buffer with zero string parsing or object allocation. All components have been migrated to use `setRGB` when the surface is packed, with Cell-based fallbacks preserved. See the [RE-008 design doc](book/bijou-designs.pdf#page=1426) for full details.
- **RE-017 byte-pipeline performance recovery** — full recovery of the render pipeline to pre-RE-008 performance and beyond. The diff path is now **32% faster on dense gradient frames** and **64% faster on sparse updates** vs the pre-cycle baseline. Key optimizations:
  - **Theme token color cache** — `Cell.fgRGB` / `Cell.bgRGB` fields let components skip per-cell hex parsing when theme tokens already carry pre-parsed RGB. The `tokenToCellStyle` helper threads them automatically for `createTextSurface` consumers. 1.9× paint speedup on synthetic theme-heavy surfaces.
  - **Render-dirty bitmap** — a second `Uint32Array` on `PackedSurface` tracks which cells were painted since the last `clear()`. The differ scans the bitmap union (target | current) word-at-a-time and skips cells that weren't touched in either surface. Unchanged frames return in near-zero time (**30× faster** on diff-static). Sparse updates (~10% dirty) are **1.9× faster**.
  - **Byte-native differ** — `renderDiffPacked` writes cursor moves, SGR prefixes, and cell characters as raw UTF-8 bytes directly into a pooled `Uint8Array` and hands them to `WritePort.writeBytes()` in one shot. No per-frame string concatenation, no `sgrCache` Map, no `String.fromCharCode` key allocation. The TUI runtime allocates the pooled buffer alongside the framebuffers and resizes it on terminal resize.
  - **Bench v2** — process-isolated, wall-time-only, scenario-agnostic benchmark harness (`bench/` workspace package) with 9 scenarios covering paint, diff, and realistic multi-region composition. CoVs <5% across all scenarios. See [bench/README.md](../bench/README.md).
  - Full audit and running log in [docs/perf/RE-017-byte-pipeline.md](book/bijou-designs.pdf#page=1843).

### ✨ Features

- **`Surface.setRGB()` zero-allocation API** — new method for hot rendering paths that writes character code + numeric RGB directly into the packed buffer. Roughly 10–50x faster than `set()` for per-cell writes. The `set()` API is preserved with documentation noting it parses hex strings on every call.
- **`PackedSurface` interface** — extends `Surface` with `.buffer` (the raw `Uint8Array`), `.sideTable` (grapheme cluster lookup), `.markAllDirty()`, `.markAllRenderClean()`, and `.renderDirtyWords` for buffer-copy and dirty-tracking workflows. Exported from the main barrel.
- **`TokenValue.fgRGB` / `TokenValue.bgRGB`** — theme tokens now carry pre-parsed numeric RGB channels alongside hex strings, populated automatically at theme resolution time.
- **`WritePort.writeBytes(buf, len)`** — optional method for byte-level output. Node's `process.stdout.write(buf)` adapter implements it; the packed differ uses it to bypass string encoding on the hot path.
- **`RenderState.outBuf`** — the TUI runtime's rendering pipeline now carries a pooled byte buffer through all stages, available to the Diff middleware for direct byte emission.
- **Modifier flag constants** — `FLAG_BOLD`, `FLAG_DIM`, `FLAG_STRIKETHROUGH`, `FLAG_INVERSE`, `UNDERLINE_SOLID`, etc. exported from the main barrel for `setRGB` flag arguments.
- **`@flyingrobots/bijou/perf` subpath export** — public access to packed-cell utilities (`parseHex`, `encodeModifiers`, flag constants) for performance-sensitive consumer code.

### 🐛 Bug Fixes

- **RE-016 modifier-dropping in setRGB fast paths** — `setRGB` calls in `canvas.ts`, `overlay.ts`, `focus-area.ts`, and `notification.ts` now pass `encodeModifiers(cell.modifiers)` instead of omitting the flags argument. Previously the Cell-based fallback preserved bold/dim/strikethrough/etc. but the packed fast path silently dropped them.
- **RE-015 braille art corruption resolved** — `flexSurface` with `align: 'center'` no longer corrupts braille characters (U+2800–U+28FF). The packed byte-copy blit preserves all character codes directly without intermediate string processing. Verified with a 420×140 (58,800 cell) braille art test case — zero mismatches.

## [4.2.0] - 2026-04-08

### ✨ Features

- **bijou-mcp: MCP rendering server** — new `@flyingrobots/bijou-mcp` package exposes Bijou terminal components as MCP (Model Context Protocol) tools over stdio. Any MCP client (Claude Code, Cursor, etc.) can call 22 tools — `bijou_table`, `bijou_tree`, `bijou_dag`, `bijou_box`, `bijou_alert`, `bijou_stepper`, `bijou_timeline`, `bijou_progress_bar`, `bijou_separator`, `bijou_enumerated_list`, `bijou_breadcrumb`, `bijou_paginator`, `bijou_tabs`, `bijou_explainability`, `bijou_inspector`, `bijou_accordion`, `bijou_header_box`, `bijou_badge`, `bijou_kbd`, `bijou_hyperlink`, `bijou_skeleton`, `bijou_log`, and `bijou_constrain` — to get Unicode box-drawing output that renders cleanly in monospace chat contexts. Uses `createTestContext` with `plainStyle()` to produce structured text without ANSI escape codes.

- **RE-007 migrate framed shell onto runtime engine seams** — the framed shell now routes all key and mouse input through the runtime engine's `routeRuntimeInput` infrastructure, producing `FrameShellCommand` facts that are buffered via `bufferRuntimeRouteResult` and applied via `applyRuntimeCommandBuffer`. Shell commands are a plain discriminated union interpreted by a handler table inside `createFramedApp`, not classes with behavior. Sub-layer mouse hit-testing uses retained layout trees with `tab:{pageId}`, `pane:{paneId}`, and `settings-row:{index}` layout nodes. The `update()` key and mouse branches are reduced to single-line buffer drains. Removed: `handleFrameMouse`, `paneHitAtPosition`, `settingsRowAtPosition`, `isInsideSettingsDrawer`, `withObservedKey`, `applyQuitRequest`, `observedRouteForLayer`, `applyHelpScrollAction`. The cycle is captured in [RE-007 — Migrate Framed Shell Onto Runtime Engine Seams](book/bijou-designs.pdf#page=967).

### 🐛 Bug Fixes

- **bijou: inspector `supportingTextLabel` now renders in interactive mode** — pipe and accessible modes already included the label; interactive mode was silently dropping it.
- **bijou-mcp: explainability evidence values now render** — the MCP wrapper now maps the `value` field to Bijou's `detail` field so evidence items render as "label — value" instead of label-only.

### 📦 Infrastructure

- **bijou-mcp added to release infrastructure** — publish workflow, dry-run workflow, pack verification, release docs, and npm verify checks all include the new package.
- **METHOD migration** — backlog and legends migrated from `docs/method/graveyard/legacy-backlog/` to `docs/method/backlog/` with METHOD-compatible filenames. All 7 legends (DF, DL, DX, HT, LX, RE, WF) resolve correctly.

## [4.1.0] - 2026-04-04

This release section is aligned to the actual `v4.0.0..v4.1.0`
boundary.

### ✨ Features

- **DX-002 cleanup-capable command contract** — `@flyingrobots/bijou-tui` now lets `Cmd<M>` settle synchronously or asynchronously, and commands may now return cleanup handles/functions for long-lived runtime work instead of pretending every command ends in a message or `QUIT`. The event bus now retains those cleanups and disposes them on shutdown, and mapped sub-app commands preserve cleanup results instead of coercing them through parent message space. The cycle is captured in [DX-002 — Reconcile Cmd Typing With Cleanup and Effect Patterns](book/bijou-designs.pdf#page=700).
- **DX-001 typed framed-shell message surface** — `@flyingrobots/bijou-tui` now exports `FramePageMsg`, `FramePageUpdateResult`, `FramedAppMsg`, `FramedApp`, and `FramedAppUpdateResult`, and `createFramedApp()` now returns that explicit framed message surface instead of collapsing frame/page wrapper messages into plain `Msg`. Page updates now keep custom message unions typed while making raw `mouse` / `pulse` delivery explicit at the shell seam. The cycle is captured in [DX-001 — Type Framed App Messages and Updates End-to-End](book/bijou-designs.pdf#page=698).
- **RE-006 component layout and interaction contracts** — `@flyingrobots/bijou-tui` now formalizes first-class component contracts inside the runtime-engine seam so retained layouts can carry explicit sizing/alignment rules, overflow ownership, and interaction participation metadata instead of treating components as anonymous rectangles. The runtime engine can now resolve the deepest enabled interactive node from a retained hit path, distinguish scroll-owning viewport components from ordinary pointer targets, and invoke component-level handlers that emit multiple commands and effects without bypassing the retained-layout model. The cycle is captured in [RE-006 — Formalize Component Layout and Interaction Contracts](book/bijou-designs.pdf#page=962), and the next runtime-engine slice is now [RE-007](method/graveyard/legacy-backlog/up-next/RE-007-migrate-framed-shell-onto-runtime-engine-seams.md).
- **RE-005 buffered runtime commands and effects** — `@flyingrobots/bijou-tui` now formalizes first-class runtime command and effect buffers so layout-driven input routing no longer implies one input becomes one immediately-consumed message. The runtime-engine surface now supports buffering route outputs, appending multiple route results in order, applying buffered commands later in FIFO order, and executing buffered effects later in FIFO order while draining the corresponding buffer deterministically. The cycle is captured in [RE-005 — Buffer Commands and Effects Separately](book/bijou-designs.pdf#page=957), and the next runtime-engine slices continue with [RE-006](book/bijou-designs.pdf#page=962) and [RE-007](method/graveyard/legacy-backlog/up-next/RE-007-migrate-framed-shell-onto-runtime-engine-seams.md).
- **RE-004 layout-driven input routing and layer bubbling** — `@flyingrobots/bijou-tui` now exports a shell-agnostic runtime routing seam through `routeRuntimeInput(...)` plus retained-layout hit testing with `hitTestRuntimeLayout(...)` and explicit runtime input types for key and pointer events. The router visits the active view stack topmost-first, resolves pointer hits from retained geometry, stops at blocking views, and bubbles through non-blocking views while preserving separate `commands` and `effects` arrays in the routing result. The cycle is captured in [RE-004 — Route Input Through Layouts and Layer Bubbling](book/bijou-designs.pdf#page=952), and the next runtime-engine slices continue with [RE-005](book/bijou-designs.pdf#page=957) through [RE-007](method/graveyard/legacy-backlog/up-next/RE-007-migrate-framed-shell-onto-runtime-engine-seams.md).
- **RE-003 retained layout trees and invalidation** — `@flyingrobots/bijou-tui` now exports a first-class retained-layout registry through `createRuntimeRetainedLayouts(...)`, `retainRuntimeLayout(...)`, `getRuntimeRetainedLayout(...)`, `listRuntimeRetainedLayouts(...)`, `invalidateRuntimeLayouts(...)`, and `dropInactiveRuntimeLayouts(...)`, plus an explicit invalidation-cause vocabulary for `terminal-resize`, `view-stack-change`, `content-change`, `visibility-change`, `enablement-change`, and `overflow-change`. This gives the runtime one shell-agnostic place to retain per-view layout trees, mark geometry stale without losing the last known tree, and drop geometry when views leave the stack. The cycle is captured in [RE-003 — Retain Layout Trees and Layout Invalidation](book/bijou-designs.pdf#page=947), and the next runtime-engine slices continue with [RE-004](book/bijou-designs.pdf#page=952) through [RE-007](method/graveyard/legacy-backlog/up-next/RE-007-migrate-framed-shell-onto-runtime-engine-seams.md).
- **RE-002 first-class runtime state machine and view stack** — `@flyingrobots/bijou-tui` now exports a pure runtime-engine seam for explicit state and view ownership through `createRuntimeStateMachine(...)`, `transitionRuntimeState(...)`, `createRuntimeViewStack(...)`, `pushRuntimeView(...)`, `popRuntimeView(...)`, `replaceTopRuntimeView(...)`, `clearRuntimeViewsToRoot(...)`, and `replaceRuntimeRootView(...)`. The new runtime objects make root/base-view behavior explicit, keep state transitions distinct from view-stack transitions, and give future retained-layout and input-routing work a shell-agnostic foundation. The cycle is captured in [RE-002 — Promote First-Class State Machine and View Stack](book/bijou-designs.pdf#page=942), and the remaining runtime-engine progression now continues with [RE-003](book/bijou-designs.pdf#page=947) through [RE-007](method/graveyard/legacy-backlog/up-next/RE-007-migrate-framed-shell-onto-runtime-engine-seams.md).
- **RE-001 runtime-engine legend and architecture pass** — Bijou now has a dedicated [RE — Runtime Engine](https://github.com/flyingrobots/bijou/blob/1853ad902f6bf219326409e7f743a5a1d6517dbc/docs/legends/RE-runtime-engine.md) legend that formalizes the intended hexagonal runtime model around state machines, view stacks, retained layouts, layout-driven input routing, and distinct command/effect buffers. The cycle is captured in [RE-001 — Define Runtime Engine Architecture](book/bijou-designs.pdf#page=937), adds explicit invariants for [State Machine and View Stack Are Distinct](book/bijou-designs.pdf#page=264), [Layout Owns Interaction Geometry](book/bijou-designs.pdf#page=223), and [Commands Change State, Effects Do Not](book/bijou-designs.pdf#page=167), and decomposes the follow-on implementation work into [RE-002](book/bijou-designs.pdf#page=942) through [RE-007](method/graveyard/legacy-backlog/up-next/RE-007-migrate-framed-shell-onto-runtime-engine-seams.md).
- **DF-014 through DF-019 complete DOGFOOD family coverage** — DOGFOOD now documents the remaining twelve canonical component families through real shell/workspace, navigation/progressive-disclosure, dense-comparison, hierarchy, temporal/dependency, branding/motion, transient-notification, and mode-aware authoring stories. The field guide now covers all `35/35` canonical families, raising honest coverage from `66%` (`23/35`) to `100%` (`35/35`), and the coverage ratchet now saturates cleanly at a `100%` floor with a `100%` next target instead of pretending there is another 5-point step after full coverage. The completion arc is documented in [DF-014 — Raise DOGFOOD Coverage Floor to 64%](book/bijou-designs.pdf#page=515), [DF-015 — Raise DOGFOOD Coverage Floor to 69%](book/bijou-designs.pdf#page=518), [DF-016 — Raise DOGFOOD Coverage Floor to 74%](book/bijou-designs.pdf#page=521), [DF-017 — Raise DOGFOOD Coverage Floor to 79%](book/bijou-designs.pdf#page=524), [DF-018 — Raise DOGFOOD Coverage Floor to 84%](book/bijou-designs.pdf#page=527), and [DF-019 — Raise DOGFOOD Coverage Floor to 100%](book/bijou-designs.pdf#page=530). The next DOGFOOD follow-on is now [DF-020 — Deepen DOGFOOD Story Depth and Variant Quality](method/graveyard/legacy-backlog/up-next/DF-020-deepen-dogfood-story-depth-and-variant-quality.md).
- **DF-013 shell-help and notification-system DOGFOOD coverage ratchet** — DOGFOOD now documents two additional canonical families through real help-view/hint stories and a real notification stack/history story, raising coverage from `60%` (`21/35`) to `66%` (`23/35`). The field guide now teaches shell-owned shortcut discovery and notification-system recall directly inside the docs app, the enforced floor moves up to `59%`, and the next explicit target is now `64%`. The cycle is documented in [DF-013 — Raise DOGFOOD Coverage Floor to 59%](book/bijou-designs.pdf#page=510), and the next ratchet is tracked as [DF-014 — Raise DOGFOOD Coverage Floor to 64%](book/bijou-designs.pdf#page=515).
- **DF-012 explainability and divider DOGFOOD coverage ratchet** — DOGFOOD now documents two additional canonical families through real `explainability()` and `separator() / separatorSurface()` stories, raising coverage from `54%` (`19/35`) to `60%` (`21/35`). The field guide now teaches calm recommendation walkthroughs plus honest section rhythm directly inside the docs app, the enforced floor moves up to `54%`, and the next explicit target is now `59%`. The cycle is documented in [DF-012 — Raise DOGFOOD Coverage Floor to 54%](book/bijou-designs.pdf#page=505), and the next ratchet is tracked as [DF-013 — Raise DOGFOOD Coverage Floor to 59%](method/graveyard/legacy-backlog/DF-013-raise-dogfood-coverage-floor-to-59-percent.md).
- **DF-011 text-entry and staged-form DOGFOOD coverage ratchet** — DOGFOOD now documents two additional canonical families through real `input() / textarea()` and `group() / wizard()` stories, raising coverage from `49%` (`17/35`) to `54%` (`19/35`). The field guide now teaches text entry plus grouped and staged form flows directly inside the docs app, the enforced floor moves up to `49%`, and the next explicit target is now `54%`. The cycle is documented in [DF-011 — Raise DOGFOOD Coverage Floor to 49%](book/bijou-designs.pdf#page=500), and the next ratchet is tracked as [DF-012 — Raise DOGFOOD Coverage Floor to 54%](method/graveyard/legacy-backlog/DF-012-raise-dogfood-coverage-floor-to-54-percent.md).
- **DF-010 single-choice and peer-navigation DOGFOOD coverage ratchet** — DOGFOOD now documents two additional canonical families through a real `select() / filter()` story and a real `tabs()` story, raising coverage from `43%` (`15/35`) to `49%` (`17/35`). The field guide now teaches visible-list and searchable single-choice prompts plus peer navigation directly inside the docs app, the enforced floor moves up to `44%`, and the next explicit target is now `49%`. The cycle is documented in [DF-010 — Raise DOGFOOD Coverage Floor to 44%](book/bijou-designs.pdf#page=495), and the next ratchet is tracked as [DF-011 — Raise DOGFOOD Coverage Floor to 49%](book/bijou-designs.pdf#page=500).
- **DF-009 form DOGFOOD coverage ratchet** — DOGFOOD now documents two additional canonical families through real `confirm()` and `multiselect()` stories, raising coverage from `37%` (`13/35`) to `43%` (`15/35`). The field guide now teaches binary decisions and set-building prompts directly inside the docs app, the enforced floor moves up to `39%`, and the next explicit target is now `44%`. The cycle is documented in [DF-009 — Raise DOGFOOD Coverage Floor to 39%](book/bijou-designs.pdf#page=490), and the next ratchet is tracked as [DF-010 — Raise DOGFOOD Coverage Floor to 44%](book/bijou-designs.pdf#page=495).
- **DF-008 docs and reference DOGFOOD coverage ratchet** — DOGFOOD now documents two additional canonical families through real `markdown()` and `hyperlink()` stories, raising coverage from `31%` (`11/35`) to `37%` (`13/35`). The field guide now teaches bounded structured prose and explicit linked destinations directly inside the docs app, the enforced floor moves up to `34%`, and the next explicit target is now `39%`. The cycle is documented in [DF-008 — Raise DOGFOOD Coverage Floor to 34%](book/bijou-designs.pdf#page=485), and the next ratchet is tracked as [DF-009 — Raise DOGFOOD Coverage Floor to 39%](book/bijou-designs.pdf#page=490).
- **DF-007 feedback and history DOGFOOD coverage ratchet** — DOGFOOD now documents two additional canonical families through real `toast()` and `log()` stories, raising coverage from `26%` (`9/35`) to `31%` (`11/35`). The field guide now teaches low-level transient overlays separately from the notification system and gives activity streams their own honest component story, the enforced floor moves up to `29%`, and the next explicit target is now `34%`. The cycle is documented in [DF-007 — Raise DOGFOOD Coverage Floor to 29%](book/bijou-designs.pdf#page=480), and the next ratchet is tracked as [DF-008 — Raise DOGFOOD Coverage Floor to 34%](method/graveyard/legacy-backlog/DF-008-raise-dogfood-coverage-floor-to-34-percent.md).
- **DF-006 structural DOGFOOD coverage ratchet** — DOGFOOD now documents two additional canonical families through real `box()` and `inspector()` stories, raising coverage from `20%` (`7/35`) to `26%` (`9/35`). The field guide now teaches grouped containment and calm side-panel inspection directly, the enforced floor moves up to `24%`, and the next explicit target is now `29%`. The cycle is documented in [DF-006 — Raise DOGFOOD Coverage Floor to 24%](book/bijou-designs.pdf#page=475), and the next ratchet is tracked as [DF-007 — Raise DOGFOOD Coverage Floor to 29%](book/bijou-designs.pdf#page=480).
- **DF-005 DOGFOOD progress and loading coverage ratchet** — DOGFOOD now documents two additional canonical families through real `progressBar()` and `skeleton()` stories, raising coverage from `14%` (`5/35`) to `20%` (`7/35`). The progress story now includes both a static determinate preview and a looping pulse-driven rollout preview, the enforced floor moves up to `19%`, and the next explicit target is now `24%`. The cycle is documented in [DF-005 — Raise DOGFOOD Coverage Floor to 19%](book/bijou-designs.pdf#page=470), and the next ratchet is tracked as [DF-006 — Raise DOGFOOD Coverage Floor to 24%](book/bijou-designs.pdf#page=475).
- **DF-004 DOGFOOD coverage ratchet** — DOGFOOD now documents two additional canonical families through real `badge()` and `kbd()` stories, raising coverage from `9%` (`3/35`) to `14%` (`5/35`). The enforced floor and the CI/release gate moved up with that real content growth, and the next explicit target is now `19%`. The cycle is documented in [DF-004 — Raise DOGFOOD Coverage Floor to the Next 5-Point Target](book/bijou-designs.pdf#page=465), and the next ratchet is tracked as [DF-005 — Raise DOGFOOD Coverage Floor to 19%](book/bijou-designs.pdf#page=470).
- **DF-003 DOGFOOD coverage floor gate** — DOGFOOD documentation coverage is now an enforced quality gate instead of only a displayed progress bar. The repo now has an explicit floor policy at the current honest 9%, an explicit next target at 14%, a `dogfood:coverage:gate` script, and CI/release-readiness wiring that fails if real story coverage drops below the floor. This makes the current state enforceable without pretending the docs are complete, and it keeps the next +5-point ratchet visible for future DF cycles. The cycle is documented in [DF-003 — Enforce DOGFOOD Coverage Floor](book/bijou-designs.pdf#page=461), and the next follow-on is [DF-004 — Raise DOGFOOD Coverage Floor to the Next 5-Point Target](method/graveyard/legacy-backlog/DF-004-raise-dogfood-coverage-floor-to-next-target.md).
- **HT-004 explicit layer objects and shell introspection** — `createFramedApp()` now promotes its shell/page layer model into richer explicit layer objects with stable ids, titles, footer-hint ownership, and help-source metadata. The public TUI API now also exports `activeFrameLayer()` and `underlyingFrameLayer()` alongside the richer `describeFrameLayerStack()` model, and the shell now consumes that same metadata for footer hints, help content, and shell-owned overlay titles instead of rediscovering them through separate branches. This closes the help-over-settings leak where keyboard help could fall back to workspace bindings even though settings was still the real underlying layer. The cycle is documented in [HT-004 — Promote Explicit Layer Objects and Richer Shell Introspection](book/bijou-designs.pdf#page=1452), and the follow-on is now tracked as [HT-005 — Promote Page-Provided Layer Registry and Shell Control Projection](book/bijou-designs.pdf#page=1693).
- **HT-003 layer-stack routing and footer truth** — `createFramedApp()` now routes shell input through an explicit topmost-layer model instead of relying only on raw branch order, and the public TUI API now exposes `describeFrameLayerStack()` so tests and agents can inspect the active workspace/modal/search/help/settings/notification/quit stack structurally. Mouse blocking and footer hints now respect that same topmost-layer model, which fixes the class of bugs where `Esc` or the gutter/footer could accidentally act on or advertise a lower layer. The cycle is documented in [HT-003 — Implement Layer Stack and Input Map Routing](book/bijou-designs.pdf#page=1447), and its richer landed follow-on is now [HT-004 — Promote Explicit Layer Objects and Richer Shell Introspection](book/bijou-designs.pdf#page=1452).
- **HT-002 layered focus and interaction doctrine** — Bijou now has a dedicated Humane Terminal cycle for treating search, help, settings, notifications, quit confirm, and page modals as an explicit layer stack instead of ad hoc branch order. The cycle is captured in [HT-002 — Layered Focus and Interaction](book/bijou-designs.pdf#page=1441), adds the new [Topmost Layer Dismisses First](book/bijou-designs.pdf#page=266) invariant, and records the input-map direction: the topmost layer should drive both routing and visible footer/help controls. That doctrine is now backed by the landed [HT-003 — Implement Layer Stack and Input Map Routing](book/bijou-designs.pdf#page=1447) cycle.
- **DF-001 honest DOGFOOD coverage progress** — DOGFOOD now has a dedicated [DF — DOGFOOD Field Guide](https://github.com/flyingrobots/bijou/blob/1853ad902f6bf219326409e7f743a5a1d6517dbc/docs/legends/DF-dogfood-field-guide.md) legend and a first cycle proving that the docs app can be honest about its own incompleteness. The initial docs content pane now shows a coverage ratio and progress bar derived from the canonical [Component Families](book/bijou-designs.pdf#page=347) reference plus the current DOGFOOD story set, while the title screen now explains the `DOGFOOD` acronym instead of pretending documentation progress is a loading state. The next follow-on is explicitly tracked as [DF-002 — Expand DOGFOOD Component Family Coverage](book/bijou-designs.pdf#page=1591).
- **Prepared text layout seam for preference surfaces** — Bijou now has a reusable prepare/layout split for wrapped terminal text via `prepareWrappedText()` and `wrapPreparedTextToWidth()`, and the canonical preference-list/settings path now uses prepared rows and grapheme-aware width checks instead of recomputing string analysis from scratch. This gives long localized settings strings a more truthful layout foundation while borrowing the same “prepare once, layout cheaply” pattern we want to use more broadly.
- **Prepared text layout adoption in notification history** — the archived notification-history string renderer now prepares its title, metadata, message, and action fields before wrapping them, so the same reusable text-analysis seam now powers another review-heavy, localization-sensitive shell surface instead of living only inside preference rows.
- **Prepared render-entry reuse in the live notification stack** — the surface-native notification overlay path now prepares each card’s render entry once per pass and reuses it for viewport trimming, placement, and overflow-exit layout instead of rebuilding the same card geometry repeatedly. The stack behavior is unchanged, but the “prepare once, layout many” pattern now reaches the richer live shell overlays as well.
- **DL-006 inspector-panel rhythm proof** — Bijou now proves the inspector side of its design language through a canonical `inspector()` component in `@flyingrobots/bijou`, and DOGFOOD's variants pane now uses that surface instead of a bespoke detail box. The component makes the current selection more obvious than supporting copy, keeps compact titled sections calm, and lowers the same structure into pipe and accessible modes. The cycle is documented in [DL-006 — Prove Inspector Panel Rhythm](book/bijou-designs.pdf#page=1062), and the next follow-on is now tracked as [DL-007 — Promote Inspector Panel Block](method/graveyard/legacy-backlog/DL-007-promote-inspector-panel-block.md).
- **DL-007 inspector block promotion** — Bijou now promotes the inspector family into a real TUI block helper through `inspectorDrawer()` in `@flyingrobots/bijou-tui`. The helper composes shell-owned drawer behavior with canonical inspector content, uses a chrome-less inspector mode to avoid nested decorative borders, and is now proven in both the compact app-frame demo and the canonical release-workbench. The cycle is documented in [DL-007 — Promote Inspector Panel Block](book/bijou-designs.pdf#page=1067), and the next follow-on is now tracked as [DL-008 — Promote Guided Flow Block](book/bijou-designs.pdf#page=1599).
- **DL-005 guided-flow and explainability proof** — Bijou now proves the guided-flow side of its design language through a canonical `explainability()` component in `@flyingrobots/bijou`. The component marks AI visibly with `[AI]`, separates rationale, evidence, next action, and governance into calm sections, and lowers the same meaning into pipe and accessible modes instead of relying on visual chrome. The cycle is documented in [DL-005 — Prove Inspector and Guided Flow Rhythm](book/bijou-designs.pdf#page=1057), and the next follow-on is now tracked as [DL-006 — Prove Inspector Panel Rhythm](method/graveyard/legacy-backlog/DL-006-prove-inspector-panel-rhythm.md).
- **DL-004 drawer rhythm and notice-row proof** — Bijou now proves calmer shell review-surface rhythm in the notification center instead of rendering that drawer as one large wrapped text blob. The notification review path now has structured surface-native notice rows with inset primary/supporting copy, and the app-frame notification drawer composes live and archived sections with clearer spacing and hierarchy. The cycle is documented in [DL-004 — Prove Drawer Rhythm and Notice Rows](book/bijou-designs.pdf#page=1053), and the next follow-on is now tracked as [DL-005 — Prove Inspector and Guided Flow Rhythm](method/graveyard/legacy-backlog/DL-005-prove-inspector-and-guided-flow-rhythm.md).
- **DL-003 shared-surface pattern proof** — Bijou now proves its canonical selected-row treatment in shared TUI collection surfaces instead of only in preference lists and shell-local examples. `browsableListSurface()` and `commandPaletteSurface()` now use full-row background selection plus one-cell inset rhythm in the rich surface path, and the cycle is documented in [DL-003 — Prove Canonical Patterns in Shared Surfaces](book/bijou-designs.pdf#page=1048). The next follow-on is now tracked as [DL-004 — Prove Drawer Rhythm and Notice Rows](method/graveyard/legacy-backlog/DL-004-prove-drawer-rhythm-and-notice-rows.md).
- **DL-002 canonical patterns and blocks bridge** — Bijou’s design system now explicitly documents canonical selection, active-region, spacing, and overflow patterns in [Patterns](book/bijou-designs.pdf#page=401), and it now has a first-class [Blocks](book/bijou-designs.pdf#page=342) document that defines how reusable product-level assemblies should emerge from doctrine, patterns, and components. The cycle is documented in [DL-002 — Canonicalize Patterns and Blocks](book/bijou-designs.pdf#page=1043), and the next follow-on is now tracked as [DL-003 — Prove Canonical Patterns in Shared Surfaces](method/graveyard/legacy-backlog/DL-003-prove-canonical-patterns-in-shared-surfaces.md).
- **DL-001 design language doctrine capture** — Bijou now has a dedicated [DL — Design Language](https://github.com/flyingrobots/bijou/blob/1853ad902f6bf219326409e7f743a5a1d6517dbc/docs/legends/DL-design-language.md) legend and a first completed doctrine cycle in [DL-001 — Capture Design Language Doctrine](book/bijou-designs.pdf#page=1038). The doctrine layer now explicitly captures mouse posture, cognitive-load budgeting, accessibility’s semantic-shadow-model direction, localization’s catalog/reference/spreadsheet reality, `[AI]` explainability posture, and content guidance for both humans and agents. Notification-center polish is explicitly parked as [HT-001 — Notification Center Polish and Discoverability](book/bijou-designs.pdf#page=1692), and the first follow-on design-language bridge has since landed as [DL-002 — Canonicalize Patterns and Blocks](book/bijou-designs.pdf#page=1043).
- **LX-008 localized shell chrome and DOGFOOD proving surface** — `createFramedApp()` now accepts an i18n runtime and ships a canonical frame-shell catalog for command-palette, search, settings, help, quit, notification, and mode-label copy, while DOGFOOD now loads localized shell/docs catalogs for landing, onboarding, search, settings, and feedback copy. The cycle also proves one visible direction-aware shell behavior by resolving the settings drawer to logical `start` and the notification center to logical `end`, so RTL runtimes no longer leave every shell surface physically fixed. The cycle is documented in [LX-008 — Localize Shell Chrome and DOGFOOD](book/bijou-designs.pdf#page=1176), and the follow-on debt is now tracked as [LX-009 — Localize Shell Help, Notification, and Directional Surfaces](book/bijou-designs.pdf#page=1703).
- **LX-001 `bijou-i18n` runtime package** — Bijou now ships a dedicated `@flyingrobots/bijou-i18n` workspace package for in-memory localization runtime concerns: namespaced catalogs, locale and direction metadata, message lookup with source-locale fallback, generic non-string resource lookup, runtime-safe references, and default Intl-based formatting seams. The cycle is documented in [LX-001 — bijou-i18n Runtime Package](book/bijou-designs.pdf#page=1141), and the follow-on tooling half has since landed as [LX-002 — bijou-i18n Tools Package](book/bijou-designs.pdf#page=1147).
- **LX-002 `bijou-i18n-tools` package** — Bijou now ships a dedicated `@flyingrobots/bijou-i18n-tools` workspace package for localization workflow tooling: authoring catalogs, stable source hashing, automatic stale-translation detection, provider-neutral translation rows, row import/export, reference validation during compilation, runtime-catalog compilation, and pseudo-localization. The cycle is documented in [LX-002 — bijou-i18n Tools Package](book/bijou-designs.pdf#page=1147), and the exchange-layer follow-on has since landed as [LX-003 — Spreadsheet Adapters and Catalog Exchange Workflows](book/bijou-designs.pdf#page=1153).
- **LX-003 spreadsheet-friendly workbook and bundle exchange** — `@flyingrobots/bijou-i18n-tools` now ships a provider-neutral exchange layer on top of the LX-002 tooling core: typed value encoding/decoding, spreadsheet-friendly translation workbooks with string-cell-safe rows, serializable authoring-catalog bundles, workbook import back into translation rows, and bundle import back into authoring catalogs. The cycle is documented in [LX-003 — Spreadsheet Adapters and Catalog Exchange Workflows](book/bijou-designs.pdf#page=1153), and the first concrete adapters have since landed as [LX-004 — Provider Adapters for Workbook and Bundle Exchange](book/bijou-designs.pdf#page=1159).
- **LX-004 delimited sheet and JSON bundle adapters** — `@flyingrobots/bijou-i18n-tools` now ships the first concrete adapter layer on top of the LX-003 exchange seam: CSV and TSV serialization/parsing for `ExchangeSheet`, plus JSON serialization/parsing for `CatalogBundle`. The cycle is documented in [LX-004 — Provider Adapters for Workbook and Bundle Exchange](book/bijou-designs.pdf#page=1159), and the Node/filesystem follow-on has since landed as [LX-005 — Rich Spreadsheet and Filesystem Adapters](book/bijou-designs.pdf#page=1165).
- **LX-005 Node filesystem helpers for localization exchange** — Bijou now ships a dedicated `@flyingrobots/bijou-i18n-tools-node` workspace package on top of the LX-003/LX-004 exchange seam, with CSV/TSV sheet file helpers, JSON catalog bundle file helpers, workbook-directory read/write helpers with a versioned manifest, and extension-based format inference for `.csv`, `.tsv`, and `.json`. The cycle is documented in [LX-005 — Rich Spreadsheet and Filesystem Adapters](book/bijou-designs.pdf#page=1165), and the richer spreadsheet-provider follow-on has since landed as [LX-006 — XLSX Localization Adapters](book/bijou-designs.pdf#page=1171).
- **LX-006 XLSX workbook adapters for localization exchange** — Bijou now ships a dedicated `@flyingrobots/bijou-i18n-tools-xlsx` workspace package on top of the LX-003 workbook seam, with `ExchangeWorkbook` -> XLSX byte serialization, XLSX byte parsing back into `ExchangeWorkbook`, explicit translation-workbook header validation, and deterministic workbook sheet-order preservation. The cycle is documented in [LX-006 — XLSX Localization Adapters](book/bijou-designs.pdf#page=1171), and the service-backed follow-on is now parked as [LX-007 — Service-Oriented Localization Adapters](book/bijou-designs.pdf#page=1702).
- **Shell-owned notification center implementation** — `createFramedApp()` now ships a right-edge notification center driven by the existing notification archive/history substrate, with a standard `Shift+N` shell binding, independent scroll/filter ownership, footer-level notification cues, command-palette entry, and the framed notification lab migrated off its custom history modal onto that shared shell surface.
- **Settings activation feedback** — shell-owned settings rows can now provide feedback copy, and `createFramedApp()` raises a standard toast when a setting is activated so preference changes feel acknowledged instead of silent. DOGFOOD now uses that path for visible settings like `Show hints` and `Landing quality`.
- **Stable shell settings toast widths** — notification records can now carry an explicit width hint, and the shell settings-feedback path uses a fixed toast width so rapid settings changes stack with consistent card widths instead of visually stepping as the copy changes.
- **Truthful footer hints and richer settings rows** — DOGFOOD now treats the footer as the active control surface instead of rendering stale pane legends inside page content, the footer only advertises the currently relevant pane-level hints when `Show hints` is enabled, and the shared shell settings drawer now renders row descriptions so discoverability copy lives in the shell itself instead of in ad hoc app chrome.
- **Landing-quality controls and stronger settings affordances** — the DOGFOOD landing screen now lets users adjust landing quality directly with `↑` / `↓` before entering the docs and raises immediate feedback toasts when that setting changes, while the shared shell settings drawer now gives toggle rows checkbox-style `☐` / `☑` affordances, marks choice rows distinctly, and lets apps describe what the current option actually means.
- **Shared DOGFOOD landing theme preference** — landing-theme changes now persist into the docs route instead of stopping at the title screen, DOGFOOD surfaces now expose the active theme inside the app itself, and the shell-owned settings drawer now includes a `Landing theme` choice row alongside `Landing quality`.
- **Settings drawer spacing and focus readability** — the shared shell settings drawer now uses one-cell breathing room between section headers, rows, and descriptions, focused rows render with a real background treatment instead of just a leading chevron, DOGFOOD groups theme controls under `Appearance` instead of the landing-only section, and DOGFOOD pane gutters now inherit the selected theme instead of keeping a hardcoded-feeling accent edge.
- **Settings focus backgrounds now respect surface background tokens** — focused shell settings rows now fill with the theme surface background channel instead of mistakenly using the token foreground color as a background, which fixes the blown-out white selection block that showed up in some palettes.
- **Settings rows now reflow long values and shell footer cues use a single `notices` label** — when a settings value would collide with its label, the shell now drops the value onto its own line instead of truncating it awkwardly, DOGFOOD no longer repeats the active theme as a separate content caption, and archived notification counts now use the same `notices` footer label as live notifications instead of introducing a mysterious `Inbox` term.
- **Canonical preference-list design direction captured** — recorded the next shell/design-system move explicitly: the settings drawer should keep its shell-owned behavior but promote its polished row treatment into canonical Bijou preference-list componentry, with persistence still intentionally out of scope unless supplied through an explicit port/adapter later.
- **Canonical preference-list component family now powers shell settings** — Bijou now ships `preferenceRowSurface()`, `preferenceListSurface()`, and `resolvePreferenceRowLayout()` as standard componentry for toggle/choice/info/action preference rows, and the frame-owned settings drawer now renders through that canonical family instead of hand-drawing a bespoke shell-only row treatment.
- **Product doctrine expansion for humane TUI UX** — added a new doctrine layer above shell/component docs: [Bijou UX Doctrine](book/bijou-designs.pdf#page=134), [Accessibility and Assistive Modes](book/bijou-designs.pdf#page=153), [Localization and Bidirectionality](book/bijou-designs.pdf#page=224), [AI Explainability Standard](book/bijou-designs.pdf#page=159), and [Content Guide](book/bijou-designs.pdf#page=175). The roadmap now also tracks these as first-class DOGFOOD/design-system work, plus a later canonical blocks library once the doctrine and component vocabulary stabilize.
- **Legends/Cycles workflow adopted** — Bijou now plans through legend docs, backlog items, cycle design docs, explicit invariant docs, and cycle-owned tests under `tests/cycles/<cycle>/`. `docs/specs/` is now explicitly frozen as a legacy planning surface for new work, and the first i18n work now lives in cycle/backlog artifacts instead of the old spec layer: [LX-001 — bijou-i18n Runtime Package](book/bijou-designs.pdf#page=1141), [LX-002 — bijou-i18n Tools Package](book/bijou-designs.pdf#page=1147), [LX-003 — Spreadsheet Adapters and Catalog Exchange Workflows](book/bijou-designs.pdf#page=1153), [LX-004 — Provider Adapters for Workbook and Bundle Exchange](book/bijou-designs.pdf#page=1159), [LX-005 — Rich Spreadsheet and Filesystem Adapters](book/bijou-designs.pdf#page=1165), [LX-006 — XLSX Localization Adapters](book/bijou-designs.pdf#page=1171), and [LX-007 — Service-Oriented Localization Adapters](book/bijou-designs.pdf#page=1702).
- **DOGFOOD is now the release-facing smoke contract** — the workspace now ships `smoke:dogfood`, `smoke:dogfood:landing`, and `smoke:dogfood:docs`, driven through the deterministic `examples/docs/capture-main.ts` witness path instead of treating the broad `examples/` tree as the public smoke surface.
- **Release-grade DOGFOOD smoke now skips redundant rebuilds** — CI, release readiness, release dry runs, and publish verification now call `smoke:dogfood -- --skip-build` after their earlier workspace build step, so the release smoke path stops paying for the same full `tsc -b` pass twice.
- **Parallelized DOGFOOD smoke lanes for CI/release workflows** — the repo's release-facing smoke fanout now runs separate `landing` and `docs` DOGFOOD journeys in parallel matrix jobs instead of monolithically walking the old examples-first lanes.
- **Deferred smoke-speed follow-up note** — captured the remaining “if still too slow” ideas in the roadmap so we can return to humane-shell/product work without losing the next smoke-pipeline options: artifact sharing across jobs, finer sharding of the static-tty lane, and more aggressive separation between local and release-grade smoke coverage.
- **Shell-owned quit policy** — interactive shell surfaces now share one request-quit contract. `createFramedApp()` routes `Esc`, `q`, and `Ctrl+C` through a common quit-confirm policy, settings no longer treat `Esc` as a special close-only escape hatch, command/search palettes can be toggled closed with their own open keys, and DOGFOOD landing now uses the same confirm-on-quit contract instead of bypassing the shell with a direct `quit()` call. Pipe mode still exits immediately.
- **DOGFOOD component search now owns `/`** — the frame shell now distinguishes page-scoped search from the generic command palette, so DOGFOOD opens a `Search components` surface on `/` while `Ctrl+P` and `:` remain the standard shell command palette. Component entries now live in the search path instead of being mixed into the generic palette, which makes the footer/help text truthful again and makes component lookup feel like search instead of command execution.
- **Adaptive DOGFOOD landing renderer** — the docs title screen now uses quality tiers based on terminal area, quantizes animation frames on larger screens, caches rendered landing frames across small pulses, and evaluates the background wave shader in tiles instead of brute-forcing the highest-detail treatment everywhere. On this machine, the refreshed renderer baseline dropped the tracked landing scenarios from `2.221` to `1.499 ms/frame` at `220x58` (`-32.5%`) and from `3.322` to `0.467 ms/frame` at `271x71` (`-85.9%`); an ad hoc `400x120` benchmark dropped from `7.256` to `0.448 ms/frame` for render and from `8.175` to `0.974 ms/frame` for render+diff.
- **Diff-loop equality fast path** — `renderDiff(...)` now inlines its hot cell/style equality checks instead of routing every comparison through `isSameCell()` / `isSameStyle()` function calls in the tight loop. In targeted renderer benchmarks on this machine, that cut `DOGFOOD` landing render+diff from `2.441 ms/frame` to `2.227 ms/frame` at `220x58` (`-8.8%`) and from `3.801 ms/frame` to `3.359 ms/frame` at `271x71` (`-11.6%`), while also slightly improving the synthetic styled-diff scenario (`0.517 ms/frame` to `0.510 ms/frame`, `-1.4%`).
- **Runtime no-op rerender elision** — the interactive runtime now skips terminal rerenders when `update()` returns the same model reference and the viewport has not changed, so idle pulse traffic and no-op key handling stop repainting the whole frame unnecessarily while resize events still force a redraw.
- **Runtime idle benchmark coverage** — the renderer benchmark harness now includes a real interactive runtime scenario for no-op pulse traffic, driven through the live runtime and mock clock instead of inferring this path from DOGFOOD alone. On this machine, the current baseline shows the measured idle pulse window at roughly `0.002 ms/frame` with `0 writes`, which gives us a concrete regression gate for the new runtime rerender skip.
- **Direct-paint frame-shell body composition** — the common `createFramedApp()` render path now paints the active page body directly into the reusable root frame surface instead of allocating a separate body surface and blitting it afterward, and maximized panes now use the existing `focusAreaSurfaceInto(...)` path instead of allocating a dedicated pane surface first. In isolated local probes on this machine, that cut the DOGFOOD docs-explorer render path from `1.833 ms/frame` to `1.346 ms/frame` (`-26.6%`) and the synthetic frame-composition path from `1.173 ms/frame` to `0.937 ms/frame` (`-20.1%`).
- **In-place frame-shell composition** — `createFramedApp()` now reuses a per-app root frame surface instead of allocating a brand-new full-screen surface every render, and the overlay compositor can now paint/dim directly into an existing target without cloning first. Against the previous checked-in baseline on this machine, this cut the DOGFOOD docs-explorer render path from `2.838 ms/frame` to `1.824 ms/frame` (`-35.7%`) while leaving the landing-path scenarios effectively flat.
- **Low-allocation renderer Stage 1/2/3 (in progress)** — the interactive runtime now reuses front/back framebuffers instead of allocating and cloning a full-screen target surface every render, the core diff path now walks `surface.cells` directly instead of allocating masked cell copies through `get()` inside the hot loop, skips style-wrapping for plain unstyled batches, and avoids extra mid-frame flush churn, `Surface` clear/write operations now mutate existing cell objects in place instead of replacing them, layout-view normalization now paints directly into its final target surface instead of allocating an intermediate content surface first, `normalizeViewOutputInto(...)` can now paint into reusable scratch surfaces for layout and one-shot frame-shell measurement paths, and the Node style adapter now caches resolved chalk style chains so repeated style runs stop rebuilding identical ANSI pipelines. Against the checked-in renderer baseline on this machine, the current source-backed medians are materially better across the board, including representative wins around `220x58` render (`-41.6%`), `220x58` render+diff (`-45.7%`), `271x71` render (`-40.5%`), `271x71` render+diff (`-40.3%`), and synthetic layout normalization (`-70.3%`).
- **DOGFOOD landing refresh-rate readout** — the animated title screen now computes a live FPS value from the landing pulse cadence and displays it in the upper-left corner alongside the active landing performance tier, and the DOGFOOD settings drawer now exposes an `Auto / Quality / Balanced / Performance` landing-quality preference that feeds that indicator directly.
- **The Humane Shell strategy** — added a dedicated shell design note that treats the title screen, header, footer, search, help, settings, quit semantics, notifications, and confirmation flows as one coherent human-facing product surface instead of a pile of local shell features. DOGFOOD is now explicitly the proving surface for that direction.
- **Footer-first shell cleanup** — the standard framed-app status/help strip now renders as a footer instead of a second top-chrome row, so page content starts directly beneath the header while operational shell cues stay in the bottom lane. DOGFOOD also now renders its landing FPS/mode telemetry in the footer center beside the quit hint and version instead of floating that information inside the title art.
- **DOGFOOD title-screen render-path optimization** — the landing screen now precompiles theme color ramps, caches static text surfaces, precomputes background density rows, paints the animated background directly into the final frame instead of allocating a separate fullscreen background surface, and paints the cropped BIJOU logo directly instead of constructing intermediate masked/cropped logo surfaces, cutting the current source-backed local benchmark to roughly `1.96 ms/frame` for render and `2.26 ms/frame` for render+diff at `220x58` before terminal paint overhead.
- **Renderer benchmark harness** — the repo now ships reproducible renderer benchmarks plus comparison/guard commands, with a checked-in local-machine baseline snapshot and a source-backed benchmark runner that measures the live renderer implementation instead of accidentally drifting through stale package build output. The harness now covers not just DOGFOOD landing render/diff, but also DOGFOOD docs-explorer render, synthetic surface paint, synthetic layout normalization, and synthetic styled diff emission so renderer work can be profiled below the demo layer too.
- **Direct-paint frame-shell composition** — `renderFrameNode(...)` now paints split and grid descendants directly into a shared root target surface instead of allocating full intermediate container surfaces for every frame-layout node, and the benchmark harness now includes a dedicated synthetic frame-composition scenario to track that shell path explicitly. Against the pre-refresh baseline on this machine, the direct-paint refactor improved shared renderer scenarios by roughly `-6.8%` to `-12.0%`, including the DOGFOOD docs-explorer render path (`3.769 ms/frame` vs `4.283 ms/frame`, `-12.0%`).
- **Direct-paint pane chrome in the frame shell** — the frame renderer now paints focus-area chrome directly into the shared frame target instead of allocating a fresh pane surface for each visible pane, and the same direct-paint path is now available in `focusAreaSurfaceInto(...)`. Against the previous checked-in baseline on this machine, this cut the DOGFOOD docs-explorer render path from `3.747 ms/frame` to `2.838 ms/frame` (`-24.3%`) and the synthetic frame-composition scenario from `1.955 ms/frame` to `1.176 ms/frame` (`-39.8%`).
- **Frame-shell pane normalization reuse** — `framePaneOutputToSurface(...)` now supports reusable scratch surfaces and the standard frame shell uses that path for pane rendering and focused-pane scroll measurement, with the new DOGFOOD docs-explorer benchmark showing a representative median improvement from `4.283 ms/frame` to `4.025 ms/frame` (`-6.0%`) on this machine.
- **DOGFOOD onboarding and workspace polish** — the docs explorer now keeps a one-cell gutter around and between the three main columns, reduces the top status strip to a short shell cue instead of a spilled keymap, and turns the empty center lane into a real Bijou introduction plus “how to use these docs” guide instead of a bare placeholder.
- **DOGFOOD shell discoverability pass** — the docs explorer now advertises `/ Search` and `F2 Settings` in the standard frame help strip, opens shell search directly with `/`, exposes settings through `F2`, and keeps the empty-state guide aligned with those shell-level affordances instead of pointing users at hidden control chords.
- **Focused-pane input ownership in `createFramedApp()`** — framed pages can now declare pane-scoped input areas with local keymaps, help sources, and optional mouse mapping, and the shell routes focused-pane input ahead of page/global fallback so inactive panes stop responding while DOGFOOD’s family and variant lanes behave like real focused workspaces.
- **Shell-owned settings drawer in `createFramedApp()`** — framed apps can now expose a standard left-edge settings drawer via structured sections and rows, with shell-level `Ctrl+,` / command-palette entry points, independent drawer scrolling, mouse-safe input ownership, and DOGFOOD as the first proving surface through a visible `Show hints` preference.
- **Animated DOGFOOD title screen** — the docs landing page now renders as an animated shader composition built from `assets/bijou.txt`, `assets/background.txt`, and responsive FlyingRobots wordmark assets, replacing the old landing-page copy, stats, and CTA chrome with a sparse title treatment, centered `Press [Enter]` prompt, copyright line, and landing-theme switching via `1-5` and `←` / `→`.
- **Command-palette component search in DOGFOOD** — the docs explorer now exposes the standard frame command palette (`ctrl+p` / `:`) with one entry per component story, so users can search by component name or family and jump directly into the selected docs surface instead of walking the accordion tree first.
- **DOGFOOD docs layout pass** — the landing hero now uses a masked shader treatment derived from `bijou.txt`, the docs explorer now uses symmetric side rails inside the standard frame shell, and the family lane renders as an accordion-style navigation surface instead of a plain chevron list.
- **Landing-first DOGFOOD docs shell** — the docs preview now opens on a dedicated hero screen using the tracked `bijou.txt` art asset, then enters a three-lane explorer with component families on the left, selected-component docs and live preview in the center, and variants on the right.
- **DOGFOOD docs preview** — added a first story-driven docs slice in `examples/docs`, plus a reusable `ComponentStory` v0 examples substrate that can render structured docs and live previews for `alert()`, `modal()`, and `viewportSurface()` with profile switching.
- **Notification history center** — `@flyingrobots/bijou-tui` now exposes `renderNotificationHistory()` / `countNotificationHistory()`, and the framed notification lab can open a scrollable history modal from the command palette or `Shift+H`, with filter cycling and archived actionable/error review.
- **Shared TUI design-language defaults** — `@flyingrobots/bijou-tui` now centralizes compact-viewport detection plus overlay/notification inset defaults, so modals, toasts, and the notification lab share one cell-based spacing policy instead of drifting on local magic numbers.
- **Pointer policy + shell mouse routing** — `@flyingrobots/bijou-tui` now documents keyboard-first mouse policy, lets framed apps route click interactions through shell tabs and notification stacks, exposes notification hit-testing helpers, and enables the notification demo to run in real mouse mode.
- **Surface-native flex and viewport APIs** — `@flyingrobots/bijou-tui` now ships `flexSurface()` and `viewportSurface()`, so apps can keep layout and scrolling on the structured `Surface` path instead of flattening rich content into multiline strings at the composition boundary.
- **Structured overlay content** — `@flyingrobots/bijou-tui` now lets `modal()`, `drawer()`, and `tooltip()` accept either plain strings or structured `Surface` content, so rich overlay rows and embedded component surfaces can stay structured through the overlay renderer instead of being flattened first.
- **Surface-native stack and placement APIs** — `@flyingrobots/bijou-tui` now ships `placeSurface()` alongside `vstackSurface()` / `hstackSurface()`, giving the layout family a complete structured composition path for rich TUI views instead of forcing callers back through string-first stack/placement helpers.
- **Surface-native pager and focus-area panes** — `@flyingrobots/bijou-tui` now ships `pagerSurface()` and `createPagerStateForSurface()`, rounding out the existing `focusAreaSurface()` path so scrollable panes with status or focus chrome can stay on the `Surface` path instead of dropping through text-first viewport helpers.
- **Normalized transition shader override API** — `@flyingrobots/bijou-tui` transition shaders now expose `overrideChar`, `overrideCell`, and `overrideRole` instead of the old text-era `char` / `charRole` naming, keeping the public contract aligned with the surface-native renderer and combinator semantics.
- **Surface-native workspace layout APIs** — `@flyingrobots/bijou-tui` now exposes `splitPaneSurface()` and `gridSurface()`, so resizable two-pane layouts and named-area grids can stay on the structured `Surface` path instead of flattening pane content into strings first.
- **Workspace layout docs now teach the structured path** — the TUI README, GUIDE, design-system family docs, and the `split-pane` / `grid-layout` demos now lead with `splitPaneSurface()` and `gridSurface()` for rich TUI composition, while leaving `splitPane()` / `grid()` as explicit text-lowering helpers.
- **Viewport now teaches masking, not just text scrolling** — the design-system docs, TUI README/GUIDE, examples index, and viewport demo now describe `viewportSurface()` as the masking primitive layered over existing structured content, with `viewport()` reframed as the explicit text-lowering path.
- **Viewport now accepts layout-backed content** — `viewportSurface()` and `createScrollStateForContent()` now work with strings, `Surface`s, and `LayoutNode`s, so bounded overflow scrolling can wrap richer components without ad hoc flattening first.
- **Surface-native shell utilities** — `@flyingrobots/bijou-tui` now ships `statusBarSurface()`, `helpViewSurface()`, `helpShortSurface()`, and `helpForSurface()`, so shell rails and grouped keybinding help can stay on the structured `Surface` path instead of being flattened into strings first.
- **Viewport-backed collection blocks** — `@flyingrobots/bijou-tui` now ships `browsableListSurface()`, `filePickerSurface()`, and `commandPaletteSurface()`, so these collection/search primitives use the shared `viewportSurface()` mask instead of each carrying bespoke visible-window slicing logic.
- **Surface-native navigable table** — `@flyingrobots/bijou-tui` now ships `navigableTableSurface()`, keeping keyboard-owned table inspection on the structured `Surface` path while preserving row-aware scroll semantics so wrapped comparison rows stay honest instead of being line-clipped through a generic viewport mask.
- **Example bridge burn-down in core demos** — the `badge`, `pipe`, and `theme` examples now compose badge/status rows as structured `Surface` content and only lower once at the outer text endpoint, leaving the showcase badge preview as the only intentional `surfaceToString(badge(...))` teaching site.
- **Surface-native showcase preview contract** — the showcase component explorer now accepts either string or `Surface` previews per entry and lowers once per mode panel, so rich component demos like `badge()` can stay structured all the way through the preview path.

### 📝 Documentation

- **WF-005 i18n publish-surface closure** — the release docs, workflow signposts, and repo-native release guide now treat the four i18n packages as part of the `4.1.0` automated release path, and the publish / release-dry-run workflows now pack and dry-run all nine public workspace packages instead of only the older five-package matrix.
- **XLSX dependency guidance clarification** — the `@flyingrobots/bijou-i18n-tools-xlsx` README now time-bounds the security note for the stale npm `xlsx` package and points maintainers at the official SheetJS Node installation guidance for the supported CDN tarball workflow.
- **Shell quit-policy spec** — added a dedicated shell quit-policy spec that pins down request-quit semantics across framed apps and DOGFOOD landing, including the text-entry exception for printable keys like `q` inside search surfaces.
- **Low-allocation renderer design pass** — added a dedicated strategy note for moving the runtime toward reusable framebuffers and a low-garbage hot render loop, explicitly separating short-term buffer reuse and direct-cell diffing from the longer-term question of a dedicated internal mutable framebuffer.
- **FTUI onboarding primitives added to the roadmap** — the post-v4 backlog now explicitly tracks first-time-user-experience components for guided tutorials, spotlight popovers, input-teaching modal flows, and stepper-style onboarding UX that can run inside framed Bijou apps.
- **Shell-owned settings drawer design pass** — added a dedicated post-v4 shell strategy note and spec for a standard left-edge settings drawer in `createFramedApp()`, covering declarative settings sections/rows, iOS-style scrolling preference lists, command-palette entry points, mouse support, and DOGFOOD as the first proving surface.
- **Focus Owns Input design pass** — added a dedicated post-v4 shell strategy note and spec for pane-scoped input ownership in `createFramedApp()`, framing the next loop as tests-first work on active-pane key/mouse routing instead of a docs-only workaround.
- **Docs preview usability pass** — the DOGFOOD preview now enables mouse mode, keeps story navigation on arrow keys instead of colliding with shell scroll keys, surfaces explicit docs-pane scroll hints, and uses a paged frame-help overlay so long keyboard help remains navigable instead of silently overflowing.
- **DOGFOOD validation slice** — the DOGFOOD strategy doc now points to the first shipped validation surface in `examples/docs`, so the post-v4 docs milestone is grounded in a real story-driven example instead of only a strategy narrative.
- **ComponentStory v0 design** — added a dedicated design note and formal story-protocol spec that define the first structured story contract for DOGFOOD, including migration from showcase `ComponentEntry`, v0 field shape, scope boundaries, and the recommended first story set.
- **DOGFOOD strategy doc** — added a dedicated strategy document for the first post-v4 milestone, reframing the docs/story platform work around primary users, jobs to be done, principles, and a recommended first slice instead of treating it as an abstract feature bucket.
- **Post-v4 roadmap triage** — the roadmap now reflects `v4.0.0` as a shipped release, moves the pure-surface release work into the completed archive, and reorganizes active backlog into post-v4 priorities: story-first docs, replay/debug tooling, platform hardening, runtime/design-system expansion, and long-range ecosystem bets.
- **Design-system docs foundation** — added a new `docs/design-system/` section covering foundations, interaction/pattern policy, component families, and data-visualization guidance, plus linked that guidance from the root and package README entry points.
- **Component-family graceful lowering coverage** — the component-family design-system guide now documents graceful lowering and related-family guidance across the shipped semantic families, so the docs more honestly match the documentation standard they claim to enforce.
- **Overlay doctrine and surface-native examples** — the design-system pattern docs, family docs, package README, and TUI guide now give sharper overlay/interruption guidance and lead with `compositeSurface(...)` for modal/toast composition instead of teaching the string-first overlay path as the default.
- **Shell and workspace doctrine** — the design-system and `@flyingrobots/bijou-tui` docs now more explicitly distinguish shell chrome from page content, clarify when to use `createFramedApp()`, `splitPane()`, and `grid()`, and tighten the content guidance for tabs, status rails, and workspace regions.
- **Design-system docs completeness gate** — the component-family guide now includes `Content guidance` for every shipped family, and the repo now ships a `docs:design-system:preflight` script that fails when required family-doc sections or lowering modes are missing.
- **Surface-first shader authoring docs** — the `@flyingrobots/bijou-tui` README, GUIDE, migration guide, and transitions example docs now document the normalized transition shader override contract and show surface-first custom shader authoring for v4.
- **Surface-first badge and theme examples** — the `badge()` and theme example docs now show structured surface composition with one explicit lowering step at the outer `console.log(...)` boundary instead of teaching per-badge string bridging.
- **Showcase preview docs** — added a dedicated showcase README and linked it from the examples index so the structured preview contract is documented instead of being implied by code.
- **Component-family decision guidance** — public package READMEs and example docs now explain when to choose `alert()` versus `toast()` versus the notification system, and when to choose `table()` / `tableSurface()` versus `navigableTable()`, instead of presenting those families as unrelated exports.
- **Pure-V4 migration naming guidance** — the V4 migration guide now calls out the canonical surface stack/composition names (`boxSurface()`, `vstackSurface()`, `hstackSurface()`) and explicitly drops the old transition-era `*V3` aliases.
- **Release-facing licensing and README cleanup** — the root README now focuses on shipped `4.0.0` behavior and moves future-facing platform/tooling ideas into a roadmap section, and the published package metadata now switches from MIT to Apache-2.0.
- **Example helper naming cleanup** — the shared example surface helpers now live in `examples/_shared/example-surfaces.ts`, replacing both the transition-era `examples/_shared/v3.ts` path and the separate `surface-bridge.ts` helper so the example fleet stops teaching V3-branded or one-off bridge module names while the repo moves toward V4-only guidance.
- **Overlay example surface-first migration** — the `toast`, `modal`, `drawer`, and `tooltip` demos now build background/help content as `Surface` values and compose overlays with `compositeSurface(...)`, so the examples finally teach the same surface-native overlay path the TUI docs now recommend.
- **Roadmap reconciliation** — `ROADMAP.md` now lists only unfinished work, completed v4 branch slices moved into `COMPLETED.md`, and the remaining backlog is regrouped into publish, hardening, design-system, and ecosystem milestones instead of living as one mixed table of active and already-finished rows.
- **Shell-utility documentation completion** — the design-system family guide now treats app-shell hints and keybinding help as first-class families, the package docs teach `statusBarSurface()` and the `help*Surface()` companions as the structured shell path, and the `status-bar` example now has dedicated README coverage instead of being undocumented.
- **Prompt example output cleanup** — the `select`, `input`, `confirm`, `filter`, and `multiselect` demos now report their result state in plain text instead of decorating prompt outcomes with badge bridges, keeping those examples focused on prompt patterns rather than unrelated component styling.
- **Runtime helper example cleanup** — the `chat`, `mouse`, `print-key`, and `composable` demos no longer teach badge-string bridges in their runtime views; event inspectors now compose modifier pills as surfaces, while string-first layout demos use plain semantic labels instead of reparsing badge output.
- **Shared showcase and canary bridge cleanup** — the canonical workbench, showcase detail views, transitions demo, and core static canary now avoid badge-string bridge residue where the badge component was not the thing being demonstrated, leaving the remaining bridges concentrated in actual badge-focused previews and a few string-first layout demos.
- **Overlay and shell docs pass** — the design-system guides, `@flyingrobots/bijou-tui` docs, examples index, and overlay/shell example READMEs now agree on the overlay escalation ladder, shell role split, and current surface-native APIs, and the missing `drawer`, `tooltip`, and `app-frame` example docs are now first-class pages instead of gaps.
- **Selection and status docs pass** — the design-system patterns, component-family docs, core/package guides, and the `select`, `filter`, `multiselect`, `confirm`, `command-palette`, `alert`, and `notifications` example docs now more clearly distinguish value-picking prompts from action discovery and sharpen the status-escalation ladder around `note()`, `alert()`, `toast()`, and notifications.
- **Hierarchy, timeline, and pointer docs pass** — the design-system and package docs now draw sharper lines between hierarchy, chronology, and dependency views, and the `tree`, `timeline`, and `mouse` example docs now explicitly teach passive hierarchy, temporal/audit usage, and keyboard-first mouse enhancement instead of acting like raw catalog stubs.

### 🐛 Fixes

- **DOGFOOD entrypoint now runs against the live local shell/runtime** — the docs example entrypoint now imports the local Node/TUI sources and awaits `run(...)`, so title-screen quit behavior and terminal cleanup stay aligned with current repo code instead of depending on whatever packaged build output happened to be on disk.
- **Landing hero whitespace now preserves the page background** — the DOGFOOD landing page now treats plain whitespace in the gradient hero and free-floating copy as transparent, so the tracked `bijou.txt` art floats over the page shader instead of wiping it into a black rectangle.
- **Whitespace-first wrapping for shared text flow** — `wrapToWidth()` now prefers breaking at whitespace boundaries before falling back to hard wraps, so text-bearing components using the default wrap path behave more like readable prose instead of splitting words whenever a line reaches the edge.
- **Framed-shell quit confirmation and DOGFOOD landing footer** — `createFramedApp()` now reserves normal-mode `q` / `Esc` for a quit-confirm modal in TUI shells while pipe mode still quits immediately, and the DOGFOOD landing screen now exposes that behavior clearly with a reserved last-line footer plus the live Bijou version string.
- **Docs preview overflow cleanup** — the first DOGFOOD docs slice now keeps the story list compact and renders story metadata as separate lines, so the preview stops teaching clipped sidebar prose and over-dense one-line metadata blocks.
- **Frame-modal mouse shielding** — `createFramedApp()` now consumes all mouse input while frame help or the command palette is open, so wheel, move, and non-left-click events can no longer leak through to the hidden page beneath an exclusive frame overlay.
- **Wide-glyph overlay sizing** — the surface-native overlay path and the core ANSI/plain string-to-surface bridges now preserve double-width graphemes as two terminal columns, so modal, toast, drawer, and tooltip boxes stay correctly sized and centered for CJK and emoji content.
- **Viewport layout masking now re-roots local layout content** — `viewportSurface()` and `createScrollStateForContent()` now normalize non-zero-origin `LayoutNode` inputs before measuring and painting, so scroll masks treat structured content as local viewport content instead of preserving upstream absolute offsets as blank padding.
- **Runtime layout views now re-root local content too** — `normalizeViewOutput()`, the interactive runtime pipeline, and framed pane surface normalization now localize non-zero-origin `LayoutNode` roots before painting, so top-level runtime views and pane renderers no longer inherit stray absolute offsets from upstream layout trees.
- **Frame-managed runtime notifications now document dismiss-only mouse semantics** — the frame shell no longer carries a misleading dead mouse-action branch for runtime notifications, and the app-frame regressions now lock the actual contract: runtime notifications expose dismiss/body hits only and dismiss clicks enter the exit phase through the shell-managed tick loop.
- **Design-system docs preflight claims now match the real gate** — the design-system README now explicitly describes the current docs preflight as a structural family-guide check, instead of implying that CI can already prove semantic completeness across every touched package/example doc.
- **GitHub Actions runtime compatibility** — CI, publish, and release dry-run workflows now use `actions/checkout@v6` and `actions/setup-node@v6`, clearing the Node 20 action-runtime deprecation warning path before GitHub flips the default to Node 24.
- **Example badge-bridge burn-down (batch 1)** — several line-oriented runtime demos (`package-manager`, `spinner`, `progress-*`, `spring`, and `timeline-anim`) now compose badges and rows as `Surface` values via shared example helpers instead of round-tripping through `surfaceToString(badge(...))`.
- **Framed-shell pure-V4 boundary enforcement** — `createFramedApp()` now fails explicitly when a pane renderer returns a raw string instead of a `Surface` or `LayoutNode`, and the canonical workbench, showcase, and transitions demos now cross that boundary with explicit ANSI-to-surface bridges instead of relying on accidental runtime fallthrough.
- **Surface-native framed pane scrolling** — the framed shell now keeps pane rendering on the `Surface` path while applying focus gutters and scroll bounds, so pane views are no longer converted back into strings before focus-area rendering and scroll math run.
- **Surface-native frame shell body composition** — `createFramedApp()` now composes page bodies from rendered pane `Surface`s instead of stitching pane text back together first, so split/grid/maximized page content stays on the surface path all the way through shell composition and only transition shaders still drop to the text-grid bridge they require.
- **Surface-native transition shaders** — page transitions now blend rendered `Surface` cells directly instead of tokenizing styled strings into text grids first, so shader overrides can carry real cell styling and the framed shell no longer has to stringify pane surfaces just to animate between pages.
- **Surface-native shell chrome** — framed-app header and help lines now resolve BCSS text styling straight into full-width `Surface` rows, so shell chrome backgrounds and modifiers no longer depend on emitting styled strings and reparsing them into cells.
- **Surface-backed overlay family** — `modal()`, `toast()`, `drawer()`, and `tooltip()` now all return an explicit `surface` alongside their string content, and the overlay module now exposes `compositeSurface(...)` so overlay composition can stay on the `Surface` path instead of forcing ANSI-string splicing first.
- **Surface-native overlay constructors** — the overlay family now constructs `Surface` objects directly and derives `content` from that surface only as an explicit lowering path, so modal, toast, drawer, and tooltip rendering no longer depends on building full ANSI strings and reparsing them internally.
- **Notification history filtering and modal safety** — actionable archived notifications are now filtered by variant instead of custom action payload presence, the notification history center blocks background notification shortcuts while open, and the demo initializes framed shell dimensions from the injected runtime so the compact-terminal history modal clamps and wraps correctly.
- **Release dry-run artifact action compatibility** — the release dry-run workflow now uses `actions/upload-artifact@v7`, matching the current Node 24-compatible action runtime.
- **Surface-native layout example migration** — the `chat`, `composable`, `split-editors`, and `flex-layout` demos now use `flexSurface()` / `viewportSurface()` instead of string-first layout boundaries, and the shared example surface helpers now call the stack helpers with their actual surface-native signatures.
- **Structured overlay example migration** — the `modal`, `drawer`, and `tooltip` demos now pass structured `Surface` content into the overlay family, and the public overlay docs now document structured content as the preferred path when rich TUI layout matters inside an interruption layer.
- **Workspace layout doctrine update** — the layout-family docs and public TUI guides now explicitly treat `vstackSurface()` / `hstackSurface()` / `placeSurface()` as the canonical rich-TUI composition path and frame `vstack()` / `hstack()` / `place()` as explicit text-composition or lowering tools.
- **Scrollable pane doctrine update** — the design-system family guide now has a dedicated `pager()` / `focusArea()` family, and the package/example docs now teach `pagerSurface()` and `focusAreaSurface()` as the canonical rich-TUI path while leaving the string renderers as explicit lowering helpers.
- **Viewport-backed collection docs** — the design-system guide, package docs, example index, and the browsable-list/file-picker/command-palette example docs now teach the surface-native collection path explicitly and narrow viewport-scroll unification to the remaining row-aware `navigableTable()` case.
- **Navigable table doctrine update** — the design-system family docs, package README/GUIDE, and navigable-table example docs now teach `navigableTableSurface()` as the structured path and explicitly call out why table inspection keeps row-aware scrolling instead of pretending generic viewport masking is always the right abstraction.
- **Data and browsing docs depth pass** — the design-system patterns and component-family guides now give sharper “choose this over that” guidance for tables, browsable lists, file pickers, command palettes, and viewport masking, including the explicit rule that row-aware table inspection is not the same thing as generic line-clipped scrolling.
- **Wayfinding, note, and shader docs depth pass** — the design-system guides, package docs, examples index, and example READMEs now add first-class `note()` coverage, sharper `breadcrumb()` / `paginator()` / `stepper()` scenario guidance, and clearer doctrine for `canvas()`, shader effects, and animated timeline usage.
- **Containment, markdown, and DAG docs depth pass** — the design-system guides, package docs, and example pages now add a first-class `markdown()` family entry, deeper `box()` / `headerBox()` scenario guidance, and sharper rules for when to use passive DAGs, sliced DAGs, DAG metrics, or `dagPane()` inspection.
- **Loading, link, and expressive-brand docs depth pass** — the design-system guides, package docs, examples index, and example pages now add first-class `skeleton()`, `hyperlink()`, `loadRandomLogo()`, and `gradientText()` guidance, including loading honesty, trusted-link fallback behavior, and boundaries for expressive branding versus routine application chrome.
- **Shortcut, progress, and custom-primitive docs depth pass** — the design-system guides, package docs, examples index, and example pages now add first-class `kbd()`, `progressBar()` / `spinnerFrame()`, and `renderByMode()` guidance, including inline-versus-shell shortcut rules, determinate-versus-indeterminate progress choices, and honest app-authored mode-aware primitives.

## [4.0.0] - 2026-03-22

### ✨ Features

- **Pure-surface interactive runtime release** — `@flyingrobots/bijou-tui`
  made `Surface | LayoutNode` the public view contract and moved framed
  shells, overlays, transitions, viewport helpers, and most high-value
  runtime/layout paths onto the surface path instead of implicit string
  fallback.
- **String-first toolkit still supported** — Bijou kept prompt-driven
  CLI and output helpers honest for string-first flows instead of
  pretending the whole toolkit had to become surface-only.
- **Release hardening for the v4 line** — deterministic tests, example
  smoke coverage, scaffold canaries, and release-readiness checks
  shipped as part of the release.

## [3.1.0] - 2026-03-18

### ✨ Features

- **Stacked notification overlays** — `@flyingrobots/bijou-tui` now ships a reusable notification stack with actionable, inline, and toast variants; configurable placement/duration/action payloads; stacked screen-edge rendering; and animated enter/exit transitions, plus a new framed `examples/notifications` lab for interactive evaluation.
- **Surface-first companion primitives** — added `boxSurface()`, `headerBoxSurface()`, `separatorSurface()`, `alertSurface()`, and `tableSurface()` so V3 apps can keep common layout/status composition on the `Surface` path instead of dropping back through explicit string bridges.
- **Deterministic clock port and test adapter** — `BijouContext` now supports a shared `clock` port, and the test adapters now ship `mockClock()` so runtime code and component tests can fake wall-clock time without reaching for Node globals.
- **Idle-aware scripted driver controls** — `runScript()` now supports configurable pulse frequency, and the TUI event bus exposes explicit command-idle tracking so deterministic tests can wait for real command completion instead of sprinkling `setTimeout(...)` heuristics.

### 🐛 Fixes

- **Notification stack rendering and routing** — notification overlays now preserve full-card background fill, dismissed notifications use a longer visible exit phase, placement changes relocate and re-enter the active stack instead of leaving it visually stuck, overflowed notifications animate through a dedicated exit lane before they are archived, and framed apps can auto-route runtime warnings/errors into toast notifications while still writing to stderr.
- **Scaffold canary PTY shutdown race** — the PTY driver now treats queued late input/resize steps as no-ops once the child exits, preventing traceback noise from masking the actual canary failure.
- **PR status helper edge cases** — canceled checks now fail the review-status exit code, nullable review authors fall back safely, and the release dry-run workflow labels its lint step accurately.
- **Release dry-run peer pin validation** — the dry-run metadata gate now checks internal `peerDependencies` as well, so it matches the lock-step validation performed by the real publish workflow.
- **Packed scaffold bin test stability** — the packed `create-bijou-tui-app` bin-shim test now disables npm audit/fund/script overhead and uses explicit subprocess timeouts so it stays reliable under full-suite load.
- **Shared release validation script** — publish and dry-run workflows now use one repo script for tag parsing, lock-step package version checks, and internal dependency pin validation, with a matching local `npm run release:preflight` command.
- **Release preflight metadata and semver validation** — local `npm run release:preflight` now emits the derived `version` / `notes_tag` metadata, derives `--current-version` from discovered workspace manifests instead of assuming `packages/bijou`, and rejects leading-zero semver identifiers before npm can reject them later.
- **Packed scaffolder CLI execution path** — packaged `create-bijou-tui-app` verification now asserts the installed npm bin shim exists and invokes that installed shim directly after tarball install, keeping the packaged-path guarantee without paying for an extra `npm exec` hop.
- **PR merge-readiness tooling** — `pr:review-status` now collapses to the latest non-automated review per reviewer, ignores draft/pending reviews without `submittedAt`, prefers GitHub author metadata for bot detection, treats `mergeStateStatus=UNKNOWN` as pending while GitHub computes mergeability, honors GitHub `reviewDecision` / `mergeStateStatus`, fails fast if PR comment/review/thread metadata would be truncated, and down-ranks stale historical CodeRabbit rate-limit comments when a newer green or live pending bot signal exists; `pr:merge-readiness` adds a one-command merge gate summary on top of those signals and labels pending states separately from hard blockers.
- **Surface alert option parity** — `AlertOptions` now includes `borderToken`, and both `alert()` and `alertSurface()` honor custom border overrides while the surface path drops a redundant string nullish-coalescing fallback.
- **Surface primitive clipping and Unicode guardrails** — `boxSurface()` now clips constrained content inside the inner box instead of letting it overwrite borders, and the new text-based surface helpers now fail loudly on wide graphemes until the `Surface` model grows true wide-cell support.
- **Surface fixed-width normalization** — `boxSurface()` now normalizes fractional or negative fixed widths before border and blit math runs, so constrained boxes preserve their borders instead of drifting past the actual allocated surface width.
- **Surface title and table width parity** — `boxSurface()` now widens auto-sized boxes to account for long titles like `box()`, and `tableSurface()` now normalizes explicit column widths before layout math so fractional widths cannot corrupt the underlying `Surface` grid.
- **Surface background metadata parity** — `boxSurface()` now preserves interior background cells even when `ctx` is `noColor`, so the returned `Surface` model stays consistent and render policy decides whether color is emitted.
- **Pulse-driven TUI timing** — `tick()`, framed-page transitions, runtime render scheduling, and live timer/log/spinner/progress helpers now route through the shared clock/pulse seams instead of mixing raw `Date.now()`, `setTimeout(...)`, and `setInterval(...)` into component logic.
- **Deterministic test cleanup** — high-signal TUI tests now use `mockClock()`, explicit event-bus idleness, and deterministic temporary paths instead of wall-clock sleeps and random missing-file names.
- **Deterministic command and timer drains** — event-bus `drain()` now settles even when commands throw synchronously, and `mockClock.runAll()` now fails loudly instead of spinning forever when live intervals remain active.
- **Runtime timer-handle cleanup** — interactive runtime renders and shutdown flushes now dispose their scheduled timeout handles after firing, so deterministic clocks do not retain stale timeout bookkeeping after the app exits.
- **Deterministic Ctrl+C quit guard** — interactive runtime now treats “no prior Ctrl+C” distinctly from “Ctrl+C at time zero,” so injected clocks that start at `0` still forward the first Ctrl+C to the app instead of force-quitting immediately.
- **Deterministic runtime test lint compliance** — the Ctrl+C-at-time-zero regression test now disposes its timeout handles with a block-bodied loop so it satisfies the repo’s iterable-callback-return lint rule without changing behavior.
- **Deterministic runtime test helper cleanup** — the tracking clock helper in `runtime.test.ts` now passes timeout callbacks directly to the base clock instead of wrapping them in a no-op forwarding closure.
- **Shared runtime viewport overlay** — the main TUI runtime and the worker host/proxy now share one viewport overlay helper, so dimension sanitization and mutable resize state stay consistent across scripted runs, interactive resizes, and worker handoff.
- **Clock-driven test scheduling** — the remaining timer-sensitive runtime, command, component, and I/O adapter tests now use injected `mockClock()` instances instead of Vitest fake timers, and the Node/test I/O adapters accept clock injection so those tests never have to touch wall-clock scheduling.
- **Worker proxy test seams** — `runInWorker()` and `startWorkerApp()` now accept explicit worker-thread bindings, so the proxy-runtime tests can assert host/worker IPC behavior without module-reset mock churn.
- **Workflow and smoke harness hardening** — `smoke-all-examples` now exposes testable launcher/path helpers with focused unit coverage, the repo ships a local `workflow:shell:preflight` command for validating workflow shell blocks before CI is first to see them, and the PTY driver has extra shutdown-ordering coverage for late labeled steps after child exit.
- **Release readiness gate** — the repo now ships `npm run release:readiness`, a single local command that runs the build, test, frame-regression, smoke, workflow-shell, and release-preflight bars in release order instead of relying on tribal knowledge.

### 🧪 Tests

- **Deterministic frame regressions** — added repo-level frame assertion helpers plus scripted frame snapshots for the scaffold shell and flagship V3 examples, with explicit resize assertions on the shell path, responsive narrow/wide frame coverage for the BCSS demo, and ANSI-preserving BCSS snapshots so style-only media-query regressions are locked as well as text/layout changes.

## [3.0.0] - 2026-03-12

### BREAKING CHANGES

- **Truthful V3 runtime contract** — `App.view` and framed pane renderers were formalized under the transition-era `ViewOutput` contract while the runtime moved toward surface/layout-native rendering.
- **Surface/string seams are explicit** — surface-native helpers such as `badge()` must be converted with `surfaceToString(surface, ctx.style)` when passed into string-first APIs.
- **`surfaceToString()` requires a style port** — callers must pass `ctx.style`.

### ✨ Features

- **Surface-native flagship runtime path** — the runtime, scripted driver, and framed shell boundary now normalize V3 output consistently instead of relying on lossy full-frame ANSI round-tripping.
- **Framed shell `ViewOutput` support** — framed panes can return `string`, `Surface`, or `LayoutNode`, which makes shell-based apps compatible with surface-native V3 panes.
- **BCSS release scope** — `run(app, { css })` now ships with documented selector, token, media-query, and supported-region behavior for `3.0.0`.
- **Fractal TEA lifecycle helpers** — `initSubApp()` and `updateSubApp()` join `mount()` and `mapCmds()` as the supported nested-app composition path.
- **Motion contract tightened** — keyed motion supports spring/tween interpolation and initial rect offsets through the documented V3 path.
- **Worker runtime and native recorder** — `runInWorker()`, `startWorkerApp()`, and the internal Surface-to-GIF recorder ship in `@flyingrobots/bijou-node`.
- **Canonical V3 demos** — `v3-demo`, `v3-css`, `v3-motion`, `v3-subapp`, `v3-worker`, and `v3-pipeline` now anchor the release story.
- **Hybrid example recording pipeline** — flagship V3 examples use native Surface recording while tape-backed examples can continue using VHS.

### 🐛 Fixes

- **Back-buffer convergence** — cleared surface cells now converge cleanly across successive renders instead of getting stuck behind stale diff state.
- **Flex remainder allocation** — leftover units after integer rounding are preserved so narrow flex layouts do not develop visible gaps.
- **Runtime viewport sync** — interactive resize now updates the runtime viewport source of truth used by layout, BCSS, and rendering.
- **Worker viewport propagation** — worker apps now inherit host dimensions on first render, stay in sync on resize, and expose only worker-safe run options.
- **Flex API cleanup** — removed the unused `align` field from `FlexChildProps` instead of documenting a behavior the layout engine never implemented.
- **Worker IPC / recorder correctness** — removed an unused canvas option, aligned mouse disable sequences with the modes Bijou actually enables, and normalized resized recorder frames before GIF encoding while matching the bundled `gifenc` types to the runtime API.
- **Resize redraw invalidation** — interactive resize now forces a clean redraw so shell chrome does not disappear after repeated terminal resizes.
- **Framed shell compatibility** — shell panes no longer crash when downstream apps return `Surface` or `LayoutNode` output.
- **Example migration sweep** — examples that mixed string APIs with V3 `Surface` values were updated to render cleanly.
- **Interactive example smoke coverage** — prompt and form examples now run through PTY-driven scripted coverage instead of only static entrypoint checks.

### 🧪 Tests

- Added `typecheck:test` as a release gate.
- Added full-repo example smoke coverage via `smoke:examples:all`.
- Added regressions for framed pane `ViewOutput`, BCSS shell styling, runtime resize invalidation, worker runtime, and the native recorder.

### 📝 Documentation

- Rewrote the root architecture doc to reflect the five-package monorepo and actual package graph.
- Added a dedicated migration guide for upgrading apps to `3.0.0`.
- Updated the root and package READMEs with a truthful V3 story and release-facing examples.

## [2.1.0] - 2026-03-09

### ✨ Features

- **Transition shader system expansion (bijou-tui)** — Added 9 new built-in transition shaders: `radial`, `diamond`, `spiral`, `blinds`, `curtain`, `pixelate`, `typewriter`, `glitch`, and `static`. Added shader factories for parameterized variants (`wipe(direction)`, `radial(originX, originY)`, `blinds(count, direction)`, etc.) and composable combinators (`reverse()`, `chain()`, `overlay()`). Added `frame` counter to `TransitionCell` for temporal effects (glitch, static). Added `charRole` (`'decoration'` | `'marker'`) to `TransitionResult` so combinators can distinguish ambient noise from positional indicators. All 16 named transitions available via the `BuiltinTransition` union and `TRANSITION_SHADERS` registry.

### 🐛 Fixes

- **Zero-dimension guard in `renderTransition`** — Early-returns when `width <= 0` or `height <= 0`, preventing `NaN`/`Infinity` from division-by-zero in shaders called with degenerate dimensions.
- **Removed unused `_frameKeys` parameter from `applyFrameAction`** — Dead parameter left after palette logic was extracted; removed from signature and all call sites.
- **Explicit `charRole: 'decoration'` on char-emitting shaders** — `matrixShader`, `scrambleShader`, `pixelate()`, `glitch()`, and `tvStatic()` now explicitly declare their char overrides as decorations for self-documenting combinator behavior.
- **`overlay()` combinator JSDoc** — Documented OR semantics of `showNext` (composite reveals if either shader reveals).
- **`createEventBus` JSDoc** — Documented that command rejections are silent by default.
- **Fixed branch name in `COMPLETED.md`** — v2.0.0 entry now correctly references `feat/tui-shader-transitions`.

## [2.0.0] - 2026-03-08

### BREAKING CHANGES

- **Removed deprecated public exports (bijou)** — `getTheme()`, `resolveTheme()`, and `_resetThemeForTesting()` have been removed from `@flyingrobots/bijou`. Use `createBijou()` or `createThemeResolver({ runtime })` instead.
- **`RuntimePort` now required (bijou)** — `createEnvAccessor()`, `createTTYAccessor()`, `detectOutputMode()`, `detectColorScheme()`, `isNoColor()`, and `createThemeResolver()` no longer accept optional `RuntimePort` — it is now a required parameter. This eliminates all `process.env` / `process.stdout` fallbacks from the core package, enforcing the hexagonal port boundary.

### Refactors

- **Eliminated `process.env` fallbacks from hexagonal boundary (bijou)** — `ports/env.ts` no longer references `process.env` or `process.stdout.isTTY`. All environment and TTY access flows through `RuntimePort`.
- **Routed eventbus errors through `onError` port (bijou-tui)** — `createEventBus()` accepts an `onError` callback in options, replacing direct `console.error` calls. When no error handler is configured, rejected commands are silently dropped.
- **Decomposed `app-frame.ts` (bijou-tui)** — Split the 1662-line monolith into 6 focused modules: types (179), utilities (151), rendering (357), actions (410), palette (200), and factory (526). No public API changes.

## [1.8.0] - 2026-03-08

### ✨ Features

- **Custom fill characters (bijou)** — `box()` and `headerBox()` accept `fillChar` option for custom padding/fill characters. Validates single-width graphemes; wide characters fall back to space.
- **`constrain()` component (bijou)** — New `constrain(content, { maxWidth?, maxHeight?, ellipsis? })` for content truncation with configurable ellipsis. Passthrough in pipe/accessible modes.
- **Note field (bijou)** — New `note({ message, title? })` display-only form field. Interactive: info icon + bold title + muted message with left accent line. Compatible with `group()`/`wizard()`.
- **Timer / Stopwatch (bijou)** — Static `timer(ms)` renders MM:SS / HH:MM:SS / MM:SS.mmm with accessible spoken output. Live `createTimer()` countdown and `createStopwatch()` elapsed-time controllers with start/pause/resume/stop.
- **Dynamic wizard forms (bijou)** — `WizardStep` gains `transform` (replace field function dynamically) and `branch` (splice in additional steps after value collection) options.
- **`cursorGuard()` + `withHiddenCursor()` (bijou)** — Reference-counted cursor visibility guard. Multiple components (spinner, progress, timer, forms) sharing the same IOPort now coordinate hide/show automatically — nesting a spinner inside a progress bar no longer prematurely restores the cursor. `withHiddenCursor(io, fn)` provides try/finally sugar for one-shot use cases.
- **Panel minimize/fold/unfold (bijou-tui)** — Per-pane collapsed state with `ctrl+m` toggle. Minimized panes collapse to title bar; sibling gets remaining space. Cannot minimize last visible pane.
- **Panel maximize/restore (bijou-tui)** — `ctrl+f` promotes focused pane to full-area view. Per-page state. Maximizing a minimized pane restores it first.
- **Dockable panel manager (bijou-tui)** — `ctrl+shift+arrow` reorders panes within split/grid containers. Pure state reducers with `movePaneInContainer` and `resolveChildOrder`.
- **Layout presets + session restore (bijou-tui)** — `serializeLayoutState()` / `restoreLayoutState()` for JSON-friendly workspace persistence. Preset helpers: `presetSideBySide`, `presetStacked`, `presetFocused`. `initialLayout` option on `createFramedApp`.

### 🐛 Bug Fixes

- **`timer()` negative ms with `showMs`** — `formatTime()` now clamps the entire input to `>= 0` before extracting millis, fixing invalid output like `00:00.-500`.
- **`constrain()` ANSI-safe truncation detection** — Width comparison now uses `graphemeWidth()` instead of raw string length, preventing false-positive ellipsis on ANSI-styled input.
- **Timer cursor not restored on natural completion** — `createTimer()` now emits `\x1b[?25h` when countdown finishes naturally, not just on explicit `stop()`.
- **Timer double-start leaks interval handle** — `start()` now disposes any existing timer before creating a new one.
- **Timer `elapsed()` returns stale value** — `elapsed()` now computes on the fly when the timer is running, instead of returning a value only updated on tick.
- **Timer `pause()` snapshots stale elapsed** — `pause()` now uses `Date.now() - startTime` instead of the tick-updated `elapsedMs`.
- **Timer `stop()` loses sub-tick elapsed time** — `stop()` now snapshots `elapsedMs` before disposing the interval, so `elapsed()` returns an accurate value after stopping.
- **Timer `start()` while paused stays frozen** — `start()` now resets the `paused` flag, preventing a re-started timer from remaining frozen.
- **Timer `stop()` after `pause()` loses paused elapsed** — `stop()` now snapshots `pausedElapsed` into `elapsedMs` when stopped while paused.
- **`constrain()` height ellipsis ignores width constraint** — Height-truncation ellipsis now respects `maxWidth` when both constraints are active.
- **Grid dock operations were no-ops** — `findPaneContainer()` now returns pane IDs (not area names) for grid containers, fixing `ctrl+shift+arrow` in grid layouts.
- **Timer `onComplete` fires before cursor restore** — `onComplete` callback now runs after interval disposal and cursor restoration, so user code in the callback sees a clean terminal state.

### ⚠️ Deprecations

- **`detectOutputMode()`, `detectColorScheme()`, `isNoColor()` no-arg forms** — These fall back to `process.env` / `process.stdout`, bypassing hexagonal ports. Pass an explicit `RuntimePort` or use `createBijou()`.
- **`getTheme()`, `resolveTheme()` freestanding functions** — Rely on the global default resolver that falls back to `process.env`. Use `createBijou()` or `createThemeResolver({ runtime })`.
- **`styled()`, `styledStatus()` freestanding functions** — Reach for the global default context singleton, violating dependency inversion. Use `ctx.style.styled(token, text)` and `ctx.semantic(status)` instead.

### ♻️ Refactors

- **Deduplicate cursor constants (bijou-tui)** — `HIDE_CURSOR` and `SHOW_CURSOR` in `screen.ts` now re-export from `@flyingrobots/bijou` instead of defining local copies.
- **Test-only exports moved to `@flyingrobots/bijou/adapters/test`** — `_resetDefaultContextForTesting` and `_resetThemeForTesting` removed from the main barrel; available via the dedicated test entry point.
- **Shared env/TTY accessors** — Extracted `createEnvAccessor()` and `createTTYAccessor()` into `ports/env.ts`, replacing duplicated `envAccessor()` / `process.env` fallback logic in `tty.ts` and `resolve.ts`.
- **Cursor lifecycle via `CursorGuard`** — Spinner, progress bar, timer, and form `terminalRenderer` now use `cursorGuard()` instead of raw ANSI writes, eliminating duplicated `\x1b[?25l`/`\x1b[?25h` sequences and fixing nesting correctness.
- **Timer/stopwatch shared controller** — Extracted `createLiveController()` to deduplicate ~60 lines of identical start/pause/resume/stop logic between `createTimer()` and `createStopwatch()`.
- **`getNodeId()` deduplication (bijou-tui)** — Exported `getNodeId()` from `panel-dock.ts` and removed the duplicate `getLayoutNodeId()` from `app-frame.ts`.
- **`serializeLayoutState` reads model defaults** — Now falls back to `model.minimizedByPage` / `maximizedPaneByPage` / `dockStateByPage` / `splitRatioOverrides` when `perPage` is omitted, so callers don't need to pass redundant state.
- **DRY: shared ANSI constants** — Extracted `ANSI_SGR_RE`, `stripAnsi()`, `CLEAR_LINE_RETURN`, `HIDE_CURSOR`, `SHOW_CURSOR` into shared modules (`core/text/grapheme.ts`, `core/ansi.ts`). Replaced 4 inline ANSI strip regexes and ~12 raw `'\r\x1b[K'` sequences across spinner, progress, timer, and form components.
- **DRY: form scroll/navigation** — Extracted `clampScroll()` and `handleVerticalNav()` into `form-utils.ts`, deduplicating identical implementations in `select.ts` and `multiselect.ts`.
- **`WritePort.writeError` now required** — Removed optional `?` from `WritePort.writeError`. All adapters already provided it; this eliminates nil-checks at callsites.
- **`console.warn` removed from bijou-tui** — `app-frame.ts` grid-cell warning now routes through `writeError()`. `split-pane.ts` `warnInvalidRatio` accepts an optional `WritePort` instead of sniffing `process.env`.
- **`ANSI_SGR_RE` shared regex safety** — Removed `/g` flag from the exported constant to prevent `lastIndex` bugs. Callsites create fresh regex instances for replacement.
- **`constrain()` explicit `maxWidth=0` guard** — Returns empty string immediately instead of relying on `clipToWidth` coincidence.
- **Wizard max iteration guard** — `wizard()` throws after 1000 steps to prevent infinite `branch` recursion loops.
- **Timer state machine refactor** — Replaced 6 loose mutable variables in `createLiveController` with a `TimerState` discriminated union (`idle | running | paused | stopped`), making invalid states unrepresentable.

### 📦 Maintenance

- **bijou-tui-app dependency alignment** — Updated `@flyingrobots/bijou` and `@flyingrobots/bijou-tui` deps from `1.7.0` to `1.8.0`; engine constraint from `>=20` to `>=18` for consistency.

### 🔧 Infrastructure

- **Commit pacing hook** — `pre-push` warns when pushing >10 commits (configurable via `BIJOU_PUSH_COMMIT_LIMIT`).
- **PR reply script** — `scripts/reply-to-reviews.sh` for replying to CodeRabbit review threads (interactive + batch modes).
- **Code smell journal** — Populated `.claude/bad_code.md` with 7 findings (process.env bypasses, duplicated envAccessor, _reset exports, app-frame.ts size, engine version inconsistency).
- **Dependency audit** — 0 CVEs, all MIT, all maintained.
- **pre-push hook** — Removed squashing suggestion from commit pacing warning (repo forbids squashing).
- **pre-push hook pipefail safety** — `git rev-list` failures in the commit pacing check now fall back to `count=0` instead of aborting under `set -euo pipefail`.
- **reply-to-reviews.sh GraphQL thread resolution** — Replaced REST-based heuristic with GraphQL `reviewThreads.isResolved` for accurate unresolved thread detection.

### 🧪 Tests

- 110 new tests across all features: box fillChar (7), constrain (13), note (7), timer/stopwatch (24), dynamic wizard (16), panel-state (11), panel-dock (14), layout-preset (7), env accessors (5), cursor-guard (3), form-utils (1), ANSI regex (2).

## [1.7.0] - 2026-03-08

### ✨ Features

- **Multiselect `defaultValues` (bijou)** — New `defaultValues` option on `multiselect()` pre-selects items when the form first renders in interactive mode. Items render with filled checkboxes (`◉`) and can be toggled off with Space.

### 🧪 Tests

- **Spec-vs-impl corrections** — Resolved 3 mismatches between ROADMAP acceptance criteria and actual implementation: `mockIO().question()` exhaustion returns `''` (not throws), CI+TTY detects as `'static'` (not `'rich'`), Ctrl+C semantics documented per-form.
- **Node.js adapter tests (bijou-node)** — `nodeIO()`: write, writeError, readFile, readDir (with trailing `/` on dirs), joinPath, setInterval firing/dispose. `chalkStyle()`: bgRgb, bgHex, styled bg field, noColor mode for bg methods.
- **Multiselect defaultValues tests** — Pre-selected items render checked, can be toggled off.
- **Property-based fuzz suites (fast-check)** — Forms: arbitrary strings, control characters, long input, numeric edge cases, malformed comma lists, rapid repeated calls. Environment detection: 500+ random env×TTY combos, BIJOU_ACCESSIBLE priority invariant, NO_COLOR invariant. DTCG: random theme round-trip, hex preservation, modifier subset preservation, deeply nested reference chains, edge-case hex values.

### 🔧 Infrastructure

- **Git hooks (repo)** — `scripts/hooks/pre-commit` runs lint + lockfile consistency check (`npm ls --all`). `scripts/hooks/pre-push` runs the full test suite. Wired via `core.hooksPath scripts/hooks`. Catches lockfile drift before it reaches CI.
- **CodeRabbit path exclusions (repo)** — `.coderabbit.yaml` excludes planning/task files (`CLAUDE.md`, `TASKS.md`, `docs/ROADMAP.md`, `docs/COMPLETED.md`, `docs/GRAVEYARD.md`) from review to reduce false positives.

### 📝 Documentation

- **ROADMAP** — Test coverage spec sections corrected. Xyph migration moved to COMPLETED.

## [1.6.0] - 2026-03-07

### ✨ Features

- **F-key parsing (bijou-tui)** — `parseKey()` now recognizes F1–F12 via CSI `~` encoding (`\x1b[11~`–`\x1b[24~`) and SS3 encoding (`\x1bOP`–`\x1bOS`). Supports Shift/Ctrl/Alt modifier combinations via `\x1b[1;{mod}P` and `\x1b[{code};{mod}~` sequences.
- **Cursor manager (bijou-tui)** — `setCursorStyle(io, shape, { blink })` and `resetCursorStyle(io)` for DECSCUSR cursor shape control. Three shapes (`'block'`, `'underline'`, `'bar'`) with optional blink. Constants: `CURSOR_BLOCK`, `CURSOR_UNDERLINE`, `CURSOR_BAR`, `CURSOR_RESET`.
- **Underline text variants (bijou core + bijou-node)** — `TextModifier` expanded with `'underline'`, `'curly-underline'`, `'dotted-underline'`, `'dashed-underline'`. Chalk adapter applies standard underline via chalk and variants via raw SGR 4:3/4:4/4:5 sequences. Graceful degradation in unsupporting terminals.

### 🐛 Bug Fixes

- **Select cancel label mismatch (bijou core)** — `cleanup()` in `select()` always displayed the label at the cursor position, even on cancel (Ctrl+C/Escape) where the resolved value is the default/first option. Now accepts an optional `selectedLabel` parameter so the cancel path displays the correct fallback label.
- **Filter interactive cleanup label (bijou core)** — `cleanup()` in `interactiveFilter` now receives the resolved label from each call site instead of computing it from `filtered[cursor]`. Previously, cancel paths (Ctrl+C, Escape) and empty-list Enter always displayed the wrong label because `cleanup()` read `filtered[cursor]` which didn't reflect the actual fallback value.
- **Grid fractional inputs (bijou-tui)** — `gridLayout()` and `grid()` now floor `width`, `height`, and `gap` at the API boundary. Previously, fractional values passed through to `solveTracks()`, causing leftover fractions to be wrongly promoted to full cells.
- **Tabs validation (bijou-tui-app)** — `createTuiAppSkeleton()` now throws on duplicate `tab.id` values and falls back to first tab when `defaultTabId` is not found in tabs.
- **Transition tick zero-duration guard (bijou-tui)** — `createTransitionTickCmd()` now emits `transition-complete` immediately when `durationMs <= 0`, avoiding unnecessary interval timers.
- **F-key non-null assertions (bijou-tui)** — `keys.ts` capture group accesses replaced with `?? ''` fallbacks; `decodeModifier()` guards against NaN inputs.

### ♻️ Refactors

- **DRY grid dimension sanitisation (bijou-tui)** — extracted `sanitiseDimension()` helper shared by `gridLayout()` and `grid()`, eliminating duplicate floor/NaN/Infinity clamping.
- **Remove duplicate `fitBlock` (bijou-tui)** — `app-frame.ts` now imports `fitBlock` from `layout-utils.ts` instead of maintaining a local copy.
- **Import `WritePort` type (bijou-tui)** — `runtime.ts` now imports `WritePort` from `@flyingrobots/bijou` instead of inlining the type.
- **DRY enumerated list (bijou core)** — `enumeratedList()` no-context path now calls the existing `renderItems()` helper instead of duplicating its logic.
- **Extract `createThemeAccessors` (bijou core)** — Six duplicated accessor lambdas in `factory.ts` and `test/index.ts` consolidated into a single `createThemeAccessors()` function in `core/theme/accessors.ts`.
- **`createTestContext` style option (bijou core)** — `createTestContext()` now accepts an optional `style` override, eliminating 12 double-cast `(ctx as unknown as …).style = style` patterns across 5 test files.

- **`detectColorScheme` env accessor (bijou core)** — extracted shared `envAccessor()` helper in `tty.ts`, eliminating inline `process.env` fallback coupling. Both `detectOutputMode` and `detectColorScheme` now use the same accessor pattern.

### 🧪 Tests

- **table.test.ts auditStyle** — `table()` background fill tests now use `auditStyle()` to verify `bgHex` calls instead of checking rendered string content.
- **Test audit** — 24 new tests filling coverage gaps identified against acceptance criteria specs:
  - Form functions: confirm rich mode (y/Y/yes/n/N/no, invalid input, accessible mode), input (trimming, required, validator, noColor, ctx)
  - Test adapters: plainStyle `bgRgb()`/`bgHex()`, createTestContext theme accessor verification
  - DTCG: surface group defaults, partial group token fill
  - Chalk adapter: underline and variant modifier coverage

### 📝 Documentation

- **Roadmap cleanup** — moved shipped Phases 1–9 and P0–P2.5 backlog to `docs/COMPLETED.md`. Roadmap now contains only P3 backlog, test coverage specs, and Xyph migration plan.

## [1.5.0] - 2026-03-07

### ✨ Features

- **`gradient()` theme accessor** — `ctx.gradient(key)` returns `GradientStop[]` for any named gradient, completing the theme accessor API (`semantic`, `border`, `surface`, `status`, `ui`, `gradient`).
- **Background color support for 7 components** — Style pass adding `bgToken` / background fill support:
  - `alert()` — `surface.elevated` bg on interior box (default, overridable via `bgToken`)
  - `kbd()` — `surface.muted` bg for key-cap effect (default, overridable via `bgToken`)
  - `tabs()` — `surface.muted` bg on active tab with padding (default, overridable via `activeBgToken`)
  - `accordion()` — opt-in `headerBgToken` for expanded/collapsed section headers
  - `table()` — opt-in `headerBgToken` for header row background
  - `stepper()` — opt-in `activeBgToken` for active step indicator
  - `breadcrumb()` — opt-in `currentBgToken` for current segment highlight
  - All bg fills gracefully degrade in pipe/accessible/noColor modes via `shouldApplyBg()`

### 🧪 Tests

- **Relaxed brittle multiline assertions** — Replaced exact multiline `toBe()` assertions with `toMatch()`/`toContain()` + per-line checks in `table.test.ts`, `enumerated-list.test.ts`, `tree.test.ts`, and `dag.test.ts`. Tests now verify content and structure without breaking on whitespace changes.

### ♻️ Refactors

- **Migrated remaining direct theme accesses** — `textarea-editor.ts`, `progress.ts`, and `overlay.test.ts` now use `ctx.semantic()`, `ctx.gradient()`, and `ctx.border()` accessors instead of reaching into `ctx.theme.theme.*` directly. All source-level direct theme access is eliminated.

## [1.4.0] - 2026-03-07

### ✨ Features

- **Component showcase app** — full-screen interactive explorer (`examples/showcase/`) with 45 components across 4 categories (Display, Data, Forms, TUI Blocks). Each component shows rendered output in rich, pipe, and accessible modes side-by-side. Features animated welcome drawer, tab transitions, command palette, and full keyboard navigation.
- **Timeline-driven transitions (bijou-tui)** — `createFramedApp()` now accepts a `transitionTimeline` option: a compiled `timeline()` with a `'progress'` track that drives the transition animation. Users can share custom transition definitions with springs, tweens, and easing curves. Transitions are time-based (wall-clock `Date.now()`), not tick-based.
- **Tab transition animations (bijou-tui)** — implemented `wipe`, `dissolve`, `grid`, `fade`, `melt` (Doom-style), `matrix` (code-leading edge), and `scramble` (noise resolve) transitions in `createFramedApp()`. Transitions are driven by pure TEA state and rendered via high-performance character-grid shaders in `canvas()`.
- **Scrollable multiselect viewport (bijou core)** — `multiselect()` now supports `maxVisible` in interactive mode with scrolling behavior for long option lists, matching the `select()` and `filter()` components.

### ♻️ Refactors

- **Transition shader system (bijou-tui)** — extracted 7 hardcoded transition effects from `renderTransition()` into composable pure functions (`TransitionShaderFn`). `PageTransition` now accepts custom shader functions alongside built-in names, enabling user-authored spatial blend algorithms.
- **Mode rendering strategy (OCP)** — implemented `renderByMode` dispatcher pattern to replace repetitive `if (mode === …)` chains; migrated all core components to use the new registry pattern for cleaner mode-specific rendering.
- **Decentralized theme access (DIP)** — added `semantic()`, `border()`, `surface()`, `status()`, and `ui()` helpers to `BijouContext`; components now look up tokens via these semantic methods instead of reaching into the deep `ctx.theme.theme` object structure.
- **Form components consistency** — refactored `select()`, `multiselect()`, and `filter()` to use new semantic context helpers and the `renderByMode` dispatcher.

### 🐛 Fixes

- **Transition generation guard (bijou-tui)** — rapid tab switches no longer let stale tween ticks overwrite a newer transition's progress. Each transition carries a monotonic generation counter; mismatched ticks are discarded.
- **Table column width (bijou core)** — `table()` now uses `visibleLength()` instead of `.length` for auto-calculated column widths, preventing oversized columns when cells contain ANSI styling.
- **`headerBox()` nullish label handling** — nullish labels with non-empty `detail` no longer leak separators or empty styled spans.
- **Active tab bullet styling** — the `●` bullet in `tabs()` is now styled with the primary token, matching the active label.
- **Custom component example** — replaced `as any` mode mutation with immutable context spread pattern.

### 🧪 Tests

- **Tab transition coverage** — added manual and scripted interaction tests for tab transitions in `app-frame.test.ts`.
- **Multiselect scrolling coverage** — added `maxVisible` scrolling test cases to `multiselect.test.ts`, including wrap-around scrolling.
- **Shared test fixtures** — extracted common form data (colors, fruits, large lists) into `adapters/test/fixtures.ts` for reuse across test suites.
- **Defensive input hardening** — added comprehensive tests and fixes for `null`/`undefined` input handling in `box()`, `headerBox()`, `alert()`, `table()`, and `markdown()`.
- **Test suite refactoring** — migrated all form tests to use shared fixtures and updated component tests to leverage new `BijouContext` helpers.
- **Test isolation** — `app-frame.test.ts` now properly scopes `setDefaultContext()` with `beforeAll`/`afterAll` to prevent singleton leaks.

## [1.3.0] - 2026-03-06

### ✨ Features

- **`splitPane()` layout primitive (bijou-tui)** — new stateful split view with pure reducers (`splitPaneSetRatio`, `splitPaneResizeBy`, `splitPaneFocusNext`, `splitPaneFocusPrev`). Layout geometry is deterministic via `splitPaneLayout()`.
- **`grid()` layout primitive (bijou-tui)** — named-area constraint grid with fixed + fractional tracks (`fr`), gap support, and `gridLayout()` rect solving.
- **`createFramedApp()` shell (bijou-tui)** — high-level app frame with tabs, pane focus management, per-page/per-pane scroll isolation, help toggle, optional command palette, and pane-rect-aware overlay hooks.
- **Drawer anchor expansion + region scoping (bijou-tui)** — `drawer()` now supports `left`/`right`/`top`/`bottom` anchors and optional `region` mounting for panel-scoped drawers.
- **Scripted interaction harness upgrades (bijou-tui)** — `runScript()` now accepts key, resize, and custom message steps for richer integration testing.
- **Scrollable select viewport (bijou core)** — `select()` now supports `maxVisible` in interactive mode with scrolling behavior for long option lists.
- **`@flyingrobots/bijou-tui-app` package** — batteries-included app skeleton built on `createFramedApp()`. Includes tokenized tabs, full-screen defaults, animated physics drawer, quit-confirm modal (`q` / `ctrl+c`), `[` / `]` page switching, a two-line footer, and a default two-tab setup (drawer page + 1/3:2/3 split page).
- **`create-bijou-tui-app` package** — new `npm create bijou-tui-app@latest` scaffolder that generates a runnable TypeScript app using `createTuiAppSkeleton()` with strict config and starter scripts.

### 🐛 Fixed

- **Canonical workbench page-local selection state (`examples`)** — replace shared `selectionIndex` with dedicated `incidentIndex`, `backlogIndex`, and `graphSelectionIndex`; page navigation now clamps against the correct collection per page, and `buildPage()` enforces exhaustive `WorkbenchMsg` handling.
- **`create-bijou-tui-app` next-step quoting on Windows** — `quotePath()` now emits Windows-safe double-quoted paths on `win32`, so copied `cd` commands with spaces work in `cmd.exe`.
- **`create-bijou-tui-app` cmd metachar escaping** — Windows `cd` hints now escape `%` and `^` to avoid variable/metachar expansion when users scaffold into unusual directory names.
- **Split-pane invalid input/render guardrails (`bijou-tui`)** — `createSplitPaneState()` now warns in non-production/non-test environments when given non-finite ratios, and `splitPane()` sanitizes `dividerChar` to a single-column glyph so custom multi-width values cannot break layout width.
- **Readonly DAG parity (`bijou`)** — `DagNode.edges` is now `readonly string[]`, completing readonly overload support for immutable DAG literals.
- **Event bus rejection surfacing hardening (`bijou-tui`)** — `createEventBus()` now guards `onCommandRejected` callbacks so secondary handler exceptions are logged instead of reintroducing unhandled rejections.
- **Grid fractional allocation clarity (`bijou-tui`)** — `gridLayout()` now uses largest-remainder distribution for leftover `fr` space and throws on fractional `fr` tokens (e.g. `1.5fr`) to match documented/tested integer semantics.
- **Framed app render resilience (`bijou-tui`)** — missing grid cell nodes in `createFramedApp()` now render a placeholder with a warning instead of crashing the full app render.
- **App-frame example split-state persistence** — the `examples/app-frame` editor split state is now initialized once in `PageModel` instead of being recreated on every render.

### 🧪 Tests

- Add dedicated suites for `splitPane`, `grid`, and `appFrame`.
- Expand `splitPane` coverage for default state values, non-finite ratio fallback behavior, conflicting min-constraint precedence (`minB`), and multi-width divider sanitization.
- Extend `overlay` coverage for top/bottom drawer anchors and region-scoped mounting.
- Cover `driver` resize and custom message script steps.
- Add `select` coverage for `maxVisible` scrolling behavior.

### ♻️ Refactors

- **I/O stderr porting across core/tui** — add `writeError()` to `WritePort`, implement it in `nodeIO()` and test adapters, and route command rejection reporting through injected ports instead of direct `console.error`.
- **Theme resolver warning output port** — replace direct `console.warn` fallback logs in theme resolution with optional `warningPort.writeError()` wiring.
- **Runtime/global decoupling cleanup** — remove `process.stdout` dependencies from framed-app initialization and output-mode detection internals; runtime now performs an initial size sync via `ResizeMsg` from `RuntimePort`.

### 📝 Documentation

- Add new examples: `split-pane`, `grid-layout`, and `app-frame`.
- Add canonical app-shell demo entry points: `demo-tui.ts` and `examples/release-workbench/main.ts`.
- Update `@flyingrobots/bijou-tui` README/GUIDE/ARCHITECTURE docs for split/grid/app-frame and drawer region scoping.
- Update root README and examples index for the canonical release workbench demo.
- Clarify package README caveats: canonical docs/examples live in-repo, `run()` non-interactive single-render behavior, and `initDefaultContext()` first-call registration semantics.
- Expand `create-bijou-tui-app` docs with explicit generated-app run instructions (`npm run dev` / `npx tsx src/main.ts`) and a local monorepo smoke-test flow.
- Add a root README pointer for discovering the scaffolder development workflow.

## [1.2.0] — 2026-03-04

### ✨ Features

- **Vim-style mode switching for `filter()`** — interactive filter starts in normal mode where `j`/`k` navigate. Any printable character (except `j`/`k`) enters insert mode and types the character. Press `/` to enter insert mode without typing. `Escape` in insert returns to normal; `Escape` in normal cancels. Mode indicator shows `:` (normal) or `/` (insert).

### 🐛 Fixed

- **`k` key asymmetry in `filter()`** — `k` always navigated (even when query was non-empty), preventing users from typing `k` as a search character. Now properly handled via normal/insert mode switching.
- **`clearRender()` consistency in `filter()`** — navigation handlers now capture `renderLineCount()` before mutating state, preventing visual artifacts when the filtered list shrinks.
- **`filter()` viewport scrolling** — the filter list viewport was locked to `slice(0, maxVisible)`, so the cursor indicator disappeared once the user navigated past the visible window. Now tracks a `scrollOffset` that slides to keep the cursor in view.
- **Markdown code spans not isolated** — code span content (backtick-delimited) was vulnerable to subsequent bold/italic regex passes. For example, `` `a*b*c` `` in pipe mode became `abc` instead of `a*b*c`. Now uses NUL-delimited placeholders to isolate code span content.
- **`textarea()` empty submit ignores defaultValue** — submitting an empty textarea with Ctrl+D returned `''` instead of falling back to `defaultValue` when set.
- **`markdown()` width not validated** — negative or NaN width values flowed unchecked into `String.repeat()` in the separator renderer, causing a `RangeError`. Now clamped to a minimum of 1.
- **`markdown()` HR regex misses spaced variants** — `* * *` and `- - -` are valid CommonMark horizontal rules but were mis-parsed as bullet list items because the bullet regex matched first. HR regex changed from `/^(-{3,}|\*{3,}|_{3,})\s*$/` to `/^([-*_]\s*){3,}$/` on trimmed input.
- **DAG `cellAt()` CJK column mapping** — CJK/wide characters occupy 2 terminal columns but 1 grapheme slot, causing garbled rendering when `cellAt()` indexed directly by column offset. Now builds a column-to-grapheme mapping via `expandToColumns()` during `PlacedNode` construction.
- **Numbered list continuation indent misalignment** — continuation lines of wrapped numbered list items used per-item prefix width, causing misalignment between items 1–9 and 10+. Now calculates max prefix width across all items and uses it uniformly.
- **DAG `Math.max(...spread)` overflow** — `Math.max(...nodes.map(...))` in `renderInteractiveLayout()` could throw `RangeError` for arrays > ~65K elements. Replaced with `reduce()` loop.
- **DAG accessible edge count mismatch** — `renderAccessible()` header counted all declared edges but rendered only edges with existing targets, causing the "Graph: N nodes, M edges" summary to disagree with the body. Now counts only valid edges.
- **`textarea()` cleanup summary ignores defaultValue** — submitting an empty textarea with Ctrl+D showed "(cancelled)" in the summary line instead of the resolved `defaultValue`. Refactored `cleanup()` to accept the resolved value and cancelled flag.
- **`textarea()` maxLength=0 ignored** — truthy checks (`options.maxLength && ...`) treated `0` as unset, allowing unlimited input. Changed to nullish checks (`options.maxLength != null`).
- **DAG duplicate node ID misdiagnosed as cycle** — `assignLayers()` reported "cycle detected" when given duplicate node IDs. Now validates uniqueness before topological sort with a clear "duplicate node id" error message.
- **`junctionChar()` empty set returned `┼`** — an empty direction set (no edge traffic) now returns `' '` (space) instead of a four-way junction character.
- **Unnecessary type casts and redundant code** — remove `as 'interactive'` cast in static-mode test, narrow `linkReplacer` param type to `string` (removing `as string` cast), remove redundant null-equality clause in DAG token run-length encoding, return `renderInteractiveLayout()` result directly instead of destructuring into a new object.
- **`filter()` cursor flicker** — move `hideCursor()` from `render()` (called on every repaint) to one-time setup before the event loop.
- **Asterisk HR assertion** — strengthen `***` horizontal rule test to assert box-drawing character instead of non-empty output.

### ♻️ Refactors

- **Split `dag.ts` (941→~200 lines)** — extract edge routing into `dag-edges.ts`, layout algorithms into `dag-layout.ts`, and renderers into `dag-render.ts`. `dag.ts` remains the public facade with types and entry points.
- **Split `markdown.ts` (468→~50 lines)** — extract block/inline parsers and word wrapping into `markdown-parse.ts`, block renderer into `markdown-render.ts`. `markdown.ts` remains the public facade.
- **Extract `textarea-editor.ts`** — move the ~192-line interactive editor state machine from `textarea.ts` into a dedicated module. `textarea.ts` remains the public facade.
- **Extract `filter-interactive.ts`** — move the ~152-line interactive filter UI from `filter.ts` into a dedicated module. `filter.ts` remains the public facade.
- **`encodeArrowPos()` / `decodeArrowPos()`** — replace `GRID_COL_MULTIPLIER` arithmetic with self-documenting bitwise encoding functions `(row << 16) | col`, supporting up to 65535 rows/cols.
- **Shader-based DAG edge rendering** — replace pre-allocated `charGrid`/`tokenGrid` arrays in `renderInteractiveLayout()` with on-demand `cellAt()` per-cell computation using a spatial node index and highlight cell set.
- **Simplify `j` key handling in `filter-interactive`** — in insert mode, `j` falls through to the printable handler instead of being special-cased in the down-arrow condition block.
- **DRY `parseInlinePlain`/`parseInlineAccessible`** — extract shared `parseInlineStripped()` function; the two variants differed only in link replacement format.
- **Textarea running counter** — replace O(n) `lines.join('\n').length` recomputation on every keystroke with a maintained `totalLength` counter updated on insert/delete/newline.
- **Textarea dynamic line-number gutter** — replace hardcoded `prefixWidth = 6` with dynamic calculation based on line count, preventing overflow at 1000+ lines.

## [1.1.0] — 2026-03-04

### ✨ Features

- **`focusArea()`** (bijou-tui) — new scrollable pane building block with a colored left gutter bar indicating focus state. Wraps `viewport()` with gutter chrome, horizontal overflow support (`overflowX: 'scroll' | 'hidden'`), and a convenience keymap. Degrades gracefully: pipe/accessible modes omit the gutter; static mode renders it unstyled.
- **`dagPane()`** (bijou-tui) — new interactive DAG viewer building block. Wraps `dagLayout()` in a `focusArea()` with arrow-key node navigation (parent/child/sibling via spatial proximity), auto-highlight-path from root to selected node, and auto-scroll-to-selection. Includes full keymap with vim scroll bindings and arrow-key selection.

### 🐛 Fixed

- **`dagPane` redundant adjacency** — `updateSelection()` no longer rebuilds the adjacency map when all callers already have one; adjacency is now passed through as a parameter
- **`dagPane` unsafe cast** — replace `source as DagNode[]` with `isSlicedDagSource()` type guard in `renderLayout()`
- **`dagPaneSelectNode` unknown ID** — preserves existing selection when the requested node ID is not in the layout (previously cleared to `undefined`)
- **`dagPaneKeyMap` confirm binding** — fix `'return'` → `'enter'` key descriptor; `parseKey()` emits `'enter'` for Enter keypresses, so the confirm binding was unreachable
- **`createDagPaneState` invalid `selectedId`** — validate that `selectedId` exists in the source graph; fall back to no selection if the ID is unknown, preventing a stuck invalid selection state
- **`createFocusAreaState` dimension clamping** — clamp `width` and `height` to a minimum of 1, preventing invalid viewport state on zero or negative dimensions
- **`focusArea` scrollbar-aware horizontal bounds** — account for the scrollbar column when computing horizontal scroll `maxX`, preventing the rightmost column of content from being hidden behind the scrollbar
- **`focusArea` render-time scrollX clamping** — clamp `scrollX` against render-time content width to prevent one-column overscroll when pipe/accessible mode removes the gutter

### ♻️ Refactors

- **`DagPaneRenderOptions`** — replace empty interface with type alias
- **Merge duplicate imports** — consolidate split `import type` lines in `focus-area.ts` and `dag-pane.ts`
- **Remove dead code** — remove unused `toggle-focus` Msg variant and unreachable `case 'quit'` switch arm from focus-area example

### 📝 Documentation

- **GUIDE.md** — add missing `focusAreaSetContent` to Focus Area import example
- **2 new examples** — `focus-area` (scrollable pane with focus gutter), `dag-pane` (interactive DAG viewer with node navigation)
- **EXAMPLES.md** — add 18 missing example entries (dag-stats, enumerated-list, hyperlink, log, textarea, filter, wizard, pager, navigable-table, browsable-list, file-picker, interactive-accordion, status-bar, drawer, command-palette, tooltip, canvas, mouse) and update totals to 54/63

## [1.0.0] — 2026-03-03

### 💥 BREAKING CHANGES

- **`Theme.surface` is now required** — all `Theme` objects must include a `surface` section with `primary`, `secondary`, `elevated`, `overlay`, and `muted` tokens. Custom themes that omit `surface` will fail type checking.
- **`FlexOptions.bg` renamed to `FlexOptions.bgToken`** — `FlexOptions.bg` and `FlexChild.bg` (formerly `{ bg?: string }`) are now `bgToken?: TokenValue`. A `ctx` property is also required on `FlexOptions` for `bgToken` to take effect.

### ✨ Features

- **Background color support** — new `bg` field on `TokenValue`, `bgRgb()`/`bgHex()` on `StylePort`, `surface` tokens on `Theme`, and `bgToken` option on `box()`, `flex()`, `modal()`, `toast()`, `drawer()`, `tooltip()` for div-like colored blocks. Degrades gracefully in pipe/accessible/noColor modes.
- **`TooltipOptions.bgToken`** — new optional property for API consistency with modal/toast/drawer.
- **Adaptive color scheme detection** — `detectColorScheme(runtime?)` reads `COLORFGBG` env var to determine light vs dark terminal background. Wired into `ResolvedTheme.colorScheme` and `createTestContext({ colorScheme })`. Exported from main barrel.

### ♻️ Refactors

- **ports:** segregate IOPort into WritePort, QueryPort, InteractivePort, FilePort sub-interfaces (ISP cleanup)
- **forms:** extract shared form utilities (formatFormTitle, writeValidationError, renderNumberedOptions, terminalRenderer, formDispatch) to eliminate cross-form duplication
- **forms:** standardize all form components on shared resolveCtx() helper
- **Extract shared `resolveCtx` / `resolveSafeCtx`** — deduplicate the `resolveCtx` helper that was copy-pasted across 20 component files into a single shared module (`core/resolve-ctx.ts`). Both variants (strict and safe/try-catch) are exported from the bijou barrel. No runtime behavior change.
- **Extract shared `makeBgFill()` utility** — deduplicate the background-fill guard logic (noColor, pipe, accessible mode checks) that was copy-pasted across 5 call sites into a single shared module (`core/bg-fill.ts`). `shouldApplyBg()` and `makeBgFill()` are exported from the bijou barrel. No runtime behavior change; `box()` gains defense-in-depth guards via the shared utility (its early return already prevented bg in pipe/accessible modes).
- **Extract `createStyledFn()`/`createBoldFn()`** — noColor-safe styling helpers in `form-utils.ts` that return identity functions when `noColor` is true. Refactored select, multiselect, filter, and textarea to use them.
- **Replace exact ANSI assertions** — 12 raw ANSI string checks replaced with semantic helpers (`expectNoAnsi`, `expectHiddenCursor`, `expectShownCursor`) across form-utils and environment tests.

### 🐛 Fixed

- **`flex()` bg routed through StylePort** — background colors in flex layouts now route through `ctx.style.bgHex()` instead of emitting raw ANSI escape sequences, respecting `noColor`, pipe mode, and accessible mode.
- **`toDTCG()` surface write unconditional** — remove defensive `if (theme.surface)` guard that could silently drop surface tokens during DTCG export.
- **`tree()` `labelToken` wired up** — the `labelToken` option declared in `TreeOptions` is now passed through to `renderRich` and applied to node labels via `ctx.style.styled()`. Previously the option was accepted but silently ignored.
- **`clip.ts` ANSI regex** — convert `ANSI_RE` from regex literal to `RegExp` constructor to avoid Biome `noControlCharactersInRegex` lint violation
- **`select()` empty options guard** — throw `Error` when `options.options` is empty instead of allowing undefined dereference
- **`timeline()` duplicate track guard** — throw `Error` on duplicate track names during `build()` to prevent silent state overwrites
- **`timeline.step()` dt validation** — throw `Error` when `dt` is negative, `NaN`, or infinite to prevent corrupted timeline state
- **`readDir` uses `withFileTypes`** — replace `statSync` per-entry with `readdirSync({ withFileTypes: true })` to reliably identify directories without a separate stat call
- **overlay:** add noColor guard to bgFill in modal, toast, drawer, tooltip
- **overlay:** add pipe/accessible mode guards to bgFill
- **forms:** guard empty options in multiselect
- **docs:** fix MD038 code span spacing in CHANGELOG (`` `? ` `` → `"? "`)
- **docs:** correct `docs/CHANGELOG.md` → `CHANGELOG.md` sibling path in COMPLETED.md
- **forms:** guard `styledFn()` calls in multiselect interactive renderer when `noColor` is true — hint text and option descriptions no longer leak ANSI in noColor mode
- **forms:** fix noColor ANSI leaks in filter (5 unguarded calls) and textarea (4 unguarded calls) via `createStyledFn`/`createBoldFn` helpers
- **forms:** `formatFormTitle` now includes "? " prefix in noColor/accessible modes for visual parity; remove redundant manual ternaries from all 4 interactive form files
- **forms:** `createStyledFn`/`createBoldFn` now suppress styling in accessible mode (consistent with `formatFormTitle`)
- **forms:** fix misleading accessible fallback prompt in textarea (said "multi-line" but reads single line)
- **forms:** `confirm()` noColor prompt now uses `formatFormTitle` to include "? " prefix (visual parity with color mode)
- **forms:** `moveUp(0)` / `clearBlock(0)` in `terminalRenderer` now early-return instead of emitting empty ANSI sequences
- **detect:** remove unreachable `undefined` guard on `parts[parts.length - 1]` in `detectColorScheme` (replaced with `!` assertion — `split()` always returns >= 1 element)
- **lint:** ANSI lint test now uses case-insensitive regex for all escape form variants (`\x1B`, `\u001B`, `\u{1B}`)
- **forms:** `formDispatch()` now checks `stdoutIsTTY` in addition to `stdinIsTTY` before routing to interactive handler

### 📝 Documentation

- **JSDoc review fixes** — fix 57 issues found during self-review of JSDoc coverage: correct `OutputMode` values in `BijouContext.mode` (critical), add missing `@param`/`@returns`/`@throws` tags across all three packages, merge 12 split JSDoc blocks in bijou-tui, unify `resolveCtx` wording across 16 components, standardize punctuation (en-dashes, em-dashes, `6x6x6`), strip redundant implementation overload docs, and fix inaccurate descriptions (`readDir` sort claim, `NO_COLOR` attribution, "Mutable" snapshot, field check order)
- **CodeRabbit JSDoc review fixes** — address 16 documentation review comments from PR #25: fix CHANGELOG compare links for v0.10.1, clarify `BrowsableListItem.value`/`description` JSDoc, rename "Immutable" to "Readonly" in `BrowsableListState`, remove blank line before `@template` in `initBrowsableList`, fix verb tense in `createEventBus`, clarify `alignCross` `totalCrossSize` units, fix `ModalOptions.width` to "preferred minimum width", note hard truncation in `box()` `clipToWidth`, document `labelToken` override in `headerBox`, use "local wall-clock time" in `formatTimestamp`, note optional timestamp/prefix in `log()`, fix "mid-style" wording in `clipToWidth`, add non-blocking validation remark to `input()`, use "code point" in `ShaderFn` return, add `getDefaultContext` cross-reference to `resolveCtx`
- **CodeRabbit code review fixes** — remove unused `ctx?: BijouContext` option from `StatusBarOptions` (dead API surface that was never read by `statusBar()`); clarify `helpFor` JSDoc to note that `groupFilter` in options is overridden by the `groupPrefix` parameter
- **viewport JSDoc** — change "characters wide" to "visible columns wide" to reflect grapheme/ANSI-aware width measurement

### 🧪 Tests

- **Output assertion helpers** — 6 new test-only helpers: `expectNoAnsi()`, `expectNoAnsiSgr()`, `expectContainsAnsi()`, `expectHiddenCursor()`, `expectShownCursor()`, `expectWritten()`. Re-exported from `adapters/test` barrel.
- **noColor integration test suite** — 7 tests exercising all form components with `noColor: true` in interactive mode.
- **ANSI lint test** — scans source files for raw ANSI escapes (hex, unicode, and literal ESC byte forms); fails if found in non-allowed files (13 allowed files for terminal control, key matching, and ANSI parsing).

## [0.10.1] — 2026-02-28

### 📝 Documentation

- **JSDoc total coverage** — every exported and internal function, interface, type alias, constant, and class across all three packages (`bijou`, `bijou-node`, `bijou-tui`) now has comprehensive JSDoc with `@param`, `@returns`, `@throws`, and `@template` tags where applicable. 94 source files, ~3,600 lines of documentation added.

## [0.10.0] — 2026-02-28

### 🚀 Features

#### Core (`@flyingrobots/bijou`)

- **`clipToWidth()`** — grapheme-aware text clipping promoted from bijou-tui to bijou core. O(n) algorithm preserving ANSI escapes, won't split multi-codepoint grapheme clusters (emoji, CJK, ZWJ sequences). Appends reset only when ANSI present
- **`box()` width override** — optional `width` on `BoxOptions` locks outer box width (including borders). Content lines are clipped via `clipToWidth()` or right-padded to fill. Padding is clamped when it exceeds available interior space. Pipe/accessible modes ignore width
- **`box()` grapheme-aware width measurement** — replaced naive `stripAnsi().length` with `graphemeWidth()` for correct CJK/emoji box sizing (pre-existing bug fix)

#### TUI (`@flyingrobots/bijou-tui`)

- **`canvas()` shader primitive** — `(cols, rows, shader, options?) → string` character-grid renderer for procedural backgrounds. Shader receives `(x, y, cols, rows, time)` per cell. Returns empty string in pipe/accessible mode. Composes with `composite()` for layered rendering
- **Mouse input (opt-in)** — SGR mouse protocol support via `RunOptions.mouse?: boolean` (default false). New types: `MouseMsg`, `MouseButton`, `MouseAction`. `parseMouse()` parses SGR sequences (`\x1b[<button;col;rowM/m`). `isMouseMsg()` type guard. EventBus `connectIO()` accepts `{ mouse: true }` option. Runtime sends enable/disable escape sequences on startup/cleanup
- **`App.update()` signature widened** — now receives `KeyMsg | ResizeMsg | MouseMsg | M` (was `KeyMsg | ResizeMsg | M`). Since `MouseMsg` is never emitted when `mouse: false`, existing apps are unaffected at runtime

### 🐛 Fixes

- **`canvas()` surrogate corruption** — replace `ch[0]!` with code-point-aware `[...ch][0]` to correctly extract non-BMP characters (emoji) from shader output
- **Canvas example unsafe cast** — remove `(msg as Msg)` cast; TypeScript narrows through `'type' in msg` already
- **`parseMouse()` duplicated ternary** — extract `buttonFromBits()` helper to DRY the button-to-name mapping
- **`parseMouse()` zero coordinate guard** — reject malformed SGR sequences with col/row of 0 (protocol-invalid) instead of producing -1 positions
- **`clipToWidth()` / `sliceAnsi()` O(n²) perf** — rewrite to pre-segment stripped text once via `segmentGraphemes()`, then walk original string with a grapheme pointer; removes per-character `str.slice(i)` + re-segment pattern
- **`clipToWidth()` unconditional reset** — only append `\x1b[0m` when the clipped string actually contains ANSI style sequences
- **`viewport.ts` duplicate segmenter** — remove `getSegmenter()` singleton; import `segmentGraphemes` from `@flyingrobots/bijou` core
- **`markdown()` blockquote greedy continuation** — blockquote parser no longer swallows non-`>` continuation lines into the quote block
- **`markdown()` wordWrap grapheme width** — use `graphemeWidth()` instead of `.length` for correct CJK/emoji word wrapping
- **`markdown()` inline parse order** — code spans (`` ` ``) now parsed before bold/italic to prevent `*` inside backticks being treated as emphasis
- **`markdown()` bold regex** — changed from `[^*]+` to `.+?` to allow `*` inside bold spans (e.g. `**a*b**`)
- **`runScript()` init command settling** — add microtask yield after init commands and before dispose so async init commands settle before step processing begins
- **`runScript()` exception safety** — wrap lifecycle in `try/finally` so `bus.dispose()` runs even if app throws
- **`runScript()` unsafe cast** — remove `as KeyMsg | M` cast; `BusMsg<M>` already matches `app.update` signature
- **`runScript()` init-command test** — strengthen assertion to verify model mutation, not just frame count

### 🔧 Refactors

- **`viewport.ts` `clipToWidth()`** — re-exports from `@flyingrobots/bijou` core instead of maintaining a local copy. Public API unchanged for backward compatibility

### 🧪 Tests

- 53 new tests across 2 new + 5 expanded test files (1405 total)

### 📝 Documentation

- **2 new examples** — `canvas` (animated plasma shader), `mouse` (mouse event inspector)
- Add `queueMicrotask` limitation JSDoc to `runScript()` in driver.ts
- Mark canvas README snippet as excerpt
- Add missing `CHARS` definition to canvas README snippet
- Add `canvas` and `mouse` rows to examples README
- Add `static` mode comment to `canvas()`
- Fix ROADMAP version label (`v0.8.0` → `v0.9.0`)
- Fix CHANGELOG test file count (`8 new + 6 expanded` → `6 new + 7 expanded`)
- Fix CHANGELOG example count (`6 new examples` → `5 new examples`)
- Fix CHANGELOG v0.6.0 section heading (`Bug Fixes` → `Fixes`)
- Fix progress-download README unused `vstack` import
- Remove `(pre-release)` from xyph-title.md

## [0.9.0] — 2026-02-28

### 🚀 Features

#### Core (`@flyingrobots/bijou`)

- **Grapheme cluster support** — `segmentGraphemes()`, `graphemeWidth()`, `isWideChar()` utilities using `Intl.Segmenter` for correct Unicode text measurement. East Asian Wide characters (CJK = 2 columns), emoji (flags, ZWJ families, skin tones = 2 columns), and combining marks handled correctly
- **`markdown()`** — terminal markdown renderer supporting headings, bold, italic, code spans, bullet/numbered lists, fenced code blocks, blockquotes, horizontal rules, and links. Two-pass parser with mode degradation (interactive → styled, pipe → plain, accessible → labeled)
- **Color downsampling** — `rgbToAnsi256()`, `nearestAnsi256()`, `rgbToAnsi16()`, `ansi256ToAnsi16()` pure conversion functions for terminals with limited color support. `ColorLevel` type for color capability detection
- **`AuditStylePort`** — `auditStyle()` test adapter that records all `styled()`/`rgb()`/`hex()`/`bold()` calls for post-hoc assertion. `wasStyled(token, substring)` convenience method. Returns text unchanged for compatibility with existing string assertions

#### TUI (`@flyingrobots/bijou-tui`)

- **`isKeyMsg()` / `isResizeMsg()` type guards** — replace unsafe `as KeyMsg` casts with proper runtime type narrowing
- **`runScript()`** — scripted CLI/stdin driver for automated testing and demos. Feeds key sequences into a TEA app and captures all rendered frames. Supports delays, `onFrame` callbacks, and returns final model + frame history

#### Node adapter (`@flyingrobots/bijou-node`)

- **`chalkStyle()` level override** — accepts optional `level?: 0|1|2|3` for explicit color level control in tests

### 🐛 Fixes

- **`visibleLength()`** — now grapheme-cluster aware in both `dag.ts` and `viewport.ts`; correctly measures CJK, emoji, and combining marks
- **`clipToWidth()`** — grapheme-cluster aware clipping; won't split multi-codepoint sequences
- **`sliceAnsi()`** — grapheme-cluster aware column slicing
- **`truncateLabel()`** — truncates by grapheme clusters, not UTF-16 code units
- **`renderNodeBox()` char iteration** — uses grapheme segmenter instead of `[...line]` code-point spread
- **`flex.ts` duplicate `clipToWidth()`** — removed duplicate; imports from `viewport.ts`
- **`select()` / `multiselect()` / `textarea()` / `filter()`** — Escape key now cancels (in addition to Ctrl+C)
- **`markdown()` word wrap** — wrap plain text before applying inline styles to prevent ANSI escape bytes from causing premature line breaks
- **`sliceAnsi()` double reset** — prevent emitting `\x1b[0m` twice when loop breaks at the endCol boundary
- **`chalkStyle()` global mutation** — scope chalk level override to a per-call instance instead of mutating the global chalk, fixing test order-dependence
- **Hangul syllable range** — correct `isWideChar()` upper bound from `0xD7FF` to `0xD7A3`, excluding narrow Jamo Extended-B characters
- **`wasStyled()` equality** — use structural comparison (hex + modifiers) instead of reference equality on `TokenValue` objects
- **`chalkStyle()` noColor leaking ANSI** — `styled()` and `bold()` now short-circuit when `noColor` is true, preventing modifier ANSI codes from leaking
- **`ansi256ToAnsi16()` negative input** — clamp input to 0–255 range
- **`markdown()` blockquote regex** — handle indented blockquotes (leading whitespace before `>`)
- **`auditStyle()` mutable reference** — `get calls()` now returns a defensive copy
- **progress-download example** — add missing `{ type: 'quit' }` handler for auto-exit; remove unused `vstack` import
- **help example** — clamp `selected` index to >= 0 when deleting last item

### 🔧 Refactors

- Replace `as KeyMsg` / `as ResizeMsg` type casts with `isKeyMsg()` / `isResizeMsg()` type guards across all 23 example `main.ts` files, `demo-tui.ts`, `runtime.ts`, and `eventbus.test.ts`
- **`viewport.ts` grapheme dedup** — remove duplicated `_graphemeClusterWidth()` and `_isWide()`, delegate to `@flyingrobots/bijou` core exports; add lazy singleton `Intl.Segmenter`

### 🧪 Tests

- 143 new tests across 6 new + 7 expanded test files (1352 total)

### 📝 Documentation

- Updated 23 example README code snippets to use type guards (including help, navigable-table, print-key, stopwatch `isKeyMsg()` guard fixes)
- Fix CHANGELOG missing blank line before `## [0.8.0]`
- Fix ROADMAP `StyleAuditPort` → `AuditStylePort`
- Add bare-escape limitation comments to select, filter, multiselect, textarea
- Add `canvas()` shader primitive and `box()` width override to ROADMAP backlog (from XYPH title screen request)

## [0.8.0] — 2026-02-28

### 🚀 Features

#### Core (`@flyingrobots/bijou`)

- **`DagNode` `labelToken`/`badgeToken`** — optional per-node label and badge text color tokens for granular styling beyond border color. Propagated through `arraySource()`, `materialize()`, and `sliceSource()`
- **Color manipulation utilities** — `hexToRgb()`, `rgbToHex()`, `lighten()`, `darken()`, `mix()`, `complementary()`, `saturate()`, `desaturate()` for manipulating theme token colors. All functions preserve token modifiers and clamp amounts to [0,1]

#### TUI (`@flyingrobots/bijou-tui`)

- **`commandPalette()`** — filterable action list building block with case-insensitive substring matching on label/description/category/id/shortcut, focus and page navigation with wrap-around, viewport-clipped rendering, and preconfigured keymap
- **`tooltip()`** — positioned overlay relative to a target element with top/bottom/left/right direction and screen-edge clamping. Reuses existing `renderBox()` helper

### 🐛 Fixes

- **`dag()`** — fix charTypes/chars length mismatch on non-BMP characters (emoji) by using code-point count instead of UTF-16 `.length`
- **`cpPageDown()`/`cpPageUp()`** — change to half-page scroll (`floor(height/2)`) to match vim Ctrl+D/Ctrl+U conventions described in JSDoc
- **`tooltip()`** — clip content lines to screen width before rendering box to prevent overflow
- **`hexToRgb()`** — throw on invalid hex length (e.g. 2, 4, 5, 7+ digit strings)
- **command-palette example** — remove unused `cpSelectedItem` import

### 🧪 Tests

- 104 new tests across 4 test files (2 new, 2 expanded) (1209 total)

### 📝 Documentation

- **2 new examples** — `command-palette`, `tooltip`

## [0.7.0] — 2026-02-28

### 🚀 Features

#### Core (`@flyingrobots/bijou`)

- **`enumeratedList()`** — ordered/unordered list with 6 bullet styles (arabic, alpha, roman, bullet, dash, none), right-aligned numeric prefixes, multi-line item support, and mode degradation (pipe → ASCII fallbacks, accessible → simple numbering)
- **`hyperlink()`** — OSC 8 clickable terminal links with configurable fallback modes (`'url'`, `'text'`, `'both'`) for pipe and accessible environments
- **`log()`** — leveled styled output (debug/info/warn/error/fatal) with `badge()` prefixes, optional timestamps, and mode degradation (pipe → `[LEVEL] message`, accessible → `LEVEL: message`)

#### TUI (`@flyingrobots/bijou-tui`)

- **`place()`** — 2D text placement with horizontal (`left`/`center`/`right`) and vertical (`top`/`middle`/`bottom`) alignment, ANSI-safe width measurement, and automatic clipping
- **`statusBar()`** — segmented header/footer bar with left, center, and right sections, configurable fill character, and overlap priority (left > right > center)
- **`drawer()`** — full-height slide-in side panel overlay with left/right anchoring, optional title, themed borders, and `composite()` integration

### 🧪 Tests

- 84 new tests across 6 new test files (1105 total)

### 📝 Documentation

- **5 new examples** — `enumerated-list`, `hyperlink`, `log`, `status-bar`, `drawer`

## [0.6.0] — 2026-02-27

### 🚀 Features

#### Core (`@flyingrobots/bijou`)

- **`dagStats()`** — pure graph statistics (nodes, edges, depth, width, roots, leaves) with cycle detection, ghost-node filtering, and `SlicedDagSource` support
- **`wizard()`** — multi-step form orchestrator that runs steps sequentially, passes accumulated values to each step, and supports conditional skipping via `skip` predicates

#### TUI (`@flyingrobots/bijou-tui`)

- **`navigableTable()`** — keyboard-navigable table wrapping core `table()` with focus management, vertical scrolling, and vim-style keybindings (`j`/`k`, `d`/`u`, page up/down)
- **`createNavigableTableState()`** — factory for navigable table state with configurable viewport height
- **`navTableFocusNext()` / `navTableFocusPrev()`** — row focus with wrap-around
- **`navTablePageDown()` / `navTablePageUp()`** — page-sized jumps with clamping
- **`navTableKeyMap()`** — preconfigured keybinding map for table navigation
- **`browsableList()`** — navigable list building block with focus tracking, scroll-aware viewport clipping, page navigation, description support, and convenience keymap (`j/k` navigate, `d/u` page, `Enter` select, `q` quit)
- **`filePicker()`** — directory browser building block with focus navigation, scroll windowing, and extension filtering. Uses `IOPort.readDir()` for synchronous directory listing
- **`createFilePickerState()`** — initializes picker state from a directory path and IO port
- **`fpFocusNext()` / `fpFocusPrev()`** — focus navigation with wrap-around and scroll adjustment
- **`fpEnter()` / `fpBack()`** — directory traversal (enter child / go to parent)
- **`filePickerKeyMap()`** — preconfigured vim-style keybindings (j/k, arrows, enter, backspace)

### 🐛 Fixes

#### Node adapter (`@flyingrobots/bijou-node`)

- **`nodeIO().readDir()` directory classification** — entries are now suffixed with `/` for directories (via `statSync`), matching the `IOPort` contract that `filePicker()` relies on; previously `readdirSync()` returned bare names causing all directories to be misclassified as files

#### TUI (`@flyingrobots/bijou-tui`)

- **`filePicker()` unreadable directory crash** — `createFilePickerState()`, `fpEnter()`, and `fpBack()` now gracefully return empty entries instead of throwing when `readDir()` fails on an unreadable directory
- **`filePicker()` / `browsableList()` / `navigableTable()` viewport height** — `height` is now clamped to a minimum of 1, preventing invalid scroll/paging behavior with zero or negative values
- **`browsableList()` items mutation safety** — `createBrowsableListState()` now defensively copies items, consistent with navigable-table
- **`navigableTable()` deep row copy** — `createNavigableTableState()` now deep-copies rows (inner arrays) to prevent external mutation leaking into state
- **`fpBack()` cross-platform paths** — parent directory resolution now uses `io.joinPath()` instead of hardcoded `/` separator

### 🧪 Tests

- **Form edge-case hardening** — added confirm/input empty-answer tests in interactive mode, multiselect toggle-on-off and last-item navigation tests
- **Environment integration matrix** — added form fallback tests for pipe and accessible modes, component × mode matrix, NO_COLOR × component matrix, and CI=true TTY detection variants

### 📝 Documentation

- **5 new examples** — `dag-stats`, `wizard`, `navigable-table`, `browsable-list`, `file-picker` with VHS demo tapes and per-example READMEs

## [0.5.1] — 2026-02-27

### Fixed

- **`@flyingrobots/bijou-node` and `@flyingrobots/bijou-tui` dual-package hazard** — moved `@flyingrobots/bijou` from `dependencies` to `peerDependencies` so downstream consumers get a single shared instance, preventing split `setDefaultContext()` state

## [0.5.0] — 2026-02-27

### Added

#### Core (`@flyingrobots/bijou`)

- **`DagSource` adapter interface** — decouple DAG rendering from in-memory `DagNode[]` arrays; bring your own graph representation (database, API, adjacency matrix, etc.). Uses `has()`/`children()`/`parents()` traversal — never enumerates the full graph
- **`SlicedDagSource`** — bounded subtype of `DagSource` with `ids()` for rendering; produced by `dagSlice()` or `arraySource()`
- **`arraySource()`** — wraps `DagNode[]` as a `SlicedDagSource` for backward compatibility
- **`isDagSource()`** / **`isSlicedDagSource()`** — type guards
- **`DagSliceOptions`** — extracted named type for `dagSlice()` options
- **`dag()`, `dagSlice()`, `dagLayout()` overloads** — accept `SlicedDagSource` or `DagNode[]`; existing callers are unaffected
- **`dagSlice()` returns `SlicedDagSource`** when given `DagSource` input, enabling composable slice-of-slice chains; purely traversal-based (no full-graph enumeration)

### Fixed

#### Core (`@flyingrobots/bijou`)

- **`arraySource()` mutable reference leak** — `children()` and `parents()` now return defensive copies instead of exposing internal mutable arrays
- **`sliceSource()` ghost children leak** — ghost boundary `children()` now returns a copy instead of the internal edges array
- **`isSlicedDagSource()` incomplete guard** — now checks for `ghostLabel` method in addition to `ids` and `ghost`
- **`dagSlice()` default direction crash** — silently downgrades `'both'` to `'descendants'` when `parents()` is missing (only throws if `'ancestors'` was explicitly requested)
- **`dag()`/`dagLayout()` unbounded source guard** — throws a clear error if passed an unbounded `DagSource` directly
- **Inherited ghost preservation** — slice-of-slice now preserves ghost status from the input slice, preventing ghost nodes from rendering with solid borders
- **`sliceSource()` parent fallback performance** — replaced O(n×m) scan with precomputed parent map built during BFS

## [0.4.0] — 2026-02-27

### Added

#### Core (`@flyingrobots/bijou`)

- **`dag()` `selectedId`/`selectedToken`** — cursor-style node highlighting with highest priority over highlight path
- **`dagLayout()`** — returns node position map (`DagNodePosition`) and grid dimensions alongside rendered output, for interactive DAG navigation
- **`textarea()`** — multi-line text input form with cursor navigation, line numbers, placeholder, maxLength, and Ctrl+D submit / Ctrl+C cancel
- **`filter()`** — fuzzy-filter select form with real-time search by label and keywords, customizable match function, and configurable max visible items

#### TUI runtime (`@flyingrobots/bijou-tui`)

- **`stripAnsi()`**, **`visibleLength()`**, **`clipToWidth()`** — publicly exported ANSI utility functions from viewport module
- **viewport `scrollX`** — horizontal scrolling support with `sliceAnsi()`, `scrollByX()`, `scrollToX()`
- **`createPanelGroup()`** — multi-pane focus management with hotkey switching, per-panel KeyMap delegation, InputStack integration, and formatted labels
- **`pager()`** — scrollable content viewer building block wrapping `viewport()` with a status line, position tracking, and convenience keymap (`j/k` scroll, `d/u` page, `g/G` top/bottom, `q` quit)
- **`interactiveAccordion()`** — navigable accordion building block wrapping static `accordion()` with focus tracking, expand/collapse transformers, and convenience keymap (`j/k` navigate, `Enter/Space` toggle, `q` quit)
- **`composite()`** — ANSI-safe overlay compositing with dim background support
- **`modal()`** — centered dialog overlay with title, body, hint, and auto-centering
- **`toast()`** — anchored notification overlay with success/error/info variants

### Fixed

#### Core (`@flyingrobots/bijou`)

- **`filter()` empty-options crash** — guard against empty options array; throws descriptive error or returns `defaultValue` instead of crashing with modulo-by-zero / undefined dereference
- **`filter()` cursor wrap** — cursor navigation now no-ops when the filtered list is empty, preventing `NaN` cursor index
- **`textarea()` maxLength on Enter** — Enter key now respects `maxLength`, preventing newlines from exceeding the character limit
- **`textarea()` width rendering** — the `width` option now clips line content to the specified width instead of being silently ignored
- **`textarea()` placeholder line** — placeholder now renders on the first line (`lineIdx === 0`) instead of on lines beyond the buffer

#### TUI runtime (`@flyingrobots/bijou-tui`)

- **`composite()` dim predicate** — dim check now uses `visibleLength()` instead of raw `.length`, correctly skipping lines that contain only ANSI escape codes
- **`createPanelGroup()` defaultFocus validation** — throws a descriptive error when `defaultFocus` refers to a non-existent panel ID, preventing silent `InputStack` routing failures
- **`pager()` scroll clamp** — clamps scroll offset to the active viewport height, fixing overscroll artifact when `showStatus` is toggled off
- **`interactiveAccordion()` focusIndex normalization** — normalizes stale/out-of-range focus index before rendering to prevent undefined focus behavior
- **`interactiveAccordion()` continuation indentation** — continuation-line padding now matches the focus prefix width for custom `focusChar` values
- **`sliceAnsi()` ANSI leak** — appends reset sequence when the source string ends with an active style, preventing style bleed into subsequent content
- **viewport tests** — replaced inline ANSI-stripping regexes with the imported `stripAnsi()` utility

### Documentation

- **textarea example** — fixed `box()` call with nonexistent `title` option; replaced with `headerBox()`
- **textarea example** — use nullish check (`!= null`) instead of truthy check for cancellation detection
- **pager example** — removed unused `kbd` import; preserve scroll position across terminal resize
- **accordion example** — removed unused `separator` import
- **ROADMAP P1.75** — clarified that `dagStats()` is deferred, not shipped with overlay primitives

## [0.3.0] — 2026-02-27

### Added

#### Core (`@flyingrobots/bijou`)

- **`dag()`** — ASCII DAG renderer with auto-layout (Sugiyama-Lite), edge routing, badges, per-node tokens, path highlighting, and graceful degradation (interactive/pipe/accessible modes)
- **`dagSlice()`** — extract subgraphs (ancestors/descendants/neighborhood) with ghost boundary nodes for rendering fragments of large DAGs

### Fixed

#### Core (`@flyingrobots/bijou`)

- **`dag()` dangling edges** — edges pointing to node IDs not present in the graph no longer trigger a false "cycle detected" error; they are silently filtered out

### Documentation

- **43 example READMEs** — each example now has its own README with description, run command, GIF demo, and embedded source code
- **Examples master-of-contents** — `examples/README.md` with categorized table (Static, Forms, TUI Apps) linking all 43 examples
- **GIF demos** — recorded demo GIFs for all 43 examples via VHS tapes
- **Docs reorganization** — moved root-level docs (ARCHITECTURE, CHANGELOG, EXAMPLES, ROADMAP) into `docs/` directory

### Build

- Added `tsx` as devDependency to eliminate npx cold-start spinner in examples
- Added `record-gifs.ts` script with parallel GIF recording and bijou-powered progress UI

## [0.2.0] — 2026-02-26

### Added

#### Core (`@flyingrobots/bijou`)

- **`IOPort.onResize()`** — new port method for terminal resize events. Implementors receive `(cols, rows)` callbacks with a disposable handle.

#### Node adapter (`@flyingrobots/bijou-node`)

- **Resize listener** — `nodeIO()` implements `onResize` via `process.stdout.on('resize')`

#### TUI runtime (`@flyingrobots/bijou-tui`)

- **Spring animation engine** — damped harmonic oscillator with 6 presets (`default`, `gentle`, `wobbly`, `stiff`, `slow`, `molasses`) and configurable stiffness/damping/mass
- **Tween engine** — duration-based animation with 12 easing functions (linear through quartic, in/out/inOut variants)
- **`animate()`** — GSAP-style TEA command. Spring mode (default, physics-based) or tween mode (duration-based). `immediate: true` for reduced-motion support. `onComplete` callback for signaling when physics settle or tweens finish.
- **`sequence()`** — chain multiple animation commands
- **Multi-frame commands** — `Cmd` type receives an `emit` function, enabling long-running effects (like animations) to fire multiple messages per second back to the app.
- **GSAP Timeline** — `timeline()` builder with position-based timing (`'<'`, `'+=N'`, `'-=N'`, labels), pure state machine driven from the TEA update cycle
- **`viewport()`** — scrollable content pane with proportional scrollbar, ANSI-aware line clipping, scroll state management (`scrollBy`, `scrollTo`, `pageUp`, `pageDown`)
- **`flex()`** — flexbox-style layout with `direction`, `flex-grow`, `basis`, `minSize`/`maxSize`, `gap`, cross-axis alignment. Children can be render functions `(w, h) => string` that reflow on resize. True horizontal alignment for column-based layouts.
- **`ResizeMsg`** — built-in message type for terminal resize events, auto-dispatched by the TEA runtime
- **`EventBus`** — centralized event emitter. Unifies keyboard, resize, and command results into a single typed stream. Supports custom events, multiple subscribers, and clean disposal.
- **Keybinding manager** — `createKeyMap()` for declarative key binding with modifier support (`ctrl+c`, `alt+x`, `shift+tab`), named groups, runtime enable/disable, and `handle(keyMsg)` dispatch.
- **Help generator** — `helpView()` (grouped multi-line), `helpShort()` (single-line summary), `helpFor()` (filter by group prefix). Auto-generated from registered keybindings.
- **Input stack** — `createInputStack()` for layered input dispatch. Push/pop handlers (KeyMap or any `InputHandler`), dispatch top-down with opaque (modal) or passthrough (global shortcuts) layers.

### Changed

- `graphemeClusterWidth()` and `measureGraphemeCluster()` now measure clusters composed solely of zero-width code points (such as lone `U+0301`, `U+200B`, or `U+3099`) as `0` cells while keeping `U+00AD` (soft hyphen) at `1`, and `surfaceCells()` skips 0-width clusters so `Surface` widths match `graphemeWidth()` (flyingrobots/bijou#930).

- `graphemeClusterWidth()` and `measureGraphemeCluster()` now add one cell for each attached spacing mark extender after the base: `General_Category=Mc` vowel signs (such as Devanagari `U+093F` and Bengali `U+09BF`) as well as Thai `SARA AM` (`U+0E33`) and Lao `U+0EB3` (except inside emoji ZWJ sequences, which remain 2 cells) (flyingrobots/bijou#929).

#### Core (`@flyingrobots/bijou`)

- **`IOPort` interface** — added `onResize()` method (breaking for custom port implementations)

#### TUI runtime (`@flyingrobots/bijou-tui`)

- **`Cmd` type signature** — Now `(emit: (msg: M) => void) => Promise<M | QuitSignal | void>`.
- **`App.update()`** signature now receives `KeyMsg | ResizeMsg | M` (was `KeyMsg | M`)
- **TEA runtime** refactored to use `EventBus` internally — single subscription drives the update cycle

### Fixed

#### TUI runtime (`@flyingrobots/bijou-tui`)

- **Layout height rounding** — `renderColumn` now correctly pads to the full target height, ensuring footers are anchored to the bottom row.
- **Row cross-axis alignment** — `flex()` row direction no longer conflates inline text alignment with cross-axis (vertical) alignment. `align: 'end'` correctly positions content at the bottom without right-aligning text.
- **Flicker-free rendering** — Refactored `renderFrame` to use `join('\n')` and `\x1b[K` (clear-to-end-of-line), preventing unwanted terminal scrolling and top-line clipping.
- **Scroll-safe initialization** — `enterScreen` now disables auto-wrap (`\x1b[?7l`) to ensure writing to the bottom-right corner doesn't trigger a scroll.
- **Layout hardening** — `flex()` and `hstack()` are now resilient to zero or negative dimensions (preventing `RangeError: repeat count must be non-negative`).
- **Spacers in vstack** — `vstack()` now preserves empty strings, allowing them to function as vertical spacers.
- **EventBus unhandled rejections** — `runCmd()` now catches rejected command promises instead of leaving them unhandled.
- **KeyMap group() safety** — `group()` now uses `try/finally` to restore scope even if the builder callback throws.
- **Duplicate modifier detection** — `parseKeyCombo()` now throws on duplicate modifiers like `"ctrl+ctrl+c"`.

### Showcase

- **High-fidelity demo** — `demo-tui.ts` completely rewritten to demonstrate physics-based springs, GSAP timelines, layered input stacks, real-time process telemetry (CPU/MEM/FPS), and a "Turbo Mode" benchmark.

### Build

- Switched to `tsc -b` with TypeScript project references for dependency-ordered incremental builds
- Added `prepack` script to all packages
- Added `composite: true` to all tsconfig files

## [0.1.0] — 2026-02-25

First public release.

### Added

#### Core (`@flyingrobots/bijou`)

- **Hexagonal architecture** — `RuntimePort`, `IOPort`, `StylePort`, `BijouContext` with automatic output mode detection (interactive, static, pipe, accessible)
- **Layout components** — `box()`, `headerBox()`, `separator()`
- **Element components** — `badge()`, `alert()`, `kbd()`, `skeleton()`
- **Data components** — `table()`, `tree()`, `accordion()`, `timeline()`
- **Navigation components** — `tabs()`, `breadcrumb()`, `stepper()`, `paginator()`
- **Animation** — `spinner()`, `createSpinner()`, `progressBar()`, `createProgressBar()`, `createAnimatedProgressBar()`, `gradientText()`
- **Forms** — `input()`, `select()`, `multiselect()`, `confirm()`, `group()` with validation and graceful pipe/CI degradation
- **Theme engine** — DTCG interop (`fromDTCG`/`toDTCG`), built-in presets (`cyan-magenta`, `nord`, `catppuccin`), `extendTheme()`, `styled()`, `styledStatus()`, `tv()`
- **Test adapters** — `createTestContext()`, `mockRuntime()`, `mockIO()`, `plainStyle()` for deterministic testing without process mocks
- **ASCII logo loader** — `loadRandomLogo()` with small/medium/large sizing

#### Node adapter (`@flyingrobots/bijou-node`)

- `nodeRuntime()`, `nodeIO()`, `chalkStyle()` port implementations
- `createNodeContext()` and `initDefaultContext()` for one-line setup
- Automatic `NO_COLOR`, `FORCE_COLOR`, `CI`, `TERM=dumb` detection

#### TUI runtime (`@flyingrobots/bijou-tui`)

- **TEA (The Elm Architecture) runtime** — `run()` with `App<M>` type (`init`, `update`, `view`)
- **Commands** — `quit()`, `tick()`, `batch()`
- **Key parsing** — `parseKey()` for raw stdin to `KeyMsg`
- **Screen control** — `enterScreen()`, `exitScreen()`, `clearAndHome()`, `renderFrame()`
- **Layout helpers** — `vstack()`, `hstack()`

[Unreleased]: https://github.com/flyingrobots/bijou/compare/v8.0.0-alpha.5...HEAD
[8.0.0-alpha.5]: https://github.com/flyingrobots/bijou/compare/v8.0.0-alpha.4...v8.0.0-alpha.5
[7.2.0]: https://github.com/flyingrobots/bijou/compare/v7.1.0...v7.2.0
[7.1.0]: https://github.com/flyingrobots/bijou/compare/v7.0.0...v7.1.0
[7.0.0]: https://github.com/flyingrobots/bijou/compare/v5.0.0...v7.0.0
[5.0.0]: https://github.com/flyingrobots/bijou/compare/v4.4.1...v5.0.0
[4.4.1]: https://github.com/flyingrobots/bijou/compare/v4.4.0...v4.4.1
[4.4.0]: https://github.com/flyingrobots/bijou/compare/v4.3.0...v4.4.0
[4.3.0]: https://github.com/flyingrobots/bijou/compare/v4.2.0...v4.3.0
[4.2.0]: https://github.com/flyingrobots/bijou/compare/v4.1.0...v4.2.0
[4.1.0]: https://github.com/flyingrobots/bijou/compare/v4.0.0...v4.1.0
[4.0.0]: https://github.com/flyingrobots/bijou/compare/v3.1.0...v4.0.0
[3.1.0]: https://github.com/flyingrobots/bijou/compare/v3.0.0...v3.1.0
[3.0.0]: https://github.com/flyingrobots/bijou/compare/v2.1.0...v3.0.0
[2.1.0]: https://github.com/flyingrobots/bijou/compare/v2.0.0...v2.1.0
[2.0.0]: https://github.com/flyingrobots/bijou/compare/v1.8.0...v2.0.0
[1.8.0]: https://github.com/flyingrobots/bijou/compare/v1.7.0...v1.8.0
[1.7.0]: https://github.com/flyingrobots/bijou/compare/v1.6.0...v1.7.0
[1.6.0]: https://github.com/flyingrobots/bijou/compare/v1.5.0...v1.6.0
[1.5.0]: https://github.com/flyingrobots/bijou/compare/v1.4.0...v1.5.0
[1.4.0]: https://github.com/flyingrobots/bijou/compare/v1.3.0...v1.4.0
[1.3.0]: https://github.com/flyingrobots/bijou/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/flyingrobots/bijou/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/flyingrobots/bijou/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/flyingrobots/bijou/compare/v0.10.1...v1.0.0
[0.10.1]: https://github.com/flyingrobots/bijou/compare/v0.10.0...v0.10.1
[0.10.0]: https://github.com/flyingrobots/bijou/compare/v0.9.0...v0.10.0
[0.9.0]: https://github.com/flyingrobots/bijou/compare/v0.8.0...v0.9.0
[0.8.0]: https://github.com/flyingrobots/bijou/compare/v0.7.0...v0.8.0
[0.7.0]: https://github.com/flyingrobots/bijou/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/flyingrobots/bijou/compare/v0.5.1...v0.6.0
[0.5.1]: https://github.com/flyingrobots/bijou/compare/v0.5.0...v0.5.1
[0.5.0]: https://github.com/flyingrobots/bijou/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/flyingrobots/bijou/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/flyingrobots/bijou/releases/tag/v0.3.0
[0.2.0]: https://github.com/flyingrobots/bijou/releases/tag/v0.2.0
[0.1.0]: https://github.com/flyingrobots/bijou/releases/tag/v0.1.0
