// The local lane: the unit tests run directly on this machine, outside the seal and outside CI, for a
// quick answer while working (`npm run test:local -- <files>`). It has none of the seal's isolation: no
// copy-in, the host's own network, files, Node and node_modules. CI on the exact head stays the merge
// gate and `npm run verify:sealed` the release gate; see "The local lane" in docs/guides/sealed-tests.md.
import { defineConfig } from 'vitest/config';
import { sharedVitestConfig } from './vitest-shared-config.js';

export default defineConfig(sharedVitestConfig);
