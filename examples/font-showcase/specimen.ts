import { createSurface, parseAnsiToSurface, type BijouContext, type Surface } from '@flyingrobots/bijou';
import { rasterTextSurface, type RasterFont } from '../../packages/bijou-tui/src/index.js';
import { previewColor, sampleSizes, type SpecimenControls } from './controls.js';
import { renderSpecimenEffect, type SpecimenPlayback } from './specimen-effects.js';
import type { FontRasterizer } from '../markdown-font/font-rasterizer.js';

export const SPECIMEN_BUTTONS = ['[F Random font]', '[X Random color]', '[A Add size]', '[1 Gradient]', '[2 Grid stagger]'] as const;

export function specimenMargin(width: number): number {
  return width >= 20 ? 2 : 0;
}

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

export type SpecimenState =
  | { readonly kind: 'loading' }
  | { readonly kind: 'error'; readonly message: string }
  | { readonly kind: 'ready'; readonly specimen: Specimen; readonly rasterizer: FontRasterizer };

export function specimenSlide(
  family: string, position: string, style: string, state: SpecimenState,
  controls: SpecimenControls, width: number, height: number, ctx: BijouContext, playback?: SpecimenPlayback,
): Surface {
  const surface = createSurface(Math.max(1, width), Math.max(1, height));
  const margin = specimenMargin(width);
  const available = Math.max(1, width - margin * 2);
  const write = (text: string, y: number): void => {
    surface.blit(parseAnsiToSurface(text, available, 1), margin, y);
  };
  const color = previewColor(controls);
  const weight = Number.parseInt(style, 10);
  const face = style.endsWith('i') ? 'Italic' : 'Upright';
  write(`${family} · ${position} · Weight ${String(weight)} · ${face} · ${color ?? 'Theme color'}`, 0);
  const editor = controls.editor;
  if (editor === undefined) write(SPECIMEN_BUTTONS.join('  '), 1);
  else {
    const label = editor.field === 'text' ? 'Text' : editor.field === 'color' ? 'Hex color' : 'Sample size (16–96 px)';
    write(`${label} › ${editor.draft}▏`, 1);
  }
  if (controls.notice !== undefined) write(controls.notice, 2);
  if (state.kind === 'loading') { write('Loading font…', 3); return surface; }
  if (state.kind === 'error') { write(state.message, 3); write('Press R to retry.', 4); return surface; }

  const text = editor?.field === 'text' ? editor.draft : controls.text ?? state.specimen.sample;
  const font = text === state.specimen.sample ? state.specimen.font : state.rasterizer.forText(text);
  const sizes = sampleSizes(controls);
  const firstSample = Math.min(controls.firstSample ?? 0, sizes.length - 1);
  const plain = ctx.mode === 'pipe' || ctx.mode === 'accessible' || font === undefined || available < 12;
  let y = 3;
  for (const [index, pixels] of sizes.slice(firstSample).entries()) {
    if (y >= height) break;
    const rows = Math.ceil(pixels / 4);
    write(`${String(pixels)} px`, y++);
    if (plain) {
      write(text, y++);
    } else {
      const bg = index === 0 && !ctx.theme.noColor ? ctx.surface('elevated').bg : undefined;
      const fg = ctx.theme.noColor ? undefined : color ?? ctx.semantic('primary').hex;
      const lineBox = state.rasterizer.lineBox();
      const line = rasterTextSurface(text, font, {
        columns: Math.min(available, 4096),
        rows,
        lineBox: {
          ...lineBox,
          // Fill whole Braille rows while keeping the requested scale in dots.
          bottom: lineBox.top + (lineBox.bottom - lineBox.top) * (rows * 4 / pixels),
          letterSpacing: rows <= 5 ? 2 * (lineBox.bottom - lineBox.top) / pixels : 0,
          fractionalCoverage: true,
        },
        renderer: { kind: 'braille', threshold: 0.22 },
        ...(fg === undefined ? {} : { fg }),
        ...(bg === undefined ? {} : { bg }),
      });
      surface.blit(renderSpecimenEffect(line, playback, ctx, bg), margin, y);
      y += rows;
    }
    y++;
  }
  return surface;
}
