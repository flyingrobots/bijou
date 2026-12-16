// Bitmask for orthogonal line connections in a cell: N=1, E=2, S=4, W=8.
export const N = 1;
export const E = 2;
export const S = 4;
export const W = 8;

const JUNCTION_SOLID: Record<number, string> = {
  [N | S]: '│',
  [N]: '│',
  [S]: '│',
  [E | W]: '─',
  [E]: '─',
  [W]: '─',
  [S | E]: '┌',
  [S | W]: '┐',
  [N | E]: '└',
  [N | W]: '┘',
  [N | S | E]: '├',
  [N | S | W]: '┤',
  [E | W | S]: '┬',
  [E | W | N]: '┴',
  [N | S | E | W]: '┼',
};

const JUNCTION_DASHED: Record<number, string> = {
  ...JUNCTION_SOLID,
  [N | S]: '┆',
  [N]: '┆',
  [S]: '┆',
  [E | W]: '┄',
  [E]: '┄',
  [W]: '┄',
};

export function addOrthoSegment(
  maskGrid: Uint8Array,
  width: number,
  height: number,
  c0: number,
  r0: number,
  c1: number,
  r1: number,
): void {
  const setBit = (c: number, r: number, bit: number): void => {
    if (c >= 0 && c < width && r >= 0 && r < height) {
      const index = r * width + c;
      maskGrid[index] = (maskGrid[index] ?? 0) | bit;
    }
  };
  if (c0 === c1 && r0 === r1) return;
  if (r0 === r1) {
    const step = c1 > c0 ? 1 : -1;
    const dirA = step > 0 ? E : W;
    const dirB = step > 0 ? W : E;
    for (let c = c0; c !== c1; c += step) {
      setBit(c, r0, dirA);
      setBit(c + step, r0, dirB);
    }
  } else if (c0 === c1) {
    const step = r1 > r0 ? 1 : -1;
    const dirA = step > 0 ? S : N;
    const dirB = step > 0 ? N : S;
    for (let r = r0; r !== r1; r += step) {
      setBit(c0, r, dirA);
      setBit(c0, r + step, dirB);
    }
  }
}

export function rasterizeOrthoRoute(
  maskGrid: Uint8Array,
  width: number,
  height: number,
  route: number[],
): { startDir: [number, number]; endDir: [number, number]; startPt: [number, number]; endPt: [number, number] } {
  type Point = [number, number];
  const points: Point[] = [];
  let previousAxis = 0;
  for (let i = 0; i < route.length; i += 3) {
    const x = route[i];
    const y = route[i + 1];
    const axis = route[i + 2];
    if (x === undefined || y === undefined || axis === undefined) break;
    const c = Math.round(x);
    const r = Math.round(y);
    const previous = points.at(-1);
    if (previous) {
      const [pc, pr] = previous;
      if (pc === c && pr === r) continue;
      if (pc !== c && pr !== r) {
        if (previousAxis === 0) {
          const mid = Math.round((pc + c) / 2);
          points.push([mid, pr], [mid, r]);
        } else {
          const mid = Math.round((pr + r) / 2);
          points.push([pc, mid], [c, mid]);
        }
      }
    }
    points.push([c, r]);
    previousAxis = axis;
  }
  let start: Point | undefined;
  let second: Point | undefined;
  let penultimate: Point | undefined;
  let last: Point | undefined;
  for (const point of points) {
    if (last) {
      addOrthoSegment(maskGrid, width, height, last[0], last[1], point[0], point[1]);
      second ??= point;
      penultimate = last;
    }
    start ??= point;
    last = point;
  }
  if (!start || !second || !penultimate || !last) {
    return { startDir: [0, 0], endDir: [0, 1], startPt: start ?? [0, 0], endPt: last ?? [0, 0] };
  }
  const [sc0, sr0] = start;
  const [sc1, sr1] = second;
  const [ec0, er0] = penultimate;
  const [ec1, er1] = last;
  return {
    startDir: [Math.sign(sc1 - sc0), Math.sign(sr1 - sr0)],
    endDir: [Math.sign(ec1 - ec0), Math.sign(er1 - er0)],
    startPt: [sc0, sr0],
    endPt: [ec1, er1],
  };
}

export function junctionChar(mask: number, dashed = false): string {
  return (dashed ? JUNCTION_DASHED : JUNCTION_SOLID)[mask] ?? '┼';
}
