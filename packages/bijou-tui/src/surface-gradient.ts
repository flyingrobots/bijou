import { lerp3, type GradientStop, type RGB, type Surface } from '@flyingrobots/bijou';

export interface SurfaceGradientStop {
  readonly pos: number;
  readonly color: Readonly<RGB>;
}

/** A sequence of RGB stops sampled at normalized positions. */
export class ColorGradient {
  readonly #stops: GradientStop[];

  public constructor(stops: readonly SurfaceGradientStop[]) {
    if (stops.length === 0) throw new RangeError('A gradient needs at least one color stop.');
    this.#stops = stops.map(({ pos, color }): GradientStop => {
      const [red, green, blue] = color;
      if (!Number.isFinite(pos) || pos < 0 || pos > 1
        || ![red, green, blue].every((channel) => Number.isInteger(channel) && channel >= 0 && channel <= 255)) {
        throw new RangeError('Invalid gradient stop position or RGB color.');
      }
      return { pos, color: [red, green, blue] };
    }).sort((a, b) => a.pos - b.pos);
  }

  public sample(position: number): RGB {
    if (!Number.isFinite(position)) throw new RangeError('Gradient position must be finite.');
    return [...lerp3(this.#stops, position)];
  }
}

export function createGradient(stops: readonly SurfaceGradientStop[]): ColorGradient {
  return new ColorGradient(stops);
}

export interface GradientSurfaceOptions {
  readonly axis?: 'x' | 'y';
  /** Added to the normalized position along the chosen axis. */
  readonly offset?: number;
  /** Multiplier on the normalized position before the offset is added. */
  readonly scale?: number;
  readonly wrap?: boolean;
  readonly noColor?: boolean;
}

/** Paint the foreground of visible glyphs without changing the source Surface. */
export function gradientSurface(
  source: Surface, gradient: ColorGradient, options: GradientSurfaceOptions = {},
): Surface {
  const { axis = 'x', offset = 0, scale = 1, wrap = false, noColor = false } = options;
  if (!Number.isFinite(offset) || !Number.isFinite(scale)) throw new RangeError('Gradient offset and scale must be finite.');
  const output = source.clone();
  if (noColor) return output;

  const length = axis === 'x' ? source.width : source.height;
  const colors = Array.from({ length }, (_, i) => {
    const position = i / Math.max(1, length - 1) * scale + offset;
    return gradient.sample(wrap ? position - Math.floor(position) : position);
  });
  for (let y = 0; y < source.height; y++) {
    for (let x = 0; x < source.width; x++) {
      const cell = source.get(x, y);
      const color = colors[axis === 'x' ? x : y];
      if (cell.empty || cell.char === '⠀' || cell.char.trim() === '' || color === undefined) continue;
      output.set(x, y, { char: cell.char, fgRGB: color }, { fg: true });
    }
  }
  return output;
}
