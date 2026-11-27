# Bijou

![Bijou hero reel: the Bijou title, the render lab's raytracer, a live dashboard, one component in four output modes, DOGFOOD switching from English to Spanish, guidedFlow() and explainability(), the plot grammar, theme changes, and the install command](assets/recordings/hero.webp)

English · [Français](README.fr.md) · [Español](README.es.md) · [Deutsch](README.de.md)

Build terminal applications in TypeScript, from a small CLI to a full-screen workbench.

[Read the teaching book](https://github.com/flyingrobots/bijou-job-monitor/blob/main/book/bijou-book.pdf) · [Design Archive](docs/book/bijou-archive.pdf) · [Read the complete Bijou documentation book](docs/book/bijou-designs.pdf)

![DOGFOOD running in Ghostty, showing the component explorer, performance overlay, and braille chart](assets/screenshots/dogfood-components.png)

DOGFOOD is built with Bijou: a component explorer, live documentation, and a place to try layouts and themes. These are real Ghostty screenshots; [see Theme Lab and settings](assets/screenshots/README.md).

![The Components Library walking every slide: the title, each section slide, every component with its variant tabs, and the end slide](assets/recordings/components.webp)

The Components Library shows every Bijou component one slide at a time, with its variants and its output in each mode. Run it with `npm run components`.

## Try Bijou

Use Node.js 20.19 or newer in the 20 line, or Node.js 22.12 or newer, and npm, then run the application shown above:

```sh
git clone https://github.com/flyingrobots/bijou.git
cd bijou
npm ci
npm run build
npm run dogfood
```

Press **Enter** at the title screen. Explore with the arrow keys and **Tab**, open settings with **F2**, and quit with **q** or **Ctrl-C**.

For a smaller first example, run `npm run hello` or `npm run counter`.

To try Bijou without installing anything, open the
[demo gallery](https://flyingrobots.github.io/bijou/gallery.html) in a browser:
DOGFOOD, the soak bench and the [fun demos](https://flyingrobots.github.io/bijou/gallery.html?app=fun)
run there on a canvas. GitHub Pages publishes it from `main` (see
[`examples/web-gpu`](examples/web-gpu/README.md#published-site)).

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

Also in this release: right-to-left layout for `breadcrumb()`, `progressBar()`, `stepper()`, `paginator()`, `tree()`, `enumeratedList()`, `accordion()` and box titles; the Sapphire Noir palette behind `BIJOU_DARK` and `BIJOU_LIGHT`, with perceptual colour helpers; DOGFOOD in French, Spanish and German; the Components Library deck (`npm run components`); animated demos (`npm run fun`); and `SurfacePresenter`, a seam for hosts that are not terminals, shown in a browser by [`examples/web-gpu`](examples/web-gpu/README.md).

Version 8.0.0 is prepared on `main` and is not yet published to npm, where the latest release is 7.2.0; the scaffolder above installs the latest published release. See the [changelog](docs/CHANGELOG.md) for release details and compatibility changes.

## Platform support

Bijou is developed on macOS and Linux and verified on Linux, on Node.js 20 and 22.
CI runs the full test suite on Linux for both. Local tests also run in Linux
containers, so macOS behaviour is not verified separately.

> [!NOTE]
> **Windows is not supported at present.** Nothing verifies Bijou on Windows:
> the CI job that ran a focused set of tests in native Windows containers was
> switched off on 2026-11-24, because its worker ran out of storage before any
> test started, so it failed on every run and proved nothing
> ([flyingrobots/bijou#788](https://github.com/flyingrobots/bijou/issues/788)).
> Bijou may well work on Windows, in Windows Terminal or under WSL, but that is
> untested. Windows support returns when that job does.

## Keep going

[Documentation](docs/README.md) · [Application guide](docs/guides/getting-started.md) · [Contributor guide](docs/development.md) · [Issues](https://github.com/flyingrobots/bijou/issues) · [License](LICENSE)
