import { readFileSync } from 'node:fs';
import { graphemeWidth, parseAnsiToSurface, type BijouContext, type Surface } from '@flyingrobots/bijou';
import { layoutRasterText, rasterTextSurface } from '../../bijou-tui/src/index.js';
import { FontRasterizer } from '../../../examples/markdown-font/font-rasterizer.js';

const fontFile = new URL('../../../assets/fonts/risque/Risque-Regular.ttf', import.meta.url);
const rasterizer = new FontRasterizer(readFileSync(fontFile), 'Risque');

/** Render a single diagram name, with legible text for small or plain-text views. */
export function showcaseHeading(name: string, width: number, height: number, ctx: BijouContext): Surface {
  const text = name.toUpperCase();
  const accent = ctx.semantic('accent');
  const styled = !ctx.theme.noColor && (ctx.mode === 'interactive' || ctx.mode === 'static');
  const plain = () => parseAnsiToSurface(
    styled ? ctx.style.styled(accent, text) : text, Math.max(1, Math.min(width, graphemeWidth(text))), 1,
  );
  if (ctx.mode === 'pipe' || ctx.mode === 'accessible') return plain();

  const font = rasterizer.forText(text);
  if (font === undefined) return plain();
  const layout = layoutRasterText(text, font);
  const columnsPerDot = layout.width / (2 * layout.height);
  const pixels = Math.min(26, Math.floor(height / 4) * 4, Math.floor((width - 2) / columnsPerDot));
  if (pixels < 12) return plain();
  const rows = Math.ceil(pixels / 4);
  return rasterTextSurface(text, font, {
    columns: Math.ceil(pixels * columnsPerDot),
    rows,
    lineBox: {
      left: layout.left,
      top: layout.top,
      // Pad the last Braille row without increasing the glyph size.
      bottom: layout.top + layout.height * (rows * 4 / pixels),
      fractionalCoverage: true,
    },
    renderer: { kind: 'braille' },
    ...(styled ? { fg: accent.hex } : {}),
  });
}
