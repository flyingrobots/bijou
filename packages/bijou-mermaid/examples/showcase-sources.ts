import {
  accordion, createSurface, graphemeWidth, parseAnsiToSurface, stripAnsi, wrapToWidth,
  type AccordionSection, type BijouContext, type Surface,
} from '@flyingrobots/bijou';
import type { DemoEntry } from './demo-samples-a.js';

function sourcePanel(sections: AccordionSection[], width: number, ctx: BijouContext): Surface {
  const wrapped = sections.map((section) => ({
    ...section,
    content: wrapToWidth(section.content, Math.max(1, width - 2)).join('\n'),
  }));
  const content = accordion(wrapped, { ctx });
  const lines = content.split('\n');
  const columns = Math.min(width, Math.max(1, ...lines.map((line) => graphemeWidth(stripAnsi(line)))));
  return parseAnsiToSurface(content, columns, lines.length);
}

export function showcaseSources(
  entry: DemoEntry, openMermaid: boolean, openTs: boolean, width: number, ctx: BijouContext,
): Surface {
  const mermaid = { title: 'Mermaid Source (press m)', content: entry.source, expanded: openMermaid };
  const typescript = { title: 'TypeScript API (press t)', content: entry.typescript, expanded: openTs };
  if (width < 76 || ctx.mode === 'pipe' || ctx.mode === 'accessible') {
    return sourcePanel([mermaid, typescript], width, ctx);
  }

  const gap = 4;
  const column = Math.floor((width - gap) / 2);
  const left = sourcePanel([mermaid], column, ctx);
  const right = sourcePanel([typescript], width - column - gap, ctx);
  const output = createSurface(width, Math.max(left.height, right.height));
  output.blit(left, 0, 0);
  output.blit(right, column + gap, 0);
  return output;
}
