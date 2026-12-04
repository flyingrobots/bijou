import { createSurface, graphemeWidth, parseAnsiToSurface, type BijouContext, type Surface } from '@flyingrobots/bijou';
import { dissolveShader } from '@flyingrobots/bijou-tui';
import { applyTransition } from '../../../examples/hero/transition.js';
import { showcaseHeading } from './showcase-heading.js';
import { showcaseLayout } from './showcase-layout.js';

export const SLIDE_TRANSITION_SECONDS = 0.32;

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
