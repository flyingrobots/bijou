import { graphemeWidth, type Surface } from '@flyingrobots/bijou';
import type { CEdge } from './vendor/pele/layout/compound.js';
import { junctionChar, rasterizeOrthoRoute } from './ortho-route.js';
import { writeSurfaceText } from './surface-draw.js';
import type { GenericEdge } from './generic-graph-render.js';
import type { MermaidPalette } from './theme.js';

export function drawGraphEdges(
  surface: Surface,
  width: number,
  height: number,
  cedges: CEdge[],
  drawnEdges: readonly GenericEdge[],
  pal: MermaidPalette,
): void {
  const solidGrid = new Uint8Array(width * height);
  const dashedGrid = new Uint8Array(width * height);
  const arrows: Array<{ c: number; r: number; glyph: string }> = [];

  for (let i = 0; i < cedges.length; i++) {
    const ce = cedges[i]!;
    const edge = drawnEdges[i]!;
    if (edge.invisible || ce.route.length < 6) continue;
    const grid = edge.dashed ? dashedGrid : solidGrid;
    const { startDir, startPt, endDir, endPt } = rasterizeOrthoRoute(grid, width, height, ce.route);
    if (edge.arrowStart) {
      const [dx, dy] = startDir;
      const glyph = dx > 0 ? '◀' : dx < 0 ? '▶' : dy < 0 ? '▼' : '▲';
      arrows.push({ c: startPt[0] + dx, r: startPt[1] + dy, glyph });
    }
    if (edge.arrowEnd !== false) {
      const glyph = endDir[0] > 0 ? '▶' : endDir[0] < 0 ? '◀' : endDir[1] < 0 ? '▲' : '▼';
      arrows.push({ c: endPt[0] - endDir[0], r: endPt[1] - endDir[1], glyph });
    }
  }

  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      const sm = solidGrid[r * width + c]!;
      const dm = dashedGrid[r * width + c]!;
      if (sm !== 0) surface.set(c, r, { char: junctionChar(sm, false), fg: pal.edge });
      else if (dm !== 0) surface.set(c, r, { char: junctionChar(dm, true), fg: pal.edge });
    }
  }
  for (const a of arrows) {
    if (a.c >= 0 && a.c < width && a.r >= 0 && a.r < height) {
      surface.set(a.c, a.r, { char: a.glyph, fg: pal.edge, modifiers: ['bold'] });
    }
  }
  for (let i = 0; i < cedges.length; i++) {
    const ce = cedges[i]!;
    const edge = drawnEdges[i]!;
    if (edge.invisible || !edge.label) continue;
    const text = ` ${edge.label} `;
    writeSurfaceText(surface, Math.round(ce.labelX - graphemeWidth(text) / 2), Math.round(ce.labelY), text, pal.title);
  }
}
