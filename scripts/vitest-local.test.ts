import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// The local lane (flyingrobots/bijou#1012) runs the unit tests on the host, outside the seal and CI.
// It is its own config, so the sealed config keeps refusing host execution.
const read = (path: string): string => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

function packageScripts(): Record<string, unknown> {
  const parsed: unknown = JSON.parse(read('package.json'));
  const scripts: unknown = typeof parsed === 'object' && parsed !== null ? Reflect.get(parsed, 'scripts') : undefined;
  if (typeof scripts !== 'object' || scripts === null) throw new Error('package.json has no scripts');
  return Object.fromEntries(Object.entries(scripts));
}

describe('the local unit-test lane', () => {
  it('compiles workspaces and bundles the MCP server before local Vitest starts', () => {
    const scripts = packageScripts();
    expect(scripts['build']).toBe('tsc -b && node scripts/build-gantt.mjs && npm run bundle --workspace=@flyingrobots/bijou-mcp');
    expect(scripts['test:local']).toBe('npm run build && vitest run --config scripts/vitest-local.config.ts');
  });

  it('uses the shared settings and no seal guard, while the sealed config keeps its guard', () => {
    const local = read('scripts/vitest-local.config.ts');
    expect(local).toContain("import { sharedVitestConfig } from './vitest-shared-config.js';");
    expect(local).toContain('...sharedVitestConfig,');
    expect(local).not.toContain('require-docker');
    expect(local).toContain("process.platform === 'win32'");
    expect(read('vitest.config.ts')).toContain("import './scripts/docker-seal/require-docker.mjs';");
  });

  it('leaves the frame harnesses to the seal', async () => {
    const { default: config, SEALED_ONLY } = await import('./vitest-local.config.js');
    expect(SEALED_ONLY).toEqual(['scripts/frame-assertions.test.ts', 'scripts/frame-regressions.test.ts']);
    expect(config.test?.exclude).toEqual(expect.arrayContaining(SEALED_ONLY));
  });
});
