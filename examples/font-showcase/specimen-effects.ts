import { createSurface, type BijouContext, type ColorRef, type Surface } from '@flyingrobots/bijou';
import { createGradient, gradientSurface, tween } from '../../packages/bijou-tui/src/index.js';

export type SpecimenEffect = 'gradient' | 'grid';

export interface SpecimenPlayback {
  readonly effect: SpecimenEffect;
  readonly elapsed: number;
}

const tileRows = 5;
const tileColumns = 13;

const sweep = tween.to([{ offset: 0 }], {
  props: { offset: 1 }, duration: 1.5, repeat: 1, yoyo: true, ease: 'power1.inOut',
});
const shrink = tween.to(Array.from({ length: tileRows * tileColumns }, () => ({ scale: 1 })), {
  props: { scale: 0.1 }, duration: 1, repeat: 1, yoyo: true, ease: 'power1.inOut',
  stagger: { grid: [tileRows, tileColumns], from: 'center', amount: 1 },
});

export function advanceSpecimenPlayback(playback: SpecimenPlayback | undefined, dt: number): SpecimenPlayback | undefined {
  if (playback === undefined) return undefined;
  const elapsed = playback.elapsed + dt;
  const animation = playback.effect === 'gradient' ? sweep : shrink;
  return elapsed >= animation.duration ? undefined : { ...playback, elapsed };
}

export function renderSpecimenEffect(
  line: Surface, playback: SpecimenPlayback | undefined, ctx: BijouContext, bg?: ColorRef,
): Surface {
  if (playback === undefined || ctx.mode !== 'interactive') return line;
  if (playback.effect === 'gradient') {
    const brand = ctx.gradient('brand');
    if (ctx.theme.noColor || brand.length === 0) return line;
    // Mirror the stops so the color stays continuous across the wrap point.
    const gradient = createGradient(brand.flatMap(({ pos, color }) => [
      { pos: pos / 2, color },
      { pos: 1 - pos / 2, color },
    ]));
    return gradientSurface(line, gradient, {
      fit: 'ink', scale: 0.5, offset: sweep.sample(playback.elapsed, 0, 'offset'), wrap: true,
    });
  }

  const output = createSurface(line.width, line.height, { char: ' ', bg, empty: false });
  for (let row = 0; row < tileRows; row++) {
    const top = Math.floor(row * line.height / tileRows);
    const bottom = Math.floor((row + 1) * line.height / tileRows);
    if (top === bottom) continue;
    for (let col = 0; col < tileColumns; col++) {
      const left = Math.floor(col * line.width / tileColumns);
      const right = Math.floor((col + 1) * line.width / tileColumns);
      if (left === right) continue;
      const scale = shrink.sample(playback.elapsed, row * tileColumns + col, 'scale');
      paintTile(line, output, left, top, right, bottom, scale);
    }
  }
  return output;
}

function paintTile(
  line: Surface, output: Surface, left: number, top: number, right: number, bottom: number, scale: number,
): void {
  const centerX = (left + right - 1) / 2;
  const centerY = (top + bottom - 1) / 2;
  for (let y = top; y < bottom; y++) {
    const sourceY = Math.round(centerY + (y - centerY) / scale);
    if (sourceY < top || sourceY >= bottom) continue;
    for (let x = left; x < right; x++) {
      const sourceX = Math.round(centerX + (x - centerX) / scale);
      if (sourceX >= left && sourceX < right) output.set(x, y, line.get(sourceX, sourceY));
    }
  }
}
