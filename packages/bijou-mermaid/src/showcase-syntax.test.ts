import { createHash } from 'node:crypto';
import { expect, it } from 'vitest';
import { DEMOS_A } from '../examples/demo-samples-a.js';
import { DEMOS_B } from '../examples/demo-samples-b.js';
import showcaseSyntax from '../examples/showcase-syntax.json' with { type: 'json' };

it('includes generated Graft highlighting for every showcase snippet', () => {
  const hashes = [...DEMOS_A, ...DEMOS_B].map(({ typescript }) => createHash('sha256').update(typescript).digest('hex'));
  expect(Object.keys(showcaseSyntax).sort()).toEqual(hashes.sort());
});
