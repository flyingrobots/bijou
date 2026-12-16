import type { BijouContext } from '../../ports/context.js';
import { resolveCtx } from '../resolve-ctx.js';

/**
 * Resolves the default Bijou context and forces a visual mode (`interactive` or
 * `static`) so Components called by a block drawer follow the block's mode
 * even when the default context is `pipe` or `accessible`.
 */
export function interactiveComponentCtx(): BijouContext {
  const ctx = resolveCtx();
  return ctx.mode === 'interactive' || ctx.mode === 'static' ? ctx : { ...ctx, mode: 'interactive' };
}
