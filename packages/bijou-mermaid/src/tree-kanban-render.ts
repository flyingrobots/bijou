import { clipToWidth, graphemeWidth, type Surface } from '@flyingrobots/bijou';
import { encodeEntities, preprocess } from '#pele/preprocess.js';
import { KanbanDb } from '#pele/diagrams/kanban/db.js';
import { parseKanban } from '#pele/diagrams/kanban/parser.js';
import { MindmapDb, type MindmapNode } from '#pele/diagrams/mindmap/db.js';
import { parseMindmap } from '#pele/diagrams/mindmap/parser.js';
import { buildTreeView, readTreeView, type TreeNode } from '#pele/diagrams/treeview/model.js';
import { accessibleKanban, accessibleMindmap, accessibleTreeView } from './accessible-diagrams.js';
import { drawSurfaceBox, makeSurface, writeSurfaceText } from './surface-draw.js';
import { formatSurfaceForOptions, seriesColor, resolveMermaidPalette, type BijouRenderOptions } from './theme.js';

export interface TreeBoardOptions extends BijouRenderOptions {
  width?: number;
}

export interface TreeBoardResult {
  surface: Surface;
  text: string;
  width: number;
  height: number;
}

export function renderMindmapToSurface(source: string, options: TreeBoardOptions = {}): TreeBoardResult {
  const pre = preprocess(source);
  const db = new MindmapDb();
  if (pre.title) db.title = pre.title;
  parseMindmap(encodeEntities(pre.text) + '\n', db);
  if (options.ctx?.mode === 'accessible') return accessibleMindmap(db, options);
  const pal = resolveMermaidPalette(options.ctx);

  const lines: { text: string; color: string; bold?: boolean }[] = [];
  const root = db.nodes[0];
  function walk(node: MindmapNode, prefix: string, isLast: boolean, isRoot: boolean): void {
    const color = isRoot ? pal.title : seriesColor(pal, node.section ?? 0);
    const branch = isRoot ? '◉ ' : isLast ? '╰─ ' : '├─ ';
    lines.push({ text: prefix + branch + node.descr, color, bold: isRoot });
    const nextPrefix = isRoot ? '  ' : prefix + (isLast ? '   ' : '│  ');
    node.children.forEach((child, i) => { walk(child, nextPrefix, i === node.children.length - 1, false); });
  }
  if (root) walk(root, '', true, true);

  const width = Math.max(40, lines.reduce((m, l) => Math.max(m, graphemeWidth(l.text) + 4), 0));
  const titleOffset = db.title ? 2 : 0;
  const surface = makeSurface(width, titleOffset + lines.length + 2, options);
  if (db.title) writeSurfaceText(surface, 2, 0, db.title, pal.title, undefined, ['bold']);
  lines.forEach((l, i) => { writeSurfaceText(surface, 1, titleOffset + i, l.text, l.color, undefined, l.bold ? ['bold'] : undefined); });

  return { surface, text: formatSurfaceForOptions(surface, options), width: surface.width, height: surface.height };
}

export function renderTreeViewToSurface(source: string, options: TreeBoardOptions = {}): TreeBoardResult {
  const pre = preprocess(source);
  const model = buildTreeView(readTreeView(pre.text), pre.title);
  if (options.ctx?.mode === 'accessible') return accessibleTreeView(model, options);
  const pal = resolveMermaidPalette(options.ctx);

  const lines: { text: string; color: string }[] = [];
  function walk(node: TreeNode, prefix: string, isLast: boolean): void {
    const icon = node.nodeType === 'directory' ? '📁 ' : '📄 ';
    const color = node.nodeType === 'directory' ? pal.accent : pal.fg;
    const branch = isLast ? '└── ' : '├── ';
    lines.push({ text: prefix + branch + icon + node.name, color });
    const nextPrefix = prefix + (isLast ? '    ' : '│   ');
    node.children.forEach((c, i) => { walk(c, nextPrefix, i === node.children.length - 1); });
  }
  model.root.children.forEach((c, i) => { walk(c, '', i === model.root.children.length - 1); });

  const width = Math.max(40, lines.reduce((m, l) => Math.max(m, graphemeWidth(l.text) + 4), 0));
  const titleOffset = model.title ? 2 : 0;
  const surface = makeSurface(width, titleOffset + lines.length + 1, options);
  if (model.title) writeSurfaceText(surface, 2, 0, model.title, pal.title, undefined, ['bold']);
  lines.forEach((l, i) => { writeSurfaceText(surface, 1, titleOffset + i, l.text, l.color); });

  return { surface, text: formatSurfaceForOptions(surface, options), width: surface.width, height: surface.height };
}

export function renderKanbanToSurface(source: string, options: TreeBoardOptions = {}): TreeBoardResult {
  const pre = preprocess(source);
  const db = new KanbanDb();
  if (pre.title) db.title = pre.title;
  parseKanban(encodeEntities(pre.text) + '\n', db);
  if (options.ctx?.mode === 'accessible') return accessibleKanban(db, options);
  const pal = resolveMermaidPalette(options.ctx);

  const colW = 24;
  const gap = 2;
  const titleOffset = db.title ? 2 : 0;
  const maxItems = db.sections.reduce((m, s) => Math.max(m, s.items.length), 1);
  const width = Math.max(30, db.sections.length * (colW + gap));
  const height = titleOffset + 4 + maxItems * 4;
  const surface = makeSurface(width, height, options);
  if (db.title) writeSurfaceText(surface, 2, 0, db.title, pal.title, undefined, ['bold']);

  db.sections.forEach((sec, si) => {
    const x = si * (colW + gap);
    const color = seriesColor(pal, si);
    drawSurfaceBox(surface, x, titleOffset, colW, height - titleOffset, { fg: color, dashed: true });
    writeSurfaceText(surface, x + 2, titleOffset + 1, clipToWidth(sec.label, colW - 4), color, undefined, ['bold']);
    sec.items.forEach((item, ii) => {
      const cy = titleOffset + 3 + ii * 4;
      drawSurfaceBox(surface, x + 1, cy, colW - 2, 3, { fg: pal.fg, rounded: true });
      const tag = item.priority ? `[${item.priority.charAt(0)}] ` : '';
      writeSurfaceText(surface, x + 2, cy + 1, clipToWidth(tag + item.label, colW - 4), pal.fg);
    });
  });

  return { surface, text: formatSurfaceForOptions(surface, options), width, height };
}
