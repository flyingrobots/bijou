import { graphemeWidth, parseAnsiToSurface, stripAnsi, wrapToWidth, type BijouContext, type Surface } from '@flyingrobots/bijou';
import { createHash } from 'node:crypto';
import generatedSyntax from './showcase-syntax.json' with { type: 'json' };

type SyntaxTone = 'accent' | 'success' | 'info' | 'muted';

function isSyntaxTone(value: string | number | undefined): value is SyntaxTone {
  return value === 'accent' || value === 'success' || value === 'info' || value === 'muted';
}

const syntax = new Map(Object.entries(generatedSyntax));

function highlight(source: string, ctx: BijouContext): string {
  if (ctx.theme.noColor) return source;
  const spans = syntax.get(createHash('sha256').update(source).digest('hex')) ?? [];
  let cursor = 0;
  let output = '';
  for (const [from, to, tone] of spans) {
    if (typeof from !== 'number' || typeof to !== 'number' || !isSyntaxTone(tone) || from < cursor) continue;
    const token = ctx.semantic(tone);
    output += source.slice(cursor, from) + source.slice(from, to).split('\n')
      .map((line) => line === '' ? '' : ctx.style.styled(token, line)).join('\n');
    cursor = to;
  }
  return output + source.slice(cursor);
}

/** Render a TypeScript listing with source line numbers and themed syntax. */
export function showcaseCode(source: string, width: number, ctx: BijouContext): Surface {
  const plain = ctx.mode === 'pipe' || ctx.mode === 'accessible';
  const sourceLines = (plain ? source : highlight(source, ctx)).split('\n');
  const digits = String(sourceLines.length).length;
  const gutterWidth = plain || width <= digits + 2 ? 0 : digits + 2;
  const lines = sourceLines.flatMap((line, index) => {
    const wrapped = wrapToWidth(line, Math.max(1, width - gutterWidth));
    if (gutterWidth === 0) return wrapped;
    const number = String(index + 1).padStart(digits);
    const gutter = ctx.theme.noColor ? number : ctx.style.styled(ctx.semantic('muted'), number);
    return wrapped.map((part, offset) => (
      offset === 0 ? gutter + '  ' + part : ' '.repeat(gutterWidth) + part
    ));
  });
  const columns = Math.max(1, Math.min(width, Math.max(...lines.map((line) => graphemeWidth(stripAnsi(line))))));
  return parseAnsiToSurface(lines.join('\n'), columns, Math.max(1, lines.length));
}
