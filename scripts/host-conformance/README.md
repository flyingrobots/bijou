# Host conformance suite

One definition of correct terminal-host behavior, executed independently on Node and Bun.

## Status vocabulary

| Status | Meaning |
| --- | --- |
| PASS | Contract verified under the tested runtime |
| FAIL | Observed behavior violates the contract |
| UNSUPPORTED | Explicit owner refusal; refusal must be tested |
| UNVERIFIED | Insufficient evidence to claim support |

`UNSUPPORTED` is never assigned by a failing probe. It requires an owner decision recorded with the matrix.

## Run

Workspace (source/dist via workspaces):

```bash
npx tsc -b packages/bijou packages/bijou-tui packages/bijou-node packages/bijou-terminal-host packages/bijou-bun --force
node scripts/host-conformance/run.mjs --runtime=node --host=node
bun scripts/host-conformance/run.mjs --runtime=bun --host=node
bun scripts/host-conformance/run.mjs --runtime=bun --host=bun
```

Packed artifacts (install tarballs into an isolated directory):

```bash
node scripts/host-conformance/run-packed.mjs --runtime=node
bun scripts/host-conformance/run-packed.mjs --runtime=bun
```

## Suite revision

The active revision string is embedded in `run.mjs` / results JSON as `suiteRevision`. Bump it when contracts or assertions change.
