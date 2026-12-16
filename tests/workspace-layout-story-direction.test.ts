import { describe, expect, it } from 'vitest';
import { createTestContext } from '@flyingrobots/bijou/adapters/test';
import type { OutputMode, Surface } from '../packages/bijou/src/index.js';
import { initialModel } from '../examples/components/library-model.js';
import { renderPreview } from '../examples/components/library-view.js';
import { STORY_WORKSPACE_LAYOUT } from '../examples/docs/stories-story-workspace-layout.js';

// flyingrobots/bijou#572: the workspace-layout story shows its split and grid in both
// directions through the Components Library r toggle.
const ctx = createTestContext({ mode: 'interactive', runtime: { columns: 120, rows: 30 } });

function rows(surface: Surface): string[] {
  return Array.from({ length: surface.height }, (_, y) =>
    Array.from({ length: surface.width }, (_, x) => surface.get(x, y).char).join(''));
}

function columnOf(variant: number, rtl: boolean, label: string, mode: OutputMode = 'interactive'): number {
  const surface = renderPreview(STORY_WORKSPACE_LAYOUT, variant, initialModel({ component: 'alert', mode, rtl }), ctx, 80, 16);
  const line = rows(surface).find((text) => text.includes(label));
  if (line === undefined) throw new Error(`label ${label} not drawn`);
  return line.indexOf(label);
}

describe('the workspace-layout story follows the preview direction', () => {
  it('puts the split start pane (Files) on the right at rtl', () => {
    expect(columnOf(0, false, 'Files')).toBeLessThan(columnOf(0, false, 'Editor'));
    expect(columnOf(0, true, 'Files')).toBeGreaterThan(columnOf(0, true, 'Editor'));
  });

  it('puts the grid start column (Log) on the right at rtl', () => {
    expect(columnOf(1, false, 'Log')).toBeLessThan(columnOf(1, false, 'Main pane'));
    expect(columnOf(1, true, 'Log')).toBeGreaterThan(columnOf(1, true, 'Main pane'));
  });
});
