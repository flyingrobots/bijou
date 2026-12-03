import { describe, expect, it } from 'vitest';
import { createDocsLocaleLocalization } from '../../../examples/docs/app-locale-localization.js';
import { standardBlockExampleSlots } from '../../../examples/docs/app-standard-block-preview-data.js';
import { STANDARD_BLOCKS } from '../../../packages/bijou/src/core/standard-blocks/registry.js';

const KEYWORD_SLOTS = [
  'style',
  'density',
  'mode',
  'state',
  'severity',
  'status',
  'kind',
  'priority',
  'role',
  'decoration',
] as const;

describe('DOGFOOD standard block keyword slots stay untranslated across locales (flyingrobots/bijou#948)', () => {
  const localize = createDocsLocaleLocalization();
  const english = localize('en');

  it.each(['de', 'es', 'fr'] as const)('keeps keyword token slots identical to English in %s', (locale) => {
    const localized = localize(locale);
    for (const block of STANDARD_BLOCKS) {
      const enSlots = standardBlockExampleSlots(block.metadata.blockName, english);
      const locSlots = standardBlockExampleSlots(block.metadata.blockName, localized);
      for (const slot of KEYWORD_SLOTS) {
        if (slot in enSlots) {
          expect(locSlots[slot], `${block.metadata.blockName}.${slot} in ${locale}`).toEqual(enSlots[slot]);
        }
      }
    }
  });
});
