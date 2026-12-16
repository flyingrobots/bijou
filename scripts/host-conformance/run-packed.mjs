#!/usr/bin/env node
/**
 * Pack workspace host packages and run conformance against the tarball install.
 *
 * This catches packaging defects that workspace aliases conceal.
 */

import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { REPO_ROOT, writeJson } from './lib.mjs';

const runtime = process.argv.find((a) => a.startsWith('--runtime='))?.slice('--runtime='.length)
  ?? (typeof globalThis.Bun !== 'undefined' ? 'bun' : 'node');
const host = process.argv.find((a) => a.startsWith('--host='))?.slice('--host='.length) ?? 'node';

const packages = ['bijou', 'bijou-tui', 'bijou-terminal-host', host === 'bun' ? 'bijou-bun' : 'bijou-node'];
const work = mkdtempSync(join(tmpdir(), 'bijou-packed-'));
const tarballDir = join(work, 'tarballs');
const installDir = join(work, 'app');
mkdirSync(tarballDir);
mkdirSync(installDir);

function run(command, args, cwd = REPO_ROOT) {
  const result = spawnSync(command, args, { cwd, encoding: 'utf8', env: process.env });
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(' ')}\n${result.stdout}\n${result.stderr}`);
  }
  return result;
}

try {
  run('npx', ['tsc', '-b', ...packages.map((name) => `packages/${name}`), '--force']);

  /** @type {Record<string, { tarball: string, sha256: string }>} */
  const digests = {};
  for (const name of packages) {
    const pkgDir = join(REPO_ROOT, 'packages', name);
    run('npm', ['pack', '--pack-destination', tarballDir], pkgDir);
    const listing = run('npm', ['pack', '--dry-run', '--json'], pkgDir);
    const parsed = JSON.parse(listing.stdout);
    const fileName = parsed[0]?.filename;
    if (typeof fileName !== 'string') {
      throw new Error(`npm pack did not report filename for ${name}`);
    }
    const tarball = join(tarballDir, fileName);
    const sha256 = createHash('sha256').update(readFileSync(tarball)).digest('hex');
    digests[name] = { tarball, sha256 };
  }

  writeJson(join(installDir, 'package.json'), {
    name: 'bijou-host-conformance-packed',
    private: true,
    type: 'module',
  });

  const tarballArgs = packages.map((name) => digests[name].tarball);
  run('npm', ['install', '--ignore-scripts', ...tarballArgs], installDir);

  // Copy the conformance harness into the isolated app so imports resolve from installed pkgs.
  const harnessDir = join(installDir, 'harness');
  mkdirSync(harnessDir, { recursive: true });
  for (const file of ['lib.mjs', 'run-spike.mjs', 'run.mjs']) {
    copyFileSync(join(REPO_ROOT, 'scripts/host-conformance', file), join(harnessDir, file));
  }
  mkdirSync(join(harnessDir, 'fixtures'), { recursive: true });
  for (const file of ['host-api.mjs', 'pty-raw-input.mjs', 'pty-resize.mjs', 'pty-cleanup.mjs', 'pty-worker.mjs']) {
    copyFileSync(
      join(REPO_ROOT, 'scripts/host-conformance/fixtures', file),
      join(harnessDir, 'fixtures', file),
    );
  }
  // Worker fixture lives in the shared host package; copy for packed isolation.
  mkdirSync(join(harnessDir, 'worker-fixtures'), { recursive: true });
  copyFileSync(
    join(REPO_ROOT, 'packages/bijou-terminal-host/src/worker/fixtures/echo-worker.mjs'),
    join(harnessDir, 'worker-fixtures', 'echo-worker.mjs'),
  );

  writeFileSync(
    join(installDir, 'run.mjs'),
    `process.env.BIJOU_HOST_CONFORMANCE_HOST = ${JSON.stringify(host)};\n`
      + `process.env.BIJOU_HOST_CONFORMANCE_RUNTIME = ${JSON.stringify(runtime)};\n`
      + `process.env.BIJOU_HOST_CONFORMANCE_SUITE = 'host-conformance-packed/1';\n`
      + `process.env.BIJOU_HOST_CONFORMANCE_ARTIFACT = 'packed';\n`
      + `await import('./harness/run-spike.mjs');\n`,
    'utf8',
  );

  const exec = runtime === 'bun' ? 'bun' : 'node';
  const probe = spawnSync(exec, ['run.mjs'], { cwd: installDir, encoding: 'utf8', env: process.env });
  process.stdout.write(probe.stdout);
  process.stderr.write(probe.stderr);

  writeJson(join(REPO_ROOT, 'docs/evidence/bun-01-compatibility-spike', `${runtime}-packed-digests.json`), {
    runtime,
    host,
    digests,
  });

  if (probe.status !== 0) {
    process.exit(probe.status ?? 1);
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}
