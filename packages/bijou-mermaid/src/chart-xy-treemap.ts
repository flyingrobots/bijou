import { clipToWidth } from '@flyingrobots/bijou';
import { encodeEntities, preprocess } from '#pele/preprocess.js';
import { buildTreemap, type TreemapNode } from '#pele/diagrams/treemap/model.js';
import { parseTreemap } from '#pele/diagrams/treemap/parser.js';
import { accessibleTreemap } from './accessible-charts.js';
import type { ChartTerminalOptions, ChartTerminalResult } from './chart-pie-quadrant.js';
import { drawSurfaceBox, makeSurface, writeSurfaceText } from './surface-draw.js';
import { formatSurfaceForOptions, seriesColor, resolveMermaidPalette } from './theme.js';

export { renderXyChartToSurface } from './xy-chart-render.js';

export function renderTreemapToSurface(source: string, options: ChartTerminalOptions = {}): ChartTerminalResult {
  const pre = preprocess(source);
  const model = buildTreemap(parseTreemap(encodeEntities(pre.text) + '\n'), pre.title);
  if (options.ctx?.mode === 'accessible') return accessibleTreemap(model, options);
  const pal = resolveMermaidPalette(options.ctx);

  const w = options.width ?? 68;
  const h = options.height ?? 20;
  const titleOffset = model.title ? 2 : 0;
  const surface = makeSurface(w, h + titleOffset, options);
  if (model.title) writeSurfaceText(surface, 2, 0, model.title, pal.title, undefined, ['bold']);

  function sumVal(node: TreemapNode): number {
    if (node.value !== undefined) return node.value;
    const childrenTotal = node.children?.reduce((sum, child) => sum + sumVal(child), 0) ?? 0;
    return childrenTotal === 0 ? 1 : childrenTotal;
  }

  function layoutSlice(nodes: TreemapNode[], x: number, y: number, bw: number, bh: number, depth: number): void {
    if (nodes.length === 0 || bw < 4 || bh < 3) return;
    const total = nodes.reduce((s, n) => s + sumVal(n), 0) || 1;
    const horiz = bw >= bh;
    let offset = 0;
    nodes.forEach((node, i) => {
      const frac = sumVal(node) / total;
      const isLast = i === nodes.length - 1;
      const size = horiz
        ? (isLast ? bw - offset : Math.max(4, Math.round(frac * bw)))
        : (isLast ? bh - offset : Math.max(3, Math.round(frac * bh)));
      const nx = horiz ? x + offset : x;
      const ny = horiz ? y : y + offset;
      const nw = horiz ? Math.min(size, bw - offset) : bw;
      const nh = horiz ? bh : Math.min(size, bh - offset);
      offset += size;
      if (nw < 3 || nh < 3) return;
      const color = seriesColor(pal, depth * 2 + i);
      drawSurfaceBox(surface, nx, ny, nw, nh, { fg: color });
      const label = node.value !== undefined ? `${node.name} (${String(node.value)})` : node.name;
      writeSurfaceText(surface, nx + 2, ny + 1, clipToWidth(label, Math.max(0, nw - 3)), color, undefined, ['bold']);
      if (node.children && node.children.length > 0 && nh >= 6 && nw >= 8) {
        layoutSlice(node.children, nx + 1, ny + 2, nw - 2, nh - 3, depth + 1);
      }
    });
  }

  layoutSlice(model.roots, 0, titleOffset, w, h, 0);
  return { surface, text: formatSurfaceForOptions(surface, options), width: surface.width, height: surface.height };
}
