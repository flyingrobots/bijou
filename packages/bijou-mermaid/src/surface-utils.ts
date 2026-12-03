// code-dojo: allow-large-file
import { createSurface, surfaceToString, type StylePort, type Surface } from '@flyingrobots/bijou';

// Bitmask for orthogonal line connections in a cell: N=1, E=2, S=4, W=8.
export const N = 1;
export const E = 2;
export const S = 4;
export const W = 8;

const JUNCTION_SOLID: Record<number, string> = {
  [N | S]: '│',
  [N]: '│',
  [S]: '│',
  [E | W]: '─',
  [E]: '─',
  [W]: '─',
  [S | E]: '┌',
  [S | W]: '┐',
  [N | E]: '└',
  [N | W]: '┘',
  [N | S | E]: '├',
  [N | S | W]: '┤',
  [E | W | S]: '┬',
  [E | W | N]: '┴',
  [N | S | E | W]: '┼',
};

const JUNCTION_DASHED: Record<number, string> = {
  ...JUNCTION_SOLID,
  [N | S]: '┆',
  [N]: '┆',
  [S]: '┆',
  [E | W]: '┄',
  [E]: '┄',
  [W]: '┄',
};

export function writeSurfaceText(
  surface: Surface,
  x: number,
  y: number,
  text: string,
  fg?: string,
  bg?: string,
  modifiers?: readonly ('bold' | 'dim' | 'italic' | 'underline')[],
): void {
  let col = Math.round(x);
  const row = Math.round(y);
  if (row < 0 || row >= surface.height) return;
  for (const ch of text) {
    if (col >= 0 && col < surface.width) {
      surface.set(col, row, { char: ch, fg, bg, modifiers: modifiers ? [...modifiers] : undefined });
    }
    col++;
  }
}

export function drawSurfaceBox(
  surface: Surface,
  x: number,
  y: number,
  w: number,
  h: number,
  opts: {
    rounded?: boolean;
    dashed?: boolean;
    fg?: string;
    bg?: string;
  } = {},
): void {
  const x0 = Math.round(x);
  const y0 = Math.round(y);
  const x1 = x0 + Math.max(2, Math.round(w)) - 1;
  const y1 = y0 + Math.max(2, Math.round(h)) - 1;

  const tl = opts.rounded ? '╭' : '┌';
  const tr = opts.rounded ? '╮' : '┐';
  const bl = opts.rounded ? '╰' : '└';
  const br = opts.rounded ? '╯' : '┘';
  const horiz = opts.dashed ? '┄' : '─';
  const vert = opts.dashed ? '┆' : '│';

  for (let r = y0; r <= y1; r++) {
    for (let c = x0; c <= x1; c++) {
      if (r === y0 && c === x0) surface.set(c, r, { char: tl, fg: opts.fg, bg: opts.bg });
      else if (r === y0 && c === x1) surface.set(c, r, { char: tr, fg: opts.fg, bg: opts.bg });
      else if (r === y1 && c === x0) surface.set(c, r, { char: bl, fg: opts.fg, bg: opts.bg });
      else if (r === y1 && c === x1) surface.set(c, r, { char: br, fg: opts.fg, bg: opts.bg });
      else if (r === y0 || r === y1) surface.set(c, r, { char: horiz, fg: opts.fg, bg: opts.bg });
      else if (c === x0 || c === x1) surface.set(c, r, { char: vert, fg: opts.fg, bg: opts.bg });
      else surface.set(c, r, { char: ' ', bg: opts.bg });
    }
  }
}

export function addOrthoSegment(
  maskGrid: Uint8Array,
  width: number,
  height: number,
  c0: number,
  r0: number,
  c1: number,
  r1: number,
): void {
  const setBit = (c: number, r: number, bit: number): void => {
    if (c >= 0 && c < width && r >= 0 && r < height) {
      maskGrid[r * width + c]! |= bit;
    }
  };
  if (c0 === c1 && r0 === r1) return;
  if (r0 === r1) {
    const step = c1 > c0 ? 1 : -1;
    const dirA = step > 0 ? E : W;
    const dirB = step > 0 ? W : E;
    for (let c = c0; c !== c1; c += step) {
      setBit(c, r0, dirA);
      setBit(c + step, r0, dirB);
    }
  } else if (c0 === c1) {
    const step = r1 > r0 ? 1 : -1;
    const dirA = step > 0 ? S : N;
    const dirB = step > 0 ? N : S;
    for (let r = r0; r !== r1; r += step) {
      setBit(c0, r, dirA);
      setBit(c0, r + step, dirB);
    }
  }
}

export function rasterizeOrthoRoute(
  maskGrid: Uint8Array,
  width: number,
  height: number,
  route: number[],
): { startDir: [number, number]; endDir: [number, number]; startPt: [number, number]; endPt: [number, number] } {
  const pts: Array<{ c: number; r: number; axis: number }> = [];
  for (let i = 0; i < route.length; i += 3) {
    const c = Math.round(route[i]!);
    const r = Math.round(route[i + 1]!);
    const axis = route[i + 2]!;
    const prev = pts[pts.length - 1];
    if (!prev || prev.c !== c || prev.r !== r) {
      pts.push({ c, r, axis });
    }
  }
  if (pts.length < 2) {
    const p = pts[0] ?? { c: 0, r: 0 };
    return { startDir: [0, 0], endDir: [0, 1], startPt: [p.c, p.r], endPt: [p.c, p.r] };
  }

  const expanded: Array<[number, number]> = [[pts[0]!.c, pts[0]!.r]];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]!;
    const b = pts[i]!;
    if (a.c !== b.c && a.r !== b.r) {
      if (a.axis === 0) {
        const mc = Math.round((a.c + b.c) / 2);
        expanded.push([mc, a.r], [mc, b.r]);
      } else {
        const mr = Math.round((a.r + b.r) / 2);
        expanded.push([a.c, mr], [b.c, mr]);
      }
    }
    expanded.push([b.c, b.r]);
  }

  for (let i = 1; i < expanded.length; i++) {
    const [c0, r0] = expanded[i - 1]!;
    const [c1, r1] = expanded[i]!;
    addOrthoSegment(maskGrid, width, height, c0, r0, c1, r1);
  }

  const [sc0, sr0] = expanded[0]!;
  const [sc1, sr1] = expanded[1]!;
  const [ec0, er0] = expanded[expanded.length - 2]!;
  const [ec1, er1] = expanded[expanded.length - 1]!;

  return {
    startDir: [Math.sign(sc1 - sc0), Math.sign(sr1 - sr0)],
    endDir: [Math.sign(ec1 - ec0), Math.sign(er1 - er0)],
    startPt: [sc0, sr0],
    endPt: [ec1, er1],
  };
}

export function junctionChar(mask: number, dashed = false): string {
  return (dashed ? JUNCTION_DASHED : JUNCTION_SOLID)[mask] ?? '┼';
}

export function formatSurface(surface: Surface, style?: StylePort): string {
  if (style) {
    return surfaceToString(surface, style);
  }
  const lines: string[] = [];
  for (let r = 0; r < surface.height; r++) {
    let row = '';
    for (let c = 0; c < surface.width; c++) {
      row += surface.get(c, r).char || ' ';
    }
    lines.push(row.replace(/\s+$/, ''));
  }
  while (lines.length > 0 && lines[lines.length - 1] === '') lines.pop();
  return lines.join('\n');
}

// Unicode Braille 2x4 sub-pixel canvas backed by a Bijou Surface.
const BRAILLE_DOTS = [
  [0x01, 0x08],
  [0x02, 0x10],
  [0x04, 0x20],
  [0x40, 0x80],
] as const;

export class BrailleCanvas {
  readonly cellW: number;
  readonly cellH: number;
  readonly pxW: number;
  readonly pxH: number;
  private readonly dots: Uint8Array;
  private readonly colors: Array<string | undefined>;

  constructor(cellW: number, cellH: number) {
    this.cellW = Math.max(1, Math.ceil(cellW));
    this.cellH = Math.max(1, Math.ceil(cellH));
    this.pxW = this.cellW * 2;
    this.pxH = this.cellH * 4;
    this.dots = new Uint8Array(this.cellW * this.cellH);
    this.colors = new Array<string | undefined>(this.cellW * this.cellH);
  }

  plot(px: number, py: number, color?: string): void {
    const ix = Math.round(px);
    const iy = Math.round(py);
    if (ix < 0 || ix >= this.pxW || iy < 0 || iy >= this.pxH) return;
    const cx = ix >> 1;
    const cy = iy >> 2;
    const idx = cy * this.cellW + cx;
    this.dots[idx]! |= BRAILLE_DOTS[iy & 3]![ix & 1]!;
    if (color !== undefined) {
      this.colors[idx] = color;
    }
  }

  line(x0: number, y0: number, x1: number, y1: number, color?: string): void {
    let ix0 = Math.round(x0);
    let iy0 = Math.round(y0);
    const ix1 = Math.round(x1);
    const iy1 = Math.round(y1);
    const dx = Math.abs(ix1 - ix0);
    const dy = -Math.abs(iy1 - iy0);
    const sx = ix0 < ix1 ? 1 : -1;
    const sy = iy0 < iy1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      this.plot(ix0, iy0, color);
      if (ix0 === ix1 && iy0 === iy1) break;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        ix0 += sx;
      }
      if (e2 <= dx) {
        err += dx;
        iy0 += sy;
      }
    }
  }

  circleOutline(cx: number, cy: number, r: number, color?: string): void {
    const steps = Math.max(32, Math.ceil(2 * Math.PI * r * 1.5));
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      this.plot(cx + r * Math.cos(a), cy + r * Math.sin(a), color);
    }
  }

  paintTo(surface: Surface, ox = 0, oy = 0): void {
    for (let r = 0; r < this.cellH; r++) {
      for (let c = 0; c < this.cellW; c++) {
        const d = this.dots[r * this.cellW + c]!;
        if (d !== 0) {
          surface.set(ox + c, oy + r, {
            char: String.fromCharCode(0x2800 + d),
            fg: this.colors[r * this.cellW + c],
          });
        }
      }
    }
  }
}

export function makeSurface(w: number, h: number): Surface {
  return createSurface(Math.max(1, w), Math.max(1, h));
}
