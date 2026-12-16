import { clipToWidth } from '@flyingrobots/bijou';
import { encodeEntities, preprocess } from '#pele/preprocess.js';
import { buildGit } from '#pele/diagrams/git/db.js';
import { parseGit } from '#pele/diagrams/git/parser.js';
import { JourneyDb } from '#pele/diagrams/journey/db.js';
import { parseJourney } from '#pele/diagrams/journey/parser.js';
import { TimelineDb } from '#pele/diagrams/timeline/db.js';
import { parseTimeline } from '#pele/diagrams/timeline/parser.js';
import { accessibleGitGraph, accessibleJourney, accessibleTimeline } from './accessible-diagrams.js';
import { checkEdges } from './limits.js';
import type { LaneTerminalOptions, LaneTerminalResult } from './seq-gantt-render.js';
import { drawSurfaceBox, makeSurface, writeSurfaceText } from './surface-draw.js';
import { formatSurfaceForOptions, seriesColor, resolveMermaidPalette } from './theme.js';

export function renderTimelineToSurface(source: string, options: LaneTerminalOptions = {}): LaneTerminalResult {
  const pre = preprocess(source);
  const db = new TimelineDb();
  if (pre.title) db.title = pre.title;
  parseTimeline(encodeEntities(pre.text) + '\n', db);
  if (options.ctx?.mode === 'accessible') return accessibleTimeline(db, options);
  const pal = resolveMermaidPalette(options.ctx);

  const periods = db.periods;
  const titleOffset = db.title ? 2 : 0;
  const colW = 18;
  const width = Math.max(40, periods.length * colW + 2);
  const maxEvents = periods.reduce((m, p) => Math.max(m, p.events.length), 1);
  const height = titleOffset + 5 + maxEvents * 3;
  const surface = makeSurface(width, height, options);
  if (db.title) writeSurfaceText(surface, 2, 0, db.title, pal.title, undefined, ['bold']);

  const spineY = titleOffset + 2;
  for (let c = 1; c < width - 1; c++) surface.set(c, spineY, { char: '─', fg: pal.border });
  periods.forEach((p, i) => {
    const cx = 1 + i * colW;
    const color = seriesColor(pal, i);
    writeSurfaceText(surface, cx, titleOffset, clipToWidth(p.text, colW - 2), color, undefined, ['bold']);
    surface.set(cx + 2, spineY, { char: '●', fg: color, modifiers: ['bold'] });
    p.events.forEach((ev, ei) => {
      const ey = spineY + 2 + ei * 3;
      drawSurfaceBox(surface, cx, ey, colW - 2, 3, { fg: color, rounded: true });
      writeSurfaceText(surface, cx + 1, ey + 1, clipToWidth(ev, colW - 4), pal.fg);
    });
  });

  return { surface, text: formatSurfaceForOptions(surface, options), width, height };
}

export function renderJourneyToSurface(source: string, options: LaneTerminalOptions = {}): LaneTerminalResult {
  const pre = preprocess(source);
  const db = new JourneyDb();
  if (pre.title) db.title = pre.title;
  parseJourney(encodeEntities(pre.text) + '\n', db);
  if (options.ctx?.mode === 'accessible') return accessibleJourney(db, options);
  const pal = resolveMermaidPalette(options.ctx);

  const tasks = db.tasks;
  const titleOffset = db.title ? 2 : 0;
  const width = options.width ?? 68;
  const height = titleOffset + tasks.length * 2 + 2;
  const surface = makeSurface(width, height, options);
  if (db.title) writeSurfaceText(surface, 2, 0, db.title, pal.title, undefined, ['bold']);

  tasks.forEach((t, i) => {
    const r = titleOffset + i * 2;
    const color = t.score >= 4 ? pal.edge : t.score >= 3 ? pal.title : seriesColor(pal, 1);
    writeSurfaceText(surface, 1, r, clipToWidth(`${t.section}: `, 14), pal.muted);
    writeSurfaceText(surface, 16, r, clipToWidth(t.task, 26), pal.fg);
    const bar = '★'.repeat(Math.max(0, Math.min(5, t.score))) + '☆'.repeat(Math.max(0, 5 - t.score));
    writeSurfaceText(surface, 44, r, bar, color, undefined, ['bold']);
  });

  return { surface, text: formatSurfaceForOptions(surface, options), width, height };
}

export function renderGitGraphToSurface(source: string, options: LaneTerminalOptions = {}): LaneTerminalResult {
  const pre = preprocess(source);
  const db = buildGit(parseGit(encodeEntities(pre.text) + '\n'), pre.config, pre.title);
  const commits = [...db.commits.values()];
  checkEdges(commits.reduce((count, commit) => count + commit.parents.length, 0), options.limits);
  if (options.ctx?.mode === 'accessible') return accessibleGitGraph(db, options);
  const pal = resolveMermaidPalette(options.ctx);

  commits.sort((a, b) => a.seq - b.seq);
  const lanes = db.lanes;
  const titleOffset = db.title ? 2 : 0;
  const laneStep = 4;
  const colStep = 6;
  const leftPad = 14;
  const width = Math.max(48, leftPad + commits.length * colStep + 4);
  const height = titleOffset + Math.max(1, lanes.length) * laneStep + 2;
  const surface = makeSurface(width, height, options);
  if (db.title) writeSurfaceText(surface, 2, 0, db.title, pal.title, undefined, ['bold']);

  const laneY = new Map<string, number>();
  lanes.forEach((name, i) => {
    const y = titleOffset + 1 + i * laneStep;
    laneY.set(name, y);
    writeSurfaceText(surface, 1, y, clipToWidth(name, leftPad - 2), seriesColor(pal, i), undefined, ['bold']);
  });

  const commitPos = new Map<string, [number, number]>();
  commits.forEach((c, i) => commitPos.set(c.id, [leftPad + i * colStep + 2, laneY.get(c.branch) ?? titleOffset + 1]));

  for (const c of commits) {
    const position = commitPos.get(c.id);
    if (!position) continue;
    const [x2, y2] = position;
    const color = seriesColor(pal, Math.max(0, lanes.indexOf(c.branch)));
    for (const pid of c.parents) {
      const p = commitPos.get(pid);
      if (!p) continue;
      const [x1, y1] = p;
      for (let x = x1 + 1; x < x2; x++) surface.set(x, y1 === y2 ? y1 : y2, { char: '─', fg: color });
      if (y1 !== y2) {
        const step = y2 > y1 ? 1 : -1;
        for (let y = y1; y !== y2; y += step) surface.set(x1, y, { char: '│', fg: color });
        surface.set(x1, y2, { char: y2 > y1 ? '└' : '┌', fg: color });
      }
    }
  }

  for (const c of commits) {
    const position = commitPos.get(c.id);
    if (!position) continue;
    const [x, y] = position;
    const color = seriesColor(pal, Math.max(0, lanes.indexOf(c.branch)));
    surface.set(x, y, { char: c.parents.length > 1 ? '◎' : '●', fg: color, modifiers: ['bold'] });
    writeSurfaceText(surface, x - 1, y + 1, clipToWidth(c.id, 5), pal.muted);
    if (c.tags[0] !== undefined) writeSurfaceText(surface, x - 1, y - 1, `[${c.tags[0]}]`, pal.title);
  }

  return { surface, text: formatSurfaceForOptions(surface, options), width, height };
}
