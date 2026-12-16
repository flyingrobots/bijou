import { parseAnsiToSurface, type Surface } from '@flyingrobots/bijou';
import { describe, expect, it } from 'vitest';
import { showcaseLayout } from '../examples/showcase-layout.js';

function rows(surface: Surface): string[] {
  return Array.from({ length: surface.height }, (_, y) =>
    surface.getRow(y).map(({ char }) => char).join('').trim());
}

const heading = parseAnsiToSurface('Heading', 7, 1);
const chart = parseAnsiToSurface('Chart', 5, 1);
const code = parseAnsiToSurface('Code', 4, 1);

describe('Mermaid showcase layout', () => {
  it('centers the visible group with or without the code listing', () => {
    expect(rows(showcaseLayout([heading, chart, code], 20, 9, 0)))
      .toEqual(['', '', 'Heading', '', 'Chart', '', 'Code', '', '']);
    expect(rows(showcaseLayout([heading, chart], 20, 9, 0)))
      .toEqual(['', '', '', 'Heading', '', 'Chart', '', '', '']);
  });

  it('top aligns overflowing content and clamps scrolling to the last visible row', () => {
    expect(rows(showcaseLayout([heading, chart, code], 20, 3, 0))).toEqual(['Heading', '', 'Chart']);
    expect(rows(showcaseLayout([heading, chart, code], 20, 3, 99))).toEqual(['Chart', '', 'Code']);
  });
});
