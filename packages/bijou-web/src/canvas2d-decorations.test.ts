import { createSurface, isPackedSurface } from '@flyingrobots/bijou';
import { expect, it } from 'vitest';
import { createCanvas2dPresenter, type Canvas2dContextLike } from './canvas2d-presenter.js';

function traceCanvas() {
  const glyphs: string[] = [];
  const strokes: string[][] = [];
  let path: string[] = [];
  const context: Canvas2dContextLike = {
    fillStyle: '', strokeStyle: '', font: '', textBaseline: '', globalAlpha: 1, lineWidth: 1,
    setTransform() { return undefined; },
    fillRect() { return undefined; },
    fillText(text) { glyphs.push(text); },
    beginPath() { path = []; },
    moveTo(x, y) { path.push(`M ${String(x)} ${String(y)}`); },
    lineTo(x, y) { path.push(`L ${String(x)} ${String(y)}`); },
    stroke() { strokes.push([context.strokeStyle, ...path]); },
  };
  return { canvas: { width: 50, height: 20, getContext: () => context }, glyphs, strokes };
}

it('strokes decorated spaces without drawing blank glyphs or decorating empty cells', async () => {
  const { canvas, glyphs, strokes } = traceCanvas();
  const factory = createCanvas2dPresenter({ cellWidth: 10, cellHeight: 20 });
  const presenter = await factory(canvas, { backend: 'canvas2d', signal: { aborted: false } });
  const frame = createSurface(5, 1);
  if (!isPackedSurface(frame)) throw new Error('expected a packed Surface');
  frame.set(0, 0, { char: ' ', modifiers: ['underline'], fgRGB: [1, 2, 3] });
  frame.set(1, 0, { char: ' ', modifiers: ['strikethrough'], fgRGB: [4, 5, 6] });
  frame.set(2, 0, { char: ' ', modifiers: ['underline', 'strikethrough'], fgRGB: [7, 8, 9] });
  frame.set(3, 0, { char: ' ' });
  frame.set(4, 0, { char: ' ', modifiers: ['underline'], empty: true });
  presenter.present(frame, frame, { forceFullRefresh: true });

  // A 20px cell puts its underline at 18px and its strike at the midpoint.
  expect(strokes).toEqual([
    ['rgb(1,2,3)', 'M 0 18', 'L 10 18'],
    ['rgb(4,5,6)', 'M 10 10', 'L 20 10'],
    ['rgb(7,8,9)', 'M 20 18', 'L 30 18', 'M 20 10', 'L 30 10'],
  ]);
  expect(glyphs).toEqual([]);
});
