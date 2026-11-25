# `@flyingrobots/bijou-tui-app`

Batteries-included TUI app skeleton built on `createFramedApp()`.

## Package Role

- **Pure shell contract** — framed panes now stay on the surface/layout path. Shell panes render `Surface` or `LayoutNode`, not string views.
- **Truthful shell role** — this package is the opinionated shell layer in the Bijou stack, not the whole runtime. Use it when you want tabs, footer/help chrome, overlays, and a ready-to-run app frame.
- **Canonical release starter** — the scaffolder and current runtime references treat this package as the default way to stand up a polished full-screen Bijou app.

It ships a ready-to-run shell with sane defaults:
- full-screen framed app shell
- top tab bar (` | ` separators, active/inactive tab backgrounds), with a
  header row below it that shows the title and the active tab
- animated supplemental drawer on the first tab, open at startup (`o` toggles)
- page switching via `[` and `]`
- command palette (`ctrl+p` or `:`)
- quit confirmation on `q`, `escape` and `ctrl+c`
- two-line footer: status line above controls line
- full-width `─` separator row above the footer
- default two tabs:
  - tab 1 (`Home`): primary pane + supplemental drawer
  - tab 2 (`Split`): side-by-side split at a 1:2 ratio for compare/inspect flows

## When To Use It

Use `@flyingrobots/bijou-tui-app` when:
- your app has peer destinations that belong in tabs
- you want standardized shell chrome, help, status, and command discovery
- side work should live in a drawer instead of stealing the whole screen
- destructive exit or review flows should be handled by a modal

Avoid it when:
- you are building a one-shot CLI or prompt flow
- the UI is basically one document and does not need shell chrome
- you want a fully custom shell instead of adopting Bijou's opinionated starter

## Design-System Role

The starter is intentionally opinionated:
- tabs are for peer destinations
- the drawer is for supplemental side work, filters, inspection, and context
- the quit modal is for blocking confirmation
- the footer rows are shell chrome, not page content
- the split page demonstrates comparison and secondary-context layout, not generic filler

## Quick Scaffold

```sh
npm create bijou-tui-app@latest my-app
```

## Install

```sh
npm install @flyingrobots/bijou @flyingrobots/bijou-node @flyingrobots/bijou-tui @flyingrobots/bijou-tui-app
```

## Usage

```ts
import { initDefaultContext } from '@flyingrobots/bijou-node';
import { run } from '@flyingrobots/bijou-tui';
import { createTuiAppSkeleton } from '@flyingrobots/bijou-tui-app';

const ctx = initDefaultContext();

await run(
  createTuiAppSkeleton({
    ctx,
    title: 'FlyingRobots Console',
    statusMessage: ({ activeTabTitle }) => `${activeTabTitle} ready`,
  }),
  { mouse: true },
);
```

## API

`createTuiAppSkeleton(options): FramedApp<SkeletonPageModel, SkeletonMsg>`
returns a framed app from `createFramedApp()`. Run it with `run()` from
`@flyingrobots/bijou-tui`, with `app.run()`, or with `startApp()` from
`@flyingrobots/bijou-node`.

| Option | Default | Behaviour |
| --- | --- | --- |
| `ctx` | required | The `BijouContext` used for theme tokens and styling. |
| `title` | `'App'` | Title in the header row. |
| `tabs` | `Home` and `Split` | `SkeletonTab[]`. Must hold at least one tab, with unique ids. |
| `defaultTabId` | first tab | Initial tab. An unknown id falls back to the first tab. |
| `keyLegend` | `'[ ] pages \| o drawer \| tab panes \| ctrl+p commands \| q quit'` | Footer controls line. |
| `statusMessage` | none | Footer status line: a string, or `({ activeTabId, activeTabTitle }) => string`. |
| `themeTokens` | theme surfaces and borders | `SkeletonThemeTokens`: `headerBgToken`, `activeTabToken`, `inactiveTabToken`, `footerStatusToken`, `footerControlsToken`, `separatorToken`, `drawerBorderToken`, `drawerBgToken`, `modalBorderToken`, `modalBgToken`. |
| `globalKeys` | none | `KeyMap<SkeletonMsg>`. Its enabled bindings are added after the skeleton's global bindings. |

`createTuiAppSkeleton()` throws when `tabs` is empty, when two tabs share an
id, or when one tab sets both `render` and `layout`.

### Tabs

A `SkeletonTab` has `id`, `title`, and at most one of:

- `render(width, height, { ctx, tab, model })`: returns a `Surface` or
  `LayoutNode` for a single pane. Strings are not accepted.
- `layout({ ctx, tab, model })`: returns a `FrameLayoutNode` for splits, grids
  or other pane layouts.

A tab without either gets a built-in page by position: the first tab gets the
pane with the supplemental drawer, the second gets the split, and later tabs
get an empty pane. Only the built-in first page has the drawer and the `o`
binding.

This example is runnable in a terminal:

```ts
import { stringToSurface } from '@flyingrobots/bijou';
import { initDefaultContext } from '@flyingrobots/bijou-node';
import { createTuiAppSkeleton } from '@flyingrobots/bijou-tui-app';

const ctx = initDefaultContext();

const app = createTuiAppSkeleton({
  ctx,
  title: 'Inventory',
  tabs: [
    { id: 'home', title: 'Home' },
    {
      id: 'about',
      title: 'About',
      render: (width, height) => stringToSurface('Inventory 1.0', width, height),
    },
  ],
});

await app.run({ ctx });
```

### Exported types

`CreateTuiAppSkeletonOptions`, `SkeletonTab`, `SkeletonRenderContext`,
`SkeletonLayoutContext`, `SkeletonStatusContext`, `SkeletonThemeTokens`,
`SkeletonPageModel` (`ready`, `drawerOpen`, `drawerProgress`,
`quitConfirmOpen`) and `SkeletonMsg` (`request-quit`, `confirm-quit`,
`cancel-quit`, `toggle-drawer`, `drawer-progress`).

### Built-in defaults

- Frame keys: `[` / `]` tab switch, `tab` pane next, `shift+tab` pane prev,
  `ctrl+p` or `:` command palette, `/` search, `?` help, backtick perf HUD.
  The full list is in the
  [bijou-tui guide](../bijou-tui/GUIDE.md#frame-keys).
- Quit: the frame opens its quit confirmation for `q`, `escape` and
  `ctrl+c`. In it, `y` or `enter` quits, and `n`, `escape` or `q` stays.
- Skeleton keys: `o` toggles the drawer on the first built-in page. The
  skeleton also binds `q`/`ctrl+c` (request quit), `y`/`enter` (confirm) and
  `n`/`escape` (cancel) for its own quit modal, but the frame handles `q`,
  `escape` and `ctrl+c` before global keys.

For release upgrade notes, see the
[8.0.0 migration guide](../../docs/releases/8.0.0/migration-guide.md). The
historical [Migrating To Bijou v4.0.0 (R47)](../../docs/book/bijou-designs.pdf#page=322)
record covers the move to the shell-based app.

## Documentation

See the [Bijou repo](https://github.com/flyingrobots/bijou) for the full documentation map, architecture guide, and design system.
