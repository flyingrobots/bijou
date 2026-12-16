import type { SplitTextTarget } from './split-text-layout.js';

export type SplitTextEase = 'linear' | 'power3' | 'power4' | 'back' | ((progress: number) => number);

export interface SplitTextFromOptions {
  /** Translation in Braille dots. */
  readonly x?: number;
  readonly y?: number;
  readonly opacity?: number;
  /** Angles in degrees. */
  readonly rotation?: number | `random(${number}, ${number})` | `random(${number},${number})`;
  readonly rotationX?: number;
  /** Two percentages and optional depth in dots, e.g. "50% 50% -16px". */
  readonly transformOrigin?: string;
  /** Timing in seconds. */
  readonly duration?: number;
  readonly stagger?: number;
  readonly ease?: SplitTextEase;
  /** Draws in [0, 1). Required for random rotation expressions. */
  readonly random?: () => number;
}

const eases = {
  linear: (progress: number) => progress,
  power3: (progress: number) => 1 - (1 - progress) ** 4,
  power4: (progress: number) => 1 - (1 - progress) ** 5,
  back: (progress: number) => {
    const distance = progress - 1;
    return 1 + 2.70158 * distance ** 3 + 1.70158 * distance ** 2;
  },
};

export interface SplitTextPose {
  readonly x: number;
  readonly y: number;
  readonly opacity: number;
  readonly rotation: number;
  readonly rotationX: number;
  readonly originX: number;
  readonly originY: number;
  readonly originZ: number;
}

function resolveRotation(rotation: NonNullable<SplitTextFromOptions['rotation']>, random?: () => number): number {
  if (typeof rotation === 'number') return rotation;
  const args = /^random\(\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*\)$/u.exec(rotation);
  const min = Number(args?.[1]);
  const max = Number(args?.[2]);
  if (!Number.isFinite(min) || !Number.isFinite(max) || min > max || random === undefined) {
    throw new RangeError('Random rotation requires ordered finite bounds and a random source.');
  }
  const draw = random();
  if (!Number.isFinite(draw) || draw < 0 || draw >= 1) throw new RangeError('Random source must return a value in [0, 1).');
  return min + (max - min) * draw;
}

function origin(value: string): readonly [number, number, number] {
  const match = /^(-?[\d.]+)%\s+(-?[\d.]+)%(?:\s+(-?[\d.]+)px)?$/u.exec(value);
  const x = Number(match?.[1]) / 100;
  const y = Number(match?.[2]) / 100;
  const z = Number(match?.[3] ?? 0);
  if (![x, y, z].every(Number.isFinite)) throw new RangeError('Invalid split text transform origin.');
  return [x, y, z];
}

/** Explicitly sampled tween. Revert releases its targets and restores their resting pose. */
export class SplitTextTween {
  public readonly duration: number;
  readonly #targets = new Map<SplitTextTarget, { readonly delay: number; readonly rotation: number }>();
  readonly #pose: SplitTextPose;
  readonly #ease: (progress: number) => number;
  readonly #duration: number;

  public constructor(targets: readonly SplitTextTarget[], options: SplitTextFromOptions) {
    const {
      x = 0, y = 0, opacity = 1, rotation = 0, rotationX = 0, transformOrigin = '50% 50%',
      duration = 0.5, stagger = 0, ease = 'power3', random,
    } = options;
    const [originX, originY, originZ] = origin(transformOrigin);
    if (![x, y, opacity, rotationX, duration, stagger].every(Number.isFinite)
      || duration < 0 || stagger < 0 || opacity < 0 || opacity > 1) {
      throw new RangeError('Invalid split text tween options.');
    }
    this.#pose = { x, y, opacity, rotation: 0, rotationX, originX, originY, originZ };
    this.#duration = duration;
    this.#ease = typeof ease === 'function' ? ease : eases[ease];
    if (typeof this.#ease !== 'function') throw new RangeError('Invalid split text easing.');
    this.duration = targets.length === 0 ? 0 : duration + (targets.length - 1) * stagger;
    if (!Number.isFinite(this.duration)) throw new RangeError('Split text tween duration overflow.');
    targets.forEach((target, index) => {
      const angle = resolveRotation(rotation, random);
      if (!Number.isFinite(angle)) throw new RangeError('Invalid split text rotation.');
      this.#targets.set(target, { delay: index * stagger, rotation: angle });
    });
  }

  public sample(target: SplitTextTarget | undefined, elapsed: number): SplitTextPose | undefined {
    if (!Number.isFinite(elapsed)) throw new RangeError('Split text time must be finite.');
    const timing = target === undefined ? undefined : this.#targets.get(target);
    if (timing === undefined) return undefined;
    const time = elapsed - timing.delay;
    if (elapsed >= timing.delay + this.#duration) return undefined;
    const remainder = time <= 0 ? 1 : 1 - this.#ease(time / this.#duration);
    if (!Number.isFinite(remainder)) throw new RangeError('Split text easing must return finite values.');
    const { x, y, opacity, rotationX, originX, originY, originZ } = this.#pose;
    return {
      x: x * remainder, y: y * remainder,
      opacity: Math.max(0, Math.min(1, 1 - (1 - opacity) * remainder)),
      rotation: timing.rotation * remainder, rotationX: rotationX * remainder,
      originX, originY, originZ,
    };
  }

  public revert(): void {
    this.#targets.clear();
  }
}

export const splitTextMotion = Object.freeze({
  from: (targets: readonly SplitTextTarget[], options: SplitTextFromOptions): SplitTextTween =>
    new SplitTextTween(targets, options),
});
