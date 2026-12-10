import { loadHostApi } from './host-api.mjs';

const host = await loadHostApi();
const ctx = host.createContext();
const handle = ctx.io.rawInput(() => {
  /* ignore */
});

try {
  process.stdout.write('ENTERED_RAW\n');
  throw new Error('forced-failure');
} catch (error) {
  process.stdout.write(`CAUGHT=${error instanceof Error ? error.message : String(error)}\n`);
} finally {
  handle.dispose();
  process.stdout.write('DISPOSED\n');
}
process.exit(0);
