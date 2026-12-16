import type { OutputMode } from '@flyingrobots/bijou';
import { describe, expect, it } from 'vitest';
import { createFramedApp, createTestContext, makePage, wrapFrameMsg } from './app-frame.test-support.js';

// Transition animations play only in interactive mode: in static, pipe and accessible a page switch
// and the footer toggle show their end state at once (flyingrobots/bijou#1011).

const context = (mode: OutputMode) => createTestContext({ mode });
const TOGGLE_FOOTER = wrapFrameMsg({ type: 'toggle-footer' });
const NEXT_PAGE = { type: 'key' as const, key: ']', ctrl: false, alt: false, shift: false };

function framed(mode: OutputMode) {
  return createFramedApp({
    ctx: context(mode),
    pages: [makePage('p1', 'P1', 'm'), makePage('p2', 'P2', 'm')],
    transition: 'fade',
    transitionDuration: 20,
  });
}

describe('frame transitions by output mode', () => {
  it('animates a page switch in interactive mode', () => {
    const app = framed('interactive');
    const [model] = app.init();
    const [next, cmds] = app.update(NEXT_PAGE, model);
    expect(next.activePageId).toBe('p2');
    expect(next.transitionProgress).toBe(0);
    expect(cmds.length).toBeGreaterThan(0);
  });

  for (const mode of ['static', 'pipe', 'accessible'] as const) {
    it(`switches pages at once, with no transition, in ${mode} mode`, () => {
      const app = framed(mode);
      const [model] = app.init();
      const [next, cmds] = app.update(NEXT_PAGE, model);
      expect(next.activePageId).toBe('p2');
      // Progress 1 means the view draws the new page alone (app-frame-view-body.ts blends only below 1).
      expect(next.transitionProgress).toBe(1);
      expect(cmds).toEqual([]);
    });

    it(`toggles the footer to its final position at once in ${mode} mode`, () => {
      const app = framed(mode);
      const [model] = app.init();
      const [hidden, cmds] = app.update(TOGGLE_FOOTER, model);
      expect(hidden.footerVisible).toBe(false);
      expect(hidden.footerTranslateY).toBe(1);
      expect(cmds).toEqual([]);
    });
  }

  it('slides the footer in interactive mode', () => {
    const app = framed('interactive');
    const [model] = app.init();
    const [, cmds] = app.update(TOGGLE_FOOTER, model);
    expect(cmds).toHaveLength(1);
  });
});
