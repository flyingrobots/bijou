import { createTestContext } from '@flyingrobots/bijou/adapters/test';
import { describe, expect, it } from 'vitest';
import { DEMOS_A } from '../examples/demo-samples-a.js';
import { DEMOS_B } from '../examples/demo-samples-b.js';

const ALL_DEMOS = [...DEMOS_A, ...DEMOS_B];
const BRAILLE_RE = /[\u2800-\u28ff]/;
const BOX_DRAWING_RE = /[\u2500-\u257f]/;

describe('Mermaid accessible lowering', () => {
  it.each(ALL_DEMOS.map((demo) => ({ name: demo.name, demo })))(
    'emits plain-text accessible output without Braille or box-drawing for $name',
    ({ demo }) => {
      const ctx = createTestContext({ mode: 'accessible' });
      const { text } = demo.render(ctx);

      expect(text.trim().length).toBeGreaterThan(0);
      expect(text).not.toMatch(BRAILLE_RE);
      expect(text).not.toMatch(BOX_DRAWING_RE);
    },
  );
});
