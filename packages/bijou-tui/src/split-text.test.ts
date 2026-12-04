import { describe, expect, it } from 'vitest';
import { RasterFont, RasterFontGlyph, SplitText, splitTextMotion } from './index.js';

const block = new RasterFontGlyph(
  { advance: 4, left: 0, top: -4, width: 4, height: 4, columns: 1, rows: 1 },
  new Uint8Array([1]),
);
const blank = new RasterFontGlyph(block.geometry, new Uint8Array([0]));
const font = new RasterFont({
  family: 'Blocks', lineHeight: 4, fallback: 'A',
  glyphs: new Map([['A', block], [' ', blank]]),
});

describe('SplitText', () => {
  it('splits graphemes, words, and visual lines while respecting explicit breaks', () => {
    const split = SplitText.create('Á BC\nD', { font, size: 4, columns: 5 });
    expect(split.chars.map(({ text }) => text)).toEqual(['Á', 'B', 'C', 'D']);
    expect(split.words.map(({ text }) => text)).toEqual(['Á', 'BC', 'D']);
    expect(split.lines.map(({ text }) => text)).toEqual(['Á', 'BC', 'D']);
  });

  it('moves and fades characters independently, with a fixed resting layout', () => {
    const split = SplitText.create('A A', { font, size: 4, columns: 12 });
    const tween = splitTextMotion.from(split.chars, { x: 4, opacity: 0, duration: 1, stagger: 1, ease: 'linear' });
    const idle = split.render({ rows: 2 });
    expect(idle.get(0, 0).char).toBe('⣿');
    expect(idle.get(4, 0).char).toBe('⣿');
    expect(split.render({ rows: 2, tween, time: 0 }).get(0, 0).char).toBe('⠀');
    const halfway = split.render({ rows: 2, tween, time: 0.5 });
    expect(halfway.get(1, 0).char).toMatch(/^[⠁-⣿]$/u);
    expect(halfway.get(4, 0).char).toBe('⠀');
    expect(split.render({ rows: 2, tween, time: 2 }).get(4, 0).char).toBe('⣿');
    tween.revert();
    expect(split.render({ rows: 2, tween, time: 0 }).get(0, 0).char).toBe('⣿');
  });

  it('moves both characters in a word together and keeps plain output readable', () => {
    const split = SplitText.create('AA A', { font, size: 4, columns: 12, type: 'words' });
    expect(split.chars).toEqual([]);
    const tween = splitTextMotion.from(split.words, { y: 4, duration: 1, stagger: 1, opacity: 1 });
    expect(split.render({ rows: 2, tween }).get(2, 1).char).toBe('⣿');
    expect(split.render({ rows: 2, tween, mode: 'static' }).get(2, 0).char).toBe('⣿');
    expect(split.render({ rows: 2, tween, reducedMotion: true }).get(2, 0).char).toBe('⣿');
    expect(split.render({ rows: 2, tween, mode: 'pipe' }).get(0, 0).char).toBe('A');
    expect(split.render({ rows: 2, tween, mode: 'accessible' }).get(3, 0).char).toBe('A');
  });

  it('projects a line around its horizontal axis', () => {
    const split = SplitText.create('A', { font, size: 4, columns: 12 });
    const tween = splitTextMotion.from(split.lines, { rotationX: 90, duration: 1 });
    expect(split.render({ rows: 2, tween }).get(0, 0).char).toBe('⠀');
    expect(split.render({ rows: 2, tween, time: 1 }).get(0, 0).char).toBe('⣿');
  });

  it.each(['pipe', 'accessible'] as const)('wraps readable %s output by terminal columns at any font size', (mode) => {
    for (const size of [1, 16]) {
      const split = SplitText.create('A A A A', { font, size, columns: 4 });
      const plain = split.render({ rows: 2, mode });
      for (const row of [0, 1]) {
        expect(plain.get(0, row).char).toBe('A');
        expect(plain.get(2, row).char).toBe('A');
      }
      const paragraphs = SplitText.create('A\r\n\nA', { font, size, columns: 4 }).render({ rows: 3, mode });
      expect([0, 1, 2].map((row) => paragraphs.get(0, row).char)).toEqual(['A', ' ', 'A']);
    }
  });

  it('keeps a narrow stem visible at rest, during rotation, and after revert', () => {
    const stem = new RasterFontGlyph({ ...block.geometry, columns: 4 }, new Uint8Array([1]));
    const thin = new RasterFont({ family: 'Thin', lineHeight: 4, glyphs: new Map([['I', stem]]) });
    const split = SplitText.create('I', { font: thin, size: 1, columns: 2 });
    const tween = splitTextMotion.from(split.chars, { rotation: 45, duration: 1 });
    const visible = (time: number): boolean => {
      const frame = split.render({ rows: 1, x: 1, y: 1, tween, time });
      return [0, 1].some((x) => /[⠁-⣿]/u.test(frame.get(x, 0).char));
    };
    expect(visible(1)).toBe(true);
    expect(visible(0.25)).toBe(true);
    tween.revert();
    expect(visible(0)).toBe(true);
  });

  it('projects minified ink onto exactly the covered Braille dots', () => {
    for (const [bit, expected] of [[1, '⡇'], [8, '⢸'], [0, '⠀']] as const) {
      const glyph = new RasterFontGlyph({ ...block.geometry, height: 8, top: -8, columns: 4 }, new Uint8Array([bit]));
      const atlas = new RasterFont({ family: 'Stems', lineHeight: 8, glyphs: new Map([['I', glyph]]) });
      const frame = SplitText.create('I', { font: atlas, size: 4, columns: 1 }).render({ rows: 1 });
      expect(frame.get(0, 0).char).toBe(expected);
    }
  });

  it('resolves per-target rotations once and restores resting text on revert', () => {
    const split = SplitText.create('A\nA', { font, size: 4, columns: 12 });
    const tween = splitTextMotion.from(split.lines, {
      rotation: 'random(-80, 80)', rotationX: -100, transformOrigin: '50% 50% -4px',
      random: () => 0.75,
    });
    expect(tween.sample(split.lines[0], 0)?.rotation).toBe(40);
    expect(tween.sample(split.lines[0], tween.duration)).toBeUndefined();
    split.revert();
    expect(split.lines).toEqual([]);
    expect(split.render({ rows: 2, tween, time: 0 }).get(0, 1).char).toBe('⣿');
  });
});
