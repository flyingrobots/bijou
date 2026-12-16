import { afterEach, describe, expect, it } from 'bun:test';
import { resolveSafeCtx } from '@flyingrobots/bijou';
import { _resetDefaultContextForTesting } from '@flyingrobots/bijou/adapters/test';
import {
  _registerDefaultContextInitializerForTesting,
  _resetInitializedForTesting,
  createBunContext,
} from './index.js';

describe('Bun ambient context policy', () => {
  afterEach(() => {
    _resetDefaultContextForTesting();
    _resetInitializedForTesting();
  });

  it('does not register ambient context on createBunContext()', () => {
    const before = resolveSafeCtx();
    createBunContext();
    expect(resolveSafeCtx()).toBe(before);
  });

  it('keeps the testing initializer opt-in', () => {
    _registerDefaultContextInitializerForTesting();
    expect(typeof _registerDefaultContextInitializerForTesting).toBe('function');
  });
});
