import { describe, expect, it } from 'bun:test';
import { chalkStyle } from './style.js';

describe('chalkStyle() on Bun', () => {
  it('returns plain text when noColor is true', () => {
    const style = chalkStyle({ noColor: true });
    expect(style.rgb(255, 0, 0, 'x')).toBe('x');
    expect(style.bold('y')).toBe('y');
  });

  it('keeps the subject text when color is enabled', () => {
    const style = chalkStyle({ noColor: false });
    expect(style.rgb(255, 0, 0, 'x')).toContain('x');
  });
});
