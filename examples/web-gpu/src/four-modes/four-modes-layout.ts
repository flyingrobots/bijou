import { createSurface, type Cell, type OutputMode, type Surface } from '@flyingrobots/bijou';

/** The four output modes, in reading order: top left, top right, bottom left, bottom right. */
export const MODES: readonly OutputMode[] = ['interactive', 'static', 'pipe', 'accessible'];

/** Each mode's badge colour, as Four Ways to See shows them. */
export const BADGE: Readonly<Record<OutputMode, readonly [number, number, number]>> = {
  interactive: [235, 120, 60],
  static: [80, 160, 230],
  pipe: [90, 190, 120],
  accessible: [200, 120, 220],
};

export interface Rect { readonly x: number; readonly y: number; readonly width: number; readonly height: number }

/** Where one mode's quadrant sits: its badge row at `y`, and the app's own area, `body`, under it. */
export interface Quadrant { readonly mode: OutputMode; readonly badge: Rect; readonly body: Rect }

/**
 * The 2×2 grid inside a `columns` × `rows` window: row 0 is the title bar, the last row the note, and the
 * rows between are split in two, as are the columns. All four are the same size, and a body is at least 1 × 1.
 */
export function quadrants(columns: number, rows: number): readonly Quadrant[] {
  const top = 1;
  const area = Math.max(2, rows - 2);
  const halfW = Math.max(1, Math.floor(columns / 2));
  const halfH = Math.max(2, Math.floor(area / 2));
  return MODES.map((mode, index) => {
    const x = index % 2 === 0 ? 0 : halfW;
    const y = top + (index < 2 ? 0 : halfH);
    // Every pane is the same size, so a pane differs only by its mode; a spare column or row stays empty.
    const width = halfW;
    const height = halfH;
    return { mode, badge: { x, y, width, height: 1 }, body: { x, y: y + 1, width, height: Math.max(1, height - 1) } };
  });
}

/** The same characters with no colour or style: what `pipe` and `accessible` write is plain text. */
export function plain(source: Surface): Surface {
  const out = createSurface(source.width, source.height);
  for (let y = 0; y < source.height; y++) {
    for (let x = 0; x < source.width; x++) out.set(x, y, { char: source.get(x, y).char });
  }
  return out;
}

/** A cell's colours and modifiers as one comparable string; colour references may be objects. */
const ink = (cell: Cell): string => JSON.stringify([cell.fg, cell.bg, cell.fgRGB, cell.bgRGB, cell.modifiers]);

/** Whether two surfaces hold the same characters and colours, cell for cell. */
export function sameCells(a: Surface, b: Surface): boolean {
  if (a.width !== b.width || a.height !== b.height) return false;
  for (let y = 0; y < a.height; y++) {
    for (let x = 0; x < a.width; x++) {
      const left = a.get(x, y);
      const right = b.get(x, y);
      if (left.char !== right.char || ink(left) !== ink(right)) return false;
    }
  }
  return true;
}

/** Write `text` from (x, y), clipped to `width`, in `fg` on `bg`. */
export function write(surface: Surface, x: number, y: number, width: number, text: string, fg: readonly [number, number, number], bg: readonly [number, number, number]): void {
  [...new Intl.Segmenter().segment(text)].slice(0, Math.max(0, width)).forEach(({ segment }, i) => {
    surface.setRGB(x + i, y, segment, fg[0], fg[1], fg[2], bg[0], bg[1], bg[2]);
  });
}

/** A surface's characters, row by row. */
export const textOf = (surface: Surface): string => Array.from({ length: surface.height }, (_, y) => Array.from({ length: surface.width }, (__, x) => surface.get(x, y).char).join('')).join('\n');

/** Which quadrant's body holds a cell, with the cell in that body's own coordinates. */
export function hit(columns: number, rows: number, col: number, row: number): { index: number; col: number; row: number } | null {
  const index = quadrants(columns, rows).findIndex(({ body }: Quadrant) => col >= body.x && col < body.x + body.width && row >= body.y && row < body.y + body.height);
  const body = quadrants(columns, rows)[index]?.body;
  return body === undefined ? null : { index, col: col - body.x, row: row - body.y };
}
