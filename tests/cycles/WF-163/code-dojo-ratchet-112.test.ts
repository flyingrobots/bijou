import { describe, expect, it } from 'vitest';
import { createDogfoodStorybookWorkbenchModel } from '../../../examples/docs/storybook-workstation.js';
import { COMPONENT_STORIES } from '../../../examples/docs/stories.js';

describe('WF-163 Code Dojo ratchet', () => {
  it('preserves distinct family grouping across slug collisions', () => {
    const [first, second] = COMPONENT_STORIES;
    if (first == null || second == null)
      throw new Error('storybook regression requires two canonical stories');
    const family = 'é';
    const model = createDogfoodStorybookWorkbenchModel([
      { ...first, id: 'localized-family-a', family },
      { ...second, id: 'localized-family-b', family },
      { ...first, id: 'ascii-family', family: '6h' },
    ]);
    expect(model.familyCount).toBe(2);
    expect(model.families.find((entry) => entry.label === family)?.stories)
      .toHaveLength(2);
  });
});
