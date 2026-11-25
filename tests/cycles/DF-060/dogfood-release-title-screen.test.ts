import { V8_DOGFOOD_RELEASE_TITLE } from '../../../examples/docs/release-title-v8.js';
import { describe, expect, it } from 'vitest';
import * as releaseTitleModule from '../../../examples/docs/release-title.js';
import {
  CURRENT_DOGFOOD_RELEASE_TITLE,
  dogfoodReleaseTitleFacts,
  DOGFOOD_RELEASE_TITLE_GALLERY,
  renderDogfoodReleaseTitleText,
} from '../../../examples/docs/release-title.js';
import { must } from '@flyingrobots/bijou/adapters/test';
import { createDocsApp } from '../../../examples/docs/app.js';
import { dogfoodStringTable } from '../../../examples/docs/i18n/dogfood-authoring.js';
import {
  createScriptTestContext as createTestContext,
  runScriptDeterministic as runScript,
} from '../../helpers/scripted.js';

type DocsRootModel = ReturnType<ReturnType<typeof createDocsApp>['init']>[0];

function frameText(frame: { width: number; height: number; get(x: number, y: number): { char?: string } }) {
  let text = '';
  for (let y = 0; y < frame.height; y++) {
    for (let x = 0; x < frame.width; x++) {
      text += frame.get(x, y).char ?? ' ';
    }
    text += '\n';
  }
  return text;
}

function releasePageModel(model: DocsRootModel) {
  return must(model.docsModel.pageModels['release'], 'release page model');
}

describe('DF-060 DOGFOOD release title screen', () => {
  it('publishes v8 release-title metadata and lower-mode facts', () => {
    expect(CURRENT_DOGFOOD_RELEASE_TITLE).toBe(V8_DOGFOOD_RELEASE_TITLE);
    expect(V8_DOGFOOD_RELEASE_TITLE.id).toBe('v8');
    expect(V8_DOGFOOD_RELEASE_TITLE.title).toBe('Bijou v8');
    expect(dogfoodReleaseTitleFacts()).toContainEqual({ key: 'release_id', value: 'v8' });

    const pipe = renderDogfoodReleaseTitleText({ mode: 'pipe', width: 80 });
    expect(pipe).toContain('release_id\tv8');
    expect(pipe).toContain('proof_lane\tkeyboard navigation');
    expect(renderDogfoodReleaseTitleText({ mode: 'accessible', width: 80 })).toContain(
      'Navigation remains available after the title.',
    );
  });

  it('shows only the v8 title: no earlier release title remains in the gallery', () => {
    expect(DOGFOOD_RELEASE_TITLE_GALLERY.map((release) => release.id)).toEqual(['v8']);
    expect(Object.keys(releaseTitleModule).filter((name) => /^V[1-7]_/u.test(name))).toEqual([]);
  });

  it('keeps no localization strings for earlier release titles', () => {
    const retired = dogfoodStringTable().rows
      .map((row) => row.id)
      .filter((id) => /^release\.title\.v[1-7]/u.test(id));
    expect(retired).toEqual([]);
  });

  it('keeps interactive release-title output within the requested width', () => {
    const output = renderDogfoodReleaseTitleText({ mode: 'interactive', width: 42 });
    const lineWidths = output.split('\n').map((line) => line.length);

    expect(lineWidths.every((width) => width <= 42)).toBe(true);
    expect(output).toContain('Bijou v8');
  });

  it('lists the v8 title as the only release-title guide on the Release page', async () => {
    const ctx = createTestContext({ mode: 'interactive', runtime: { columns: 120, rows: 48 } });
    const app = createDocsApp(ctx, { initialRoute: 'docs', initialPageId: 'release' });
    const result = await runScript(app, [{
      msg: {
        type: 'docs',
        msg: { type: 'select-guide', guideId: 'release-title-v8' },
      },
    }], { ctx });
    const text = frameText(must(result.frames.at(-1)));
    const releaseModel = releasePageModel(result.model);
    const guideIds = releaseModel.guideState.items.map((item) => item.value);

    expect(guideIds.filter((id) => id.startsWith('release-title-'))).toEqual(['release-title-v8']);
    expect(releaseModel.selectedGuideId).toBe('release-title-v8');
    expect(text).toContain('Bijou v8');
    expect(text).not.toMatch(/\bV7\b/u);
    expect(text).not.toContain('Press [Enter]');
  });
});
