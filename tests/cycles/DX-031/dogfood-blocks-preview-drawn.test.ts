import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { standardBlocks, type Surface } from '@flyingrobots/bijou';
import { createDocsLocaleLocalization } from '../../../examples/docs/app-locale-localization.js';
import { LANDING_THEMES } from '../../../examples/docs/app-landing.js';
import { standardBlockLivePreviewSurface } from '../../../examples/docs/app-standard-block-live-preview.js';
import {
  counterDemoBlock,
  counterDemoBlockConfig,
  counterDemoBlockSurface,
} from '../../../examples/docs/counter-block-demo.js';
import { setDefaultContext } from '../../../packages/bijou/src/context.js';
import { createTextSurface } from '../../../packages/bijou/src/core/components/surface-text.js';
import {
  framedSlotTitles,
  type DrawnFrame,
} from '../../../packages/bijou/src/core/standard-blocks-drawn.test-support.js';
import { surfaceText } from '../../../packages/bijou/src/core/standard-blocks.test-support.part01.js';
import {
  _resetDefaultContextForTesting,
  createTestContext,
} from './dogfood-blocks-section.test-support.js';

function exampleCardFrame(surface: Surface): DrawnFrame {
  const allRows = surfaceText(surface).split('\n').slice(0, surface.height);
  const loweringStart = allRows.findIndex((row) => row.includes('interactive:') || row.includes('pipe:'));
  const end = loweringStart > 0 ? loweringStart : allRows.length;
  const rows = allRows.slice(0, end);
  while (rows.length > 0 && rows[rows.length - 1]?.trim() === '') {
    rows.pop();
  }
  return { width: surface.width, height: rows.length, rows };
}

describe('DX-031 DOGFOOD Blocks page live previews are drawn (flyingrobots/bijou#942)', () => {
  const localization = createDocsLocaleLocalization()('en');
  const theme = LANDING_THEMES[0];
  const paragraphSurface = (text: string, width: number) => createTextSurface(text.slice(0, width));

  beforeEach(() => {
    setDefaultContext(createTestContext({ mode: 'interactive' }));
  });

  afterEach(() => {
    _resetDefaultContextForTesting();
  });

  it.each(standardBlocks.map((block) => [block.metadata.blockName, block] as const))(
    '%s draws without framed slot boxes at width 30 and width 120',
    (blockName, block) => {
      const ctx = createTestContext({ mode: 'interactive' });
      for (const width of [30, 120]) {
        const preview = standardBlockLivePreviewSurface(block, width, ctx, theme, localization, paragraphSurface);
        const card = exampleCardFrame(preview);
        expect(framedSlotTitles(block, card), `${blockName} at width ${String(width)}`).toEqual([]);
      }
    },
  );

  it('draws CounterDemoBlock without framed slot boxes', () => {
    const ctx = createTestContext({ mode: 'interactive' });
    const surface = counterDemoBlockSurface(
      counterDemoBlockConfig({ counter: 0, previousCounter: 0, animationTimeMs: 0 }, ctx, 60, localization),
    );
    const frame = exampleCardFrame(surface);
    expect(framedSlotTitles(counterDemoBlock, frame), 'CounterDemoBlock').toEqual([]);
  });

  it('renders AppShell nested ReaderSurface and InspectorPanel unclipped at DOGFOOD width', () => {
    const ctx = createTestContext({ mode: 'interactive' });
    const appShell = standardBlocks.find((block) => block.metadata.blockName === 'AppShell');
    if (appShell === undefined) throw new Error('missing AppShell block');
    const preview = standardBlockLivePreviewSurface(appShell, 82, ctx, theme, localization, paragraphSurface);
    const card = exampleCardFrame(preview);
    const readerRow = card.rows.find((row) => row.includes('ReaderSurface')) ?? '';
    const inspectorRow = card.rows.find((row) => row.includes('InspectorPanel')) ?? '';
    expect(readerRow).toMatch(/ReaderSurface.*┐/u);
    expect(inspectorRow).toMatch(/InspectorPanel.*┐/u);
  });
});
