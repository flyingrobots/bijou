import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { typecheck } from './blocks-app-binding-snippets-support.js';
import {
  applyCounterDemoIntent,
  counterDemoBlockConfig,
  counterDemoBlockSurface,
  counterDemoIntentForKey,
  createCounterDemoModel,
  tickCounterDemoModel,
} from '../../../examples/docs/counter-block-demo.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const COUNTER_BINDING_SNIPPET_PATH = 'examples/docs/content/blocks-counter-app-binding.snippet.ts';

describe('DX-047 Blocks app-binding snippets', () => {
  it('keeps the documented binding snippet anchored to real CounterDemoBlock helpers', () => {
    expect(typecheck(ROOT, COUNTER_BINDING_SNIPPET_PATH)).toEqual([]);

    expect(typeof createCounterDemoModel).toBe('function');
    expect(typeof counterDemoIntentForKey).toBe('function');
    expect(typeof applyCounterDemoIntent).toBe('function');
    expect(typeof tickCounterDemoModel).toBe('function');
    expect(typeof counterDemoBlockConfig).toBe('function');
    expect(typeof counterDemoBlockSurface).toBe('function');
  });
});
