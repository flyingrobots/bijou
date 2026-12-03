import type { Surface } from './surface-contract.js';
import type { CellMask } from './surface-cell.js';
import { applyMaskToBuffer } from './surface-packed-codec.js';
import {
  markCellDirty,
  type PackedSurfaceState,
} from './surface-packed-state.js';

function isContinuationCell(source: Surface, x: number, y: number): boolean {
  const cell = source.get(x, y);
  return !cell.empty && cell.char === '';
}

function clearCutCell(
  state: PackedSurfaceState,
  source: Surface,
  dstX: number,
  dstY: number,
  srcX: number,
  srcY: number,
  mask: CellMask,
): void {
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

export function repairBlittedWideGraphemeEdges(
  state: PackedSurfaceState,
  source: Surface,
  dstStartX: number,
  dstStartY: number,
  srcStartX: number,
  srcStartY: number,
  copyWidth: number,
  copyHeight: number,
  mask: CellMask,
): void {
  for (let row = 0; row < copyHeight; row++) {
    const srcY = srcStartY + row;
    const dstY = dstStartY + row;
    let leftCut = 0;
    if (srcStartX > 0) {
      while (leftCut < copyWidth && isContinuationCell(source, srcStartX + leftCut, srcY)) {
        clearCutCell(state, source, dstStartX + leftCut, dstY, srcStartX + leftCut, srcY, mask);
        leftCut += 1;
      }
    }
    const afterRight = srcStartX + copyWidth;
    if (afterRight < source.width && isContinuationCell(source, afterRight, srcY)) {
      let col = copyWidth - 1;
      while (col >= leftCut && isContinuationCell(source, srcStartX + col, srcY)) {
        clearCutCell(state, source, dstStartX + col, dstY, srcStartX + col, srcY, mask);
        col -= 1;
      }
      if (col >= leftCut) {
        clearCutCell(state, source, dstStartX + col, dstY, srcStartX + col, srcY, mask);
      }
    }
  }
}
