import { graphemeWidth, wrapToWidth, type Surface } from '@flyingrobots/bijou';
import { checkCells } from './limits.js';
import { makeSurface, writeSurfaceText } from './surface-draw.js';
import { formatSurfaceForOptions, type BijouRenderOptions } from './theme.js';

export interface AccessibleRenderResult {
  surface: Surface;
  text: string;
  width: number;
  height: number;
}

/** Build a plain-text Surface and string output for accessible mode. */
export function renderAccessibleLines(
  lines: readonly string[],
  options: BijouRenderOptions = {},
): AccessibleRenderResult {
  const source = lines.length > 0 ? lines : ['(empty diagram)'];
  const naturalWidth = source.reduce((w, line) => Math.max(w, graphemeWidth(line)), 1);
  checkCells(naturalWidth, source.length, options.limits);
  const width = options.limits ? Math.min(naturalWidth, options.width ?? naturalWidth) : naturalWidth;
  const safeLines = naturalWidth > width ? source.flatMap(line => wrapToWidth(line, width)) : source;
  const height = safeLines.length;
  const surface = makeSurface(width, height, options);
  safeLines.forEach((line, y) => {
    writeSurfaceText(surface, 0, y, line);
  });
  return {
    surface,
    text: formatSurfaceForOptions(surface, options),
    width,
    height,
  };
}

/** Return title header lines when a diagram carries a title. */
export function accessibleTitleLines(title?: string): string[] {
  return title ? [`Title: ${title}`] : [];
}
