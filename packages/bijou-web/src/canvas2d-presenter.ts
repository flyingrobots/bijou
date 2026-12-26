import type {
  BijouCanvasFrame,
  BijouCanvasPresentContext,
  BijouCanvasPresenter,
  BijouCanvasPresenterFactory,
  BijouCanvasResize,
} from './canvas-contract.js';

const CELL_STRIDE = 10;
const FLAG_BOLD = 1 << 0;
const FLAG_DIM = 1 << 1;
const FLAG_STRIKETHROUGH = 1 << 2;
const FLAG_INVERSE = 1 << 3;
const UNDERLINE_MASK = 0b11 << 4;
const FLAG_EMPTY = 1 << 7;
const FLAG_FG_SET = 1 << 6;
const FLAG_BG_SET = 1 << 7;
const SIDE_TABLE_THRESHOLD = 0xf000;

export interface Canvas2dContextLike {
  fillStyle: string;
  strokeStyle: string;
  font: string;
  textBaseline: string;
  globalAlpha: number;
  lineWidth: number;
  setTransform(a: number, b: number, c: number, d: number, e: number, f: number): void;
  fillRect(x: number, y: number, w: number, h: number): void;
  fillText(text: string, x: number, y: number): void;
  beginPath(): void;
  moveTo(x: number, y: number): void;
  lineTo(x: number, y: number): void;
  stroke(): void;
}

export interface Canvas2dElementLike {
  width: number;
  height: number;
  getContext(type: '2d'): Canvas2dContextLike | null;
}

export interface Canvas2dPresenterOptions {
  readonly cellWidth?: number;
  readonly cellHeight?: number;
  readonly fontFamily?: string;
  readonly fontSize?: number;
  readonly defaultFg?: string;
  readonly defaultBg?: string;
}

function isDirty(words: Uint32Array, index: number): boolean {
  return ((words[index >>> 5] ?? 0) & (1 << (index & 31))) !== 0;
}

function decodeGlyph(buffer: Uint8Array, offset: number, sideTable: readonly string[]): string {
  const code = (buffer[offset] ?? 0) | ((buffer[offset + 1] ?? 0) << 8);
  if (code === 0) return ' ';
  return code >= SIDE_TABLE_THRESHOLD ? (sideTable[code - SIDE_TABLE_THRESHOLD] ?? ' ') : String.fromCharCode(code);
}

/** Creates a Canvas2D `BijouCanvasPresenterFactory` for `@flyingrobots/bijou-web`. */
export function createCanvas2dPresenter<C extends Canvas2dElementLike>(
  options: Canvas2dPresenterOptions = {},
): BijouCanvasPresenterFactory<C> {
  const cellW = options.cellWidth ?? 8.4;
  const cellH = options.cellHeight ?? 17;
  const fontSize = options.fontSize ?? 13;
  const fontFamily = options.fontFamily ?? '"JetBrains Mono", "SF Mono", ui-monospace, monospace';
  const defaultFg = options.defaultFg ?? '#e2e8f0';
  const defaultBg = options.defaultBg ?? '#070a12';

  return (canvas): BijouCanvasPresenter => {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas context unavailable');
    return {
      cellUnits: 'css',
      resize(size: BijouCanvasResize): void {
        const dpr = size.dpr > 0 ? size.dpr : 1;
        canvas.width = Math.max(1, Math.floor(size.cssWidth * dpr));
        canvas.height = Math.max(1, Math.floor(size.cssHeight * dpr));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      },
      present(current: BijouCanvasFrame, target: BijouCanvasFrame, presentCtx: BijouCanvasPresentContext): void {
        const full = (presentCtx.forceFullRefresh ?? false) || current.width !== target.width || current.height !== target.height;
        const total = target.width * target.height;
        if (full) {
          ctx.globalAlpha = 1;
          ctx.fillStyle = defaultBg;
          ctx.fillRect(0, 0, target.width * cellW + 2, target.height * cellH + 2);
        }
        ctx.textBaseline = 'top';
        for (let i = 0; i < total; i += 1) {
          if (!full && !isDirty(target.renderDirtyWords, i) && !isDirty(current.renderDirtyWords, i)) continue;
          const off = i * CELL_STRIDE;
          const flags = target.buffer[off + 8] ?? 0;
          const alphaByte = target.buffer[off + 9] ?? 0;
          let fg = (alphaByte & FLAG_FG_SET) !== 0 ? `rgb(${String(target.buffer[off + 2] ?? 0)},${String(target.buffer[off + 3] ?? 0)},${String(target.buffer[off + 4] ?? 0)})` : defaultFg;
          let bg = (alphaByte & FLAG_BG_SET) !== 0 ? `rgb(${String(target.buffer[off + 5] ?? 0)},${String(target.buffer[off + 6] ?? 0)},${String(target.buffer[off + 7] ?? 0)})` : defaultBg;
          if ((flags & FLAG_INVERSE) !== 0) [fg, bg] = [bg, fg];
          const x = (i % target.width) * cellW;
          const y = Math.floor(i / target.width) * cellH;
          ctx.globalAlpha = 1;
          ctx.fillStyle = bg;
          ctx.fillRect(x, y, cellW + 0.5, cellH + 0.5);
          if ((flags & FLAG_EMPTY) !== 0) continue;
          const glyph = decodeGlyph(target.buffer, off, target.sideTable);
          const decorated = (flags & (UNDERLINE_MASK | FLAG_STRIKETHROUGH)) !== 0;
          if (glyph === ' ' && !decorated) continue;
          ctx.globalAlpha = (flags & FLAG_DIM) !== 0 ? 0.55 : 1;
          if (glyph !== ' ') {
            ctx.font = `${(flags & FLAG_BOLD) !== 0 ? '700' : '400'} ${String(fontSize)}px ${fontFamily}`;
            ctx.fillStyle = fg;
            ctx.fillText(glyph, x, y + 2);
          }
          if (decorated) {
            ctx.strokeStyle = fg;
            ctx.lineWidth = 1;
            ctx.beginPath();
            if ((flags & UNDERLINE_MASK) !== 0) {
              ctx.moveTo(x, y + cellH - 2);
              ctx.lineTo(x + cellW, y + cellH - 2);
            }
            if ((flags & FLAG_STRIKETHROUGH) !== 0) {
              ctx.moveTo(x, y + cellH * 0.5);
              ctx.lineTo(x + cellW, y + cellH * 0.5);
            }
            ctx.stroke();
          }
        }
        ctx.globalAlpha = 1;
      },
      dispose(): void {
        // Stateless 2D canvas context requires no GPU resource release.
      },
    };
  };
}
