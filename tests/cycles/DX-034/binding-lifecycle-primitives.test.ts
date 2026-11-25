import { describe, expect, it } from 'vitest';
import {
  activateBinding,
  bindingLifecycleRecord,
  commandIntent,
  defineBindingLifecycleOwner,
  disposeBinding,
  invalidateBinding,
  isBindingLifecycleRecord,
  suspendBinding,
} from '../../../packages/bijou/src/index.js';

describe('DX-034E binding lifecycle primitives', () => {
  it('models active, suspended, disposed, and invalidated lifecycle facts through the public API', () => {
    const owner = defineBindingLifecycleOwner({ id: 'reader.view', kind: 'view' });
    const active = bindingLifecycleRecord({
      owner,
      requirementId: 'article',
      providerId: 'docs.articleProvider',
    });
    const suspended = suspendBinding(active);
    const reactivated = activateBinding(suspended);
    const invalidated = invalidateBinding(reactivated, {
      reason: 'provider-update',
      snapshotVersion: 2,
    });
    const disposed = disposeBinding(invalidated);

    expect(isBindingLifecycleRecord(active)).toBe(true);
    expect(active.state).toBe('active');
    expect(suspended.state).toBe('suspended');
    expect(reactivated.state).toBe('active');
    expect(invalidated.invalidations).toEqual([
      {
        requirementId: 'article',
        providerId: 'docs.articleProvider',
        reason: 'provider-update',
        snapshotVersion: 2,
      },
    ]);
    expect(disposed.state).toBe('disposed');
    expect(() => activateBinding(disposed)).toThrow(
      'binding lifecycle: disposed binding article cannot activate',
    );
    expect('provider' in invalidated).toBe(false);
    expect('subscribe' in invalidated).toBe(false);
    expect('refresh' in invalidated).toBe(false);
    expect('dispatch' in invalidated).toBe(false);
  });

  it('keeps command intent metadata separate from lifecycle transitions', () => {
    const intent = commandIntent<{ articleId: string }>('docs.openArticle');
    const lifecycle = bindingLifecycleRecord({
      owner: defineBindingLifecycleOwner({ id: 'docs.shell', kind: 'app-shell' }),
      requirementId: 'article',
    });

    expect(intent.id).toBe('docs.openArticle');
    expect('execute' in intent).toBe(false);
    expect('dispatch' in intent).toBe(false);
    expect('commands' in lifecycle).toBe(false);
    expect('dispatch' in lifecycle).toBe(false);
  });
});
