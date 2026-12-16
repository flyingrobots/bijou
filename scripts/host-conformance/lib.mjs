/**
 * Shared helpers for host conformance / Bun spike probes.
 * Runtime-neutral: runs under Node and Bun.
 */

import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const REPO_ROOT = resolve(fileURLToPath(new URL('../..', import.meta.url)));

/** @typedef {'PASS' | 'FAIL' | 'UNSUPPORTED' | 'UNVERIFIED'} ContractStatus */

/**
 * @param {string} id
 * @param {string} name
 * @param {ContractStatus} status
 * @param {string} detail
 * @param {Record<string, unknown>} [meta]
 */
export function result(id, name, status, detail, meta = {}) {
  return { id, name, status, detail, meta, at: new Date().toISOString() };
}

export function runtimeIdentity() {
  const isBun = typeof globalThis.Bun !== 'undefined';
  return {
    runtime: isBun ? 'bun' : 'node',
    runtimeVersion: isBun ? Bun.version : process.version.replace(/^v/, ''),
    processVersions: { ...process.versions },
    platform: process.platform,
    arch: process.arch,
    cwd: process.cwd(),
  };
}

export function sha256File(path) {
  return createHash('sha256').update(readFileSync(path)).digest('hex');
}

export function tempDir(prefix = 'bijou-host-') {
  return mkdtempSync(join(tmpdir(), prefix));
}

export function cleanupDir(dir) {
  try {
    rmSync(dir, { recursive: true, force: true });
  } catch {
    // best-effort
  }
}

/**
 * Spawn a command under a real PTY via Python's `pty` module.
 * Works when the parent is not a TTY (agent hosts, CI pipes).
 *
 * @param {string} command
 * @param {string[]} args
 * @param {{ cwd?: string, env?: NodeJS.ProcessEnv, input?: string, timeoutMs?: number }} [opts]
 */
export function spawnMaybePty(command, args, opts = {}) {
  const timeoutMs = opts.timeoutMs ?? 15_000;
  const env = { ...process.env, ...(opts.env ?? {}) };
  const cwd = opts.cwd ?? REPO_ROOT;
  const input = opts.input ?? '';
  const payload = JSON.stringify({ command, args, cwd, env, input, timeoutMs });

  const python = `
import json, os, pty, select, signal, sys, time
spec = json.loads(sys.argv[1])
pid, fd = pty.fork()
if pid == 0:
    os.chdir(spec["cwd"])
    os.environ.clear()
    os.environ.update({k: str(v) for k, v in spec["env"].items() if v is not None})
    os.execvp(spec["command"], [spec["command"], *spec["args"]])
deadline = time.time() + (spec["timeoutMs"] / 1000.0)
out = bytearray()
if spec["input"]:
    os.write(fd, spec["input"].encode("utf-8"))
while True:
    remaining = deadline - time.time()
    if remaining <= 0:
        try:
            os.kill(pid, signal.SIGKILL)
        except ProcessLookupError:
            pass
        break
    ready, _, _ = select.select([fd], [], [], min(0.2, remaining))
    if ready:
        try:
            chunk = os.read(fd, 4096)
        except OSError:
            break
        if not chunk:
            break
        out.extend(chunk)
        sys.stdout.buffer.write(chunk)
        sys.stdout.buffer.flush()
    else:
        # Probe whether the child has exited without blocking forever.
        waited = os.waitpid(pid, os.WNOHANG)
        if waited[0] != 0:
            break
_pid, status = os.waitpid(pid, 0)
code = os.waitstatus_to_exitcode(status) if hasattr(os, "waitstatus_to_exitcode") else (status >> 8)
sys.exit(code if isinstance(code, int) else 1)
`;

  return new Promise((resolvePromise) => {
    const child = spawn('python3', ['-c', python, payload], {
      cwd,
      env,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => {
      child.kill('SIGKILL');
    }, timeoutMs + 2_000);
    child.stdout.on('data', (chunk) => {
      stdout += String(chunk);
    });
    child.stderr.on('data', (chunk) => {
      stderr += String(chunk);
    });
    child.on('error', (error) => {
      clearTimeout(timer);
      resolvePromise({
        code: 1,
        signal: null,
        stdout,
        stderr: `${stderr}\n${error instanceof Error ? error.message : String(error)}`,
        pty: false,
        spawnCmd: 'python3',
        spawnArgs: ['-c', '<pty-runner>', payload.slice(0, 80)],
      });
    });
    child.on('close', (code, signal) => {
      clearTimeout(timer);
      resolvePromise({
        code,
        signal,
        stdout,
        stderr,
        pty: true,
        spawnCmd: 'python3',
        spawnArgs: ['-c', '<pty-runner>'],
      });
    });
  });
}

export function writeJson(path, value) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

export function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

export function packageDistDigest(packageName) {
  const pkgRoot = join(REPO_ROOT, 'packages', packageName);
  const indexJs = join(pkgRoot, 'dist', 'index.js');
  if (!existsSync(indexJs)) {
    return null;
  }
  return {
    path: indexJs,
    sha256: sha256File(indexJs),
  };
}
