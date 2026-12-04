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

function spend(frame: InkFrame, samples: number): void {
  frame.budget -= samples;
  if (frame.budget < 0) throw new RangeError('Split text frame exceeds its glyph sampling budget.');
}

function visibleAt(col: number, row: number, opacity: number): boolean {
  return ((BAYER_4X4[row % 4]?.[col % 4] ?? 0) + 0.5) / 16 < opacity;
}

/** Project each covered source texel into the Braille dots it overlaps. */
function paintMinified(
  frame: InkFrame, { glyph }: PositionedRasterGlyph, left: number, top: number, scale: number,
  { cos, sin, squash, screenX, screenY, opacity }: ReturnType<typeof textTransform>,
): void {
  const g = glyph.geometry;
  const texelWidth = g.width / g.columns;
  const texelHeight = g.height / g.rows;
  const halfWidth = texelWidth * scale / 2;
  const halfHeight = texelHeight * scale * Math.abs(squash) / 2;
  const radiusX = Math.abs(cos) * halfWidth + Math.abs(sin) * halfHeight;
  const radiusY = Math.abs(sin) * halfWidth + Math.abs(cos) * halfHeight;
  const dotRadius = (Math.abs(cos) + Math.abs(sin)) / 2;
  spend(frame, g.columns * g.rows);
  for (let sy = 0; sy < g.rows; sy++) {
    const v = (sy + 0.5) * texelHeight;
    for (let sx = 0; sx < g.columns; sx++) {
      const u = (sx + 0.5) * texelWidth;
      if (!glyph.sample(g.left + u, g.top + v)) continue;
      const x = left + u * scale;
      const y = top + v * scale * squash;
      const cx = screenX + x * cos - y * sin;
      const cy = screenY + x * sin + y * cos;
      const x0 = Math.max(0, Math.floor(cx - radiusX));
      const x1 = Math.min(frame.width, Math.ceil(cx + radiusX));
      const y0 = Math.max(0, Math.floor(cy - radiusY));
      const y1 = Math.min(frame.height, Math.ceil(cy + radiusY));
      spend(frame, Math.max(0, x1 - x0) * Math.max(0, y1 - y0));
      for (let row = y0; row < y1; row++) {
        for (let col = x0; col < x1; col++) {
          const dx = col + 0.5 - cx;
          const dy = row + 0.5 - cy;
          // Screen-axis bounds above and these two texel axes exclude corner-only misses.
          if (Math.abs(dx * cos + dy * sin) < halfWidth + dotRadius
            && Math.abs(dy * cos - dx * sin) < halfHeight + dotRadius && visibleAt(col, row, opacity)) {
            frame.data[(row * frame.width + col) * 4 + 3] = 255;
          }
        }
      }
    }
  }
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
  if (geometry.width * scale < geometry.columns || geometry.height * scale * Math.abs(squash) < geometry.rows) {
    paintMinified(frame, positioned, left, top, scale, transform);
    return;
  }
  spend(frame, (endX - startX) * (endY - startY));

  for (let row = startY; row < endY; row++) {
    const dy = row + 0.5 - screenY;
    for (let col = startX; col < endX; col++) {
      if (!visibleAt(col, row, opacity)) continue;
      const dx = col + 0.5 - screenX;
      const sourceX = (dx * cos + dy * sin + pivotX) / scale - x;
      const sourceY = ((dy * cos - dx * sin) / squash + pivotY - baseline) / scale - y;
      if (glyph.sample(sourceX, sourceY)) frame.data[(row * frame.width + col) * 4 + 3] = 255;
    }
  }
}
