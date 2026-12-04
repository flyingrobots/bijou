import { graphemeWidth, type Surface } from '@flyingrobots/bijou';
import { encodeEntities, preprocess } from './vendor/pele/preprocess.js';
import { GanttDb } from './vendor/pele/diagrams/gantt/db.js';
import { parseGantt } from './vendor/pele/diagrams/gantt/parser.js';
import { decodeEntities } from './vendor/pele/text/entities.js';
import { LINETYPE, PLACEMENT } from './vendor/pele/diagrams/sequence/types.js';
import { SeqDb } from './vendor/pele/diagrams/sequence/db.js';
import { parseSequence } from './vendor/pele/diagrams/sequence/parser.js';
import { drawSurfaceBox, makeSurface, writeSurfaceText } from './surface-draw.js';
import { formatSurfaceForOptions, seriesColor, resolveMermaidPalette, type BijouRenderOptions } from './theme.js';

const dottedSignals = new Set<number>([
  LINETYPE.DOTTED, LINETYPE.DOTTED_CROSS, LINETYPE.DOTTED_OPEN, LINETYPE.DOTTED_POINT,
  LINETYPE.BIDIRECTIONAL_DOTTED, LINETYPE.SOLID_TOP_DOTTED, LINETYPE.SOLID_BOTTOM_DOTTED,
  LINETYPE.STICK_TOP_DOTTED, LINETYPE.STICK_BOTTOM_DOTTED, LINETYPE.SOLID_ARROW_TOP_REVERSE_DOTTED,
  LINETYPE.SOLID_ARROW_BOTTOM_REVERSE_DOTTED, LINETYPE.STICK_ARROW_TOP_REVERSE_DOTTED,
  LINETYPE.STICK_ARROW_BOTTOM_REVERSE_DOTTED,
]);

export interface LaneTerminalOptions extends BijouRenderOptions {
  width?: number;
}

export interface LaneTerminalResult {
  surface: Surface;
  text: string;
  width: number;
  height: number;
}

export function renderSequenceToSurface(source: string, options: LaneTerminalOptions = {}): LaneTerminalResult {
  const pre = preprocess(source);
  const db = new SeqDb({});
  if (pre.title) db.title = pre.title;
  parseSequence(encodeEntities(pre.text) + '\n', db);
  const pal = resolveMermaidPalette(options.ctx);

  const actors = [...db.actors.values()];
  const msgs = db.messages.flatMap(m => m.from && m.to && typeof m.message === 'string'
    ? [{ ...m, from: m.from, to: m.to, text: decodeEntities(m.message) }] : []);
  const actorColW = 16;
  const step = actorColW + 4;
  const width = Math.max(40, actors.length * step + 2);
  const titleOffset = db.title ? 2 : 0;
  const msgStartY = titleOffset + 4;
  const height = msgStartY + msgs.length * 3 + 4;
  const surface = makeSurface(width, height);
  if (db.title) writeSurfaceText(surface, 2, 0, db.title, pal.title, undefined, ['bold']);

  const actorX = new Map<string, number>();
  actors.forEach((a, i) => {
    const bx = 1 + i * step;
    const cx = bx + Math.floor(actorColW / 2);
    actorX.set(a.name, cx);
    const color = seriesColor(pal, i);
    for (let r = titleOffset + 3; r < height - 3; r++) surface.set(cx, r, { char: '│', fg: pal.muted });
    const label = decodeEntities(a.description).slice(0, actorColW - 2);
    const tx = bx + Math.max(1, Math.floor((actorColW - graphemeWidth(label)) / 2));
    drawSurfaceBox(surface, bx, titleOffset, actorColW, 3, { fg: color, rounded: true });
    writeSurfaceText(surface, tx, titleOffset + 1, label, color, undefined, ['bold']);
    drawSurfaceBox(surface, bx, height - 3, actorColW, 3, { fg: color, rounded: true });
    writeSurfaceText(surface, tx, height - 2, label, color, undefined, ['bold']);
  });

  msgs.forEach((m, idx) => {
    const x1 = actorX.get(m.from);
    const x2 = actorX.get(m.to);
    if (x1 === undefined || x2 === undefined) return;
    const row = msgStartY + idx * 3;
    const text = m.text;
    if (m.type === LINETYPE.NOTE) {
      const boxWidth = Math.min(width, graphemeWidth(text) + 4);
      const anchor = m.placement === PLACEMENT.LEFTOF ? x1 - boxWidth - 1
        : m.placement === PLACEMENT.RIGHTOF ? x2 + 1 : (x1 + x2 - boxWidth) / 2;
      const left = Math.max(0, Math.min(Math.round(anchor), width - boxWidth));
      drawSurfaceBox(surface, left, row, boxWidth, 3, { fg: pal.accent });
      writeSurfaceText(surface, left + 2, row + 1, text.slice(0, boxWidth - 4), pal.fg);
      return;
    }
    const lineChar = dottedSignals.has(m.type ?? LINETYPE.SOLID) ? '┄' : '─';
    const color = seriesColor(pal, idx);
    if (x1 === x2) {
      writeSurfaceText(surface, x1 + 1, row, `╮ ${text}`, color);
      writeSurfaceText(surface, x1, row + 1, '◀╯', color);
    } else {
      const left = Math.min(x1, x2);
      const right = Math.max(x1, x2);
      writeSurfaceText(surface, left + Math.max(1, Math.floor((right - left - graphemeWidth(text)) / 2)), row, text, pal.fg);
      for (let c = left + 1; c < right; c++) surface.set(c, row + 1, { char: lineChar, fg: color });
      surface.set(x2 > x1 ? right - 1 : left + 1, row + 1, { char: x2 > x1 ? '▶' : '◀', fg: color, modifiers: ['bold'] });
    }
  });

  return { surface, text: formatSurfaceForOptions(surface, options), width, height };
}

export function renderGanttToSurface(source: string, options: LaneTerminalOptions = {}): LaneTerminalResult {
  const pre = preprocess(source);
  const db = new GanttDb();
  if (pre.title) db.title = pre.title;
  parseGantt(encodeEntities(pre.text) + '\n', db);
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
    writeSurfaceText(surface, 1, r, t.task.slice(0, labelW - 2), pal.fg);
    surface.set(labelW - 1, r, { char: '│', fg: pal.muted });
    const x0 = labelW + Math.round(((t.startTime.getTime() - minT) / (maxT - minT)) * (barAreaW - 2));
    const x1 = Math.max(x0 + 1, labelW + Math.round(((t.endTime.getTime() - minT) / (maxT - minT)) * (barAreaW - 2)));
    const glyph = t.milestone ? '◆' : t.done ? '▒' : '█';
    for (let c = x0; c <= x1; c++) surface.set(c, r, { char: glyph, fg: color });
  });

  return { surface, text: formatSurfaceForOptions(surface, options), width, height };
}
