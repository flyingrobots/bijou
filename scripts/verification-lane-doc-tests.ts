import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

/**
 * A read of the repository's `docs/` (a path that starts at `docs/` or climbs to it with `../`) or of the
 * changelog. `examples/docs/` is DOGFOOD's source, not documentation, so it does not count.
 */
const READS_DOCS = /(?<![\w./-])docs\/|\.\.\/docs\/|CHANGELOG\.md/u;

/** Whether a test file's source reads the repository's `docs/` (not DOGFOOD's `examples/docs/`) or the changelog. */
export function readsDocs(source: string): boolean {
  return READS_DOCS.test(source);
}

/** The tracked test files, of `candidates`, whose source reads `docs/`, sorted. */
export function docTests(candidates: readonly { readonly path: string; readonly source: string }[]): string[] {
  return candidates.filter((candidate) => readsDocs(candidate.source)).map((candidate) => candidate.path).sort();
}

// `npx tsx scripts/verification-lane-doc-tests.ts` prints one test file a line: the fast lane's doc-reading tests (DL-046).
if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const paths = execFileSync('git', ['ls-files', '*.test.ts', '*.test.mjs'], { encoding: 'utf8' }).split('\n').filter(Boolean);
  const selected = docTests(paths.map((path) => ({ path, source: readFileSync(path, 'utf8') })));
  process.stdout.write(selected.map((path) => `${path}\n`).join(''));
}
