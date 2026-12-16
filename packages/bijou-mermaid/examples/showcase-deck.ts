import {
  createSurface,
  graphemeWidth,
  parseAnsiToSurface,
  renameRuleAuthoredTheme,
  type BijouContext,
  type OutputMode,
  type Surface,
} from '@flyingrobots/bijou';
import { createKeyMap, dissolveShader } from '@flyingrobots/bijou-tui';
import { DOGFOOD_LIGHT_THEME } from '../../../examples/docs/dogfood-shell-themes.js';
import { applyTransition } from '../../../examples/hero/transition.js';
import { showcaseHeading } from './showcase-heading.js';
import { showcaseLayout } from './showcase-layout.js';

export const SLIDE_TRANSITION_SECONDS = 0.32;
export const SHOWCASE_MODES: readonly OutputMode[] = ['interactive', 'static', 'pipe', 'accessible'];
export const PREVIEW_THEME = renameRuleAuthoredTheme(DOGFOOD_LIGHT_THEME, 'mermaid-dark-on-light');

export interface ShowcaseModel {
  index: number;
  modeIndex: number;
  showCode: boolean;
  scroll: number;
  elapsed?: number | undefined;
}

export type ShowcaseMsg =
  | { type: 'step'; delta: number }
  | { type: 'mode'; index: number }
  | { type: 'jump'; index: number }
  | { type: 'continue' }
  | { type: 'toggle-code' }
  | { type: 'scroll'; delta: number };

export const showcaseKeyMap = createKeyMap<ShowcaseMsg>()
  .bind('enter', 'Continue or restart', { type: 'continue' })
  .bind('right', 'Next slide', { type: 'step', delta: 1 })
  .bind('l', 'Next diagram', { type: 'step', delta: 1 })
  .bind('n', 'Next diagram', { type: 'step', delta: 1 })
  .bind(' ', 'Next diagram', { type: 'step', delta: 1 })
  .bind('left', 'Previous diagram', { type: 'step', delta: -1 })
  .bind('h', 'Previous diagram', { type: 'step', delta: -1 })
  .bind('p', 'Previous diagram', { type: 'step', delta: -1 })
  .bind('t', 'Toggle TypeScript listing', { type: 'toggle-code' })
  .bind('down', 'Scroll down', { type: 'scroll', delta: 2 })
  .bind('j', 'Scroll down', { type: 'scroll', delta: 2 })
  .bind('up', 'Scroll up', { type: 'scroll', delta: -2 })
  .bind('k', 'Scroll up', { type: 'scroll', delta: -2 })
  .bind('1', 'Interactive mode', { type: 'mode', index: 0 })
  .bind('2', 'Static mode', { type: 'mode', index: 1 })
  .bind('3', 'Pipe mode', { type: 'mode', index: 2 })
  .bind('4', 'Accessible mode', { type: 'mode', index: 3 });

export function stepShowcaseSlide(index: number, delta: number, total: number): number {
  return Math.max(0, Math.min(total - 1, index + delta));
}

export function showcaseProgress(index: number, total: number, width: number, ctx: BijouContext): Surface {
  const label = ` ${String(index + 1)} of ${String(total)} `;
  if (ctx.mode === 'pipe' || ctx.mode === 'accessible') return parseAnsiToSurface(label, width, 1);
  const track = Math.max(0, width - label.length);
  const filled = Math.round(track * index / Math.max(1, total - 1));
  const colored = !ctx.theme.noColor;
  const elevated = ctx.surface('elevated').bg;
  const accent = ctx.semantic('accent').hex;
  const row = createSurface(width, 1);
  for (let x = 0; x < track; x++) {
    row.set(x, 0, { char: colored ? ' ' : x < filled ? '━' : '─', bg: colored ? x < filled ? accent : elevated : undefined, empty: false });
  }
  row.blit(parseAnsiToSurface(label, Math.min(label.length, width), 1), track, 0);
  if (colored) row.fill({ char: ' ', fg: ctx.semantic('primary').hex, bg: elevated }, track, 0, width - track, 1, { fg: true, bg: true });
  return row;
}

export function showcaseBookend(
  ending: boolean, count: number, width: number, height: number, ctx: BijouContext,
): Surface {
  const text = (line: string): Surface => parseAnsiToSurface(line, Math.max(1, Math.min(width, graphemeWidth(line))), 1);
  const sections = [
    showcaseHeading(ending ? 'End of showcase' : 'Mermaid Showcase', width, height, ctx),
    text(ending ? `You’ve reached the end of all ${String(count)} demos.` : `${String(count)} Mermaid diagrams rendered in the terminal with Bijou.`),
    text(ending ? 'Enter to restart · ← to go back · q to quit' : 'Enter to start · / to find a diagram'),
  ];
  return showcaseLayout(sections, width, height, 0);
}

export function showcaseDissolve(from: Surface, to: Surface, elapsed: number, ctx: BijouContext): Surface {
  if (ctx.mode !== 'interactive' || from.width !== to.width || from.height !== to.height
    || elapsed >= SLIDE_TRANSITION_SECONDS) return to;
  return applyTransition(from, to, dissolveShader, elapsed / SLIDE_TRANSITION_SECONDS, 0, ctx);
}
