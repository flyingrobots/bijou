# `flexSurface()`, `vstack()`

Responsive sidebar + main layout. Resize the terminal to see the layout reflow; `q` or `Ctrl+C` quits.

![demo](demo.gif)

## Run

```sh
npx tsx examples/flex-layout/main.ts
```

## Code

```typescript
import { initDefaultContext } from '@flyingrobots/bijou-node';
import { box, separator, kbd, tree } from '@flyingrobots/bijou';
import {
  run, quit, isKeyMsg, isResizeMsg, type App,
  flexSurface, vstack,
} from '@flyingrobots/bijou-tui';
initDefaultContext();

interface Model {
  cols: number;
  rows: number;
}

interface Msg { type: 'quit' }

function terminalSize(): Model {
  return {
    cols: Number.isFinite(process.stdout.columns) ? process.stdout.columns : 80,
    rows: Number.isFinite(process.stdout.rows) ? process.stdout.rows : 24,
  };
}

const sidebarContent = tree([
  { label: 'src', children: [
    { label: 'components' },
    { label: 'forms' },
    { label: 'theme' },
  ]},
  { label: 'tests' },
  { label: 'package.json' },
]);

const app: App<Model, Msg> = {
  init: () => [terminalSize(), []],

  update: (msg, model) => {
    if (isResizeMsg(msg)) {
      return [{ cols: msg.columns, rows: msg.rows }, []];
    }
    if (isKeyMsg(msg)) {
      if (msg.key === 'q' || (msg.ctrl && msg.key === 'c')) return [model, [quit()]];
    }
    return [model, []];
  },

  view: (model) => {
    return flexSurface(
      { direction: 'column', width: model.cols, height: model.rows },
      // Header
      { basis: 3, content: (w) => {
        const header = `  [bijou]  Dashboard  [${String(model.cols)}×${String(model.rows)}]`;
        return vstack(separator({ width: w }), header, separator({ width: w }));
      }},
      // Body: sidebar + main
      { flex: 1, content: (w, h) =>
        flexSurface(
          { direction: 'row', width: w, height: h, gap: 1 },
          // Sidebar
          { basis: 24, content: () => {
            return vstack('  Files', '', sidebarContent);
          }},
          // Main content
          { flex: 1, content: (mw) => {
            const mainContent = box([
              'Main content area',
              '',
              `Available: ${String(mw)} cols`,
              '',
              'Resize the terminal to see',
              'the layout reflow.',
            ].join('\n'), { padding: { top: 1, bottom: 1, left: 2, right: 2 } });
            return mainContent;
          }},
        ),
      },
      // Footer
      { basis: 1, content: (w) => {
        return `  ${kbd('q')} quit  ${'─'.repeat(Math.max(0, w - 12))}`;
      }},
    );
  },
};

void run(app);
```

[← Examples](../README.md)
