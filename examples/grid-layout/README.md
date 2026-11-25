# `gridSurface()`

A named-area grid layout with fixed and fractional tracks. The grid fills the
terminal: a 22-column navigation track beside a `1fr` main track, and rows of
3 cells, `1fr`, and 6 cells. The areas are `header` across the top, `nav` and
`logs` on the left, and `main` spanning the two lower rows on the right, with a
gap of 1. Each cell is a `boxSurface()` that prints its own size, so resizing
the terminal shows how the tracks share the space.

## Run

```sh
npx tsx examples/grid-layout/main.ts
```

Resize the terminal to watch the tracks reflow. Press `q` or `Ctrl+C` to quit.

## Code

The layout call from `main.ts`:

```typescript
const layout = gridSurface({
  width: model.cols,
  height: bodyHeight,
  columns: [22, '1fr'],
  rows: [3, '1fr', 6],
  areas: [
    'header header',
    'nav main',
    'logs main',
  ],
  gap: 1,
  cells: {
    header: (w) => boxSurface('Grid layout primitive (fixed + fr tracks)', { width: w }),
    nav: (w, h) => boxSurface(`Navigation\n\n- Inbox\n- Build\n- Deploy\n\n${String(w)}x${String(h)}`, { width: w }),
    logs: (w, h) => boxSurface(`Logs\n\n[ok] build passed\n[ok] tests passed\n\n${String(w)}x${String(h)}`, { width: w }),
    main: (w, h) => boxSurface(`Main View\n\nUse this as a page body in appFrame()\n\n${String(w)}x${String(h)}`, { width: w }),
  },
});
```

[← Examples](../README.md)
