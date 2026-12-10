#!/usr/bin/env node
/**
 * Host conformance entrypoint.
 *
 * Delegates to the shared contract probes (same assertions as BUN-01 spike).
 *
 * Flags:
 *   --runtime=node|bun   (informational label; actual runtime is process.execPath)
 *   --host=node|bun      which host package barrel to import for host-specific names
 */

import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const args = new Set(process.argv.slice(2));
const host = [...args].find((a) => a.startsWith('--host='))?.slice('--host='.length) ?? 'node';
const runtime = [...args].find((a) => a.startsWith('--runtime='))?.slice('--runtime='.length)
  ?? (typeof globalThis.Bun !== 'undefined' ? 'bun' : 'node');

process.env['BIJOU_HOST_CONFORMANCE_HOST'] = host;
process.env['BIJOU_HOST_CONFORMANCE_RUNTIME'] = runtime;
process.env['BIJOU_HOST_CONFORMANCE_SUITE'] = 'host-conformance/1';

const spike = join(here, 'run-spike.mjs');
const child = spawn(process.execPath, [spike], {
  stdio: 'inherit',
  env: process.env,
});
child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 1);
});
