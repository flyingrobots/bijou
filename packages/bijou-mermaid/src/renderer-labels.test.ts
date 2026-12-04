import { describe, expect, it } from 'vitest';
import { createSurface } from '@flyingrobots/bijou';
import { renderErToSurface, renderSequenceToSurface, renderTreeViewToSurface, surfaceToString } from './index.js';
import { writeSurfaceText } from './surface-draw.js';

describe('terminal diagram labels', () => {
  it('keeps combining marks and ZWJ emoji in their grapheme cells', () => {
    const surface = createSurface(4, 1);
    writeSurfaceText(surface, 0, 0, 'e\u0301👩‍💻X');
    expect(Array.from({ length: 4 }, (_, x) => surface.get(x, 0).char))
      .toEqual(['e\u0301', '👩‍💻', '', 'X']);
  });

  it('preserves the display width of plain text containing a wide glyph', () => {
    const surface = createSurface(3, 1);
    surface.set(0, 0, { char: '界' });
    surface.set(1, 0, { char: '' });
    surface.set(2, 0, { char: 'X' });
    expect(surfaceToString(surface)).toBe('界X');
  });

  it('fits wide actor names inside both participant boxes', () => {
    const { surface, height } = renderSequenceToSurface('sequenceDiagram\n participant A as 日本語日本語日本語日本語\n A->>B: hello');
    for (const y of [1, height - 2]) {
      expect(surface.get(16, y).char).toBe('│');
      expect(surface.get(17, y).char).toBe(' ');
      expect(surface.get(21, y).char).toBe('│');
    }
  });

  it('uses front matter as the title of a tree view', () => {
    const source = '---\ntitle: Source files\n---\ntreeView-beta\n  "hello.ts"';
    const { text } = renderTreeViewToSurface(source);
    expect(text).toContain('Source files');
    expect(text).toContain('hello.ts');
  });

  it.each([
    ['||--o{', '‖', '✳'],
    ['|o--|{', 'o', '┼'],
  ])('draws both endpoint cardinalities for %s', (relation, first, second) => {
    const { text } = renderErToSurface(`erDiagram\n  CUSTOMER ${relation} ORDER : places`);
    expect(text).toContain(first);
    expect(text).toContain(second);
  });
});
