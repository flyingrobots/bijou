import { describe, expect, it } from 'vitest';
import {
  activeBindingCollection,
  activeBindingEntry,
  collectActiveBindings,
  commandIntent,
  defineBindingLifecycleOwner,
  defineDataRequirement,
  defineViewData,
  isActiveBindingCollection,
} from '../../../packages/bijou/src/index.js';

describe('DX-034F active binding collection', () => {
  it('collects active owner and requirement pairs as immutable public contract objects', () => {
    const owner = defineBindingLifecycleOwner({ id: 'docs.shell', kind: 'app-shell' });
    const article = defineDataRequirement({
      id: 'article',
      resource: 'docs.article',
    });
    const collection = activeBindingCollection([
      activeBindingEntry({
        owner,
        requirement: article,
        providerId: 'docs.articleProvider',
      }),
    ]);

    expect(isActiveBindingCollection(collection)).toBe(true);
    expect(collection.entries().map((entry) => ({
      ownerId: entry.owner.id,
      requirementId: entry.requirement.id,
      providerId: entry.providerId,
    }))).toEqual([
      {
        ownerId: 'docs.shell',
        requirementId: 'article',
        providerId: 'docs.articleProvider',
      },
    ]);
    expect(collection.lifecycleRecords().map((record) => ({
      ownerId: record.owner.id,
      requirementId: record.requirementId,
      providerId: record.providerId,
      state: record.state,
    }))).toEqual([
      {
        ownerId: 'docs.shell',
        requirementId: 'article',
        providerId: 'docs.articleProvider',
        state: 'active',
      },
    ]);
    expect('provider' in collection).toBe(false);
    expect('subscribe' in collection).toBe(false);
    expect('refresh' in collection).toBe(false);
    expect('dispatch' in collection).toBe(false);
    expect('render' in collection).toBe(false);
  });

  it('collects declared view data contracts without command execution or runtime provider work', () => {
    const owner = defineBindingLifecycleOwner({ id: 'reader.view', kind: 'view' });
    const article = defineDataRequirement({ id: 'article', resource: 'docs.article' });
    const data = defineViewData({
      requirements: [{ name: 'article', requirement: article }],
    });
    const intent = commandIntent('reader.selectHeading');
    const collection = collectActiveBindings({
      contracts: [{
        owner,
        contract: data,
        providerIds: [{ requirementId: 'article', providerId: 'docs.articleProvider' }],
      }],
    });

    expect(intent.id).toBe('reader.selectHeading');
    expect(collection.get('reader.view', 'article')?.providerId).toBe(
      'docs.articleProvider',
    );
    expect(collection.lifecycleRecords()[0]?.state).toBe('active');
    expect('execute' in intent).toBe(false);
    expect('commands' in collection).toBe(false);
    expect('dispatch' in collection).toBe(false);
  });
});
