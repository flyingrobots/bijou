import { describe, expect, it } from 'vitest';
import { lowerUiSceneToBrowser } from './ui-scene-browser.js';
import type { UiSceneIr } from './ui-scene-contract.js';

function sceneWith(
  nodes: UiSceneIr['nodes'],
  actions: UiSceneIr['actions'],
): UiSceneIr {
  return {
    irVersion: 'ui-scene-ir/1',
    id: 'fixture.named-controls',
    sourceHash: 'sha256:fixture-named-controls',
    rootNodeId: 'app',
    nodes: [{ id: 'app', kind: 'group', role: 'region', children: nodes.map((n) => n.id) }, ...nodes],
    bindings: [],
    actions,
    tokenUses: [],
    i18nUses: [],
    sourceMap: [],
    targetProfiles: [{ kind: 'geordi-browser', width: 640, height: 360 }],
  };
}

function attr(markup: string, nodeId: string, name: string): string | undefined {
  const node = markup.match(new RegExp(`<[^>]*data-bijou-node-id="${nodeId}"[^>]*>`))?.[0];
  return node?.match(new RegExp(`${name}="([^"]*)"`))?.[1];
}

describe('ui-scene-ir/1 browser accessible names', () => {
  it('names a textbox input from its action label', () => {
    const { markup } = lowerUiSceneToBrowser(sceneWith(
      [{ id: 'name', kind: 'text', role: 'textbox', parentId: 'app', text: { kind: 'literal', value: '' } }],
      [{ id: 'rename', command: 'rename', targetNodeId: 'name', label: { kind: 'literal', value: 'Name' } }],
    ));
    expect(attr(markup, 'name', 'aria-label')).toBe('Name');
  });

  it('names a switch from its action label when text is only state', () => {
    const { markup } = lowerUiSceneToBrowser(sceneWith(
      [{ id: 'enabled', kind: 'text', role: 'switch', parentId: 'app', state: { checked: true }, text: { kind: 'literal', value: 'On' } }],
      [{ id: 'toggle', command: 'toggle', targetNodeId: 'enabled', label: { kind: 'literal', value: 'Switch' } }],
    ));
    expect(attr(markup, 'enabled', 'aria-label')).toBe('Switch');
  });

  it('leaves a button named by its own text', () => {
    const { markup } = lowerUiSceneToBrowser(sceneWith(
      [{ id: 'inc', kind: 'text', role: 'button', parentId: 'app', text: { kind: 'literal', value: 'Increment' } }],
      [{ id: 'inc.action', command: 'increment', targetNodeId: 'inc', label: { kind: 'literal', value: 'Increment' } }],
    ));
    expect(attr(markup, 'inc', 'aria-label')).toBeUndefined();
  });

  it('uses an i18n label fallback when present and skips when absent', () => {
    const withFallback = lowerUiSceneToBrowser(sceneWith(
      [{ id: 'name', kind: 'text', role: 'textbox', parentId: 'app', text: { kind: 'literal', value: '' } }],
      [{ id: 'rename', command: 'rename', targetNodeId: 'name', label: { kind: 'i18n', key: 'field.name', fallback: 'Name' } }],
    ));
    const noFallback = lowerUiSceneToBrowser(sceneWith(
      [{ id: 'name', kind: 'text', role: 'textbox', parentId: 'app', text: { kind: 'literal', value: '' } }],
      [{ id: 'rename', command: 'rename', targetNodeId: 'name', label: { kind: 'i18n', key: 'field.name' } }],
    ));
    expect(attr(withFallback.markup, 'name', 'aria-label')).toBe('Name');
    expect(attr(noFallback.markup, 'name', 'aria-label')).toBeUndefined();
  });

  it('skips an empty label and picks the first labelled action for a node', () => {
    const empty = lowerUiSceneToBrowser(sceneWith(
      [{ id: 'name', kind: 'text', role: 'textbox', parentId: 'app', text: { kind: 'literal', value: '' } }],
      [{ id: 'rename', command: 'rename', targetNodeId: 'name', label: { kind: 'literal', value: '' } }],
    ));
    const two = lowerUiSceneToBrowser(sceneWith(
      [{ id: 'name', kind: 'text', role: 'textbox', parentId: 'app', text: { kind: 'literal', value: '' } }],
      [
        { id: 'first', command: 'rename', targetNodeId: 'name', label: { kind: 'literal', value: 'First' } },
        { id: 'second', command: 'rename', targetNodeId: 'name', label: { kind: 'literal', value: 'Second' } },
      ],
    ));
    expect(attr(empty.markup, 'name', 'aria-label')).toBeUndefined();
    expect(attr(two.markup, 'name', 'aria-label')).toBe('First');
  });
});
