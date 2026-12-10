# Bun Docker Compose runner

Runs Bun host unit tests and host conformance outside the Node sealed worker.

## Why Compose

CI and local operators need one command that pins Bun 1.4.5, installs Python for the PTY harness, and executes the Bun evidence path without baking Bun into the sealed Node image.

## Commands

```bash
# Build the pinned Bun image (oven/bun:1.4.5-debian + python3)
docker compose -f scripts/docker-bun/docker-compose.yml build

# Package unit tests under Bun
npm run test:bun:compose

# Host conformance under Bun (PTY contracts)
npm run test:bun:conformance
```

Build the TypeScript packages on the host first (`npx tsc -b …`). Compose bind-mounts the checkout, including `dist/` and `node_modules/`.
