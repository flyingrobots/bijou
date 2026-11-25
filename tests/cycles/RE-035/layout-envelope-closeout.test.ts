import { describe, expect, it } from 'vitest';
import { RE035_LAYOUT_SCOPE } from '../../../packages/bijou/src/index.js';

describe('RE-035 layout envelope closeout', () => {
  it('marks the first layout-envelope cycle as landed with explicit future scope', () => {
    expect(RE035_LAYOUT_SCOPE).toMatchObject({
      design: 'RE-035',
      status: 'landed',
      included: [
        'layout-envelope',
        'constraint-negotiation',
        'stack',
        'place',
        'content-measurement-seam',
        'render-assignment-seam',
      ],
      deferred: [
        'RE-036 text measurement and inline flow',
        'RE-037 overflow, viewports, scroll anchoring, and scrollbars',
        'RE-038 box model, chrome regions, hit testing, and focus maps',
        'RE-039 responsive variants, compression, and constraint fallbacks',
        'RE-040 accessible layout semantics',
        'WS-001 workspace tree',
      ],
    });
  });
});
