import type { Surface } from './surface-contract.js';
import type { CellMask } from './surface-cell.js';
import { applyMaskToBuffer } from './surface-packed-codec.js';
import {
  markCellDirty,
  type PackedSurfaceState,
} from './surface-packed-state.js';

export interface BlitEdgeRegion {
  readonly dstStartX: number;
  readonly dstStartY: number;
  readonly srcStartX: number;
  readonly srcStartY: number;
  readonly copyWidth: number;
  readonly copyHeight: number;
}

function isContinuationCell(source: Surface, x: number, y: number): boolean {
  const cell = source.get(x, y);
  return !cell.empty && cell.char === '';
}

function clearCellAt(
  state: PackedSurfaceState,
  source: Surface,
  coords: readonly [number, number, number, number],
  mask: CellMask,
): void {
  const [dstX, dstY, srcX, srcY] = coords;
  const index = dstY * state.width + dstX;
  applyMaskToBuffer(
    state.buffer,
    index,
    { ...source.get(srcX, srcY), char: ' ', empty: false },
    mask,
    state.sideTable,
  );
  markCellDirty(state, index);
}

function repairLeftRowEdge(
  state: PackedSurfaceState,
  source: Surface,
  rowRegion: readonly [number, number, number, number, number],
  mask: CellMask,
): number {
  const [dstStartX, dstY, srcStartX, srcY, copyWidth] = rowRegion;
  if (srcStartX <= 0) return 0;
  let leftCut = 0;
  while (leftCut < copyWidth && isContinuationCell(source, srcStartX + leftCut, srcY)) {
    clearCellAt(state, source, [dstStartX + leftCut, dstY, srcStartX + leftCut, srcY], mask);
    leftCut += 1;
  }
  return leftCut;
}

function repairRightRowEdge(
  state: PackedSurfaceState,
  source: Surface,
  rowRegion: readonly [number, number, number, number, number, number],
  mask: CellMask,
): void {
  const [dstStartX, dstY, srcStartX, srcY, copyWidth, leftCut] = rowRegion;
  const afterRight = srcStartX + copyWidth;
  if (afterRight >= source.width || !isContinuationCell(source, afterRight, srcY)) return;
  let col = copyWidth - 1;
  while (col >= leftCut && isContinuationCell(source, srcStartX + col, srcY)) {
    clearCellAt(state, source, [dstStartX + col, dstY, srcStartX + col, srcY], mask);
    col -= 1;
  }
  if (col >= leftCut) {
    clearCellAt(state, source, [dstStartX + col, dstY, srcStartX + col, srcY], mask);
  }
}

export function repairBlittedWideGraphemeEdges(
  state: PackedSurfaceState,
  source: Surface,
  region: BlitEdgeRegion,
  mask: CellMask,
): void {
  const { dstStartX, dstStartY, srcStartX, srcStartY, copyWidth, copyHeight } = region;
  for (let row = 0; row < copyHeight; row++) {
    const srcY = srcStartY + row;
    const dstY = dstStartY + row;
    const leftCut = repairLeftRowEdge(state, source, [dstStartX, dstY, srcStartX, srcY, copyWidth], mask);
    repairRightRowEdge(state, source, [dstStartX, dstY, srcStartX, srcY, copyWidth, leftCut], mask);
  }
}
