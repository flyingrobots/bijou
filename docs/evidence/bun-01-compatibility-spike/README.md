# BUN-01 Compatibility spike

Existing `@flyingrobots/bijou-node` was executed under Bun 1.4.5 and Node 26.13.1 on darwin/arm64 against the twelve terminal-host contracts.

## Qualification metadata

| Field | Bun run | Node run |
| --- | --- | --- |
| Runtime | bun 1.4.5 | node 26.13.1 |
| OS | darwin | darwin |
| Arch | arm64 | arm64 |
| Suite revision | `bun-01-spike/1` | `bun-01-spike/1` |
| Artifact digests | see `bun-results.json` / `node-results.json` | same build |

Commands:

```bash
npx tsc -b packages/bijou packages/bijou-tui packages/bijou-node --force
bun scripts/host-conformance/run-spike.mjs
node scripts/host-conformance/run-spike.mjs
```

## Status vocabulary

| Status | Meaning |
| --- | --- |
| PASS | Contract verified under the tested runtime |
| FAIL | Observed behavior violates the contract |
| UNSUPPORTED | Explicitly refused, documented, and refusal tested (owner decision) |
| UNVERIFIED | Insufficient evidence to make a claim |

## Matrix

| # | Contract | Bun | Node |
| --- | --- | --- | --- |
| 1 | Published package resolves and imports | PASS | PASS |
| 2 | Runtime environment and terminal geometry | PASS | PASS |
| 3 | Interactive TTY and raw input | PASS | PASS |
| 4 | Terminal resize events | UNVERIFIED | UNVERIFIED |
| 5 | Cleanup after exceptions and cancellation | PASS | PASS |
| 6 | Scoped filesystem I/O and path restrictions | PASS | PASS |
| 7 | Readline question lifecycle | PASS | PASS |
| 8 | ANSI styling and NO_COLOR | PASS | PASS |
| 9 | Explicit and ambient context initialization | PASS | PASS |
| 10 | Worker messaging, errors and termination | PASS | PASS |
| 11 | GIF generation and decoding | PASS | PASS |
| 12 | Replay output integrity and error handling | PASS | PASS |

Counts on both runtimes: PASS 11, FAIL 0, UNSUPPORTED 0, UNVERIFIED 1.

## Findings that bind later tasks

1. **Resize (contract 04) stays UNVERIFIED.** Python `pty` + `SIGWINCH` did not deliver a `process.stdout` `resize` event under either runtime. This is a harness gap, not an owner `UNSUPPORTED` decision.
2. **Ambient import side effect.** Importing `@flyingrobots/bijou-node` still registers a lazy default-context initializer while `package.json` declares `"sideEffects": false`. `createNodeContext()` does not register ambient state. Binding ambient policy (no import-time mutation) is an explicit migration in the Node/Bun adapters.
3. **Workers need a TTY on the main thread.** `runInWorker` calls `rawInput` → `stdin.setRawMode`. Under a non-TTY parent that throws; under a PTY it passes on Bun and Node.
4. **No Bun-native rewrite justified yet.** Standard Node builtins worked for every PASS contract.

## Evidence files

- `bun-results.json` — full Bun probe payload
- `node-results.json` — full Node probe payload
- `bun-run.log` / `node-run.log` — console transcripts
