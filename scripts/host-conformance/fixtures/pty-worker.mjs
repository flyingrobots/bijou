import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadHostApi } from './host-api.mjs';

process.on('uncaughtException', (error) => {
  process.stdout.write(`UNCAUGHT=${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
});

const root = join(dirname(fileURLToPath(import.meta.url)), '../../..');
const entry = join(root, 'packages/bijou-terminal-host/src/worker/fixtures/echo-worker.mjs');

try {
  const host = await loadHostApi();
  const messages = [];
  const handle = host.runInWorker({
    entry,
    altScreen: false,
    hideCursor: false,
    mouse: false,
    onMessage: (payload) => {
      messages.push(payload);
      process.stdout.write(`MSG=${JSON.stringify(payload)}\n`);
    },
  });
  handle.send({ text: 'ping' });
  await Promise.race([
    handle.onExit,
    new Promise((_, reject) => setTimeout(() => reject(new Error('worker exit timeout')), 8_000)),
  ]);
  await handle.terminate();
  const acked = messages.some((m) => m && typeof m === 'object' && m.type === 'ack' && m.text === 'ping');
  if (!acked) {
    process.stdout.write(`NO_ACK messages=${JSON.stringify(messages)}\n`);
    process.exit(2);
  }
  process.stdout.write('WORKER_ACK=ping\n');
  process.exit(0);
} catch (error) {
  process.stdout.write(`BOOT_ERROR=${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
}
