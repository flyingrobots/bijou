import type { Surface } from '@flyingrobots/bijou';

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
  private readonly colors: (string | undefined)[];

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
    const dot = BRAILLE_DOTS[iy & 3]?.[ix & 1] ?? 0;
    this.dots[idx] = (this.dots[idx] ?? 0) | dot;
    if (color !== undefined) this.colors[idx] = color;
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
        const d = this.dots[r * this.cellW + c] ?? 0;
        if (d !== 0) {
          const prev = surface.get(ox + c, oy + r);
          const bg = prev.char === '█' ? prev.fg : prev.bg;
          surface.set(ox + c, oy + r, {
            char: String.fromCharCode(0x2800 + d),
            fg: this.colors[r * this.cellW + c],
            bg,
          });
        }
      }
    }
  }
}
