import { rename, writeFile } from 'node:fs/promises';
import { isBuiltin } from 'node:module';
import { build } from 'esbuild';

// Bundle the compiled workspace renderer, including Pele's package-private #pele imports.
// Keep Bijou itself external. Tree-shake the test adapter so its unused assertion
// exports cannot make Vitest a runtime dependency of the stdio server.
const result = await build({
  entryPoints: ['dist/server.js'],
  outfile: 'dist/bijou-mcp.js',
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'node',
  target: 'node18',
  alias: { '@flyingrobots/bijou/adapters/test': '../bijou/dist/adapters/test/index.js' },
  external: ['@modelcontextprotocol/sdk', '@flyingrobots/bijou', 'zod', 'vitest'],
  metafile: true,
});

for (const output of Object.values(result.metafile.outputs)) {
  for (const { path } of output.imports) {
    if (path === '@flyingrobots/bijou' || path === 'zod' || isBuiltin(path)) continue;
    if (path.startsWith('@modelcontextprotocol/sdk/')) continue;
    throw new Error(`Unexpected dependency in the MCP runtime bundle: ${path}`);
  }
}

// A concurrent prepack must never expose a partial bundle to a stdio client.
const [bundle] = result.outputFiles;
const pending = `${bundle.path}.${process.pid}.tmp`;
await writeFile(pending, bundle.contents);
await rename(pending, bundle.path);
