# Transitions

Demonstrates dynamic tab transition animations in a `createFramedApp()` shell with two pages. Each
page lists eight built-in transitions: `none`, `wipe`, `dissolve`, `grid`, `fade`, `melt`, `matrix`
and `scramble` (`melt` is selected at start). Press `1`-`8` to choose the transition for the next
page switch, then `[` or `]` to switch pages and play it. The command palette is enabled.

Custom shaders in this example family should return surface-native override data:

- `showNext` to choose the base page cell
- `overrideChar` for a simple glyph override that keeps the base cell styling
- `overrideCell` for a fully styled replacement cell
- `overrideRole` as `'marker'` or `'decoration'` so combinators can preserve or discard the override correctly

## Run

```sh
npx tsx examples/transitions/main.ts
```

## Code

Excerpt from `main.ts`; `makePage()` builds each page with its key map and pane layout.

```typescript
const app = createFramedApp<PageModel, Msg>({
  title: 'Bijou Transitions Demo',
  pages: [
    makePage('page-a', 'Page A'),
    makePage('page-b', 'Page B'),
  ],
  transition: 'none', // base default
  transitionDuration: 600,
  transitionOverride: (model) => model.selectedTransition,
  enableCommandPalette: true,
});

void run(app);
```

[← Examples](../README.md)
