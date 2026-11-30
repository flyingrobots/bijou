import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { buildRuntimeImportGraph } from './code-dojo-runtime-import-graph.js';
import { isIncludedTestFile } from './vitest-shards.mjs';

// Match repository paths, including a standalone segment in a path constructor.
const READS_DOCS = /(?<![\w./-])docs\/|\.\.\/docs\/|['"]docs['"]|CHANGELOG\.md/u;

/** Whether a source file names the repository's docs tree or the changelog. */
export function readsDocs(source: string): boolean {
  return READS_DOCS.test(source);
}

/** Select tests that name docs directly or load a relative runtime module that does. */
export function docTests(
  sources: readonly { readonly path: string; readonly source: string }[],
  candidates: readonly string[] = sources.map(({ path }) => path),
): string[] {
  const sourceByPath = new Map(sources.map(({ path, source }) => [path, source]));
  const graph = buildRuntimeImportGraph({
    files: [...sourceByPath.keys()],
    read: (file) => sourceByPath.get(file) ?? '',
  });

  // Walk from docs readers to their importers, visiting each module once.
  const importers = new Map<string, string[]>();
  for (const [file, dependencies] of graph) {
    for (const dependency of dependencies) {
      const callers = importers.get(dependency) ?? [];
      callers.push(file);
      importers.set(dependency, callers);
    }
  }
  const readers = new Set(sources.filter(({ source }) => readsDocs(source)).map(({ path }) => path));
  for (const file of readers) {
    for (const importer of importers.get(file) ?? []) readers.add(importer);
  }
  return candidates.filter((path) => readers.has(path)).sort();
}

// Emit NUL-delimited paths so xargs preserves spaces and shell metacharacters.
if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const paths = execFileSync('git', ['ls-files', '-z', '*.ts', '*.tsx'], { encoding: 'utf8' }).split('\0').filter(Boolean);
  const sources = paths.map((path) => ({ path, source: readFileSync(path, 'utf8') }));
  const selected = docTests(sources, paths.filter(isIncludedTestFile));
  if (selected.length === 0) throw new Error('No doc-reading tests were selected.');
  process.stdout.write(`${selected.join('\0')}\0`);
}
