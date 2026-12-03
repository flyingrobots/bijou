// code-dojo: allow-large-file
import type { StylePort, Surface } from '@flyingrobots/bijou';
import { preprocess, encodeEntities } from './vendor/pele/preprocess.js';
import { MindmapDb, type MindmapNode } from './vendor/pele/diagrams/mindmap/db.js';
import { parseMindmap } from './vendor/pele/diagrams/mindmap/parser.js';
import { buildTreeView, readTreeView, type TreeNode } from './vendor/pele/diagrams/treeview/model.js';
import { KanbanDb } from './vendor/pele/diagrams/kanban/db.js';
import { parseKanban } from './vendor/pele/diagrams/kanban/parser.js';
import { buildPacket } from './vendor/pele/diagrams/packet/model.js';
import { parsePacket } from './vendor/pele/diagrams/packet/parser.js';
import { parseRailroad } from './vendor/pele/diagrams/railroad/db.js';
import type { RailroadNode } from './vendor/pele/diagrams/railroad/types.js';
import { IshikawaDb } from './vendor/pele/diagrams/ishikawa/db.js';
import type { IshikawaNode } from './vendor/pele/diagrams/ishikawa/types.js';
import { parseIshikawa } from './vendor/pele/diagrams/ishikawa/parser.js';
import { buildInfo } from './vendor/pele/diagrams/info/model.js';
import { parseInfo } from './vendor/pele/diagrams/info/parser.js';
import {
  drawSurfaceBox,
  formatSurface,
  makeSurface,
  writeSurfaceText,
} from './surface-utils.js';

export interface TreeBoardOptions {
  width?: number;
  style?: StylePort;
}

export interface TreeBoardResult {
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

export function renderMindmapToSurface(source: string, options: TreeBoardOptions = {}): TreeBoardResult {
  const { pre, encoded } = prep(source);
  const db = new MindmapDb();
  if (pre.title) db.title = pre.title;
  parseMindmap(encoded, db);

  const lines: Array<{ text: string; color: string; bold?: boolean }> = [];
  const root = db.nodes[0];
  function walk(node: MindmapNode, prefix: string, isLast: boolean, isRoot: boolean): void {
    const color = isRoot ? '#e5c07b' : PALETTE[(node.section ?? 0) % PALETTE.length]!;
    const branch = isRoot ? '◉ ' : isLast ? '╰─ ' : '├─ ';
    lines.push({ text: prefix + branch + node.descr, color, bold: isRoot });
    const nextPrefix = isRoot ? '  ' : prefix + (isLast ? '   ' : '│  ');
    node.children.forEach((child, i) => walk(child, nextPrefix, i === node.children.length - 1, false));
  }
  if (root) walk(root, '', true, true);

  const width = Math.max(40, lines.reduce((m, l) => Math.max(m, l.text.length + 4), 0));
  const titleOffset = db.title ? 2 : 0;
  const surface = makeSurface(width, titleOffset + lines.length + 2);
  if (db.title) writeSurfaceText(surface, 2, 0, db.title, '#e5c07b', undefined, ['bold']);
  lines.forEach((l, i) => {
    writeSurfaceText(surface, 1, titleOffset + i, l.text, l.color, undefined, l.bold ? ['bold'] : undefined);
  });

  return { surface, text: formatSurface(surface, options.style), width: surface.width, height: surface.height };
}

export function renderTreeViewToSurface(source: string, options: TreeBoardOptions = {}): TreeBoardResult {
  const { pre } = prep(source);
  const model = buildTreeView(readTreeView(source), pre.title);

  const lines: Array<{ text: string; color: string }> = [];
  function walk(node: TreeNode, prefix: string, isLast: boolean): void {
    const icon = node.nodeType === 'directory' ? '📁 ' : '📄 ';
    const color = node.nodeType === 'directory' ? '#61afef' : '#abb2bf';
    const branch = isLast ? '└── ' : '├── ';
    lines.push({ text: prefix + branch + icon + node.name, color });
    const nextPrefix = prefix + (isLast ? '    ' : '│   ');
    node.children.forEach((c, i) => walk(c, nextPrefix, i === node.children.length - 1));
  }
  model.root.children.forEach((c, i) => walk(c, '', i === model.root.children.length - 1));

  const width = Math.max(40, lines.reduce((m, l) => Math.max(m, l.text.length + 4), 0));
  const titleOffset = model.title ? 2 : 0;
  const surface = makeSurface(width, titleOffset + lines.length + 1);
  if (model.title) writeSurfaceText(surface, 2, 0, model.title, '#e5c07b', undefined, ['bold']);
  lines.forEach((l, i) => writeSurfaceText(surface, 1, titleOffset + i, l.text, l.color));

  return { surface, text: formatSurface(surface, options.style), width: surface.width, height: surface.height };
}

export function renderKanbanToSurface(source: string, options: TreeBoardOptions = {}): TreeBoardResult {
  const { pre, encoded } = prep(source);
  const db = new KanbanDb();
  if (pre.title) db.title = pre.title;
  parseKanban(encoded, db);

  const colW = 24;
  const gap = 2;
  const titleOffset = db.title ? 2 : 0;
  const maxItems = db.sections.reduce((m, s) => Math.max(m, s.items.length), 1);
  const width = Math.max(30, db.sections.length * (colW + gap));
  const height = titleOffset + 4 + maxItems * 4;
  const surface = makeSurface(width, height);

  if (db.title) writeSurfaceText(surface, 2, 0, db.title, '#e5c07b', undefined, ['bold']);

  db.sections.forEach((sec, si) => {
    const x = si * (colW + gap);
    const color = PALETTE[si % PALETTE.length]!;
    drawSurfaceBox(surface, x, titleOffset, colW, height - titleOffset, { fg: color, dashed: true });
    writeSurfaceText(surface, x + 2, titleOffset + 1, sec.label.slice(0, colW - 4), color, undefined, ['bold']);
    sec.items.forEach((item, ii) => {
      const cy = titleOffset + 3 + ii * 4;
      drawSurfaceBox(surface, x + 1, cy, colW - 2, 3, { fg: '#abb2bf', rounded: true });
      const tag = item.priority ? `[${item.priority[0]}] ` : '';
      writeSurfaceText(surface, x + 2, cy + 1, (tag + item.label).slice(0, colW - 4), '#abb2bf');
    });
  });

  return { surface, text: formatSurface(surface, options.style), width, height };
}

export function renderPacketToSurface(source: string, options: TreeBoardOptions = {}): TreeBoardResult {
  const { pre, encoded } = prep(source);
  const model = buildPacket(parsePacket(encoded), pre.config, pre.title);

  const bitsPerRow = model.bitsPerRow || 32;
  const cellPerBit = 2;
  const rowW = bitsPerRow * cellPerBit + 1;
  const titleOffset = model.title ? 2 : 0;
  const height = titleOffset + 2 + model.rows.length * 3;
  const surface = makeSurface(rowW + 2, height);

  if (model.title) writeSurfaceText(surface, 1, 0, model.title, '#e5c07b', undefined, ['bold']);

  // Bit ruler
  for (let b = 0; b < bitsPerRow; b += 4) {
    writeSurfaceText(surface, 1 + b * cellPerBit, titleOffset, String(b), '#5c6370');
  }

  model.rows.forEach((row, ri) => {
    const ry = titleOffset + 1 + ri * 3;
    let col = 1;
    row.forEach((blk, bi) => {
      const bitSpan = blk.end - blk.start + 1;
      const bw = Math.max(3, bitSpan * cellPerBit);
      const color = PALETTE[(ri + bi) % PALETTE.length]!;
      drawSurfaceBox(surface, col, ry, bw, 3, { fg: color });
      const lbl = blk.label.slice(0, Math.max(0, bw - 2));
      writeSurfaceText(surface, col + Math.max(1, Math.floor((bw - lbl.length) / 2)), ry + 1, lbl, color, undefined, ['bold']);
      col += bw - 1;
    });
  });

  return { surface, text: formatSurface(surface, options.style), width: surface.width, height };
}

export function renderRailroadToSurface(source: string, options: TreeBoardOptions = {}): TreeBoardResult {
  const { pre, encoded } = prep(source);
  const db = parseRailroad(encoded, pre.title);

  function fmtNode(node: RailroadNode): string {
    switch (node.type) {
      case 'terminal':
        return `(${node.value})`;
      case 'nonterminal':
        return `[${node.name}]`;
      case 'special':
        return `<${node.text}>`;
      case 'sequence':
        return node.elements.map(fmtNode).join(' ── ');
      case 'choice':
        return `{ ${node.alternatives.map(fmtNode).join(' | ')} }`;
      case 'optional':
        return `[ ${fmtNode(node.element)} ]?`;
      case 'repetition':
        return `↺(${fmtNode(node.element)})`;
    }
  }

  const lines = db.rules.map((r) => `${r.name}  ╟── ${fmtNode(r.definition)} ──╢`);
  const width = Math.max(48, lines.reduce((m, l) => Math.max(m, l.length + 4), 0));
  const titleOffset = db.title ? 2 : 0;
  const surface = makeSurface(width, titleOffset + lines.length * 2 + 1);
  if (db.title) writeSurfaceText(surface, 2, 0, db.title, '#e5c07b', undefined, ['bold']);
  lines.forEach((l, i) => {
    const color = PALETTE[i % PALETTE.length]!;
    writeSurfaceText(surface, 1, titleOffset + i * 2, l, color);
  });

  return { surface, text: formatSurface(surface, options.style), width: surface.width, height: surface.height };
}

export function renderIshikawaToSurface(source: string, options: TreeBoardOptions = {}): TreeBoardResult {
  const { pre, encoded } = prep(source);
  const db = new IshikawaDb();
  if (pre.title) db.title = pre.title;
  parseIshikawa(encoded, db);

  const root = db.root;
  const cats = root?.children ?? [];
  const topCats = cats.filter((_, i) => i % 2 === 0);
  const botCats = cats.filter((_, i) => i % 2 === 1);
  const colStep = 20;
  const cols = Math.max(topCats.length, botCats.length, 1);
  const spineW = cols * colStep + 6;
  const headW = Math.max(12, (root?.text.length ?? 6) + 4);
  const width = spineW + headW + 2;
  const spineY = 9;
  const height = 19;
  const surface = makeSurface(width, height);

  // Spine
  for (let c = 1; c < spineW; c++) surface.set(c, spineY, { char: '═', fg: '#6c7a89' });
  surface.set(spineW - 1, spineY, { char: '▶', fg: '#e06c75', modifiers: ['bold'] });

  // Head (Effect)
  drawSurfaceBox(surface, spineW, spineY - 1, headW, 3, { fg: '#e06c75', rounded: true });
  if (root) writeSurfaceText(surface, spineW + 2, spineY, root.text, '#e06c75', undefined, ['bold']);

  const drawBone = (cat: IshikawaNode, x: number, up: boolean, color: string): void => {
    for (let dy = 1; dy <= 6; dy++) {
      const r = up ? spineY - dy : spineY + dy;
      const c = x - dy;
      if (c >= 0 && r >= 0 && r < height) surface.set(c, r, { char: up ? '\\' : '/', fg: color });
    }
    const labelY = up ? spineY - 7 : spineY + 7;
    writeSurfaceText(surface, Math.max(1, x - 8), labelY, `[${cat.text}]`, color, undefined, ['bold']);
    cat.children.slice(0, 3).forEach((sub, si) => {
      const sr = up ? spineY - 2 - si * 2 : spineY + 2 + si * 2;
      writeSurfaceText(surface, Math.max(1, x - 16), sr, `─ ${sub.text.slice(0, 12)}`, '#abb2bf');
    });
  };

  topCats.forEach((c, i) => drawBone(c, 16 + i * colStep, true, PALETTE[i % PALETTE.length]!));
  botCats.forEach((c, i) => drawBone(c, 16 + i * colStep, false, PALETTE[(i + 3) % PALETTE.length]!));

  return { surface, text: formatSurface(surface, options.style), width, height };
}

export function renderInfoToSurface(source: string, options: TreeBoardOptions = {}): TreeBoardResult {
  const { pre, encoded } = prep(source);
  const model = buildInfo(parseInfo(encoded), pre.title);
  const title = model.title ?? 'Pele + Bijou Info';
  const lines = [
    `Diagram Engine : Pele Layout + Bijou Surface`,
    `Title          : ${title}`,
    `Supported      : 33 / 33 Mermaid Types`,
  ];
  const w = Math.max(46, title.length + 6);
  const h = lines.length + 4;
  const surface = makeSurface(w, h);
  drawSurfaceBox(surface, 0, 0, w, h, { fg: '#61afef', rounded: true });
  writeSurfaceText(surface, 2, 1, title, '#e5c07b', undefined, ['bold']);
  lines.forEach((l, i) => writeSurfaceText(surface, 2, 2 + i, l, '#abb2bf'));
  return { surface, text: formatSurface(surface, options.style), width: w, height: h };
}
