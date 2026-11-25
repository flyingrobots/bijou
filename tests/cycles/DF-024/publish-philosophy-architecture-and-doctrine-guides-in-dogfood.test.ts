import { describe, expect, it } from 'vitest';
import { createDocsApp } from '../../../examples/docs/app.js';
import { must } from '@flyingrobots/bijou/adapters/test';
import {
  createScriptTestContext as createTestContext,
  runScriptDeterministic as runScript,
} from '../../helpers/scripted.js';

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

describe('DF-024 publish philosophy, architecture, and doctrine guides in DOGFOOD', () => {
  it('publishes doctrine and architecture pages in the Philosophy section', async () => {
    // Reserve space for the historical-source notice as well as the original article.
    const ctx = createTestContext({ mode: 'interactive', runtime: { columns: 120, rows: 48 } });
    const app = createDocsApp(ctx, { initialRoute: 'docs', initialPageId: 'philosophy' });
    const opened = await runScript(app, [], { ctx });
    const overviewText = frameText(must(opened.frames.at(-1)));

    expect(opened.model.docsModel.activePageId).toBe('philosophy');
    expect(overviewText).toContain('System-Style JavaScript');
    expect(overviewText).toContain('Architecture');
    expect(overviewText).toContain('Bijou UX Doctrine');
    expect(overviewText).toContain('Invariants');
    expect(overviewText).toContain('Design System Overview');

    const systemStyle = await runScript(app, [
      { msg: { type: 'docs', msg: { type: 'select-guide', guideId: 'philosophy-system-style-javascript' } } },
    ], { ctx });
    const systemStyleText = frameText(must(systemStyle.frames.at(-1)));
    expect(systemStyleText).toContain('Historical reference');

    const architecture = await runScript(app, [
      { msg: { type: 'docs', msg: { type: 'select-guide', guideId: 'philosophy-architecture' } } },
    ], { ctx });
    const architectureText = frameText(must(architecture.frames.at(-1)));
    expect(architectureText).toContain('Architecture');
  });
});
