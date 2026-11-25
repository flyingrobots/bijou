import { describe, expect, it } from 'vitest';
import { createTestContext } from '../../../packages/bijou/src/adapters/test/index.js';
import { runScript } from '../../../packages/bijou-tui/src/driver.js';
import { normalizeViewOutput } from '../../../packages/bijou-tui/src/view-output.js';
import { createDocsApp } from '../../../examples/docs/app.js';
import { must } from '@flyingrobots/bijou/adapters/test';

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

describe('DF-022 build prose docs reader and top-level DOGFOOD nav cycle', () => {
  it('defaults the docs route to Guides and renders the new top-level docs shell', () => {
    const ctx = createTestContext({ mode: 'interactive', runtime: { columns: 120, rows: 40 } });
    const app = createDocsApp(ctx, { initialRoute: 'docs' });
    const [model] = app.init();
    const initialFrame = normalizeViewOutput(app.view(model), { width: 120, height: 40 }).surface;
    const text = frameText(initialFrame);

    expect(model.docsModel.activePageId).toBe('guides');
    expect(text).toContain('Guides');
    expect(text).toContain('Components');
    expect(text).toContain('Packages');
    expect(text).toContain('Philosophy');
    expect(text).toContain('Release');
    expect(text).toContain('Start Here');
    expect(text).toContain('What is Bijou?');
  });

  it('keeps the component explorer alive as a separate top-level section', async () => {
    const ctx = createTestContext({ mode: 'interactive', runtime: { columns: 120, rows: 40 } });
    const app = createDocsApp(ctx, { initialRoute: 'docs' });
    const result = await runScript(app, [{ key: ']' }], { ctx });
    const text = frameText(must(result.frames.at(-1)));

    expect(result.model.docsModel.activePageId).toBe('components');
    expect(text).toContain('component families');
    expect(text).toContain('Documentation coverage');
  });
});
