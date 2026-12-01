import { describe, expect, it } from 'vitest';
import { createFramedApp } from './app-frame.js';
import type { FramePage } from './app-frame-page-contract.js';
import {
  createInteractiveContext,
  scheduleKeys,
  textView,
  type Msg,
  type PageModel,
} from './app-frame.test-support.part01.js';

const COLUMNS = 41;
const ROWS = 8;
const page: FramePage<PageModel, Msg> = {
  id: 'home',
  title: 'Home',
  init: () => [{ count: 0 }, []],
  update: (_msg, model) => [model, []],
  layout: () => ({
    kind: 'split',
    splitId: 's',
    state: { ratio: 0.5, focused: 'a' },
    paneA: { kind: 'pane', paneId: 'start', render: () => textView('START') },
    paneB: { kind: 'pane', paneId: 'end', render: () => textView('END') },
  }),
};

describe('hosted RTL split docking', () => {
  it('moves the displayed start pane left using the run context', async () => {
    const app = createFramedApp({ pages: [page], initialColumns: COLUMNS, initialRows: ROWS });
    const { clock, ctx } = createInteractiveContext({
      direction: 'rtl',
      runtime: { columns: COLUMNS, rows: ROWS },
    });
    scheduleKeys(ctx, clock, [
      { at: 20, key: '\x1b[1;6D' },
      { at: 40, key: '\x03' },
      { at: 50, key: '\x03' },
    ]);

    const startColumns: number[] = [];
    const run = app.run({
      ctx,
      presenter: {
        present(_current, next) {
          const row = Array.from({ length: next.width }, (_, col) => next.get(col, 1).char).join('');
          const start = row.indexOf('START');
          if (start >= 0) startColumns.push(start);
        },
      },
    });
    await clock.advanceByAsync(80);
    await run;

    expect(startColumns[0]).toBeGreaterThan(20);
    expect(startColumns.some((col) => col < 20)).toBe(true);
  });
});
