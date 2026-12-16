// Loaded only in the resource test's child process. V8's old-space limit alone
// does not bound the external backing store of a packed Surface.
import { CELL_STRIDE } from '@flyingrobots/bijou/perf';
import { writeSync } from 'node:fs';

const maxBytes = 250_000 * CELL_STRIDE;
globalThis.Uint8Array = new Proxy(Uint8Array, {
  construct(target, args, newTarget) {
    const [length] = args;
    if (typeof length === 'number' && length > maxBytes) {
      // A caught RangeError could masquerade as a successful tool rejection.
      writeSync(2, `Attempted oversized allocation of ${length} bytes\n`);
      process.exit(1);
    }
    return Reflect.construct(target, args, newTarget);
  },
});
