import { graphemeWidth, parseAnsiToSurface, stripAnsi, wrapToWidth, type BijouContext, type Surface } from '@flyingrobots/bijou';
import { createProjectionBundle, ensureParserReady, type SyntaxClass, type SyntaxSpan } from '@flyingrobots/graft';

await ensureParserReady();

const tones: Partial<Record<SyntaxClass, 'accent' | 'success' | 'info' | 'muted'>> = {
  keyword: 'accent',
  string: 'success',
  number: 'info',
  function: 'info',
  type: 'info',
  comment: 'muted',
};
const cachedSpans = new Map<string, readonly SyntaxSpan[]>();

function highlight(source: string, ctx: BijouContext): string {
  if (ctx.theme.noColor) return source;
  let spans = cachedSpans.get(source);
  if (spans === undefined) {
    spans = createProjectionBundle('diagram.ts', source).syntax.spans;
    cachedSpans.set(source, spans);
  }

  let length = 0;
  const lineStarts = source.split('\n').map((line) => {
    const offset = length;
    length += line.length + 1;
    return offset;
  });
  let cursor = 0;
  let output = '';
  for (const { className, range } of spans) {
    const tone = tones[className];
    const { start, end } = range;
    const first = lineStarts[start.row];
    const last = lineStarts[end.row];
    if (tone === undefined || first === undefined || last === undefined) continue;
    const from = first + start.column;
    const to = last + end.column;
    if (from < cursor) continue;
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
