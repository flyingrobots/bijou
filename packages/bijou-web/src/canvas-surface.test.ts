import { describe, expect, it } from 'vitest';
import { createCanvasEnv } from './canvas-env.test-support.js';
import { canvasGeometry, createRetargetableSurface } from './canvas-surface.js';

const cell = { width: 10, height: 20 };
const box = { cssWidth: 805, cssHeight: 490 };

describe('Canvas2D CSS cell coordinates', () => {
  it('fits only whole CSS cells at each pixel density, including measured backing sizes', () => {
    for (const dpr of [1, 1.25, 2, 3]) {
      const measured = { ...box, devicePixelContentBox: { width: 1610, height: 980 } };
      for (const size of [box, measured]) {
        expect(canvasGeometry(size, dpr, cell).grid).toEqual({ columns: 80, rows: 24 });
      }
    }
  });

  it('maps the covered CSS fraction into a scaled pointer rectangle on both axes', () => {
    const shape = canvasGeometry(box, 2, cell);
    const surface = createRetargetableSurface(() => ({ ...shape, grid: { columns: 40, rows: 12 } }));
    const canvas = createCanvasEnv().maker.create();
    surface.retarget({
      ...canvas,
      getBoundingClientRect: () => ({ left: 3, top: 4, width: 1610, height: 1470 }),
    });
    expect(surface.getBoundingClientRect()).toEqual({ left: 3, top: 4, width: 800, height: 720 });
  });
});
