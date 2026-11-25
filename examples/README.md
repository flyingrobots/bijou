# Examples

This is a secondary/internal inventory of the runnable example apps, for
maintainers, agents and targeted reference.
It is not the primary public docs surface or learning path: DOGFOOD is.
The example tree serves as isolated API
references, runtime and migration cases, smoke and regression substrate, and
implementation sandboxes.

Each row below names one directory, what it demonstrates, and the command that
runs it. Run every command from the repository root.

To learn Bijou, start with the two apps that browse the whole component set:

- **Components Library** (`npm run components`, [`components`](./components/)) shows one
  Component at a time, with its variants, in all four output modes: `interactive`, `static`,
  `pipe`, and `accessible`.
- **DOGFOOD** (`npm run dogfood`, [`docs`](./docs/README.md)) is the docs app built with Bijou:
  guides, the component field guide, packages, philosophy, and release notes.

Both use the same catalog of 42 component stories. Most single-component examples that earlier
versions of this index listed now live there as stories instead of as directories: accordion,
alert, badge, box, browsable list, canvas, confirm, custom component, file picker, gradient text,
help, hyperlink, input, interactive accordion, kbd, log, markdown, modal, multiselect, navigable
table, animated progress, separator, skeleton, split pane, stepper, tabs, timeline, toast,
viewport, and wizard.

To record the GIFs used in release material, run `npx tsx scripts/record-gifs.ts`.

## Start here

| Example | What it demonstrates | Run |
| --- | --- | --- |
| [`hello`](./hello/) | The smallest app: `startApp()` runs an `App` whose model holds one line of text. | `npm run hello` |
| [`counter`](./counter/) | A minimal TEA counter with `startApp()`, `App`, and `quit()`. | `npm run counter` |
| [`components`](./components/) | Components Library: 59 slides, 42 components in 15 sections, with output mode and right-to-left switches. | `npm run components` |
| [`docs`](./docs/README.md) | DOGFOOD, the docs app built with Bijou, in English, French, Spanish, and German. `npm run blocklab` opens the Block Lab workbench over the same stories. | `npm run dogfood` |

## Apps and showcases

| Example | What it demonstrates | Run |
| --- | --- | --- |
| [`hero`](./hero/) | The live hero dashboard app. `npm run record:hero` renders the scripted reel of DOGFOOD, Block Lab, the Components Library, and this app; `npm run record:modes` renders one UI in all four output modes. | `npm run hero` |
| [`showcase`](./showcase/) | A component explorer with 42 entries in 4 categories (Display 11, Data 11, Forms 8, TUI 12) and previews in `interactive`, `pipe`, and `accessible` modes. Secondary to the Components Library and DOGFOOD. | `npx tsx examples/showcase/main.ts` |
| [`fun`](./fun/) | Demos ported from the bijou-fun project: a rainbow gradient, a wormhole, metaballs steered by the pointer, a particle fluid tank, a FLIP dam break, and font demos. | `npm run fun` |
| [`composable`](./composable/) | A tabbed dashboard that combines `headerBox()`, `tabs()`, `table()`, `tree()`, `progressBar()`, and `timeline()` in a `flexSurface()` layout. | `npx tsx examples/composable/main.ts` |
| [`package-manager`](./package-manager/) | A simulated `npm install`: spinners and progress bars through resolve, download, and link, ending with an `alert()` and a `tree()`. | `npx tsx examples/package-manager/main.ts` |
| [`chat`](./chat/) | A chat UI: a `viewportSurface()` message list above an input line, laid out with `flexSurface()`. | `npx tsx examples/chat/main.ts` |
| [`stopwatch`](./stopwatch/) | A stopwatch with laps, start, stop, and reset, driven by `tick()`. | `npx tsx examples/stopwatch/main.ts` |
| [`split-editors`](./split-editors/) | Two scrollable viewports side by side, each with its own scroll state, and `Tab` to move focus. | `npx tsx examples/split-editors/main.ts` |
| [`image-viewer`](./image-viewer/) | A file sidebar beside a pane that renders the selected image as Braille or ASCII glyph art. Pass a directory or file after `--`. | `npm run img` (alias `npm run image-viewer`) |
| [`markdown-font`](./markdown-font/) | A Markdown reader that rasterizes each `# H1` to Braille with `RasterFont` and `rasterTextSurface()`; `--configure` sets fonts and sizes. | `npm run markdown-font -- examples/markdown-font/sample.md` |

## App shell

| Example | What it demonstrates | Run |
| --- | --- | --- |
| [`app-frame`](./app-frame/) | A compact `createFramedApp()` shell with tabs, pane focus, an inspector drawer, and the command palette. | `npm run app-frame` |
| [`release-workbench`](./release-workbench/) | The canonical multi-view `createFramedApp()` workbench, with split and grid pages, inspector drawers, notifications, and the command palette. | `npx tsx examples/release-workbench/main.ts` |
| [`transitions`](./transitions/) | Eight built-in page transitions in a framed app (`none`, `wipe`, `dissolve`, `grid`, `fade`, `melt`, `matrix`, `scramble`); `1`-`8` choose, `[` and `]` switch pages. | `npx tsx examples/transitions/main.ts` |
| [`command-palette`](./command-palette/) | `commandPaletteSurface()` and `commandPaletteKeyMap()`: a fixed search row above viewport-backed results. | `npx tsx examples/command-palette/main.ts` |
| [`status-bar`](./status-bar/) | `statusBarSurface()` as a segmented status rail for shell chrome. Prints once and exits. | `npx tsx examples/status-bar/main.ts` |

## Display components

These examples print once and exit, so they also work in a pipe.

| Example | What it demonstrates | Run |
| --- | --- | --- |
| [`table`](./table/) | `table()` as a passive row and column comparison grid. | `npx tsx examples/table/main.ts` |
| [`tree`](./tree/) | `tree()` for parent and child nesting, including right-to-left layout. | `npx tsx examples/tree/main.ts` |
| [`breadcrumb`](./breadcrumb/) | `breadcrumb()` path trails, including right-to-left layout. | `npx tsx examples/breadcrumb/main.ts` |
| [`paginator`](./paginator/) | `paginator()` page indicators as dots and as text. | `npx tsx examples/paginator/main.ts` |
| [`enumerated-list`](./enumerated-list/) | `enumeratedList()` in the numbered, `alpha`, `roman`, `bullet`, and `dash` styles. | `npx tsx examples/enumerated-list/main.ts` |
| [`note`](./note/) | `note()` as explanatory support inside a flow, titled and untitled. | `npx tsx examples/note/main.ts` |
| [`progress-static`](./progress-static/) | `progressBar()` at several completion states and widths. | `npx tsx examples/progress-static/main.ts` |
| [`logo`](./logo/) | `loadRandomLogo()` at several sizes, framed with `box()` and `headerBox()`. | `npx tsx examples/logo/main.ts` |

## Output modes and themes

| Example | What it demonstrates | Run |
| --- | --- | --- |
| [`pipe`](./pipe/) | One sample rendered in the `interactive`, `pipe`, and `accessible` output modes, to compare graceful lowering. | `npx tsx examples/pipe/main.ts` |
| [`theme`](./theme/) | The same Components in each of the six built-in theme presets, through `createBijou()`. | `npx tsx examples/theme/main.ts` |
| [`background-panels`](./background-panels/) | Background tokens across `box()`, `flex()`, `modal()`, and `toast()`. | `npx tsx examples/background-panels/main.ts` |

## Prompts

| Example | What it demonstrates | Run |
| --- | --- | --- |
| [`select`](./select/) | `select()` for one stored value from a short, stable set. | `npx tsx examples/select/main.ts` |
| [`filter`](./filter/) | `filter()` for one stored value from a large set, with search first. | `npx tsx examples/filter/main.ts` |
| [`textarea`](./textarea/) | `textarea()` multi-line input with cursor navigation. | `npx tsx examples/textarea/main.ts` |
| [`form-group`](./form-group/) | `group()` running `input()`, `select()`, `multiselect()`, and `confirm()` as one form. | `npx tsx examples/form-group/main.ts` |

## Layout, panes, and overlays

| Example | What it demonstrates | Run |
| --- | --- | --- |
| [`flex-layout`](./flex-layout/) | A sidebar and main layout with `flexSurface()` and `vstack()` that reflows on resize. | `npx tsx examples/flex-layout/main.ts` |
| [`grid-layout`](./grid-layout/) | `gridSurface()` with named areas and fixed and fractional tracks. | `npx tsx examples/grid-layout/main.ts` |
| [`focus-area`](./focus-area/) | `focusAreaSurface()`: a scrollable pane with a focus gutter and horizontal overflow. | `npx tsx examples/focus-area/main.ts` |
| [`pager`](./pager/) | `pagerSurface()` and `pagerKeyMap()`: a scrollable text viewer with a help line. | `npx tsx examples/pager/main.ts` |
| [`fullscreen`](./fullscreen/) | Centered content on the alternate screen, which `run()` enters by default. | `npx tsx examples/fullscreen/main.ts` |
| [`drawer`](./drawer/) | `drawer()` and `compositeSurface()`: a side panel that keeps the main task visible. | `npx tsx examples/drawer/main.ts` |
| [`tooltip`](./tooltip/) | `tooltip()` with `top`, `bottom`, `left`, and `right` placement around a movable target. | `npx tsx examples/tooltip/main.ts` |
| [`notifications`](./notifications/) | The app-managed notification system: `ACTIONABLE`, `INLINE`, and `TOAST` variants, placement, stacking, history, and `Shift+N` review. | `npx tsx examples/notifications/main.ts` |

## Graphs and plots

| Example | What it demonstrates | Run |
| --- | --- | --- |
| [`dag`](./dag/) | `dag()` as a passive dependency graph with badges and status tokens. Prints once and exits. | `npx tsx examples/dag/main.ts` |
| [`dag-fragment`](./dag-fragment/) | `dagSlice()` ancestor, descendant, and neighborhood slices rendered with `dag()`. Prints once and exits. | `npx tsx examples/dag-fragment/main.ts` |
| [`dag-stats`](./dag-stats/) | `dagStats()` structural metrics beside a graph render. Prints once and exits. | `npx tsx examples/dag-stats/main.ts` |
| [`dag-pane`](./dag-pane/) | `dagPane()`: keyboard navigation across nodes, with the active path highlighted. | `npx tsx examples/dag-pane/main.ts` |
| [`plot`](./plot/) | The plot grammar on `BrailleCanvas`: a synthetic chart showcase, and a host monitor with `btop`, `scope`, `force`, and `flame` views. | `npm run plot`; `npm run btop`, `npm run scope`, `npm run force-dag`, `npm run flame` |

## Motion and rendering

| Example | What it demonstrates | Run |
| --- | --- | --- |
| [`spinner`](./spinner/) | `spinnerFrame()` for indeterminate work, with phase messages. | `npx tsx examples/spinner/main.ts` |
| [`progress-download`](./progress-download/) | Per-item spinners and progress bars with an overall progress bar. | `npx tsx examples/progress-download/main.ts` |
| [`spring`](./spring/) | `animate()` with the `gentle`, `default`, `wobbly`, and `stiff` spring presets side by side. | `npx tsx examples/spring/main.ts` |
| [`timeline-anim`](./timeline-anim/) | A `sequence()` of five `animate()` commands that reveals a title, badges, and a progress bar. | `npx tsx examples/timeline-anim/main.ts` |
| [`splash`](./splash/) | A splash screen: a `sequence()` drops in a `gradientText()` logo on a spring, then the tagline. | `npx tsx examples/splash/main.ts` |
| [`perf-gradient`](./perf-gradient/) | A renderer stress test that repaints every cell in four scenes, with a frame time and memory panel. | `npm run perf` |

## Input events

| Example | What it demonstrates | Run |
| --- | --- | --- |
| [`print-key`](./print-key/) | A key event inspector with `kbd()` and modifier badges. Only `Ctrl+C` quits. | `npx tsx examples/print-key/main.ts` |
| [`mouse`](./mouse/) | A mouse event inspector: action, button, position, and modifiers for the last 10 events. | `npx tsx examples/mouse/main.ts` |

## Runtime references

These directories keep their historical `v3-*` names. They are the reference cases for the
current runtime.

| Example | What it demonstrates | Run |
| --- | --- | --- |
| [`v3-demo`](./v3-demo/) | The smallest surface-first app, sized from the runtime context. | `npx tsx examples/v3-demo/main.ts` |
| [`v3-css`](./v3-css/) | BCSS type, class, and id selectors, `var()` tokens, and `@media (width < 80)`. | `npx tsx examples/v3-css/main.ts` |
| [`v3-motion`](./v3-motion/) | Keyed layout motion with `motion({ key })`: a spring, a tween, and initial offsets. | `npx tsx examples/v3-motion/main.ts` |
| [`v3-subapp`](./v3-subapp/) | Fractal TEA with `createSubAppAdapter()`, `initSubApp()`, `updateSubApp()`, and `mount()`. | `npx tsx examples/v3-subapp/main.ts` |
| [`v3-worker`](./v3-worker/) | `runInWorker()` and `startWorkerApp()`, with a data channel between the main thread and the worker. | `npx tsx examples/v3-worker/main.ts` |
| [`v3-pipeline`](./v3-pipeline/) | A post-process middleware added through `run(app, { configurePipeline })`. | `npx tsx examples/v3-pipeline/main.ts` |

## Browser

| Example | What it demonstrates | Run |
| --- | --- | --- |
| [`web-gpu`](./web-gpu/) | Example apps on a `<canvas>` through `mountBijouCanvas()` and the WebGPU, WebGL2, and Canvas 2D presenters, with a HUD. See the [showcase topic](../docs/topics/web-gpu-showcase/README.md). | `npm ci --ignore-scripts`, then `npm run web-gpu` |

The web-gpu showcase and the `@flyingrobots/bijou-web` package it uses are workspace-only: the
package is private and is not published to npm.
