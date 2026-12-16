import { describe, expect, it } from 'vitest';
import { createSurface, type Surface } from '@flyingrobots/bijou';
import { createTestContext } from '@flyingrobots/bijou/adapters/test';
import { createSplitPaneState, splitPane, splitPaneLayout, splitPaneSurface } from './split-pane.js';
import { grid, gridLayout, gridSurface } from './grid.js';

const fill = (char: string) => (width: number, height: number): Surface =>
  createSurface(width, height, { char, empty: false });
const rowOf = (surface: Surface, y = 0): string =>
  Array.from({ length: surface.width }, (_, x) => surface.get(x, y).char).join('');
const interactive = (direction?: 'ltr' | 'rtl') => createTestContext({ mode: 'interactive', ...(direction ? { direction } : {}) });
const stripSgr = (text: string): string => text.replace(new RegExp(`${String.fromCharCode(0x1b)}\\[[0-9;]*m`, 'gu'), '');
const state = createSplitPaneState({ ratio: 0.3 });
const SPLIT = { width: 11, height: 2 } as const;

describe('splitPane, splitPaneSurface and splitPaneLayout follow the inline direction', () => {
  it('puts pane A on the right under an rtl context, with the ltr sizes', () => {
    const ltr = splitPaneLayout(state, { ...SPLIT, ctx: interactive('ltr') });
    const rtl = splitPaneLayout(state, { ...SPLIT, ctx: interactive('rtl') });
    expect(rtl.paneA).toEqual({ ...ltr.paneA, col: SPLIT.width - ltr.paneA.width });
    expect(rtl.paneB).toEqual({ ...ltr.paneB, col: 0 });
    expect(rowOf(splitPaneSurface(state, { ...SPLIT, ctx: interactive('ltr'), paneA: fill('a'), paneB: fill('b') })))
      .toBe('aaa│bbbbbbb');
    expect(rowOf(splitPaneSurface(state, { ...SPLIT, ctx: interactive('rtl'), paneA: fill('a'), paneB: fill('b') })))
      .toBe('bbbbbbb│aaa');
    expect(splitPane(state, { ...SPLIT, ctx: interactive('rtl'), paneA: () => 'a', paneB: () => 'b' }).split('\n')[0])
      .toBe('b      │a  ');
  });

  it('lets an explicit inlineDirection override the context, and never mirrors columns or pipe output', () => {
    const ltr = splitPaneLayout(state, SPLIT);
    expect(splitPaneLayout(state, { ...SPLIT, ctx: interactive('rtl'), inlineDirection: 'ltr' })).toEqual(ltr);
    expect(splitPaneLayout(state, { ...SPLIT, inlineDirection: 'rtl' }).paneA.col).toBe(8);
    expect(splitPaneLayout(state, { ...SPLIT, direction: 'column', inlineDirection: 'rtl' }))
      .toEqual(splitPaneLayout(state, { ...SPLIT, direction: 'column' }));
    for (const mode of ['pipe', 'accessible'] as const) {
      expect(splitPaneLayout(state, { ...SPLIT, ctx: createTestContext({ mode, direction: 'rtl' }) })).toEqual(ltr);
    }
  });
});

describe('grid, gridSurface and gridLayout follow the inline direction', () => {
  const GRID = {
    width: 12, height: 1, columns: [3, '1fr'], rows: ['1fr'], areas: ['nav main'], gap: 1,
  } as const;

  it('reads area columns from the right under an rtl context and keeps area order logical', () => {
    const rtl = gridLayout({ ...GRID, ctx: interactive('rtl') });
    expect([...rtl.keys()]).toEqual([...gridLayout(GRID).keys()]);
    expect(rtl.get('nav')).toEqual({ row: 0, col: 9, width: 3, height: 1 });
    expect(rtl.get('main')).toEqual({ row: 0, col: 0, width: 8, height: 1 });
    const cells = { nav: fill('n'), main: fill('m') };
    expect(rowOf(gridSurface({ ...GRID, cells }))).toBe('nnn mmmmmmmm');
    expect(rowOf(gridSurface({ ...GRID, cells, ctx: interactive('rtl') }))).toBe('mmmmmmmm nnn');
    const text = grid({ ...GRID, cells: { nav: () => 'nnn', main: () => 'main' }, inlineDirection: 'rtl' });
    expect(stripSgr(text)).toBe('main     nnn');
  });

  it('lets an explicit ltr inlineDirection pin physical order and keeps pipe output unmirrored', () => {
    expect(gridLayout({ ...GRID, ctx: interactive('rtl'), inlineDirection: 'ltr' })).toEqual(gridLayout(GRID));
    expect(gridLayout({ ...GRID, ctx: createTestContext({ mode: 'pipe', direction: 'rtl' }) })).toEqual(gridLayout(GRID));
  });
});
