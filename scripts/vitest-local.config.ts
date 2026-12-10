// The local lane: the unit tests run directly on this machine, outside the seal and outside CI, for a
// quick answer while working (`npm run test:local -- <files>`). It has none of the seal's isolation: no
// copy-in, the host's own network, files, Node and node_modules. CI on the exact head stays the merge
// gate and `npm run verify:sealed` the release gate; see "The local lane" in docs/guides/sealed-tests.md.
import { configDefaults, defineConfig } from 'vitest/config';
import { sharedVitestConfig } from './vitest-shared-config.js';

/** The frame harnesses are not unit tests: they keep the seal (`npm run test:frames`). */
export const SEALED_ONLY = ['scripts/frame-assertions.test.ts', 'scripts/frame-regressions.test.ts'];

// Windows runs tests only in its CI job (see "Windows, outside the seal"); never on a developer's machine.
if (process.platform === 'win32') {
  throw new Error('scripts/vitest-local.config.ts does not run on Windows. Use the sealed Docker runner.');
}

export default defineConfig({
  ...sharedVitestConfig,
  test: {
    ...sharedVitestConfig.test,
    exclude: [
      ...configDefaults.exclude,
      ...SEALED_ONLY,
      'packages/bijou-bun/src/**/*.test.ts',
    ],
  },
});
