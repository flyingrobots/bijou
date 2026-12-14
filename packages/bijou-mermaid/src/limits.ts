/** Limits for bounded diagram dispatch. Direct renderer calls keep their existing defaults. */
export const MERMAID_LIMITS = Object.freeze({
  sourceUnits: 50_000,
  minWidth: 20,
  maxWidth: 240,
  defaultWidth: 80,
  maxEdges: 500,
  maxCells: 250_000,
});

export interface RenderLimits {
  readonly maxEdges: number;
  readonly maxCells: number;
}

export function checkEdges(count: number, limits?: RenderLimits): void {
  if (limits && count > limits.maxEdges) {
    throw new RangeError(`Mermaid graph exceeds the limit of ${String(limits.maxEdges)} edges.`);
  }
}

export function checkCells(width: number, height: number, limits?: RenderLimits): void {
  if (!limits) return;
  if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height) || width < 1 || height < 1) {
    throw new RangeError('Invalid Mermaid Surface dimensions.');
  }
  if (width * height > limits.maxCells) {
    throw new RangeError(`Mermaid Surface exceeds the limit of ${String(limits.maxCells)} cells.`);
  }
}
