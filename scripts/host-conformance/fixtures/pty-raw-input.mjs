/**
 * PTY child: enable raw input, echo first chunk as hex, then exit.
 */
import { loadHostApi } from './host-api.mjs';

process.on('uncaughtException', (error) => {
  process.stdout.write(`UNCAUGHT=${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
});

try {
  const host = await loadHostApi();
  const ctx = host.createContext();
  process.stdout.write(`COLUMNS=${ctx.runtime.columns}\n`);
  process.stdout.write(`ROWS=${ctx.runtime.rows}\n`);
  process.stdout.write(`STDIN_TTY=${ctx.runtime.stdinIsTTY}\n`);
  process.stdout.write(`STDOUT_TTY=${ctx.runtime.stdoutIsTTY}\n`);

  const handle = ctx.io.rawInput((data) => {
    process.stdout.write(`RAW_HEX=${Buffer.from(data, 'utf8').toString('hex')}\n`);
    handle.dispose();
    process.exit(0);
  });

  setTimeout(() => {
    process.stdout.write('TIMEOUT_WAITING_FOR_RAW\n');
    handle.dispose();
    process.exit(2);
  }, 5_000);
} catch (error) {
  process.stdout.write(`BOOT_ERROR=${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
}
