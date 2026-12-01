import { graphemeClusterWidth, graphemeWidth, segmentGraphemes } from '@flyingrobots/bijou';
import type { LayoutRect } from './layout-rect.js';
import type { SplitPaneLayout } from './split-pane.part01.js';

/**
 * Mirror a row split's rectangles across its own width.
 *
 * Pane sizes and the divider size are kept exactly; only their columns move,
 * so pane A (the logical start) lands on the right edge and pane B on the left.
 * The three rectangles tile the same extent as the unmirrored layout.
 */
export function mirrorSplitPaneLayout(layout: SplitPaneLayout): SplitPaneLayout {
  const extent = layout.paneB.col + layout.paneB.width;
  const flip = (rect: LayoutRect): LayoutRect => ({
    ...rect,
    col: extent - rect.col - rect.width,
  });
  return {
    paneA: flip(layout.paneA),
    divider: flip(layout.divider),
    paneB: flip(layout.paneB),
  };
}
export function resolveDividerChar(dividerChar: string | undefined, fallback: string): string {
  if (dividerChar == null || dividerChar.length === 0) return fallback;
  const graphemes = segmentGraphemes(dividerChar);
  if (graphemes.length === 0) return fallback;
  const first = graphemes[0];
  if (first !== undefined && graphemes.length === 1 && graphemeClusterWidth(first) === 1) {
    return first;
  }
  for (const grapheme of graphemes) {
    if (graphemeClusterWidth(grapheme) === 1) return grapheme;
  }
  return fallback;
}
export function repeatToWidth(unit: string, targetWidth: number): string {
  const width = Math.max(0, targetWidth);
  if (width === 0) return '';

  const unitWidth = graphemeWidth(unit);
  if (unitWidth <= 0) return ' '.repeat(width);
  if (unitWidth === 1) return unit.repeat(width);

  let out = '';
  let remaining = width;
  while (remaining >= unitWidth) {
    out += unit;
    remaining -= unitWidth;
  }
  if (remaining > 0) out += ' '.repeat(remaining);
  return out;
}
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
