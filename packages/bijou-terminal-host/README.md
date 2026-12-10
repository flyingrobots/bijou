# `@flyingrobots/bijou-terminal-host`

Shared Node-compatible terminal implementation used by `@flyingrobots/bijou-node` and `@flyingrobots/bijou-bun`.

This package is an **implementation dependency**, not an application-facing entry point. Application code should import a public host package (`bijou-node` or `bijou-bun`).

## What it owns

Process-backed runtime geometry, TTY/readline I/O, scoped filesystem access, chalk styling, worker messaging helpers, GIF recording, and file-backed replay outbox support.

## What it does not do

- No import-time ambient context registration
- No Node vs Bun selection
- No runtime plugin registry or capability negotiation framework
- No host-specific `startApp` policy

Those concerns stay in the public host packages.
