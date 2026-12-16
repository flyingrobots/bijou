import {
  renderByMode,
  surfaceToString,
  type BijouContext,
  type StylePort,
  type Surface,
} from '@flyingrobots/bijou';
import type { RenderLimits } from './limits.js';

export interface MermaidPalette {
  fg: string;
  muted: string;
  border: string;
  edge: string;
  accent: string;
  title: string;
  cluster: string;
  series: readonly string[];
}

export interface BijouRenderOptions {
  ctx?: BijouContext;
  style?: StylePort;
  width?: number;
  limits?: RenderLimits;
}

const FALLBACK_PALETTE: MermaidPalette = {
  fg: '#abb2bf',
  muted: '#5c6370',
  border: '#6c7a89',
  edge: '#98c379',
  accent: '#61afef',
  title: '#e5c07b',
  cluster: '#c678dd',
  series: ['#61afef', '#e06c75', '#98c379', '#e5c07b', '#c678dd', '#56b6c2'],
};

export function resolveMermaidPalette(ctx?: BijouContext): MermaidPalette {
  if (!ctx) return FALLBACK_PALETTE;
  const info = ctx.semantic('info').hex;
  const accent = ctx.semantic('accent').hex;
  const success = ctx.semantic('success').hex;
  const warning = ctx.semantic('warning').hex;
  const error = ctx.semantic('error').hex;
  const primary = ctx.semantic('primary').hex;
  return {
    fg: primary,
    muted: ctx.border('muted').hex,
    border: ctx.border('primary').hex,
    edge: success,
    accent,
    title: warning,
    cluster: info,
    series: [accent, success, info, warning, error, primary],
  };
}

export function seriesColor(palette: MermaidPalette, index: number): string {
  return palette.series[index % palette.series.length] ?? palette.accent;
}

export function formatSurfaceForOptions(
  surface: Surface,
  options: BijouRenderOptions = {},
): string {
  const ctx = options.ctx;
  const style = ctx
    ? renderByMode(ctx.mode, {
        interactive: () => ctx.style,
        static: () => ctx.style,
        pipe: () => undefined,
        accessible: () => undefined,
      }, options)
    : options.style;

  if (style) {
    return surfaceToString(surface, style);
  }
  const lines: string[] = [];
  for (let r = 0; r < surface.height; r++) {
    let row = '';
    for (let c = 0; c < surface.width; c++) {
      row += surface.get(c, r).char;
    }
    lines.push(row.replace(/\s+$/, ''));
  }
  while (lines.length > 0 && lines[lines.length - 1] === '') lines.pop();
  return lines.join('\n');
}
