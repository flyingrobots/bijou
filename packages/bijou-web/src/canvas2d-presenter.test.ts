import { counterApp, createCanvasEnv } from './canvas-env.test-support.js';
import { mountBijouCanvas } from './index.js';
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
  buffer[0] = code & 0xff;
  buffer[1] = (code >> 8) & 0xff;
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

describe('Canvas2D mount geometry', () => {
  function setup() {
    const env = createCanvasEnv();
    const factory = createCanvas2dPresenter({ cellWidth: 10, cellHeight: 20 });
    const { canvas, rects } = makeMockCanvas();
    const presenters = { ...env.backends.presenters, canvas2d: () => factory(canvas, { backend: 'canvas2d', signal: { aborted: false } }) };
    return { env, presenters, rects };
  }

  it('keeps the Canvas2D grid on DPR changes and resizes it in CSS pixels', async () => {
    const { env, presenters } = setup();
    const mounting = mountBijouCanvas(counterApp, env.container, env.options({ presenters, backend: 'canvas2d' }));
    env.host.box(800, 480);
    const handle = await mounting;
    env.host.changeDpr(2);
    expect([handle.ctx.runtime.columns, handle.ctx.runtime.rows]).toEqual([80, 24]);
    env.host.box(405, 250, { width: 810, height: 500 });
    expect([handle.ctx.runtime.columns, handle.ctx.runtime.rows]).toEqual([40, 12]);
    await env.stop(handle);
  });

  it('uses the negotiated presenter units after fallback and across backend switches', async () => {
    const { env, presenters, rects } = setup();
    env.backends.outcomes.webgpu = 'unavailable';
    env.backends.outcomes.webgl2 = 'unavailable';
    env.host.changeDpr(2);
    const mounting = mountBijouCanvas(counterApp, env.container, env.options({ presenters }));
    env.host.box(800, 480);
    const handle = await mounting;
    expect([handle.ctx.runtime.columns, handle.ctx.runtime.rows]).toEqual([80, 24]);
    await env.drive();
    env.backends.outcomes.webgl2 = 'ok';
    await handle.switchBackend('webgl2');
    expect([handle.ctx.runtime.columns, handle.ctx.runtime.rows]).toEqual([160, 48]);
    env.clockHost.frame(300);
    await env.drive();
    expect(env.backends.created[0]?.presents[0]).toMatchObject({ force: true, width: 160, height: 48 });
    rects.length = 0;
    await handle.switchBackend('canvas2d');
    env.clockHost.frame(600);
    await env.drive();
    // The last cell starts at (79 × 10, 23 × 20). A stale GPU frame paints beyond it.
    expect(Math.max(...rects.map(({ x }) => x))).toBe(790);
    expect(Math.max(...rects.map(({ y }) => y))).toBe(460);
    expect([handle.ctx.runtime.columns, handle.ctx.runtime.rows]).toEqual([80, 24]);
    await env.stop(handle);
  });
});
