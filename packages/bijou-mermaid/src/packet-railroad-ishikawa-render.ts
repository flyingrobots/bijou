import { clipToWidth, graphemeWidth } from '@flyingrobots/bijou';
import { encodeEntities, preprocess } from '#pele/preprocess.js';
import { buildInfo } from '#pele/diagrams/info/model.js';
import { parseInfo } from '#pele/diagrams/info/parser.js';
import { IshikawaDb } from '#pele/diagrams/ishikawa/db.js';
import { parseIshikawa } from '#pele/diagrams/ishikawa/parser.js';
import type { IshikawaNode } from '#pele/diagrams/ishikawa/types.js';
import { buildPacket } from '#pele/diagrams/packet/model.js';
import { parsePacket } from '#pele/diagrams/packet/parser.js';
import { parseRailroad } from '#pele/diagrams/railroad/db.js';
import type { RailroadNode } from '#pele/diagrams/railroad/types.js';
import { accessibleInfo, accessibleIshikawa, accessiblePacket, accessibleRailroad } from './accessible-structured.js';
import { drawSurfaceBox, makeSurface, writeSurfaceText } from './surface-draw.js';
import { formatSurfaceForOptions, seriesColor, resolveMermaidPalette } from './theme.js';
import type { TreeBoardOptions, TreeBoardResult } from './tree-kanban-render.js';

export function renderPacketToSurface(source: string, options: TreeBoardOptions = {}): TreeBoardResult {
  const pre = preprocess(source);
  const model = buildPacket(parsePacket(encodeEntities(pre.text) + '\n'), pre.config, pre.title);
  if (options.ctx?.mode === 'accessible') return accessiblePacket(model, options);
  const pal = resolveMermaidPalette(options.ctx);

  const bitsPerRow = model.bitsPerRow || 32;
  const cellPerBit = 2;
  const rowW = bitsPerRow * cellPerBit + 1;
  const titleOffset = model.title ? 2 : 0;
  const surface = makeSurface(rowW + 2, titleOffset + 2 + model.rows.length * 3, options);
  if (model.title) writeSurfaceText(surface, 1, 0, model.title, pal.title, undefined, ['bold']);
  for (let b = 0; b < bitsPerRow; b += 4) writeSurfaceText(surface, 1 + b * cellPerBit, titleOffset, String(b), pal.muted);

  model.rows.forEach((row, ri) => {
    const ry = titleOffset + 1 + ri * 3;
    let col = 1;
    row.forEach((blk, bi) => {
      const bw = (blk.end - blk.start + 1) * cellPerBit + 1;
      const color = seriesColor(pal, ri + bi);
      drawSurfaceBox(surface, col, ry, bw, 3, { fg: color });
      const lbl = clipToWidth(blk.label, Math.max(0, bw - 2));
      writeSurfaceText(surface, col + Math.max(1, Math.floor((bw - graphemeWidth(lbl)) / 2)), ry + 1, lbl, color, undefined, ['bold']);
      col += bw - 1;
    });
  });

  return { surface, text: formatSurfaceForOptions(surface, options), width: surface.width, height: surface.height };
}

export function renderRailroadToSurface(source: string, options: TreeBoardOptions = {}): TreeBoardResult {
  const pre = preprocess(source);
  const db = parseRailroad(encodeEntities(pre.text) + '\n', pre.title);
  if (options.ctx?.mode === 'accessible') return accessibleRailroad(db, options);
  const pal = resolveMermaidPalette(options.ctx);

  const fmt = (node: RailroadNode): string => {
    if (node.type === 'terminal') return `(${node.value})`;
    if (node.type === 'nonterminal') return `[${node.name}]`;
    if (node.type === 'special') return `<${node.text}>`;
    if (node.type === 'sequence') return node.elements.map(fmt).join(' ── ');
    if (node.type === 'choice') return `{ ${node.alternatives.map(fmt).join(' | ')} }`;
    if (node.type === 'optional') return `[ ${fmt(node.element)} ]?`;
    const bounds = node.max === node.min ? `{${String(node.min)}}`
      : Number.isFinite(node.max) ? `{${String(node.min)},${String(node.max)}}`
      : node.min === 0 ? '*' : node.min === 1 ? '+' : `{${String(node.min)},}`;
    return `(${fmt(node.element)})${bounds}`;
  };

  const lines = db.rules.map((r) => `${r.name}  ╟── ${fmt(r.definition)} ──╢`);
  const width = Math.max(48, lines.reduce((m, l) => Math.max(m, graphemeWidth(l) + 4), 0));
  const titleOffset = db.title ? 2 : 0;
  const surface = makeSurface(width, titleOffset + lines.length * 2 + 1, options);
  if (db.title) writeSurfaceText(surface, 2, 0, db.title, pal.title, undefined, ['bold']);
  lines.forEach((l, i) => { writeSurfaceText(surface, 1, titleOffset + i * 2, l, seriesColor(pal, i)); });

  return { surface, text: formatSurfaceForOptions(surface, options), width: surface.width, height: surface.height };
}

export function renderIshikawaToSurface(source: string, options: TreeBoardOptions = {}): TreeBoardResult {
  const pre = preprocess(source);
  const db = new IshikawaDb();
  if (pre.title) db.title = pre.title;
  parseIshikawa(encodeEntities(pre.text) + '\n', db);
  if (options.ctx?.mode === 'accessible') return accessibleIshikawa(db, options);
  const pal = resolveMermaidPalette(options.ctx);

  const root = db.root;
  const cats = root?.children ?? [];
  const topCats = cats.filter((_, i) => i % 2 === 0);
  const botCats = cats.filter((_, i) => i % 2 === 1);
  const colStep = 20;
  const spineW = Math.max(topCats.length, botCats.length, 1) * colStep + 6;
  const headW = Math.max(12, graphemeWidth(root?.text ?? 'Effect') + 4);
  const width = spineW + headW + 2;
  const spineY = 9;
  const height = 19;
  const surface = makeSurface(width, height, options);

  for (let c = 1; c < spineW; c++) surface.set(c, spineY, { char: '═', fg: pal.border });
  surface.set(spineW - 1, spineY, { char: '▶', fg: pal.series[1], modifiers: ['bold'] });
  drawSurfaceBox(surface, spineW, spineY - 1, headW, 3, { fg: pal.series[1], rounded: true });
  if (root) writeSurfaceText(surface, spineW + 2, spineY, root.text, pal.series[1], undefined, ['bold']);

  const drawBone = (cat: IshikawaNode, x: number, up: boolean, color: string): void => {
    for (let dy = 1; dy <= 6; dy++) {
      const r = up ? spineY - dy : spineY + dy;
      const c = x - dy;
      if (c >= 0 && r >= 0 && r < height) surface.set(c, r, { char: up ? '\\' : '/', fg: color });
    }
    writeSurfaceText(surface, Math.max(1, x - 8), up ? spineY - 7 : spineY + 7, `[${cat.text}]`, color, undefined, ['bold']);
    cat.children.slice(0, 3).forEach((sub, si) => {
      writeSurfaceText(surface, Math.max(1, x - 16), up ? spineY - 2 - si * 2 : spineY + 2 + si * 2, `─ ${clipToWidth(sub.text, 12)}`, pal.fg);
    });
  };
  topCats.forEach((c, i) => { drawBone(c, 16 + i * colStep, true, seriesColor(pal, i)); });
  botCats.forEach((c, i) => { drawBone(c, 16 + i * colStep, false, seriesColor(pal, i + 3)); });

  return { surface, text: formatSurfaceForOptions(surface, options), width, height };
}

export function renderInfoToSurface(source: string, options: TreeBoardOptions = {}): TreeBoardResult {
  const pre = preprocess(source);
  const model = buildInfo(parseInfo(encodeEntities(pre.text) + '\n'), pre.title);
  if (options.ctx?.mode === 'accessible') return accessibleInfo(model, options);
  const pal = resolveMermaidPalette(options.ctx);
  const title = model.title ?? 'Pele + Bijou Info';
  const lines = [`Diagram Engine : Pele Layout + Bijou Surface`, `Title          : ${title}`, `Supported      : 33 / 33 Mermaid Types`];
  const w = Math.max(...lines.map((line) => graphemeWidth(line))) + 4;
  const h = lines.length + 4;
  const surface = makeSurface(w, h, options);
  drawSurfaceBox(surface, 0, 0, w, h, { fg: pal.accent, rounded: true });
  writeSurfaceText(surface, 2, 1, title, pal.title, undefined, ['bold']);
  lines.forEach((l, i) => { writeSurfaceText(surface, 2, 2 + i, l, pal.fg); });
  return { surface, text: formatSurfaceForOptions(surface, options), width: w, height: h };
}
