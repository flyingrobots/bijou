// Keep the optional renderer out of the base import and share its Surface implementation.
import { build } from 'esbuild';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const renderer = await readFile(new URL('../packages/bijou-mermaid/LICENSE', import.meta.url), 'utf8');
const notice = await readFile(new URL('../node_modules/pele/LICENSE', import.meta.url), 'utf8');
await build({
  absWorkingDir: root,
  stdin: {
    contents: "export { renderGanttToSurface } from './packages/bijou-mermaid/src/seq-gantt-render.ts';",
    resolveDir: root,
  },
  alias: { '#pele': './node_modules/pele/src' },
  external: ['@flyingrobots/bijou'],
  bundle: true,
  format: 'esm',
  platform: 'neutral',
  target: 'es2022',
  outfile: 'packages/bijou/dist/gantt.js',
  banner: { js: '/*! Bijou Mermaid\n' + renderer + '\nPele\n' + notice + '\n*/' },
});
