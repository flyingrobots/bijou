import { describe, expect, it } from 'vitest';
import { readMarkdownDoc, readMarkdownDocExcerpt } from '../examples/docs/app-markdown.js';

const README = '../../packages/bijou/README.md';

describe('DOGFOOD Markdown excerpts', () => {
  it('stops before the first matching heading', () => {
    const excerpt = readMarkdownDocExcerpt(README, ['## Install']);

    expect(excerpt).not.toContain('## Install');
    expect(readMarkdownDoc(README).startsWith(excerpt)).toBe(true);
    expect(excerpt.length).toBeLessThan(readMarkdownDoc(README).length);
  });

  it('refuses a stop heading the document does not have instead of returning the whole document', () => {
    expect(() => readMarkdownDocExcerpt(README, ['## No Such Heading'])).toThrow(
      /## No Such Heading/u,
    );
  });
});
