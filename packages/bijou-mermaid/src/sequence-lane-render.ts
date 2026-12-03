// code-dojo: allow-large-file
import type { StylePort, Surface } from '@flyingrobots/bijou';
import { preprocess, encodeEntities } from './vendor/pele/preprocess.js';
import { SeqDb } from './vendor/pele/diagrams/sequence/db.js';
import { parseSequence } from './vendor/pele/diagrams/sequence/parser.js';
import { GanttDb } from './vendor/pele/diagrams/gantt/db.js';
import { parseGantt } from './vendor/pele/diagrams/gantt/parser.js';
import { TimelineDb } from './vendor/pele/diagrams/timeline/db.js';
import { parseTimeline } from './vendor/pele/diagrams/timeline/parser.js';
import { JourneyDb } from './vendor/pele/diagrams/journey/db.js';
import { parseJourney } from './vendor/pele/diagrams/journey/parser.js';
import { buildGit } from './vendor/pele/diagrams/git/db.js';
import { parseGit } from './vendor/pele/diagrams/git/parser.js';
import {
  drawSurfaceBox,
  formatSurface,
  makeSurface,
  writeSurfaceText,
} from './surface-utils.js';

export interface LaneTerminalOptions {
  width?: number;
  style?: StylePort;
}

export interface LaneTerminalResult {
  surface: Surface;
  text: string;
  width: number;
  height: number;
}

const PALETTE = ['#61afef', '#e06c75', '#98c379', '#e5c07b', '#c678dd', '#56b6c2'];

function prep(source: string) {
  const pre = preprocess(source);
  return { pre, encoded: encodeEntities(pre.text) + '\n' };
}

export function renderSequenceToSurface(source: string, options: LaneTerminalOptions = {}): LaneTerminalResult {
  const { pre, encoded } = prep(source);
  const db = new SeqDb({});
  if (pre.title) db.title = pre.title;
  parseSequence(encoded, db);

  const actors = [...db.actors.values()];
  const msgs = db.messages.filter((m) => m.from && m.to && typeof m.message === 'string');

  const actorColW = 16;
  const colGap = 4;
  const step = actorColW + colGap;
  const width = Math.max(40, actors.length * step + 2);
  const titleOffset = db.title ? 2 : 0;
  const msgStartY = titleOffset + 4;
  const height = msgStartY + msgs.length * 3 + 4;

  const surface = makeSurface(width, height);
  if (db.title) {
    writeSurfaceText(surface, 2, 0, db.title, '#e5c07b', undefined, ['bold']);
  }

  const actorX = new Map<string, number>();
  actors.forEach((a, i) => {
    const bx = 1 + i * step;
    const cx = bx + Math.floor(actorColW / 2);
    actorX.set(a.name, cx);
    const color = PALETTE[i % PALETTE.length]!;
    // Lifeline
    for (let r = titleOffset + 3; r < height - 3; r++) {
      surface.set(cx, r, { char: '│', fg: '#4b5263' });
    }
    // Top & bottom actor boxes
    drawSurfaceBox(surface, bx, titleOffset, actorColW, 3, { fg: color, rounded: true });
    writeSurfaceText(surface, bx + Math.max(1, Math.floor((actorColW - a.description.length) / 2)), titleOffset + 1, a.description.slice(0, actorColW - 2), color, undefined, ['bold']);
    drawSurfaceBox(surface, bx, height - 3, actorColW, 3, { fg: color, rounded: true });
    writeSurfaceText(surface, bx + Math.max(1, Math.floor((actorColW - a.description.length) / 2)), height - 2, a.description.slice(0, actorColW - 2), color, undefined, ['bold']);
  });

  msgs.forEach((m, idx) => {
    const x1 = actorX.get(m.from!) ?? 0;
    const x2 = actorX.get(m.to!) ?? 0;
    const row = msgStartY + idx * 3;
    const text = String(m.message);
    const dashed = (m.type ?? 0) % 2 === 1;
    const lineChar = dashed ? '┄' : '─';
    const color = PALETTE[idx % PALETTE.length]!;

    if (x1 === x2) {
      writeSurfaceText(surface, x1 + 1, row, `╮ ${text}`, color);
      writeSurfaceText(surface, x1, row + 1, '◀╯', color);
    } else {
      const left = Math.min(x1, x2);
      const right = Math.max(x1, x2);
      const labelX = left + Math.max(1, Math.floor((right - left - text.length) / 2));
      writeSurfaceText(surface, labelX, row, text, '#abb2bf');
      for (let c = left + 1; c < right; c++) {
        surface.set(c, row + 1, { char: lineChar, fg: color });
      }
      if (x2 > x1) surface.set(right - 1, row + 1, { char: '▶', fg: color, modifiers: ['bold'] });
      else surface.set(left + 1, row + 1, { char: '◀', fg: color, modifiers: ['bold'] });
    }
  });

  return { surface, text: formatSurface(surface, options.style), width, height };
}

export function renderGanttToSurface(source: string, options: LaneTerminalOptions = {}): LaneTerminalResult {
  const { pre, encoded } = prep(source);
  const db = new GanttDb();
  if (pre.title) db.title = pre.title;
  parseGantt(encoded, db);

  const tasks = db.getTasks().filter((t) => t.startTime && t.endTime);
  let minT = Infinity;
  let maxT = -Infinity;
  for (const t of tasks) {
    minT = Math.min(minT, t.startTime!.getTime());
    maxT = Math.max(maxT, t.endTime!.getTime());
  }
  if (!Number.isFinite(minT) || maxT <= minT) {
    minT = 0;
    maxT = 1;
  }

  const labelW = Math.min(26, tasks.reduce((m, t) => Math.max(m, t.task.length), 10) + 2);
  const barAreaW = (options.width ?? 74) - labelW - 2;
  const titleOffset = db.title ? 2 : 0;
  const width = labelW + barAreaW + 2;
  const height = titleOffset + tasks.length * 2 + 2;
  const surface = makeSurface(width, height);

  if (db.title) writeSurfaceText(surface, 2, 0, db.title, '#e5c07b', undefined, ['bold']);

  tasks.forEach((t, i) => {
    const r = titleOffset + i * 2;
    const color = t.crit ? '#e06c75' : t.done ? '#5c6370' : t.active ? '#98c379' : PALETTE[i % PALETTE.length]!;
    writeSurfaceText(surface, 1, r, t.task.slice(0, labelW - 2), '#abb2bf');
    surface.set(labelW - 1, r, { char: '│', fg: '#4b5263' });
    const startFrac = (t.startTime!.getTime() - minT) / (maxT - minT);
    const endFrac = (t.endTime!.getTime() - minT) / (maxT - minT);
    const x0 = labelW + Math.round(startFrac * (barAreaW - 2));
    const x1 = Math.max(x0 + 1, labelW + Math.round(endFrac * (barAreaW - 2)));
    const glyph = t.milestone ? '◆' : t.done ? '▒' : '█';
    for (let c = x0; c <= x1; c++) {
      surface.set(c, r, { char: glyph, fg: color });
    }
  });

  return { surface, text: formatSurface(surface, options.style), width, height };
}

export function renderTimelineToSurface(source: string, options: LaneTerminalOptions = {}): LaneTerminalResult {
  const { pre, encoded } = prep(source);
  const db = new TimelineDb();
  if (pre.title) db.title = pre.title;
  parseTimeline(encoded, db);

  const periods = db.periods;
  const titleOffset = db.title ? 2 : 0;
  const colW = 18;
  const width = Math.max(40, periods.length * colW + 2);
  const maxEvents = periods.reduce((m, p) => Math.max(m, p.events.length), 1);
  const height = titleOffset + 5 + maxEvents * 3;
  const surface = makeSurface(width, height);

  if (db.title) writeSurfaceText(surface, 2, 0, db.title, '#e5c07b', undefined, ['bold']);

  const spineY = titleOffset + 2;
  for (let c = 1; c < width - 1; c++) surface.set(c, spineY, { char: '─', fg: '#6c7a89' });

  periods.forEach((p, i) => {
    const cx = 1 + i * colW;
    const color = PALETTE[i % PALETTE.length]!;
    writeSurfaceText(surface, cx, titleOffset, p.text.slice(0, colW - 2), color, undefined, ['bold']);
    surface.set(cx + 2, spineY, { char: '●', fg: color, modifiers: ['bold'] });
    p.events.forEach((ev, ei) => {
      const ey = spineY + 2 + ei * 3;
      drawSurfaceBox(surface, cx, ey, colW - 2, 3, { fg: color, rounded: true });
      writeSurfaceText(surface, cx + 1, ey + 1, ev.slice(0, colW - 4), '#abb2bf');
    });
  });

  return { surface, text: formatSurface(surface, options.style), width, height };
}

export function renderJourneyToSurface(source: string, options: LaneTerminalOptions = {}): LaneTerminalResult {
  const { pre, encoded } = prep(source);
  const db = new JourneyDb();
  if (pre.title) db.title = pre.title;
  parseJourney(encoded, db);

  const tasks = db.tasks;
  const titleOffset = db.title ? 2 : 0;
  const width = options.width ?? 68;
  const height = titleOffset + tasks.length * 2 + 2;
  const surface = makeSurface(width, height);

  if (db.title) writeSurfaceText(surface, 2, 0, db.title, '#e5c07b', undefined, ['bold']);

  tasks.forEach((t, i) => {
    const r = titleOffset + i * 2;
    const color = t.score >= 4 ? '#98c379' : t.score >= 3 ? '#e5c07b' : '#e06c75';
    writeSurfaceText(surface, 1, r, `${t.section}: `.slice(0, 14), '#5c6370');
    writeSurfaceText(surface, 16, r, t.task.slice(0, 26), '#abb2bf');
    const bar = '★'.repeat(Math.max(0, Math.min(5, t.score))) + '☆'.repeat(Math.max(0, 5 - t.score));
    writeSurfaceText(surface, 44, r, bar, color, undefined, ['bold']);
  });

  return { surface, text: formatSurface(surface, options.style), width, height };
}

export function renderGitGraphToSurface(source: string, options: LaneTerminalOptions = {}): LaneTerminalResult {
  const { pre, encoded } = prep(source);
  const db = buildGit(parseGit(encoded), pre.config, pre.title);

  const commits = [...db.commits.values()].sort((a, b) => a.seq - b.seq);
  const lanes = db.lanes;
  const titleOffset = db.title ? 2 : 0;
  const laneStep = 4;
  const colStep = 6;
  const leftPad = 14;
  const width = Math.max(48, leftPad + commits.length * colStep + 4);
  const height = titleOffset + Math.max(1, lanes.length) * laneStep + 2;
  const surface = makeSurface(width, height);

  if (db.title) writeSurfaceText(surface, 2, 0, db.title, '#e5c07b', undefined, ['bold']);

  const laneY = new Map<string, number>();
  lanes.forEach((name, i) => {
    const y = titleOffset + 1 + i * laneStep;
    laneY.set(name, y);
    const color = PALETTE[i % PALETTE.length]!;
    writeSurfaceText(surface, 1, y, name.slice(0, leftPad - 2), color, undefined, ['bold']);
  });

  const commitPos = new Map<string, [number, number]>();
  commits.forEach((c, i) => {
    const x = leftPad + i * colStep + 2;
    const y = laneY.get(c.branch) ?? titleOffset + 1;
    commitPos.set(c.id, [x, y]);
  });

  // Draw branch lines between parents and commits
  for (const c of commits) {
    const [x2, y2] = commitPos.get(c.id)!;
    const color = PALETTE[Math.max(0, lanes.indexOf(c.branch)) % PALETTE.length]!;
    for (const pid of c.parents) {
      const p = commitPos.get(pid);
      if (!p) continue;
      const [x1, y1] = p;
      for (let x = x1 + 1; x < x2; x++) {
        surface.set(x, y1 === y2 ? y1 : y2, { char: '─', fg: color });
      }
      if (y1 !== y2) {
        const step = y2 > y1 ? 1 : -1;
        for (let y = y1; y !== y2; y += step) {
          surface.set(x1, y, { char: '│', fg: color });
        }
        surface.set(x1, y2, { char: y2 > y1 ? '└' : '┌', fg: color });
      }
    }
  }

  for (const c of commits) {
    const [x, y] = commitPos.get(c.id)!;
    const color = PALETTE[Math.max(0, lanes.indexOf(c.branch)) % PALETTE.length]!;
    surface.set(x, y, { char: c.parents.length > 1 ? '◎' : '●', fg: color, modifiers: ['bold'] });
    writeSurfaceText(surface, x - 1, y + 1, c.id.slice(0, 5), '#5c6370');
    if (c.tags.length > 0) {
      writeSurfaceText(surface, x - 1, y - 1, `[${c.tags[0]}]`, '#e5c07b');
    }
  }

  return { surface, text: formatSurface(surface, options.style), width, height };
}
