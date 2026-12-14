import { renderLanes, type GanttCell, type GanttLanes } from './gantt-lanes.js';
import { clipToWidth, graphemeWidth, type Surface } from '@flyingrobots/bijou';
import { encodeEntities, preprocess } from '#pele/preprocess.js';
import { GanttDb } from '#pele/diagrams/gantt/db.js';
import { parseGantt } from '#pele/diagrams/gantt/parser.js';
import { decodeEntities } from '#pele/text/entities.js';
import { actorWidth, sequenceLayout } from './sequence-layout.js';
import { sequenceStroke, sequenceHeads } from './sequence-markers.js';
import { LINETYPE, PLACEMENT } from '#pele/diagrams/sequence/types.js';
import { SeqDb } from '#pele/diagrams/sequence/db.js';
import { parseSequence } from '#pele/diagrams/sequence/parser.js';
import { accessibleGantt, accessibleSequence } from './accessible-diagrams.js';
import { drawSurfaceBox, makeSurface, writeSurfaceText } from './surface-draw.js';
import { formatSurfaceForOptions, seriesColor, resolveMermaidPalette, type BijouRenderOptions } from './theme.js';

export interface LaneTerminalOptions extends BijouRenderOptions {
  width?: number;
  gantt?: GanttLanes;
}

export interface LaneTerminalResult {
  surface: Surface;
  geometry?: ReadonlyMap<string, GanttCell>;
  text: string;
  width: number;
  height: number;
}

export function renderSequenceToSurface(source: string, options: LaneTerminalOptions = {}): LaneTerminalResult {
  const pre = preprocess(source);
  const db = new SeqDb({});
  if (pre.title) db.title = pre.title;
  parseSequence(encodeEntities(pre.text) + '\n', db);
  if (options.ctx?.mode === 'accessible') return accessibleSequence(db, options);
  const pal = resolveMermaidPalette(options.ctx);

  const actors = [...db.actors.values()];
  const { width, height, step, titleOffset, titleLines, rows } = sequenceLayout(actors, db.messages, db.title, options.width);
  const surface = makeSurface(width, height);
  titleLines.forEach((line, y) => { writeSurfaceText(surface, 2, y, line, pal.title, undefined, ['bold']); });

  actors.forEach((a, i) => {
    const bx = 1 + i * step;
    const cx = bx + Math.floor(actorWidth / 2);
    const color = seriesColor(pal, i);
    for (let r = titleOffset + 3; r < height - 3; r++) surface.set(cx, r, { char: '│', fg: pal.muted });
    const label = clipToWidth(decodeEntities(a.description), actorWidth - 2);
    const tx = bx + Math.max(1, Math.floor((actorWidth - graphemeWidth(label)) / 2));
    drawSurfaceBox(surface, bx, titleOffset, actorWidth, 3, { fg: color, rounded: true });
    writeSurfaceText(surface, tx, titleOffset + 1, label, color, undefined, ['bold']);
    drawSurfaceBox(surface, bx, height - 3, actorWidth, 3, { fg: color, rounded: true });
    writeSurfaceText(surface, tx, height - 2, label, color, undefined, ['bold']);
  });

  rows.forEach(({ message: m, row, x1, x2, lines, contentWidth }, idx) => {
    const arrowRow = row + lines.length;
    if (m.type === LINETYPE.NOTE) {
      const boxWidth = contentWidth + 4;
      const anchor = m.placement === PLACEMENT.LEFTOF ? x1 - boxWidth - 1
        : m.placement === PLACEMENT.RIGHTOF ? x2 + 1 : (x1 + x2 - boxWidth) / 2;
      const left = Math.max(0, Math.min(Math.round(anchor), width - boxWidth));
      drawSurfaceBox(surface, left, row, boxWidth, lines.length + 2, { fg: pal.accent });
      lines.forEach((line, i) => { writeSurfaceText(surface, left + 2, row + i + 1, line, pal.fg); });
      return;
    }
    const lineChar = sequenceStroke(m.type);
    const color = seriesColor(pal, idx);
    const heads = sequenceHeads(m.type, x2 > x1);
    if (x1 === x2) {
      writeSurfaceText(surface, x1 + 1, row, '╮', color);
      lines.forEach((line, i) => {
        if (i > 0) surface.set(x1 + 1, row + i, { char: '│', fg: color });
        writeSurfaceText(surface, x1 + 3, row + i, line, color);
      });
      if (heads.start) surface.set(x1, row, { char: heads.start, fg: color });
      writeSurfaceText(surface, x1, arrowRow, (heads.end ?? lineChar) + '╯', color);
    } else {
      const left = Math.min(x1, x2);
      const right = Math.max(x1, x2);
      lines.forEach((line, i) => {
        const start = left + Math.max(1, Math.floor((right - left - graphemeWidth(line)) / 2));
        writeSurfaceText(surface, start, row + i, line, pal.fg);
      });
      for (let c = left + 1; c < right; c++) surface.set(c, arrowRow, { char: lineChar, fg: color });
      const dx = Math.sign(x2 - x1);
      if (heads.start) surface.set(x1 + dx, arrowRow, { char: heads.start, fg: color, modifiers: ['bold'] });
      if (heads.end) surface.set(x2 - dx, arrowRow, { char: heads.end, fg: color, modifiers: ['bold'] });
    }
  });

  return { surface, text: formatSurfaceForOptions(surface, options), width, height };
}

export function renderGanttToSurface(source: string, options: LaneTerminalOptions = {}): LaneTerminalResult {
  const pre = preprocess(source);
  const db = new GanttDb();
  if (pre.title) db.title = pre.title;
  parseGantt(encodeEntities(pre.text) + '\n', db);
  if (options.gantt) return renderLanes(db, options, options.gantt);
  if (options.ctx?.mode === 'accessible') return accessibleGantt(db, options);
  const pal = resolveMermaidPalette(options.ctx);

  const tasks = db.getTasks().flatMap(t => t.startTime && t.endTime
    ? [{ ...t, startTime: t.startTime, endTime: t.endTime }] : []);
  let minT = Infinity;
  let maxT = -Infinity;
  for (const t of tasks) {
    minT = Math.min(minT, t.startTime.getTime());
    maxT = Math.max(maxT, t.endTime.getTime());
  }
  if (!Number.isFinite(minT) || maxT <= minT) {
    minT = 0;
    maxT = 1;
  }

  const labelW = Math.min(26, tasks.reduce((m, t) => Math.max(m, graphemeWidth(t.task)), 10) + 2);
  const barAreaW = (options.width ?? 74) - labelW - 2;
  const titleOffset = db.title ? 2 : 0;
  const width = labelW + barAreaW + 2;
  const height = titleOffset + tasks.length * 2 + 2;
  const surface = makeSurface(width, height);
  if (db.title) writeSurfaceText(surface, 2, 0, db.title, pal.title, undefined, ['bold']);

  tasks.forEach((t, i) => {
    const r = titleOffset + i * 2;
    const color = t.crit ? seriesColor(pal, 1) : t.done ? pal.muted : t.active ? pal.edge : seriesColor(pal, i);
    writeSurfaceText(surface, 1, r, clipToWidth(t.task, labelW - 2), pal.fg);
    surface.set(labelW - 1, r, { char: '│', fg: pal.muted });
    const x0 = labelW + Math.round(((t.startTime.getTime() - minT) / (maxT - minT)) * (barAreaW - 2));
    const x1 = Math.max(x0 + 1, labelW + Math.round(((t.endTime.getTime() - minT) / (maxT - minT)) * (barAreaW - 2)));
    const glyph = t.milestone ? '◆' : t.done ? '▒' : '█';
    for (let c = x0; c <= x1; c++) surface.set(c, r, { char: glyph, fg: color });
  });

  return { surface, text: formatSurfaceForOptions(surface, options), width, height };
}
