import { loadHostApi } from './host-api.mjs';

const host = await loadHostApi();
const ctx = host.createContext();
process.stdout.write(`READY columns=${ctx.runtime.columns} rows=${ctx.runtime.rows}\n`);

const handle = ctx.io.onResize((columns, rows) => {
  process.stdout.write(`RESIZE columns=${columns} rows=${rows}\n`);
  handle.dispose();
  process.exit(0);
});

setTimeout(() => {
  try {
    process.kill(process.pid, 'SIGWINCH');
  } catch (error) {
    process.stdout.write(`SIGWINCH_ERROR=${error instanceof Error ? error.message : String(error)}\n`);
  }
}, 100);

setTimeout(() => {
  process.stdout.write('TIMEOUT_WAITING_FOR_RESIZE\n');
  handle.dispose();
  process.exit(2);
}, 3_000);
