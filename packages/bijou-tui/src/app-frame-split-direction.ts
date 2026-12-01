import { mirrorsLayout, resolveDirection, type BijouContext, type InlineDirection } from '@flyingrobots/bijou';
import type { I18nRuntime } from '@flyingrobots/bijou-i18n';
import type { FrameLayoutNode } from './app-frame-layout-contract.js';
import type { DockDirection } from './panel-dock.js';

/**
 * The frame's explicit inline direction, read from its i18n runtime.
 *
 * `'auto'` and an absent runtime give `undefined`, so `mirrorsLayout()` falls
 * back to `ctx.direction` and then `'ltr'`.
 */
export function frameInlineDirection(
  i18n: I18nRuntime | undefined,
): InlineDirection | undefined {
  const direction = i18n?.direction;
  return direction === 'rtl' || direction === 'ltr' ? direction : undefined;
}

/** Whether row splits and grid columns mirror: `rtl` in `interactive` or `static` output. */
export function frameMirrorsRowSplits(
  direction: InlineDirection | undefined,
  ctx: BijouContext | undefined,
): boolean {
  return mirrorsLayout({ direction, ctx });
}

/** The inline direction a layout node places its children with. */
export function nodeInlineDirection(
  node: FrameLayoutNode,
  inherited: InlineDirection | undefined,
): InlineDirection | undefined {
  return node.kind === 'pane' ? inherited : node.inlineDirection ?? inherited;
}

interface FoundSplit {
  readonly split: Extract<FrameLayoutNode, { readonly kind: 'split' }>;
  readonly direction: InlineDirection | undefined;
}

/**
 * Everything outside the layout tree that decides how a frame places its panes:
 * the resolved frame direction and whether the output mode mirrors at all.
 * Two renders with equal keys and an equal layout place panes identically.
 */
export function framePlacementKey(
  direction: InlineDirection | undefined,
  ctx: BijouContext | undefined,
): string {
  const modeMirrors = mirrorsLayout({ direction: 'rtl', ctx });
  return `${resolveDirection({ direction, ctx })}:${modeMirrors ? 'visual' : 'logical'}`;
}

function findSplit(
  node: FrameLayoutNode,
  splitId: string,
  inherited: InlineDirection | undefined,
): FoundSplit | undefined {
  if (node.kind === 'pane') return undefined;
  const direction = nodeInlineDirection(node, inherited);
  if (node.kind === 'split') {
    if (node.splitId === splitId) return { split: node, direction };
    return findSplit(node.paneA, splitId, direction) ?? findSplit(node.paneB, splitId, direction);
  }
  for (const child of Object.values(node.cells)) {
    const found = findSplit(child, splitId, direction);
    if (found) return found;
  }
  return undefined;
}

/** The frame direction and context that decide whether a layout mirrors. */
export interface FramePlacement {
  readonly direction: InlineDirection | undefined;
  readonly ctx: BijouContext | undefined;
}

/**
 * Map a physical dock key to the logical move inside its container.
 *
 * `left` and `right` are physical. In a mirrored row split the logical start
 * pane is on the right, so moving left moves toward the logical end. A split's
 * own `inlineDirection`, or one inherited from an ancestor, overrides the frame
 * direction. Column splits and grids keep the move unchanged.
 */
export function logicalDockDirection(
  layout: FrameLayoutNode,
  containerId: string,
  direction: DockDirection,
  placement: FramePlacement | undefined,
): DockDirection {
  if (placement == null || (direction !== 'left' && direction !== 'right')) return direction;
  const found = findSplit(layout, containerId, placement.direction);
  if (found == null || (found.split.direction ?? 'row') !== 'row') return direction;
  if (!frameMirrorsRowSplits(found.direction, placement.ctx)) return direction;
  return direction === 'left' ? 'right' : 'left';
}
