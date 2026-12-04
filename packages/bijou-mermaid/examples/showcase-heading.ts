import { readFileSync } from 'node:fs';
import { graphemeWidth, parseAnsiToSurface, type BijouContext, type Surface } from '@flyingrobots/bijou';
import { layoutRasterText, rasterTextSurface } from '../../bijou-tui/src/index.js';
import { FontRasterizer } from '../../../examples/markdown-font/font-rasterizer.js';

const fontFile = new URL('../../../assets/fonts/bungee-hairline/BungeeHairline-Regular.ttf', import.meta.url);
const rasterizer = new FontRasterizer(readFileSync(fontFile), 'Bungee Hairline');

/** Render a single diagram name, with legible text for small or plain-text views. */
export function showcaseHeading(name: string, width: number, height: number, ctx: BijouContext): Surface {
  const text = name.toUpperCase();
  const plain = () => parseAnsiToSurface(text, Math.max(1, Math.min(width, graphemeWidth(text))), 1);
  if (ctx.mode === 'pipe' || ctx.mode === 'accessible') return plain();

  const font = rasterizer.forText(text);
  if (font === undefined) return plain();
  const layout = layoutRasterText(text, font);
  const columnsPerRow = 2 * layout.width / layout.height;
  const rows = Math.min(7, Math.floor(height / 4), Math.floor((width - 2) / columnsPerRow));
  if (rows < 3) return plain();
  return rasterTextSurface(text, font, {
    columns: Math.ceil(rows * columnsPerRow),
    rows,
    renderer: { kind: 'braille' },
    fg: ctx.theme.noColor ? undefined : ctx.semantic('primary').hex,
  });
}
