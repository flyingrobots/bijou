import type { PositionedRasterGlyph } from './raster-font.js';
import { BAYER_4X4 } from './raster-glyph.part01.js';
import type { SplitTextTarget } from './split-text-layout.js';
import type { SplitTextPose } from './split-text-motion.js';

export function textTransform(target: SplitTextTarget, pose: SplitTextPose | undefined, x: number, y: number) {
  const angle = (pose?.rotation ?? 0) * (Math.PI / 180);
  const tilt = (pose?.rotationX ?? 0) * (Math.PI / 180);
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const squash = Math.cos(tilt);
  const pivotX = target.x + target.width * (pose?.originX ?? 0.5);
  const pivotY = target.y + target.height * (pose?.originY ?? 0.5);
  const depth = (pose?.originZ ?? 0) * Math.sin(tilt);
  const screenX = x + pivotX + (pose?.x ?? 0) - sin * depth;
  const screenY = y + pivotY + (pose?.y ?? 0) + cos * depth;
  return { cos, sin, squash, pivotX, pivotY, screenX, screenY, opacity: pose?.opacity ?? 1 };
}

interface InkFrame {
  readonly width: number;
  readonly height: number;
  readonly data: Uint8ClampedArray;
  budget: number;
}

export function paintSplitGlyph(
  frame: InkFrame, positioned: PositionedRasterGlyph, scale: number, baseline: number,
  transform: ReturnType<typeof textTransform>,
): void {
  const { cos, sin, squash, pivotX, pivotY, screenX, screenY, opacity } = transform;
  if (opacity === 0 || Math.abs(squash) < 1e-6) return;
  const { glyph, x, y } = positioned;
  const geometry = glyph.geometry;
  const left = (x + geometry.left) * scale - pivotX;
  const top = ((y + geometry.top) * scale + baseline - pivotY) * squash;
  const right = left + geometry.width * scale;
  const bottom = top + geometry.height * scale * squash;
  const xs = [left * cos - top * sin, left * cos - bottom * sin, right * cos - top * sin, right * cos - bottom * sin];
  const ys = [left * sin + top * cos, left * sin + bottom * cos, right * sin + top * cos, right * sin + bottom * cos];
  const startX = Math.max(0, Math.floor(screenX + Math.min(...xs)));
  const endX = Math.min(frame.width, Math.ceil(screenX + Math.max(...xs)));
  const startY = Math.max(0, Math.floor(screenY + Math.min(...ys)));
  const endY = Math.min(frame.height, Math.ceil(screenY + Math.max(...ys)));
  if (startX >= endX || startY >= endY) return;
  frame.budget -= (endX - startX) * (endY - startY);
  if (frame.budget < 0) throw new RangeError('Split text frame exceeds its glyph sampling budget.');

  for (let row = startY; row < endY; row++) {
    const dy = row + 0.5 - screenY;
    const thresholds = BAYER_4X4[row % 4];
    for (let col = startX; col < endX; col++) {
      if (((thresholds?.[col % 4] ?? 0) + 0.5) / 16 >= opacity) continue;
      const dx = col + 0.5 - screenX;
      const sourceX = (dx * cos + dy * sin + pivotX) / scale - x;
      const sourceY = ((dy * cos - dx * sin) / squash + pivotY - baseline) / scale - y;
      if (glyph.sample(sourceX, sourceY)) frame.data[(row * frame.width + col) * 4 + 3] = 255;
    }
  }
}
