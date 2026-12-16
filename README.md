# Bijou

Bijou is a TypeScript toolkit for terminal applications that people can also pipe into a file, read with a screen reader, or open in a browser. A job monitor, for example, can show a live chart at the terminal, print its data to stdout in a pipeline, and describe the same series in words. The plot and its data stay in one place. [See how plots render in each mode](docs/guides/declarative-data-viz.md).

**[Open the live demo gallery](https://flyingrobots.github.io/bijou/gallery.html)** · [Feature inventory](docs/features.md) · [Framework comparison](#compare-terminal-ui-frameworks) · [Build your first app](docs/guides/getting-started.md)

English · [Français](README.fr.md) · [Español](README.es.md) · [Deutsch](README.de.md) · [简体中文](README.zh.md)

![Bijou running a raytracer, dashboard, four-mode component demo, locale switcher, and plots](assets/recordings/hero.webp)

## Try Bijou

The browser gallery runs DOGFOOD, Bijou’s own documentation app, alongside a soak bench and interactive graphics demos. To explore in your own terminal, use Node.js 22.12 or later and npm.

```sh
git clone https://github.com/flyingrobots/bijou.git
cd bijou
npm ci
npm run dogfood
```

Press **Enter** to start. Use the arrows and **Tab** to navigate, **F2** for settings, and **q** to quit. For a tour of Component variants and output modes, run `npm run components`. For the raytracer, fluids, and generative sketches, run `npm run fun`. [Open the graphics demos in your browser](https://flyingrobots.github.io/bijou/gallery.html?app=fun).

## Build your own app

```sh
npm create bijou-tui-app@latest my-app
cd my-app
npm run dev
```

The scaffolder installs dependencies by default and gives you a working tabbed app. For a single-screen app, the whole contract fits in three functions. This counter takes a keypress, updates its model, and draws the new value into a Surface, Bijou’s grid of styled terminal cells.

```ts
import { stringToSurface } from '@flyingrobots/bijou';
import { startApp } from '@flyingrobots/bijou-node';
import { isKeyMsg, quit, type App } from '@flyingrobots/bijou-tui';

const counter: App<number> = {
  init: () => [0, []],
  update(msg, count) {
    if (isKeyMsg(msg) && msg.key === 'q') return [count, [quit()]];
    if (isKeyMsg(msg) && msg.key === '+') return [count + 1, []];
    return [count, []];
  },
  view: count => stringToSurface(`Count: ${count}\n+ to add, q to quit`, 32, 2),
};

await startApp(counter);
```

`update` returns the next model and any commands for the runtime to execute. A framed app uses the same pattern and adds panes, focus, overlays, a command palette, notifications, and settings. [Framed app tutorial](docs/guides/framed-app-tutorial.md) · [Build a complete job monitor](https://github.com/flyingrobots/bijou-job-monitor)

## What you can build

| When your app needs to… | Reach for… |
| --- | --- |
| Ask a question or guide someone through a form | Inputs, fuzzy selection, validation, conditional wizards, and explicit confirmation |
| Explore a large dataset | Navigable tables, trees, file pickers, scrollable viewports, split panes, and dependency graphs |
| Explain a decision | Markdown, evidence and rationale panels, guided flows, inspectable Blocks, and semantic scene actions |
| Show change over time | Layered plots, Braille and half-block canvases, heatmaps, force graphs, histograms, and flamegraphs |
| Ship the same workflow to different environments | Four output modes, theme tokens, locale catalogs, right-to-left layouts, Node and browser hosts |
| Reproduce what a user saw | Scripted keys and mouse input, an injected clock, frame diffs, replay events, and GIF recording |

The [feature inventory](docs/features.md) covers the packages, all Component families and standard Blocks, visualization, experimental renderers, authoring tools, and public API entry points.

## What's New in v8.0.0

Bijou 8.0.0 is stable. The [Gantt subpath](packages/bijou/README.md#group-measured-intervals) provides a typed offline renderer, and [`bijou_mermaid`](packages/bijou-mcp/README.md#bijou_mermaid) renders 33 diagram kinds as Unicode diagrams or accessible descriptions over MCP.

The Mermaid showcase runs from a repository checkout. Run `npm run build`, then `npm run mermaid:app`. Press **t** to see the TypeScript that draws the current diagram, **F3** to cycle theme families, and **Ctrl+T** to switch between light and dark. The deck uses the refreshed shell palettes and includes ten pairs from the [Theme Book survey](https://github.com/flyingrobots/theme-book/tree/main/docs/talks/theme-survey). [Mermaid guide](docs/guides/mermaid.md)

![Mermaid pie chart with a Risque heading and matching Braille slices and legend](assets/screenshots/mermaid-fonts/mermaid-pie.png)

Run `npm run fonts:app` to browse Google Fonts, type your own specimen, compare weights and italics, pick a random family or color, and add an exact size. Lettering keeps a steady baseline as you type. In `npm run fonts:animate`, try character, word, or line entrances and a gradient that sweeps across the Braille cells within each letter. The reusable APIs include `SplitText`, numeric property tweens, easing, repeat, yoyo, and grid stagger. [Fonts and animation guide](docs/guides/terminal-fonts.md) · [Screenshots](assets/screenshots/mermaid-fonts/README.md)

![The same Risque specimen at four raster sizes](assets/screenshots/mermaid-fonts/font-risque.png)

**Coming from v7.2.0.** The v8 work also adds the browser host and Canvas2D presenter, standard Blocks that draw their controls, wide-grapheme clipping and right-to-left split layouts, a keybinding inspector (**F9**), and ordered replay events. Markdown headings can use raster fonts, DOGFOOD has an animated title, and `NO_COLOR` preserves the detected output mode. [Changelog](docs/CHANGELOG.md)

## Compare terminal UI frameworks

Ink and OpenTUI are the closest matches for a TypeScript project. Bubble Tea shares Bijou’s model/update/view design. Textual addresses the same full-application and browser use cases in Python. Ratatui gives Rust authors direct control over a terminal frame.

Each **Winner** is the closest documented fit for the task in that row. Ties indicate two direct paths. A dash means the cited documentation did not establish that particular path. Companion packages are named where relevant. This comparison uses the projects’ documentation as reviewed on December 4, 2026.

| Task | Bijou | Ink | OpenTUI | Bubble Tea | Textual | Ratatui | Winner | Remarks |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Build a terminal view with React components and hooks | Typed views | React | React binding | Go model | Python widgets | Rust widgets | Ink / OpenTUI | Both expose React directly. Ink documents screen-reader props. OpenTUI also offers Solid on the same renderer. [Ink](https://github.com/vadimdemedes/ink) · [OpenTUI bindings](https://opentui.com/docs/) |
| Use typed messages and commands in an Elm-style app | TypeScript | Hooks | Events or bindings | Go | Messages | App-owned loop | Bijou / Bubble Tea | Both give effects a place outside the view. Language is the practical deciding factor. [Bijou app contract](docs/guides/getting-started.md) · [Bubble Tea](https://github.com/charmbracelet/bubbletea) |
| Keep a chart useful in a terminal, a pipe, and a text description | Four plot outputs | ARIA subset | — | — | — | — | Bijou | The plot API supplies pipe and accessible renderings. Ink supplies labels, roles, and a screen-reader hook for app-authored output. [Plot guide](docs/guides/declarative-data-viz.md) · [Ink accessibility](https://github.com/vadimdemedes/ink#screen-reader-support) |
| Build a widget application around CSS selectors and DOM queries | BCSS rules | Flexbox props | Yoga layout | Lip Gloss styles | TCSS and DOM queries | Constraints | Textual | Textual supports queries against live widgets and combines them with reactivity, screens, and a command palette. [Textual guide](https://textual.textualize.io/guide/) · [Lip Gloss](https://github.com/charmbracelet/lipgloss) |
| Switch between imperative TypeScript, React, and Solid | Typed views | React | All three | Go | Python | Rust | OpenTUI | The three front ends share renderables, layout, and input handling. [OpenTUI](https://opentui.com/docs/) |
| Draw directly into a Rust terminal frame | TS Surface | React tree | Rust binding | Go view | Widget tree | Immediate-mode frame | Ratatui | The application chooses when to draw and paints widgets into a frame. Its test backend can assert the resulting cells. [Rendering](https://ratatui.rs/concepts/rendering/) · [TestBackend](https://docs.rs/ratatui/latest/ratatui/backend/struct.TestBackend.html) |
| Put an existing workflow in a browser | Client-side canvas or semantic DOM | — | — | — | Python app via server | Ratzilla (Wasm) | Depends on host | Bijou and Ratzilla run client-side in different languages. Textual serves a Python process. [Ratzilla](https://github.com/ratatui/ratzilla) · [Bijou web host](docs/topics/bijou-web/README.md) · [Textual Serve](https://github.com/Textualize/textual-serve) |
| Animate individual letters in a raster font | SplitText and tweens | Animation hook | Timeline | Harmonica springs | Attribute animation | App draws frames | Bijou | Bijou splits an already laid-out run into targets and samples transforms per character, word, or line. [SplitText](docs/guides/terminal-fonts.md#animate-with-splittext) · [OpenTUI timeline](https://opentui.com/docs/application-apis/animation/) · [Harmonica](https://github.com/charmbracelet/harmonica) · [Textual animation](https://textual.textualize.io/guide/animation/) |
| Draw charts from series data | Layered marks and scales | React components | FrameBuffer | View plus Bubbles | Sparkline | Chart and Canvas widgets | Bijou for layered plots | Bijou derives axes and domains across marks. Ratatui also provides a chart with datasets and axes. [Plot grammar](docs/guides/declarative-data-viz.md) · [Ratatui chart](https://ratatui.rs/examples/widgets/chart/) |
| Drive an app through a UI test | Script, clock, frame diff | Ink Testing Library | In-memory renderer | Model/update tests | Pilot and selectors | TestBackend | Textual for widget interaction | Pilot can click a widget by CSS selector. For a cell-level assertion, Ratatui and Bijou expose the rendered grid. [Pilot](https://textual.textualize.io/guide/testing/) · [Ink Testing Library](https://github.com/vadimdemedes/ink-testing-library) · [OpenTUI testing](https://opentui.com/docs/core-concepts/testing/) |
| Hand locale catalogs to translators | CSV, TSV, JSON and XLSX | — | — | — | — | — | Bijou | Source hashes identify stale translations. A workbook can round-trip through the first-party tools and compile into per-locale runtime catalogs. [Translation tooling](packages/bijou-i18n-tools/README.md) |

## Platform support

The Node host targets macOS and Linux. Windows CI builds the workspace and exercises focused unit tests. The browser host provides keyboard, pointer, and resize input for compatible apps. Apps that read the filesystem or launch workers need a host that provides those capabilities. [Browser host capabilities](packages/bijou-web/README.md) · [Development and validation](docs/development.md)

[Documentation map](docs/README.md) · [Teaching book](https://github.com/flyingrobots/bijou-job-monitor/blob/main/book/bijou-book.pdf) · [Read the complete Bijou documentation book](docs/book/bijou-designs.pdf) · [Design Archive](docs/book/bijou-archive.pdf) · [Issues](https://github.com/flyingrobots/bijou/issues) · [License](LICENSE)
