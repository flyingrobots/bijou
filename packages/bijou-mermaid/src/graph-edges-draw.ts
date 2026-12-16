import { graphemeWidth, type Surface } from '@flyingrobots/bijou';
import type { RoutedEdge } from './graph-layout-edges.js';
import { junctionChar, rasterizeOrthoRoute } from './ortho-route.js';
import { writeSurfaceText } from './surface-draw.js';
import type { EdgeMarker, GenericEdge } from './generic-graph-render.js';
import type { MermaidPalette } from './theme.js';

function markerGlyph(marker: EdgeMarker | undefined, dx: number, dy: number): string {
  if (marker === 'aggregation') return '◇';
  if (marker === 'composition') return '◆';
  if (marker === 'lollipop') return '○';
  const glyphs = marker === 'extension' ? '▷◁△▽' : '▶◀▲▼';
  return glyphs.charAt(dx > 0 ? 0 : dx < 0 ? 1 : dy < 0 ? 2 : 3);
}

export function drawGraphEdges(
  surface: Surface,
  width: number,
  height: number,
  edges: readonly RoutedEdge<GenericEdge>[],
  pal: MermaidPalette,
): void {
  const solidGrid = new Uint8Array(width * height);
  const dashedGrid = new Uint8Array(width * height);
  const arrows: { c: number; r: number; glyph: string }[] = [];

  for (const { edge, layout: ce } of edges) {
    if (edge.invisible || ce.route.length < 6) continue;
    const grid = edge.dashed ? dashedGrid : solidGrid;
    const { startDir, startPt, endDir, endPt } = rasterizeOrthoRoute(grid, width, height, ce.route);
    if (edge.arrowStart) {
      const [dx, dy] = startDir;
      const glyph = markerGlyph(edge.arrowStart, -dx, -dy);
      arrows.push({ c: startPt[0] + dx, r: startPt[1] + dy, glyph });
    }
    if (edge.arrowEnd !== false) {
      const glyph = markerGlyph(edge.arrowEnd, ...endDir);
      arrows.push({ c: endPt[0] - endDir[0], r: endPt[1] - endDir[1], glyph });
    }
  }

  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      const sm = solidGrid[r * width + c] ?? 0;
      const dm = dashedGrid[r * width + c] ?? 0;
      if (sm !== 0) surface.set(c, r, { char: junctionChar(sm, false), fg: pal.edge });
      else if (dm !== 0) surface.set(c, r, { char: junctionChar(dm, true), fg: pal.edge });
    }
  }
  for (const a of arrows) {
    if (a.c >= 0 && a.c < width && a.r >= 0 && a.r < height) {
      surface.set(a.c, a.r, { char: a.glyph, fg: pal.edge, modifiers: ['bold'] });
    }
  }
  for (const { edge, layout: ce } of edges) {
    if (edge.invisible || !edge.label) continue;
    const text = ` ${edge.label} `;
    writeSurfaceText(surface, Math.round(ce.labelX - graphemeWidth(text) / 2), Math.round(ce.labelY), text, pal.title);
  }
}
