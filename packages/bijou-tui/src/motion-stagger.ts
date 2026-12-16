export interface MotionStagger {
  /** Rows and columns in row-major target order. */
  readonly grid?: readonly [rows: number, columns: number];
  readonly from?: 'start' | 'center' | 'end' | number;
  /** Total time between the first and last starts in seconds. */
  readonly amount: number;
}

export function staggerDelays(count: number, stagger: number | MotionStagger): number[] {
  if (typeof stagger === 'number') {
    if (!Number.isFinite(stagger) || stagger < 0) throw new RangeError('Invalid motion stagger.');
    return Array.from({ length: count }, (_, index) => index * stagger);
  }
  const { amount, from = 'start', grid } = stagger;
  if (!Number.isFinite(amount) || amount < 0) throw new RangeError('Invalid motion stagger amount.');
  if (grid !== undefined && (grid.some((size) => !Number.isSafeInteger(size) || size < 1) || grid[0] * grid[1] < count)) {
    throw new RangeError('Motion stagger grid must fit all targets.');
  }
  if (count === 0) return [];
  const columns = grid?.[1] ?? count;
  const rows = grid?.[0] ?? 1;
  const origin = from === 'start' ? 0 : from === 'end' ? count - 1 : from;
  if (origin !== 'center' && (!Number.isInteger(origin) || origin < 0 || origin >= count)) {
    throw new RangeError('Motion stagger origin is outside its targets.');
  }
  const x = origin === 'center' ? (columns - 1) / 2 : origin % columns;
  const y = origin === 'center' ? (rows - 1) / 2 : Math.floor(origin / columns);
  const distances = Array.from({ length: count }, (_, index) =>
    Math.hypot(index % columns - x, Math.floor(index / columns) - y));
  const min = distances.reduce((best, distance) => Math.min(best, distance), Infinity);
  const max = distances.reduce((best, distance) => Math.max(best, distance), -Infinity);
  return distances.map((distance) => max === min ? 0 : (distance - min) / (max - min) * amount);
}
