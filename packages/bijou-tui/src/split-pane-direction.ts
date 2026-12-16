import type { SplitPaneLayout, SplitPaneOptions, SplitPaneState } from './split-pane.part01.js';
import { splitPaneLayout } from './split-pane.part02.js';
import { mirrorSplitPaneLayout } from './split-pane.part03.js';

export { mirrorSplitPaneLayout };

/**
 * The one placement of a split's rectangles for a resolved inline direction.
 *
 * `mirrored` is the caller's `mirrorsLayout()` answer. Only `row` splits
 * mirror; `column` (top and bottom) splits never do. The ratio stays the
 * logical share of pane A in both directions, so pane sizes never change.
 */
export function placeSplitPaneLayout(
  state: SplitPaneState,
  options: Omit<SplitPaneOptions, 'paneA' | 'paneB' | 'ctx' | 'inlineDirection'>,
  mirrored: boolean,
): SplitPaneLayout {
  const layout = splitPaneLayout(state, options);
  if (!mirrored || (options.direction ?? 'row') !== 'row') return layout;
  return mirrorSplitPaneLayout(layout);
}
