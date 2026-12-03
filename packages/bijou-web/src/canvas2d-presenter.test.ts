import { describe, expect, it } from 'vitest';
import { createCanvas2dPresenter, type Canvas2dContextLike, type Canvas2dElementLike } from './canvas2d-presenter.js';
import type { BijouCanvasFrame } from './canvas-contract.js';

function makeMockCanvas(): {
  canvas: Canvas2dElementLike;
  drawnText: { text: string; x: number; y: number; fillStyle: string }[];
  rects: { x: number; y: number; w: number; h: number; fillStyle: string }[];
} {
  const drawnText: { text: string; x: number; y: number; fillStyle: string }[] = [];
  const rects: { x: number; y: number; w: number; h: number; fillStyle: string }[] = [];

  const ctx: Canvas2dContextLike = {
    fillStyle: '#000',
    strokeStyle: '#000',
    font: '13px monospace',
    textBaseline: 'top',
    globalAlpha: 1,
    lineWidth: 1,
    setTransform() {
      return undefined;
    },
    fillRect(x, y, w, h) {
      rects.push({ x, y, w, h, fillStyle: ctx.fillStyle });
    },
    fillText(text, x, y) {
      drawnText.push({ text, x, y, fillStyle: ctx.fillStyle });
    },
    beginPath() {
      return undefined;
    },
    moveTo() {
      return undefined;
    },
    lineTo() {
      return undefined;
    },
    stroke() {
      return undefined;
    },
  };

  const canvas: Canvas2dElementLike = {
    width: 0,
    height: 0,
    getContext() {
      return ctx;
    },
  };

  return { canvas, drawnText, rects };
}

function makeFrame(width: number, height: number, ch: string, fg: [number, number, number]): BijouCanvasFrame {
  const buffer = new Uint8Array(width * height * 10);
  const code = ch.charCodeAt(0);
  buffer[0] = (code >> 8) & 0xff;
  buffer[1] = code & 0xff;
  buffer[2] = fg[0];
  buffer[3] = fg[1];
  buffer[4] = fg[2];
  buffer[9] = 1 << 6; // FLAG_FG_SET
  return {
    width,
    height,
    buffer,
    sideTable: [],
    renderDirtyWords: new Uint32Array([1]),
  };
}

describe('createCanvas2dPresenter', () => {
  it('sizes canvas on resize and draws dirty packed cells', () => {
    const { canvas, drawnText } = makeMockCanvas();
    const factory = createCanvas2dPresenter({ cellWidth: 10, cellHeight: 20 });
    const presenter = factory(canvas, { backend: 'canvas2d', signal: { aborted: false } });
    if (presenter instanceof Promise) throw new Error('expected synchronous presenter');

    presenter.resize({ cssWidth: 200, cssHeight: 100, dpr: 2 });
    expect(canvas.width).toBe(400);
    expect(canvas.height).toBe(200);

    const blank = makeFrame(2, 1, ' ', [0, 0, 0]);
    const next = makeFrame(2, 1, 'W', [255, 122, 26]);
    presenter.present(blank, next, { forceFullRefresh: true });

    expect(drawnText).toHaveLength(1);
    expect(drawnText[0]?.text).toBe('W');
    expect(drawnText[0]?.fillStyle).toBe('rgb(255,122,26)');
  });
});
