import { createSurface, parseAnsiToSurface, type BijouContext, type Surface } from '@flyingrobots/bijou';
import { layoutRasterText, rasterTextSurface, type RasterFont } from '../../packages/bijou-tui/src/index.js';
import { previewColor, type SpecimenControls } from './controls.js';
import type { FontRasterizer } from '../markdown-font/font-rasterizer.js';

const LATIN_SAMPLE = 'The quick brown fox.';

export interface Specimen {
  readonly font: RasterFont;
  readonly sample: string;
}

function scriptPattern(script: string): RegExp | undefined {
  if (script === '' || script === 'Latn') return undefined;
  if (script === 'Jpan') return /[\p{Script=Hani}\p{Script=Hira}\p{Script=Kana}]/u;
  if (script === 'Kore') return /\p{Script=Hang}/u;
  if (script === 'Hans' || script === 'Hant') return /\p{Script=Hani}/u;
  try {
    return new RegExp(`\\p{Script=${script}}`, 'u');
  } catch {
    return undefined;
  }
}

export function prepareSpecimen(rasterizer: FontRasterizer, primaryScript = ''): Specimen | undefined {
  const script = scriptPattern(primaryScript);
  const scriptGlyphs = script === undefined ? '' : rasterizer.sampleGlyphs(script);
  const scriptFont = rasterizer.forText(scriptGlyphs);
  if (scriptFont !== undefined) return { font: scriptFont, sample: scriptGlyphs };

  const sample = LATIN_SAMPLE;
  const latin = rasterizer.forText(sample);
  if (latin !== undefined) return { font: latin, sample };

  const glyphs = rasterizer.sampleGlyphs();
  const font = rasterizer.forText(glyphs);
  return font === undefined ? undefined : { font, sample: glyphs };
}

function specimenLine(text: string, font: RasterFont, rows: number, fg: string | undefined, bg: string | undefined): Surface {
  const layout = layoutRasterText(text, font);
  const columns = Math.max(1, Math.ceil(rows * 2 * layout.width / layout.height));
  return rasterTextSurface(text, font, {
    columns,
    rows,
    renderer: { kind: 'braille' },
    ...(fg === undefined ? {} : { fg }),
    ...(bg === undefined ? {} : { bg }),
  });
}

export type SpecimenState =
  | { readonly kind: 'loading' }
  | { readonly kind: 'error'; readonly message: string }
  | { readonly kind: 'ready'; readonly specimen: Specimen; readonly rasterizer: FontRasterizer };

export function specimenSlide(
  family: string, position: string, style: string, state: SpecimenState,
  controls: SpecimenControls, width: number, height: number, ctx: BijouContext,
): Surface {
  const surface = createSurface(Math.max(1, width), Math.max(1, height));
  const margin = width >= 20 ? 2 : 0;
  const available = Math.max(1, width - margin * 2);
  const write = (text: string, y: number): void => {
    surface.blit(parseAnsiToSurface(text, available, 1), margin, y);
  };
  const color = previewColor(controls);
  const weight = Number.parseInt(style, 10);
  const face = style.endsWith('i') ? 'Italic' : 'Upright';
  write(`${family} · ${position} · Weight ${weight} · ${face} · ${color ?? 'Theme color'}`, 0);
  const editor = controls.editor;
  if (editor !== undefined) write(`${editor.field === 'text' ? 'Text' : 'Hex color'} › ${editor.draft}▏`, 1);
  if (controls.notice !== undefined) write(controls.notice, 2);
  if (state.kind === 'loading') { write('Loading font…', 3); return surface; }
  if (state.kind === 'error') { write(state.message, 3); write('Press R to retry.', 4); return surface; }

  const text = editor?.field === 'text' ? editor.draft : controls.text ?? state.specimen.sample;
  const font = text === state.specimen.sample ? state.specimen.font : state.rasterizer.forText(text);
  const sizes = [controls.size, Math.max(1, Math.floor(controls.size * 0.6)), Math.max(1, Math.floor(controls.size * 0.3))];
  const plain = ctx.mode === 'pipe' || ctx.mode === 'accessible' || font === undefined || available < 12;
  let y = 3;
  for (const [index, rows] of sizes.entries()) {
    if (y >= height) break;
    write(`${rows * 4} px`, y++);
    if (plain) {
      write(text, y++);
    } else {
      const bg = index === 0 && !ctx.theme.noColor ? ctx.surface('elevated').bg : undefined;
      const fg = ctx.theme.noColor ? undefined : color ?? ctx.semantic('primary').hex;
      if (bg !== undefined) surface.fill({ char: ' ', bg }, margin, y, available, rows);
      const line = specimenLine(text, font, rows, fg, bg);
      surface.blit(line, margin, y, 0, 0, Math.min(line.width, available), line.height);
      y += rows;
    }
    y++;
  }
  return surface;
}
