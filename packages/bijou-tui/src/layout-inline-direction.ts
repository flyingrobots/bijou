import type { BijouContext, InlineDirection } from '@flyingrobots/bijou';

/**
 * Direction options shared by the split and grid layout primitives.
 *
 * Under `rtl`, in `interactive` and `static` output, a `row` split puts pane A
 * (the logical start) on the right and a grid reads its column tracks and area
 * strings from the right. `pipe` and `accessible` output never mirror.
 */
export interface LayoutInlineDirectionOptions {
  /** Inline direction. Wins over `ctx.direction`; `'ltr'` keeps a physical order. Default: `ctx.direction`, then `'ltr'`. */
  readonly inlineDirection?: InlineDirection | undefined;
  /** Context that supplies the inline direction and the output mode. */
  readonly ctx?: BijouContext | undefined;
}
