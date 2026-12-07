import { graphemeWidth, type Surface } from '@flyingrobots/bijou';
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
  const safeLines = lines.length > 0 ? lines : ['(empty diagram)'];
  const width = Math.max(1, ...safeLines.map((line) => graphemeWidth(line)));
  const height = safeLines.length;
  const surface = makeSurface(width, height);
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
