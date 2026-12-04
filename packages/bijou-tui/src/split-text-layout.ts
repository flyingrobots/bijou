import type { PositionedRasterGlyph, RasterFont } from './raster-font.js';

export interface SplitTextTarget {
  readonly text: string;
  /** Position and extent in Braille dots, relative to the text origin. */
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

interface TextCharacter {
  readonly target: SplitTextTarget;
  readonly glyphs: readonly PositionedRasterGlyph[];
}
interface TextWord {
  readonly target: SplitTextTarget;
  readonly chars: readonly TextCharacter[];
}
interface TextLine {
  readonly target: SplitTextTarget;
  readonly words: readonly TextWord[];
}

const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' });

/** Measure each grapheme once. Positions inside a grapheme follow RasterFont advances. */
function measureWord(text: string, font: RasterFont) {
  let advance = 0;
  const chars = Array.from(graphemes.segment(text), ({ segment }) => {
    const start = advance;
    const glyphs = Array.from(segment, (character) => {
      const glyph = font.glyph(character);
      const x = advance;
      advance += glyph.geometry.advance;
      return { glyph, x, y: 0 };
    });
    return { text: segment, x: start, width: advance - start, glyphs };
  });
  return { text, chars, width: advance };
}

export function layoutSplitText(text: string, font: RasterFont, scale: number, maxWidth: number): readonly TextLine[] {
  const height = font.lineHeight * scale;
  const lines: TextLine[] = [];
  for (const paragraph of text.split(/\r\n?|\n/u)) {
    let words: TextWord[] = [];
    let content = '';
    let pen = 0;
    let spaces = '';
    const finishLine = (): void => {
      const target = Object.freeze({ text: content, x: 0, y: lines.length * height, width: pen * scale, height });
      lines.push({ target, words });
      words = [];
      content = '';
      pen = 0;
    };

    for (const token of paragraph.match(/\s+|\S+/gu) ?? []) {
      if (/^\s/u.test(token)) {
        spaces = token.replaceAll('\t', '    ');
        continue;
      }
      const word = measureWord(token, font);
      const gap = spaces.length === 0 ? 0 : Array.from(spaces)
        .reduce((width, char) => width + font.glyph(char).geometry.advance, 0);
      if (words.length > 0 && (pen + gap + word.width) * scale > maxWidth) {
        finishLine();
      } else {
        pen += gap;
        content += spaces;
      }
      const y = lines.length * height;
      const target = Object.freeze({ text: token, x: pen * scale, y, width: word.width * scale, height });
      const chars = word.chars.map((char): TextCharacter => ({
        target: Object.freeze({ text: char.text, x: (pen + char.x) * scale, y, width: char.width * scale, height }),
        glyphs: char.glyphs.map(({ glyph, x }) => ({ glyph, x: pen + x, y: y / scale })),
      }));
      words.push({ target, chars });
      pen += word.width;
      content += token;
      spaces = '';
    }
    finishLine();
  }
  return lines;
}
