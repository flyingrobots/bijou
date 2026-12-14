import { format } from '#pele/diagrams/gantt/dates.js';
import { clipToWidth, graphemeWidth, stripAnsi } from '@flyingrobots/bijou';
import type { GanttDb } from '#pele/diagrams/gantt/db.js';
import { makeSurface, writeSurfaceText } from './surface-draw.js';
import { formatSurfaceForOptions, resolveMermaidPalette, seriesColor } from './theme.js';
import type { LaneTerminalOptions, LaneTerminalResult } from './seq-gantt-render.js';
import { accessibleTitleLines, renderAccessibleLines } from './accessible-surface.js';

export interface GanttLanes {
  readonly selected?: string;
  readonly intervals: Readonly<Record<string, {
    readonly lane: string;
    readonly phase: string;
    readonly color?: string;
    readonly laneColor?: string;
  }>>;
}

export interface GanttCell {
  readonly lane: string;
  readonly phase: string;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly selected: boolean;
}

function timestamp(ms: number): string {
  return format(new Date(ms), 'YYYY-MM-DD HH:mm:ss') ?? String(ms);
}

export function renderLanes(db: GanttDb, options: LaneTerminalOptions, lanes: GanttLanes): LaneTerminalResult {
  const width = options.width ?? 74;
  if (!Number.isSafeInteger(width) || width < 1) throw new RangeError('Expected a positive Gantt width');
  const palette = resolveMermaidPalette(options.ctx);
  const ids = new Set<string>();
  const phases = new Map<string, number>();
  const lines = accessibleTitleLines(db.title);
  let min = Infinity;
  let max = -Infinity;
  let label = 0;
  const spans = db.getTasks().flatMap(task => {
    if (ids.has(task.id)) throw new Error('Duplicate Gantt ID: ' + task.id);
    ids.add(task.id);
    const spec = Object.hasOwn(lanes.intervals, task.id) ? lanes.intervals[task.id] : undefined;
    const lane = stripAnsi(spec?.lane ?? (task.section || task.task));
    const phase = stripAnsi(spec?.phase ?? task.task);
    const selected = task.id === lanes.selected;
    const start = task.startTime?.getTime();
    const end = task.milestone ? start : task.endTime?.getTime();
    const name = (selected ? 'Selected ' : '') + lane + ' / ' + phase + ' (' + task.id + ')';
    if (start === undefined || end === undefined || !Number.isFinite(start) || !Number.isFinite(end) || end < start) {
      lines.push(name + ' timing unknown');
      return [];
    }
    min = Math.min(min, start);
    max = Math.max(max, end);
    label = Math.max(label, graphemeWidth(lane));
    if (!phases.has(phase)) phases.set(phase, phases.size);
    lines.push(name + ' ' + timestamp(start) + (end === start ? '' : ' to ' + timestamp(end)));
    return [{ id: task.id, lane, phase, start, end, selected, spec }];
  });
  if (options.ctx?.mode === 'accessible') return renderAccessibleLines(lines, options);

  const left = Math.min(label + 2, Math.floor(width / 3));
  const scale = (width - left - 1) / Math.max(1, max - min);
  const position = (time: number) => left + Math.round((time - min) * scale);
  const geometry = new Map<string, GanttCell>();
  const laneColors = new Map<string, string>();
  const groups = new Map<string, typeof spans>();
  for (const span of spans) {
    if (span.spec?.laneColor && !laneColors.has(span.lane)) laneColors.set(span.lane, span.spec.laneColor);
    const group = groups.get(span.lane) ?? [];
    group.push(span);
    groups.set(span.lane, group);
  }
  const axis = db.title ? 1 : 0;
  let height = axis + 1;
  for (const group of groups.values()) {
    const ends: { column: number; time: number }[] = [];
    for (const span of group.sort((a, b) => a.start - b.start)) {
      const x = position(span.start);
      const size = Math.max(1, position(span.end) - x);
      const free = ends.findIndex(end => end.column <= x && end.time <= span.start);
      const track = free < 0 ? ends.length : free;
      ends[track] = { column: x + size, time: span.end };
      geometry.set(span.id, { lane: span.lane, phase: span.phase, x, y: height + track, width: size, selected: span.selected });
    }
    height += ends.length;
  }

  const surface = makeSurface(width, height);
  if (db.title) writeSurfaceText(surface, 0, 0, db.title, palette.title);
  const format = (time: number) => timestamp(time).slice(max - min >= 86400000 ? 0 : 11);
  const tickWidth = max - min >= 86400000 ? 19 : 8;
  const space = width - left;
  if (spans.length && space >= tickWidth) {
    const steps = max === min ? 0 : Math.min(4, Math.floor((space - tickWidth) / (tickWidth + 2)));
    for (let i = 0; i <= Math.max(0, steps); i++) {
      const time = min + Math.round((max - min) * i / Math.max(1, steps));
      const x = position(time);
      writeSurfaceText(surface, left + Math.round((space - tickWidth) * i / Math.max(1,steps)), axis, format(time), palette.muted);
      for (let y = axis + 1; y < height; y++) surface.set(x, y, { char: '┊', fg: palette.muted });
    }
  }
  for (const span of spans) {
    const cell = geometry.get(span.id);
    if (!cell) continue;
    const index = phases.get(span.phase) ?? 0;
    const color = span.spec?.color ?? seriesColor(palette, index);
    if (left > 1) writeSurfaceText(surface, 0, cell.y, clipToWidth(span.lane, left - 1), laneColors.get(span.lane) ?? palette.fg);
    const duration = String((span.end - span.start) / 1000) + 's';
    const caption = span.phase + ' ' + duration;
    const glyph = ['█', '▓', '▒', '░'][index % 4] ?? '█';
    const marker = span.start === span.end;
    const prefix = cell.selected && !marker ? '›' : '';
    const available = cell.width - prefix.length;
    const text = marker ? '◆' : graphemeWidth(caption) <= available ? caption
      : graphemeWidth(span.phase) <= available ? span.phase : '';
    const bar = prefix + text + glyph.repeat(Math.max(0, available - graphemeWidth(text)));
    writeSurfaceText(surface, cell.x, cell.y, bar, color, undefined, cell.selected ? ['bold', 'underline'] : []);
  }
  return { width, height, surface, geometry, text: formatSurfaceForOptions(surface, options) };
}
