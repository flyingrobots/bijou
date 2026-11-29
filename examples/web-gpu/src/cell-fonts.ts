import type { GlyphAtlasCssFont } from '@flyingrobots/geordi-bijou-gpu';

/** A cell font the page bundles from fontsource (OFL-1.1); `index.css` declares every face. */
export interface CellFont {
  readonly id: string;
  readonly label: string;
  /** The `@font-face` family fontsource declares. */
  readonly face: string;
  /** The size whose advance fits the 9 CSS px cell. */
  readonly sizeCssPx: number;
  /** The weights the face has, of the two the rasterizer draws (400, and 700 for bold). */
  readonly weights: readonly string[];
}

const JETBRAINS_MONO: CellFont = { id: 'jetbrains-mono', label: 'JetBrains Mono', face: 'JetBrains Mono Variable', sizeCssPx: 14, weights: ['400', '700'] };

/**
 * The cell fonts the Cell font select offers, the default first. Sizes put each
 * advance near 8.4 px: Space Mono's is 0.61 em, VT323's 0.4 em, the rest 0.58 to 0.6 em.
 */
export const CELL_FONTS: readonly CellFont[] = [
  JETBRAINS_MONO,
  { id: 'sometype-mono', label: 'Sometype Mono', face: 'Sometype Mono Variable', sizeCssPx: 14, weights: ['400', '700'] },
  { id: 'geist-mono', label: 'Geist Mono', face: 'Geist Mono Variable', sizeCssPx: 14, weights: ['400', '700'] },
  { id: 'space-mono', label: 'Space Mono', face: 'Space Mono', sizeCssPx: 13, weights: ['400', '700'] },
  // VT323 has no bold face: the browser synthesizes bold.
  { id: 'vt323', label: 'VT323', face: 'VT323', sizeCssPx: 20, weights: ['400'] },
];

export const DEFAULT_CELL_FONT = JETBRAINS_MONO;

/** The named font, or the default for null or an unknown id. */
export function cellFontById(id: string | null): CellFont {
  return CELL_FONTS.find((font) => font.id === id) ?? DEFAULT_CELL_FONT;
}

/** None of the bundled faces has box-drawing, block or braille glyphs: those come from the host's fonts. */
const FALLBACKS = 'Menlo, "DejaVu Sans Mono", "Liberation Mono", monospace';

/** The atlas font for a cell font. Every choice keeps the same 9 × 18 CSS px cell, so a switch never changes the grid. */
export function cellCssFont(font: CellFont): GlyphAtlasCssFont {
  return { family: `"${font.face}", ${FALLBACKS}`, sizeCssPx: font.sizeCssPx, cellCssW: 9, cellCssH: 18 };
}

/** How long a mount or a switch waits for a face before it draws with the fallback fonts. */
const FACE_WAIT_MS = 3000;

const loads = new Map<string, Promise<void>>();

/**
 * Load a face in the weights the rasterizer draws. A canvas does not reliably
 * start a web font's download, and a face that arrives after the first glyphs
 * would rebuild the atlas mid-session, so callers wait for it first. Resolves,
 * never rejects: after a failure or the wait, the cells use the fallback fonts.
 */
export function loadCellFace(font: CellFont): Promise<void> {
  let load = loads.get(font.id);
  if (load === undefined) {
    load = Promise.race([
      Promise.all(font.weights.map((weight) => document.fonts.load(`${weight} ${String(font.sizeCssPx)}px "${font.face}"`)))
        .then(() => undefined, () => undefined),
      new Promise<void>((resolve) => { window.setTimeout(resolve, FACE_WAIT_MS); }),
    ]);
    loads.set(font.id, load);
  }
  return load;
}
