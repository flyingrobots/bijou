# Bijou

![Bijou hero reel: the Bijou title, the render lab's raytracer, a live dashboard, one component in four output modes, DOGFOOD switching from English to Spanish, guidedFlow() and explainability(), the plot grammar, theme changes, and the install command](assets/recordings/hero.webp)

English · [Français](README.fr.md) · [Español](README.es.md) · [Deutsch](README.de.md) · [简体中文](README.zh.md)

Build terminal applications in TypeScript, from a small CLI to a full-screen workbench.

[Read the teaching book](https://github.com/flyingrobots/bijou-job-monitor/blob/main/book/bijou-book.pdf) · [Design Archive](docs/book/bijou-archive.pdf) · [Read the complete Bijou documentation book](docs/book/bijou-designs.pdf)

![DOGFOOD running in Ghostty, showing the component explorer, performance overlay, and braille chart](assets/screenshots/dogfood-components.png)

DOGFOOD is built with Bijou: a component explorer, live documentation, and a place to try layouts and themes. These are real Ghostty screenshots; [see Theme Lab and settings](assets/screenshots/README.md).

![The Components Library walking every slide: the title, each section slide, every component with its variant tabs, and the end slide](assets/recordings/components.webp)

The Components Library shows every Bijou component one slide at a time, with its variants and its output in each mode. Run it with `npm run components`.

## Try Bijou

Use Node.js 22.12 or newer and npm, then run the application shown above:

```sh
git clone https://github.com/flyingrobots/bijou.git
cd bijou
npm ci
npm run dogfood
```

The terminal examples run directly from the checkout's TypeScript source after `npm ci`.

Press **Enter** at the title screen. Explore with the arrow keys and **Tab**, open settings with **F2**, and quit with **q** or **Ctrl-C**.

For a smaller first example, run `npm run hello` or `npm run counter`.

To try Bijou without installing anything, open the
[demo gallery](https://flyingrobots.github.io/bijou/gallery.html) in a browser:
DOGFOOD, the soak bench and the [fun demos](https://flyingrobots.github.io/bijou/gallery.html?app=fun)
run there on a canvas. GitHub Pages publishes it from `main` (see
[`examples/web-gpu`](examples/web-gpu/README.md#published-site)).

## Mermaid and font showcases

Run `npm run mermaid:app` to browse Mermaid diagrams with themed Braille headings, a slide progress bar, and a TypeScript listing for each diagram. Press **t** to hide the listing while presenting.

![Mermaid pie chart in the terminal, with Risque lettering and the deck progress bar](assets/screenshots/mermaid-fonts/mermaid-pie.png)

Run `npm run fonts:app` to try Google Fonts with your own text, sizes, colors, and available faces. The specimen deck previews gradient sweeps and grid stagger. `npm run fonts:animate` adds character, word, and line entrances.

![Risque font specimens rendered at four sizes in the terminal](assets/screenshots/mermaid-fonts/font-risque.png)

[Showcase guide](docs/guides/mermaid-and-fonts.md) · [Screenshot gallery](assets/screenshots/mermaid-fonts/README.md) · [SplitText and tween API](docs/guides/split-text.md)

## Build your own app

Create a starter project with the published scaffolder:

```sh
npm create bijou-tui-app@latest my-app
cd my-app
npm install
npm run dev
```

Follow the **[Job Monitor tutorial](https://github.com/flyingrobots/bijou-job-monitor)** to build, test, and ship a complete application alongside the teaching book. For a tiny app and package guidance, see [Build your first Bijou app](docs/guides/getting-started.md).

## Features

- **Components:** prompts, forms, tables, trees, charts, and reusable Blocks.
- **Application layouts:** panes, tabs, drawers, overlays, and command palettes.
- **Typed application state:** model, update, and view, with commands for effects.
- **Motion and typography:** springs, transitions, gradients, and raster fonts.
- **Themes and localization:** semantic colour tokens, dark and light themes, and translation tooling.
- **Output for different environments:** interactive terminals, pipes, and accessible text.

## What's New in v8.0.0

Configurable Markdown fonts, an animated DOGFOOD title, book-inspired dark and light themes, broader theme overrides, and corrected `NO_COLOR` behaviour. Try the typography demo with:

```sh
npm run markdown-font -- examples/markdown-font/sample.md --configure
```

See the [changelog](docs/CHANGELOG.md) for release details and compatibility changes.

## Platform support

Bijou is developed and verified on macOS and Linux, on Node.js 20 and 22. CI runs
the full test suite on Linux for both.

> [!NOTE]
> **Windows is partly verified.** On every pull request, CI builds Bijou on a
> GitHub-hosted Windows Server 2022 runner and runs a focused set of its tests
> there: the event bus, the pipeline, the Node host and the MCP server, among
> others. The rest of the suite runs only on Linux. Bijou in Windows Terminal is
> not tested.

## Keep going

[Documentation](docs/README.md) · [Application guide](docs/guides/getting-started.md) · [Contributor guide](docs/development.md) · [Issues](https://github.com/flyingrobots/bijou/issues) · [License](LICENSE)
