import { resolveSafeCtx, type BijouContext } from '@flyingrobots/bijou';

/**
 * Whether the frame animates its transitions: only in `interactive` mode. In `static`, `pipe` and
 * `accessible` a page switch or the footer toggle shows its end state at once (flyingrobots/bijou#1011).
 * With no context at all, the default one decides; with none of either, the frame animates as before.
 */
export function framePlaysTransitions(ctx: BijouContext | undefined): boolean {
  const mode = (ctx ?? resolveSafeCtx())?.mode;
  return mode === undefined || mode === 'interactive';
}
