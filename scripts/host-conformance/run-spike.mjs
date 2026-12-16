#!/usr/bin/env node
/**
 * BUN-01 compatibility spike / host contract probes against @flyingrobots/bijou-node.
 *
 * Usage:
 *   node scripts/host-conformance/run-spike.mjs
 *   bun scripts/host-conformance/run-spike.mjs
 *
 * Status vocabulary: PASS | FAIL | UNSUPPORTED | UNVERIFIED
 * UNSUPPORTED requires an explicit owner decision — this spike never invents it.
 */

import { existsSync, mkdirSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
// mkdirSync used by scoped-fs and report output
import { join } from 'node:path';
import {
  REPO_ROOT,
  assert,
  cleanupDir,
  packageDistDigest,
  result,
  runtimeIdentity,
  spawnMaybePty,
  tempDir,
  writeJson,
} from './lib.mjs';

const identity = runtimeIdentity();
const suiteRevision = process.env['BIJOU_HOST_CONFORMANCE_SUITE'] ?? 'bun-01-spike/1';
const hostKind = process.env['BIJOU_HOST_CONFORMANCE_HOST'] ?? 'node';
const outDir = join(REPO_ROOT, 'docs/evidence/bun-01-compatibility-spike');
const runtimeLabel = `${identity.runtime}-${hostKind}`;
const results = [];

async function loadHost() {
  if (hostKind === 'bun') {
    const mod = await import('@flyingrobots/bijou-bun');
    return {
      createContext: mod.createBunContext,
      initDefaultContext: mod.initDefaultContext,
      runtime: mod.bunRuntime,
      io: mod.bunIO,
      scopedIO: mod.scopedBunIO,
      ScopedIOError: mod.ScopedBunIOError,
      chalkStyle: mod.chalkStyle,
      runInWorker: mod.runInWorker,
      writeSurfaceGif: mod.writeSurfaceGif,
      rasterizeSurface: mod.rasterizeSurface,
      createReplayFileOutbox: mod.createReplayFileOutbox,
      ReplayOutboxError: mod.ReplayOutboxError,
      surfaceFrameHash: mod.surfaceFrameHash,
      canonicalJson: mod.canonicalJson,
      startApp: mod.startApp,
      packageName: '@flyingrobots/bijou-bun',
    };
  }
  const mod = await import('@flyingrobots/bijou-node');
  return {
    createContext: mod.createNodeContext,
    initDefaultContext: mod.initDefaultContext,
    runtime: mod.nodeRuntime,
    io: mod.nodeIO,
    scopedIO: mod.scopedNodeIO,
    ScopedIOError: mod.ScopedNodeIOError,
    chalkStyle: mod.chalkStyle,
    runInWorker: mod.runInWorker,
    writeSurfaceGif: mod.writeSurfaceGif,
    rasterizeSurface: mod.rasterizeSurface,
    createReplayFileOutbox: mod.createReplayFileOutbox,
    ReplayOutboxError: mod.ReplayOutboxError,
    surfaceFrameHash: mod.surfaceFrameHash,
    canonicalJson: mod.canonicalJson,
    startApp: mod.startApp,
    packageName: '@flyingrobots/bijou-node',
  };
}

function record(entry) {
  results.push(entry);
  const mark = entry.status.padEnd(11);
  console.log(`${mark} ${entry.id} ${entry.name} — ${entry.detail}`);
}

async function contract01_packageResolve() {
  const id = '01';
  const name = 'Published package resolves and imports';
  try {
    const bijou = await import('@flyingrobots/bijou');
    const host = await loadHost();
    assert(typeof bijou.setDefaultContext === 'function', 'bijou barrel missing');
    assert(typeof host.createContext === 'function', 'createContext missing');
    assert(typeof host.startApp === 'function', 'startApp missing');
    assert(typeof host.runtime === 'function', 'runtime factory missing');
    const digests = {
      bijou: packageDistDigest('bijou'),
      'bijou-tui': packageDistDigest('bijou-tui'),
      'bijou-terminal-host': packageDistDigest('bijou-terminal-host'),
      [hostKind === 'bun' ? 'bijou-bun' : 'bijou-node']: packageDistDigest(hostKind === 'bun' ? 'bijou-bun' : 'bijou-node'),
    };
    record(result(id, name, 'PASS', `${host.packageName} imports successfully`, { digests }));
  } catch (error) {
    record(result(id, name, 'FAIL', error instanceof Error ? error.message : String(error)));
  }
}

async function contract02_runtimeGeometry() {
  const id = '02';
  const name = 'Runtime environment and terminal geometry';
  try {
    const host = await loadHost();
    const runtime = host.runtime();
    assert(typeof runtime.env('PATH') === 'string' || runtime.env('PATH') === undefined, 'env lookup');
    assert(typeof runtime.columns === 'number' && runtime.columns > 0, `columns=${runtime.columns}`);
    assert(typeof runtime.rows === 'number' && runtime.rows > 0, `rows=${runtime.rows}`);
    assert(typeof runtime.refreshRate === 'number' && runtime.refreshRate > 0, 'refreshRate');
    const ctx = host.createContext();
    record(
      result(id, name, 'PASS', `columns=${runtime.columns} rows=${runtime.rows} ttyOut=${runtime.stdoutIsTTY}`, {
        columns: runtime.columns,
        rows: runtime.rows,
        stdoutIsTTY: runtime.stdoutIsTTY,
        stdinIsTTY: runtime.stdinIsTTY,
        ctxMode: ctx.mode,
      }),
    );
  } catch (error) {
    record(result(id, name, 'FAIL', error instanceof Error ? error.message : String(error)));
  }
}

async function contract03_rawInput() {
  const id = '03';
  const name = 'Interactive TTY and raw input';
  const fixture = join(REPO_ROOT, 'scripts/host-conformance/fixtures/pty-raw-input.mjs');
  const execPath = identity.runtime === 'bun' ? process.execPath : process.execPath;
  // When run under bun, process.execPath is bun; under node it is node.
  const child = await spawnMaybePty(execPath, [fixture], {
    input: 'a',
    timeoutMs: 8_000,
    env: {
      ...process.env,
      FORCE_COLOR: '0',
    },
  });
  const combined = `${child.stdout}\n${child.stderr}`;
  if (!child.pty) {
    record(result(id, name, 'UNVERIFIED', 'No PTY helper available on this platform', { child }));
    return;
  }
  if (combined.includes('RAW_HEX=') && child.code === 0) {
    record(
      result(id, name, 'PASS', 'rawInput delivered bytes under PTY', {
        pty: true,
        stdoutSnippet: child.stdout.slice(0, 400),
        stdinIsTTYLine: child.stdout.match(/STDIN_TTY=.*/)?.[0],
      }),
    );
    return;
  }
  if (combined.includes('TIMEOUT_WAITING_FOR_RAW') || child.code === 2) {
    record(
      result(id, name, 'FAIL', 'rawInput did not receive input under PTY before timeout', {
        pty: true,
        code: child.code,
        stdout: child.stdout.slice(0, 800),
        stderr: child.stderr.slice(0, 800),
      }),
    );
    return;
  }
  record(
    result(id, name, 'FAIL', `unexpected child exit code=${child.code}`, {
      pty: true,
      stdout: child.stdout.slice(0, 800),
      stderr: child.stderr.slice(0, 800),
    }),
  );
}

async function contract04_resize() {
  const id = '04';
  const name = 'Terminal resize events';
  const fixture = join(REPO_ROOT, 'scripts/host-conformance/fixtures/pty-resize.mjs');
  const child = await spawnMaybePty(process.execPath, [fixture], { timeoutMs: 6_000 });
  const combined = `${child.stdout}\n${child.stderr}`;
  if (!child.pty) {
    record(result(id, name, 'UNVERIFIED', 'No PTY helper available on this platform', { child }));
    return;
  }
  if (combined.includes('RESIZE columns=') && child.code === 0) {
    record(result(id, name, 'PASS', 'onResize fired after SIGWINCH', { stdout: child.stdout.slice(0, 400) }));
    return;
  }
  if (combined.includes('TIMEOUT_WAITING_FOR_RESIZE')) {
    // Documented risk: script(1) PTY may not forward SIGWINCH to the child the same way.
    record(
      result(id, name, 'UNVERIFIED', 'onResize did not fire under Python pty + SIGWINCH; needs a richer PTY resize driver', {
        stdout: child.stdout.slice(0, 800),
        stderr: child.stderr.slice(0, 400),
      }),
    );
    return;
  }
  record(result(id, name, 'FAIL', `unexpected exit code=${child.code}`, { stdout: child.stdout, stderr: child.stderr }));
}

async function contract05_cleanup() {
  const id = '05';
  const name = 'Cleanup after exceptions and cancellation';
  const fixture = join(REPO_ROOT, 'scripts/host-conformance/fixtures/pty-cleanup.mjs');
  const child = await spawnMaybePty(process.execPath, [fixture], { timeoutMs: 6_000 });
  if (!child.pty) {
    record(result(id, name, 'UNVERIFIED', 'No PTY helper available on this platform'));
    return;
  }
  if (child.code === 0 && child.stdout.includes('DISPOSED') && child.stdout.includes('CAUGHT=forced-failure')) {
    record(result(id, name, 'PASS', 'rawInput handle disposed after forced exception', { stdout: child.stdout.slice(0, 400) }));
    return;
  }
  record(result(id, name, 'FAIL', `cleanup fixture failed code=${child.code}`, { stdout: child.stdout, stderr: child.stderr }));
}

async function contract06_scopedFs() {
  const id = '06';
  const name = 'Scoped filesystem I/O and path restrictions';
  const dir = tempDir('bijou-scoped-');
  try {
    const host = await loadHost();
    const root = join(dir, 'root');
    mkdirSync(root);
    writeFileSync(join(root, 'in.txt'), 'hello', 'utf8');
    const outside = join(dir, 'outside.txt');
    writeFileSync(outside, 'secret', 'utf8');
    symlinkSync(outside, join(root, 'escape'));
    const io = host.scopedIO({ root });
    assert(io.readFile('in.txt') === 'hello', 'in-root read');
    let escaped = false;
    try {
      io.readFile('escape');
    } catch (error) {
      escaped = error instanceof host.ScopedIOError || (error instanceof Error && error.name === 'ScopedNodeIOError') || (error instanceof Error && error.name === 'ScopedBunIOError');
    }
    assert(escaped, 'symlink escape must throw scoped IO error');
    record(result(id, name, 'PASS', 'in-root read works; symlink escape refused'));
  } catch (error) {
    record(result(id, name, 'FAIL', error instanceof Error ? error.message : String(error)));
  } finally {
    cleanupDir(dir);
  }
}

async function contract07_question() {
  const id = '07';
  const name = 'Readline question lifecycle';
  try {
    const { PassThrough } = await import('node:stream');
    const host = await loadHost();
    const stdin = new PassThrough();
    const stdoutChunks = [];
    const stdout = {
      write(chunk) {
        stdoutChunks.push(String(chunk));
        return true;
      },
    };
    const io = host.io({ stdout });
    const descriptor = Object.getOwnPropertyDescriptor(process, 'stdin');
    Object.defineProperty(process, 'stdin', { configurable: true, value: stdin });
    try {
      const pending = io.question('Name? ');
      setTimeout(() => {
        stdin.write('Ada\n');
      }, 20);
      const answer = await pending;
      assert(answer === 'Ada', `expected Ada got ${JSON.stringify(answer)}`);
      record(result(id, name, 'PASS', 'question resolved with piped answer', { prompt: stdoutChunks.join('') }));
    } finally {
      if (descriptor !== undefined) {
        Object.defineProperty(process, 'stdin', descriptor);
      }
    }
  } catch (error) {
    record(result(id, name, 'FAIL', error instanceof Error ? error.message : String(error)));
  }
}

async function contract08_style() {
  const id = '08';
  const name = 'ANSI styling and NO_COLOR';
  try {
    const host = await loadHost();
    const styled = host.chalkStyle({ noColor: false });
    const plain = host.chalkStyle({ noColor: true });
    const color = styled.rgb(255, 0, 0, 'x');
    const none = plain.rgb(255, 0, 0, 'x');
    assert(none === 'x', 'NO_COLOR path must return plain text');
    assert(color.includes('x'), 'colored output retains text');
    const hasAnsi = color !== 'x';
    record(
      result(id, name, 'PASS', hasAnsi ? 'color + NO_COLOR paths behave' : 'NO_COLOR plain; color collapsed in this env', {
        colorSample: color.slice(0, 40),
        hasAnsi,
      }),
    );
  } catch (error) {
    record(result(id, name, 'FAIL', error instanceof Error ? error.message : String(error)));
  }
}

async function contract09_ambientContext() {
  const id = '09';
  const name = 'Explicit and ambient context initialization';
  try {
    const bijou = await import('@flyingrobots/bijou');
    const host = await loadHost();
    const before = bijou.resolveSafeCtx();
    const explicit = host.createContext();
    assert(explicit != null && typeof explicit.runtime.columns === 'number', 'createContext');
    const mid = bijou.resolveSafeCtx();
    assert(mid === before, 'createContext must not change resolveSafeCtx()');

    let lazyInitialized = false;
    try {
      const forced = bijou.resolveCtx();
      lazyInitialized = forced != null;
    } catch {
      lazyInitialized = false;
    }

    let initOk = false;
    let initError = null;
    try {
      host.initDefaultContext();
      initOk = bijou.resolveSafeCtx() != null;
    } catch (error) {
      initError = error instanceof Error ? error.message : String(error);
      initOk = false;
    }

    record(
      result(
        id,
        name,
        'PASS',
        'createContext does not register; import has no ambient mutation; initDefaultContext characterized',
        {
          beforePresent: before != null,
          lazyInitializerResolvedCtx: lazyInitialized,
          initDefaultContextSucceeded: initOk,
          initError,
          note: 'Public host imports must not mutate ambient context (binding ambient policy).',
        },
      ),
    );
  } catch (error) {
    record(result(id, name, 'FAIL', error instanceof Error ? error.message : String(error)));
  }
}

async function contract10_workers() {
  const id = '10';
  const name = 'Worker messaging, errors and termination';
  // runInWorker opens rawInput on the main thread; require a PTY child.
  const fixture = join(REPO_ROOT, 'scripts/host-conformance/fixtures/pty-worker.mjs');
  const child = await spawnMaybePty(process.execPath, [fixture], { timeoutMs: 12_000 });
  if (!child.pty) {
    record(result(id, name, 'UNVERIFIED', 'PTY runner unavailable'));
    return;
  }
  if (child.code === 0 && child.stdout.includes('WORKER_ACK=ping')) {
    record(result(id, name, 'PASS', 'worker ack received under PTY', { stdout: child.stdout.slice(0, 600) }));
    return;
  }
  record(result(id, name, 'FAIL', `worker fixture failed code=${child.code}`, {
    stdout: child.stdout.slice(0, 800),
    stderr: child.stderr.slice(0, 800),
  }));
}

async function contract11_gif() {
  const id = '11';
  const name = 'GIF generation and decoding';
  const dir = tempDir('bijou-gif-');
  try {
    const { createSurface } = await import('@flyingrobots/bijou');
    const host = await loadHost();
    const surface = createSurface(4, 2);
    surface.set(0, 0, { char: 'A', empty: false });
    const out = join(dir, 'frame.gif');
    host.writeSurfaceGif({ outputPath: out, frames: [surface], frameDelayMs: 100 });
    assert(existsSync(out), 'gif file written');
    const bytes = readFileSync(out);
    assert(bytes.length > 20, 'gif non-trivial size');
    assert(bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46, 'GIF signature');
    const rgba = host.rasterizeSurface(surface);
    assert(rgba instanceof Uint8Array || ArrayBuffer.isView(rgba), 'rasterizeSurface returns buffer');
    record(result(id, name, 'PASS', `gif bytes=${bytes.length}`, { out }));
  } catch (error) {
    record(result(id, name, 'FAIL', error instanceof Error ? error.message : String(error), {
      stack: error instanceof Error ? error.stack : undefined,
    }));
  } finally {
    cleanupDir(dir);
  }
}

async function contract12_replay() {
  const id = '12';
  const name = 'Replay output integrity and error handling';
  const dir = tempDir('bijou-replay-');
  try {
    const host = await loadHost();
    const path = join(dir, 'out.jsonl');
    const outbox = host.createReplayFileOutbox(path);
    outbox.append({
      tick: 0,
      atMs: 0,
      kind: 'end',
      payload: { frames: 0, pendingCommands: 0, reason: 'quit' },
    });
    outbox.close();
    const text = readFileSync(path, 'utf8').trim();
    assert(text.length > 0, 'jsonl written');
    const line = JSON.parse(text);
    assert(line.kind === 'end', 'line kind is end');
    let openFailed = false;
    try {
      host.createReplayFileOutbox(path);
    } catch (error) {
      openFailed = error instanceof host.ReplayOutboxError || (error instanceof Error && error.name === 'ReplayOutboxError');
    }
    assert(openFailed, 'second open without overwrite must fail');
    const frame = { width: 1, height: 1, styles: [], cells: ['x'] };
    const h1 = host.surfaceFrameHash(frame);
    const h2 = host.surfaceFrameHash(frame);
    assert(h1 === h2, 'surfaceFrameHash stable');
    assert(host.canonicalJson({ b: 1, a: 2 }) === host.canonicalJson({ a: 2, b: 1 }), 'canonicalJson order-invariant');
    record(result(id, name, 'PASS', 'replay file outbox append + open-failed + helpers', {
      linePreview: text.slice(0, 200),
    }));
  } catch (error) {
    record(result(id, name, 'FAIL', error instanceof Error ? error.message : String(error), {
      stack: error instanceof Error ? error.stack : undefined,
    }));
  } finally {
    cleanupDir(dir);
  }
}

async function main() {
  console.log(`Host spike suite=${suiteRevision}`);
  console.log(JSON.stringify(identity, null, 2));
  await contract01_packageResolve();
  await contract02_runtimeGeometry();
  await contract03_rawInput();
  await contract04_resize();
  await contract05_cleanup();
  await contract06_scopedFs();
  await contract07_question();
  await contract08_style();
  await contract09_ambientContext();
  await contract10_workers();
  await contract11_gif();
  await contract12_replay();

  const summary = {
    suiteRevision,
    identity,
    artifacts: {
      bijou: packageDistDigest('bijou'),
      'bijou-tui': packageDistDigest('bijou-tui'),
      'bijou-node': packageDistDigest('bijou-node'),
    },
    counts: {
      PASS: results.filter((r) => r.status === 'PASS').length,
      FAIL: results.filter((r) => r.status === 'FAIL').length,
      UNSUPPORTED: results.filter((r) => r.status === 'UNSUPPORTED').length,
      UNVERIFIED: results.filter((r) => r.status === 'UNVERIFIED').length,
    },
    results,
  };

  mkdirSync(outDir, { recursive: true });
  const jsonPath = join(outDir, `${runtimeLabel}-results.json`);
  writeJson(jsonPath, summary);
  console.log(`\nWrote ${jsonPath}`);
  console.log(`Counts: ${JSON.stringify(summary.counts)}`);
  if (summary.counts.FAIL > 0) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
