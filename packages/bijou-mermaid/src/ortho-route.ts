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
      maskGrid[r * width + c]! |= bit;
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
  const pts: Array<{ c: number; r: number; axis: number }> = [];
  for (let i = 0; i < route.length; i += 3) {
    const c = Math.round(route[i]!);
    const r = Math.round(route[i + 1]!);
    const axis = route[i + 2]!;
    const prev = pts[pts.length - 1];
    if (!prev || prev.c !== c || prev.r !== r) pts.push({ c, r, axis });
  }
  if (pts.length < 2) {
    const p = pts[0] ?? { c: 0, r: 0 };
    return { startDir: [0, 0], endDir: [0, 1], startPt: [p.c, p.r], endPt: [p.c, p.r] };
  }

  const expanded: Array<[number, number]> = [[pts[0]!.c, pts[0]!.r]];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]!;
    const b = pts[i]!;
    if (a.c !== b.c && a.r !== b.r) {
      if (a.axis === 0) {
        const mc = Math.round((a.c + b.c) / 2);
        expanded.push([mc, a.r], [mc, b.r]);
      } else {
        const mr = Math.round((a.r + b.r) / 2);
        expanded.push([a.c, mr], [b.c, mr]);
      }
    }
    expanded.push([b.c, b.r]);
  }

  for (let i = 1; i < expanded.length; i++) {
    const [c0, r0] = expanded[i - 1]!;
    const [c1, r1] = expanded[i]!;
    addOrthoSegment(maskGrid, width, height, c0, r0, c1, r1);
  }

  const [sc0, sr0] = expanded[0]!;
  const [sc1, sr1] = expanded[1]!;
  const [ec0, er0] = expanded[expanded.length - 2]!;
  const [ec1, er1] = expanded[expanded.length - 1]!;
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
