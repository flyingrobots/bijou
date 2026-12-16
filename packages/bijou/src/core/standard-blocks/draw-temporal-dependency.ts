import type { BijouContext } from '../../ports/context.js';
import { createTextSurface } from '../components/surface-text.js';
import { timeline } from '../components/timeline.js';
import type { Surface } from '../../ports/surface.js';
import { stripAnsi } from '../text/index.js';
import { interactiveComponentCtx } from './draw-context.js';
import type { StandardDrawInput } from './draw-input.js';
import { factsRows, listEntries, selectedText, sectionVisual, selectedIndex, stackRows } from './draw-data-rows.js';
import { contentRows, prefixedRows } from './draw-data-wrap.js';

const DEPENDENCY_MARK = '↳';

/** The `timeline()` glyphs resolved from the component. */
function timelineGlyphs(ctx: BijouContext): {
  readonly filledDot: string;
  readonly hollowDot: string;
  readonly connector: string;
} {
  const lines = stripAnsi(timeline([
    { label: '', status: 'info' },
    { label: '', status: 'muted' },
  ], { ctx })).split('\n');
  return {
    filledDot: (lines[0] ?? '').trim(),
    connector: (lines[1] ?? '').trim(),
    hollowDot: (lines[2] ?? '').trim(),
  };
}

/**
 * Draws `TemporalDependencyBlock` as its title over a vertical timeline of its
 * events, the selected event filled and the others hollow, then the dependency
 * and, when present, what the selected event depends on. A long event wraps
 * beside the connector line.
 */
export function drawTemporalDependency(input: StandardDrawInput): Surface {
  const { sections } = input;
  const width = input.bounds.width;
  const glyphs = timelineGlyphs(interactiveComponentCtx());
  const events = listEntries(input.slots, sections, 'events');
  const selected = selectedIndex(events, selectedText(sections));

  const timelineRows = events.flatMap((event, index) => {
    const last = index === events.length - 1;
    const dotChar = index === selected ? glyphs.filledDot : glyphs.hollowDot;
    const dot = prefixedRows(`${dotChar} `, event, width, last ? '  ' : `${glyphs.connector} `);
    return last ? dot : [...dot, createTextSurface(glyphs.connector)];
  });
  const rows = [
    ...contentRows(sectionVisual(sections, 'title'), width),
    ...timelineRows,
    ...prefixedRows(`${DEPENDENCY_MARK} `, sectionVisual(sections, 'dependency'), width),
    ...factsRows(sections, ['dependsOn'], width),
  ];
  return stackRows(rows, width);
}
