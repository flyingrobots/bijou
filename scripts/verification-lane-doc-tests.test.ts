import { describe, expect, it } from 'vitest';
import { docTests, readsDocs } from './verification-lane-doc-tests.js';

describe('the doc-reading tests the fast lane runs (DL-046)', () => {
  it('counts a read of the repository\'s docs/ or the changelog', () => {
    expect(readsDocs("read('docs/design/DL-030.md')")).toBe(true);
    expect(readsDocs('new URL("../../docs/book/source-corpus.json", import.meta.url)')).toBe(true);
    expect(readsDocs('const changelog = readFileSync("CHANGELOG.md")')).toBe(true);
  });

  it('does not count DOGFOOD\'s examples/docs/ or a word that merely ends in docs', () => {
    expect(readsDocs("import { x } from '../../examples/docs/app.js'")).toBe(false);
    expect(readsDocs('const mydocs/x = 1; apidocs/')).toBe(false);
  });

  it('keeps the matching candidates, sorted', () => {
    expect(docTests([
      { path: 'tests/b.test.ts', source: "read('docs/x.md')" },
      { path: 'tests/c.test.ts', source: 'nothing here' },
      { path: 'scripts/a.test.ts', source: 'CHANGELOG.md' },
    ])).toEqual(['scripts/a.test.ts', 'tests/b.test.ts']);
  });
});
