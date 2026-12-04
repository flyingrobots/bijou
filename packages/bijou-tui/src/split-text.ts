import { parseAnsiToSurface, wrapToWidth, type BijouContext, type ColorRef, type Surface } from '@flyingrobots/bijou';
import type { RasterFont } from './raster-font.js';
import { rasterToGlyphSurface } from './raster-glyph.js';
import { layoutSplitText, type SplitTextTarget } from './split-text-layout.js';
import type { SplitTextTween } from './split-text-motion.js';
import { paintSplitGlyph, textTransform } from './split-text-paint.js';

type SplitKind = 'chars' | 'words' | 'lines';

export interface SplitTextOptions {
  readonly font: RasterFont;
  /** Braille dots per font line height. */
  readonly size: number;
  /** Wrap before words at this terminal column count. */
  readonly columns: number;
  /** Comma-separated target kinds. All three are exposed by default. */
  readonly type?: string;
}

export interface SplitTextRenderOptions {
  readonly rows: number;
  /** Position in Braille dots. */
  readonly x?: number;
  readonly y?: number;
  readonly fg?: ColorRef;
  readonly tween?: SplitTextTween;
  readonly time?: number;
  readonly mode?: BijouContext['mode'];
  readonly reducedMotion?: boolean;
}

function renderedTarget(kind: SplitKind, kinds: ReadonlySet<string>, targets: readonly SplitTextTarget[]) {
  return Object.freeze(kinds.has(kind) ? targets : []);
}

/** Immutable text layout with optional character, word, and visual-line tween targets. */
export class SplitText {
  readonly #layout: ReturnType<typeof layoutSplitText>;
  readonly #text: string;
  readonly #scale: number;
  readonly #columns: number;
  readonly #baseline: number;
  readonly #chars: readonly SplitTextTarget[];
  readonly #words: readonly SplitTextTarget[];
  readonly #lines: readonly SplitTextTarget[];
  #active = true;

  private constructor(text: string, { font, size, columns, type = 'chars,words,lines' }: SplitTextOptions) {
    if (!Number.isInteger(columns) || columns < 1 || columns > 4096 || !Number.isFinite(size)
      || size < 1 || size > 1024 || text.length > 20000 || /[^\P{Cc}\r\n\t]/u.test(text)) {
      throw new RangeError('Invalid split text size, columns, or text.');
    }
    const kinds = new Set(type.split(',').map((kind) => kind.trim()));
    if ([...kinds].some((kind) => kind !== 'chars' && kind !== 'words' && kind !== 'lines')) {
      throw new RangeError('SplitText type must list chars, words, or lines.');
    }
    this.#scale = size / font.lineHeight;
    if (!Number.isFinite(this.#scale)) throw new RangeError('Split text scale overflow.');
    this.#columns = columns;
    this.#text = text.replace(/\r\n?/gu, '\n').replaceAll('\t', '    ');
    this.#layout = layoutSplitText(text, font, this.#scale, columns * 2);
    const words = this.#layout.flatMap((line) => line.words);
    const chars = words.flatMap((word) => word.chars);
    this.#chars = renderedTarget('chars', kinds, chars.map(({ target }) => target));
    this.#words = renderedTarget('words', kinds, words.map(({ target }) => target));
    this.#lines = renderedTarget('lines', kinds, this.#layout.map(({ target }) => target));
    this.#baseline = chars.reduce((ascent, char) => char.glyphs.reduce(
      (height, { glyph }) => Math.max(height, -glyph.geometry.top * this.#scale), ascent,
    ), 0);
  }

  public static create(text: string, options: SplitTextOptions): SplitText {
    return new SplitText(text, options);
  }

  public get isSplit(): boolean { return this.#active; }
  public get chars(): readonly SplitTextTarget[] { return this.#active ? this.#chars : []; }
  public get words(): readonly SplitTextTarget[] { return this.#active ? this.#words : []; }
  public get lines(): readonly SplitTextTarget[] { return this.#active ? this.#lines : []; }

  /** Clear the exposed targets and render the resting layout on subsequent frames. */
  public revert(): void { this.#active = false; }

  public render({
    rows, x = 0, y = 0, fg, tween, time = 0, mode = 'interactive', reducedMotion = false,
  }: SplitTextRenderOptions): Surface {
    const columns = this.#columns;
    if (!Number.isInteger(rows) || rows < 1 || rows > 1024 || columns * rows > 131072
      || ![x, y, time].every(Number.isFinite)) {
      throw new RangeError('Split text frame exceeds its dimension budget or uses invalid coordinates.');
    }
    if (mode === 'accessible' || mode === 'pipe') {
      return parseAnsiToSurface(wrapToWidth(this.#text, columns).join('\n'), columns, rows);
    }
    const width = columns * 2;
    const height = rows * 4;
    const frame = { width, height, data: new Uint8ClampedArray(width * height * 4), budget: 16 * 1024 * 1024 };
    const active = this.#active && mode === 'interactive' && !reducedMotion ? tween : undefined;
    for (const line of this.#layout) {
      const linePose = active?.sample(line.target, time);
      for (const word of line.words) {
        const wordPose = linePose === undefined ? active?.sample(word.target, time) : undefined;
        for (const char of word.chars) {
          const charPose = linePose === undefined && wordPose === undefined ? active?.sample(char.target, time) : undefined;
          const target = linePose !== undefined ? line.target : wordPose !== undefined ? word.target : char.target;
          const transform = textTransform(target, linePose ?? wordPose ?? charPose, x, y);
          for (const glyph of char.glyphs) paintSplitGlyph(frame, glyph, this.#scale, this.#baseline, transform);
        }
      }
    }
    const surface = rasterToGlyphSurface(frame, { columns, rows, renderer: { kind: 'braille' } });
    if (fg !== undefined) {
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < columns; col++) {
          const cell = surface.get(col, row);
          if (!cell.empty) surface.set(col, row, { ...cell, fg });
        }
      }
    }
    return surface;
  }
}
