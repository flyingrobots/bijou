import { describe, expect, it } from 'vitest';
import { createSurface, type UiAction, type UiNode, type UiSceneIr } from '@flyingrobots/bijou';
import type { SemanticSceneApp } from '@flyingrobots/bijou-tui';
import { createWebClock } from './clock.js';
import { createFakeClockHost } from './clock.test-support.js';
import { createWebContext } from './context.js';
import { FakeDocument } from './dom-document.test-support.js';
import { mountBijouDom } from './dom-mount.js';

type Model = { readonly label: string | undefined; readonly value: string };

function scene(model: Model): UiSceneIr {
  const nodes: UiNode[] = [
    { id: 'name', kind: 'text', role: 'textbox', parentId: 'app', layout: { x: 0, y: 0 }, text: { kind: 'literal', value: model.value } },
  ];
  const actions: UiAction[] = model.label === undefined
    ? [{ id: 'rename', command: 'rename', targetNodeId: 'name' }]
    : [{ id: 'rename', command: 'rename', targetNodeId: 'name', label: { kind: 'literal', value: model.label } }];
  return {
    irVersion: 'ui-scene-ir/1',
    id: 'fixture.named-input',
    sourceHash: 'sha256:fixture-named-input',
    rootNodeId: 'app',
    nodes: [{ id: 'app', kind: 'group', role: 'region', children: ['name'] }, ...nodes],
    bindings: [],
    actions,
    tokenUses: [],
    i18nUses: [],
    sourceMap: [],
    targetProfiles: [{ kind: 'geordi-browser', width: 640, height: 360 }],
  };
}

function app(initial: Model): SemanticSceneApp<Model, { type: 'set'; label: string | undefined } | { type: 'noop' }> {
  return {
    init: () => [initial, []],
    update(msg, model) {
      if (msg.type === 'set') return [{ ...model, label: msg.label }, []];
      return [model, []];
    },
    view: () => createSurface(1, 1),
    viewScene: (model) => scene(model),
  };
}

describe('mountBijouDom() accessible names', () => {
  it('updates and removes aria-label when the action label changes', () => {
    const doc = new FakeDocument();
    const container = doc.createElement('main');
    doc.body.appendChild(container);
    const host = createFakeClockHost();
    const ctx = createWebContext({ clock: createWebClock({ host }), mode: 'interactive' });
    const handle = mountBijouDom(app({ label: 'Name', value: '' }), container, { ctx, document: doc });

    const input = container.node('name');
    expect(input.getAttribute('aria-label')).toBe('Name');

    handle.controller.bus.emit({ type: 'set', label: 'Full name' });
    expect(container.node('name')).toBe(input);
    expect(input.getAttribute('aria-label')).toBe('Full name');

    handle.controller.bus.emit({ type: 'set', label: undefined });
    expect(input.getAttribute('aria-label')).toBeNull();

    handle.stop();
  });
});
