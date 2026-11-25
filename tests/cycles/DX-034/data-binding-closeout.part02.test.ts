import { describe, expect, it, standardBlockStories } from './data-binding-closeout.test-support.js';

describe('DX-034 data binding closeout', () => {
  it('keeps binding-state story coverage visible for DOGFOOD and lower modes', () => {
    const storiesByBlock = new Map(
      ['ReaderSurface', 'InspectorPanel'].map((blockName) => [
        blockName,
        standardBlockStories
          .filter((story) => story.blockName === blockName)
          .map((story) => story.state),
      ]),
    );

    expect(storiesByBlock.get('ReaderSurface')).toEqual([
      'ready',
      'loading',
      'stale',
      'empty',
      'error',
    ]);
    expect(storiesByBlock.get('InspectorPanel')).toEqual([
      'ready',
      'empty',
      'loading',
      'stale',
      'error',
    ]);
  });
});
