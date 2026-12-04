import { staggerDelays, type MotionStagger } from './motion-stagger.js';
import { EASINGS, type EasingFn } from './spring.part01.js';

type Power = 'power1' | 'power2' | 'power3' | 'power4';
export type MotionEase = 'linear' | Power | `${Power}.${'in' | 'out' | 'inOut'}` | EasingFn;

export interface MotionToOptions<K extends string> {
  readonly props: Readonly<Record<K, number>>;
  /** Timing in seconds. */
  readonly duration?: number;
  /** Additional cycles. Use -1 to repeat continuously. */
  readonly repeat?: number;
  readonly repeatDelay?: number;
  readonly yoyo?: boolean;
  readonly ease?: MotionEase;
  readonly stagger?: number | MotionStagger;
}

function resolveEase(ease: MotionEase): EasingFn {
  if (typeof ease === 'function') return ease;
  if (ease === 'linear') return EASINGS.linear;
  if (ease === 'power1.inOut') return EASINGS.easeInOut;
  const match = /^power([1-4])(?:\.(in|out|inOut))?$/u.exec(ease);
  if (match === null) throw new RangeError('Unknown property motion easing.');
  const power = Number(match[1]) + 1;
  switch (match[2] ?? 'out') {
    case 'in': return (t) => t ** power;
    case 'inOut': return (t) => t < 0.5 ? (2 * t) ** power / 2 : 1 - (2 * (1 - t)) ** power / 2;
    default: return (t) => 1 - (1 - t) ** power;
  }
}

/** An explicitly sampled animation with owned start and destination values. */
export class PropertyTween<K extends string> {
  public readonly duration: number;
  readonly #targets: readonly Readonly<Record<K, number>>[];
  readonly #props: Readonly<Record<K, number>>;
  readonly #delays: readonly number[];
  readonly #cycleDuration: number;
  readonly #cycleGap: number;
  readonly #repeat: number;
  readonly #yoyo: boolean;
  readonly #ease: EasingFn;
  #reverted = false;

  public constructor(targets: readonly Readonly<Record<NoInfer<K>, number>>[], options: MotionToOptions<K>) {
    const { duration = 0.5, repeat = 0, repeatDelay = 0, yoyo = false, ease = 'power1', stagger = 0 } = options;
    if (!Number.isFinite(duration) || duration <= 0 || !Number.isFinite(repeatDelay) || repeatDelay < 0
      || !Number.isSafeInteger(repeat) || repeat < -1) throw new RangeError('Invalid property motion timing.');
    this.#targets = targets.map((target) => ({ ...target }));
    this.#props = { ...options.props };
    for (const key in this.#props) {
      if (!Number.isFinite(this.#props[key]) || this.#targets.some((target) => !Number.isFinite(target[key]))) {
        throw new RangeError('Property motion requires a finite start and destination for each property.');
      }
    }
    this.#delays = staggerDelays(targets.length, stagger);
    const endDelay = this.#delays.reduce((max, delay) => Math.max(max, delay), 0);
    this.#cycleDuration = duration;
    this.#cycleGap = duration + repeatDelay;
    this.#repeat = repeat;
    this.#yoyo = yoyo;
    this.#ease = resolveEase(ease);
    this.duration = targets.length === 0 ? 0 : repeat === -1 ? Infinity : repeat * this.#cycleGap + duration + endDelay;
    if (!Number.isFinite(this.#cycleGap) || !Number.isFinite(endDelay) || (repeat !== -1 && !Number.isFinite(this.duration))) {
      throw new RangeError('Property motion duration overflow.');
    }
  }

  public sample(time: number, index: number, property: K): number {
    const target = this.#targets[index];
    const delay = this.#delays[index];
    if (target === undefined || delay === undefined || !Number.isFinite(time) || !Object.hasOwn(this.#props, property)) {
      throw new RangeError('Invalid property motion sample.');
    }
    const start = target[property];
    if (this.#reverted || time <= delay) return start;
    const elapsed = time - delay;
    if (this.#repeat !== -1 && elapsed >= this.#repeat * this.#cycleGap + this.#cycleDuration) {
      return this.#yoyo && this.#repeat % 2 === 1 ? start : this.#props[property];
    }
    const current = Math.max(0, Math.ceil(elapsed / this.#cycleGap) - 1);
    const cycle = this.#repeat === -1 ? current : Math.min(current, this.#repeat);
    const progress = Math.min(1, (elapsed - cycle * this.#cycleGap) / this.#cycleDuration);
    const direction = this.#yoyo && cycle % 2 === 1 ? 1 - progress : progress;
    if (direction === 0) return start;
    if (direction === 1) return this.#props[property];
    const weight = this.#ease(direction);
    const value = (1 - weight) * start + weight * this.#props[property];
    if (!Number.isFinite(value)) throw new RangeError('Motion easing produced a non-finite value.');
    return value;
  }

  public revert(): void { this.#reverted = true; }
}

export const tween = Object.freeze({
  to<K extends string>(targets: readonly Readonly<Record<NoInfer<K>, number>>[], options: MotionToOptions<K>): PropertyTween<K> {
    return new PropertyTween(targets, options);
  },
});
