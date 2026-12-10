import { afterEach, describe, expect, it } from 'bun:test';
import { bunRuntime } from './runtime.js';

describe('bunRuntime()', () => {
  const TEMP_KEY = '__BIJOU_TEST_BUN_RUNTIME__';

  afterEach(() => {
    delete process.env[TEMP_KEY];
  });

  it('env() reads from process.env', () => {
    process.env[TEMP_KEY] = 'hello';
    const rt = bunRuntime();
    expect(rt.env(TEMP_KEY)).toBe('hello');
  });

  it('env() returns undefined for missing keys', () => {
    const rt = bunRuntime();
    expect(rt.env(TEMP_KEY)).toBeUndefined();
  });

  it('stdoutIsTTY returns a boolean', () => {
    const rt = bunRuntime();
    expect(typeof rt.stdoutIsTTY).toBe('boolean');
  });

  it('stdinIsTTY returns a boolean', () => {
    const rt = bunRuntime();
    expect(typeof rt.stdinIsTTY).toBe('boolean');
  });

  it('columns returns a positive number', () => {
    const rt = bunRuntime();
    expect(typeof rt.columns).toBe('number');
    expect(rt.columns).toBeGreaterThan(0);
  });

  it('rows returns a positive number', () => {
    const rt = bunRuntime();
    expect(typeof rt.rows).toBe('number');
    expect(rt.rows).toBeGreaterThan(0);
  });
});
