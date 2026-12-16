#!/usr/bin/env node
/**
 * Launch a command in the Bun Compose service.
 *
 * Usage: node scripts/docker-bun/run.mjs -- <command...>
 */

import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const composeFile = join(here, 'docker-compose.yml');
const args = process.argv.slice(2);
const dash = args.indexOf('--');
const command = dash >= 0 ? args.slice(dash + 1) : args;

if (command.length === 0) {
  console.error('usage: node scripts/docker-bun/run.mjs -- <command...>');
  process.exit(2);
}

const build = spawnSync(
  'docker',
  ['compose', '-f', composeFile, 'build'],
  { stdio: 'inherit' },
);
if (build.status !== 0) {
  process.exit(build.status ?? 1);
}

const run = spawnSync(
  'docker',
  ['compose', '-f', composeFile, 'run', '--rm', 'bun', ...command],
  { stdio: 'inherit' },
);
process.exit(run.status ?? 1);
