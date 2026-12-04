import { parseAnsiToSurface, type Surface } from '@flyingrobots/bijou';
import { createTestContext } from '@flyingrobots/bijou/adapters/test';
import { describe, expect, it } from 'vitest';
import {
  showcaseBookend, showcaseDissolve, showcaseProgress, SLIDE_TRANSITION_SECONDS, stepShowcaseSlide,
} from '../examples/showcase-deck.js';

const row = (surface: Surface, y: number): string => surface.getRow(y).map(({ char }) => char).join('');

describe('Mermaid showcase deck', () => {
  it('counts the opening and closing slides and fills the progress track at the end', () => {
    const ctx = createTestContext();
    const start = showcaseProgress(0, 5, 24, ctx);
    const end = showcaseProgress(4, 5, 24, ctx);
    expect(row(start, 0)).toContain('1 of 5');
    expect(row(end, 0)).toContain('5 of 5');
    expect(start.get(0, 0).bg).toBe(ctx.surface('elevated').bg);
    expect(end.get(0, 0).bg).toBe(ctx.semantic('accent').hex);
    expect(stepShowcaseSlide(0, -1, 5)).toBe(0);
    expect(stepShowcaseSlide(4, 1, 5)).toBe(4);
    expect(stepShowcaseSlide(3, 1, 5)).toBe(4);
  });

  it('shows the bookend titles and navigation as text in accessible output', () => {
    const ctx = createTestContext({ mode: 'accessible' });
    const start = showcaseBookend(false, 3, 80, 12, ctx);
    const end = showcaseBookend(true, 3, 80, 12, ctx);
    expect(row(start, 3)).toContain('MERMAID SHOWCASE');
    expect(row(end, 7)).toContain('Enter to restart');
  });

  it('dissolves during interactive playback and settles at the destination', () => {
    const ctx = createTestContext();
    const from = parseAnsiToSurface('A'.repeat(40), 40, 1);
    const to = parseAnsiToSurface('B'.repeat(40), 40, 1);
    expect(row(showcaseDissolve(from, to, 0, ctx), 0)).toBe(row(from, 0));
    const middle = row(showcaseDissolve(from, to, SLIDE_TRANSITION_SECONDS / 2, ctx), 0);
    expect(middle).toContain('A');
    expect(middle).toContain('B');
    expect(showcaseDissolve(from, to, SLIDE_TRANSITION_SECONDS, ctx)).toBe(to);
    expect(showcaseDissolve(from, to, 0, createTestContext({ mode: 'static' }))).toBe(to);
  });
});
