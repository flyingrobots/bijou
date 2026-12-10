# BUN-06 Release qualification

## Permanent gate

CI job `host_conformance` on the full lane runs the shared host conformance suite for:

- Node + `@flyingrobots/bijou-node`
- Bun 1.4.5 + `@flyingrobots/bijou-bun`

The verification gate requires `host_conformance` on the full lane. Publish workflows pack `@flyingrobots/bijou-terminal-host` and `@flyingrobots/bijou-bun` alongside the other lockstep packages.

## Supported claim from evidence (this machine + CI pin)

| Field | Value |
| --- | --- |
| Verified Bun | 1.4.5 (Compose image `bijou-bun-host:1.4.5`; local spike) |
| Verified Node | 26.13.1 (local) / 22 (CI focused jobs) |
| Verified OS/arch | darwin/arm64 (host); linux/arm64 (Compose) |
| CI OS | ubuntu-latest via `scripts/docker-bun` |
| Runner | `npm run test:bun:compose` and `npm run test:bun:conformance` |
| `engines.bun` | Not set — floor follows qualification evidence, not an arbitrary guess |

Resize (contract 04) remains UNVERIFIED and is not part of a support claim until a richer PTY resize driver lands.
