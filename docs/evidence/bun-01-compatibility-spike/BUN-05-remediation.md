# BUN-05 Remediation

Observed after BUN-01 through BUN-04 on darwin/arm64 with Bun 1.4.5 and Node 26.13.1.

## Decisions

| Contract | Status | Decision |
| --- | --- | --- |
| 01–03, 05–12 | PASS | No remediation required |
| 04 Terminal resize | UNVERIFIED | Harness gap (Python pty + SIGWINCH). Remains UNVERIFIED — not owner-classified as UNSUPPORTED |
| Ambient import registration | Corrected | Removed import-time initializer from `@flyingrobots/bijou-node`; Bun host never registered on import |

No FAIL contracts remain on the Bun or Node host conformance runs against the shared implementation. BUN-05 closes without runtime-specific Bun API rewrites.

## Unsupported capabilities

None. An `UNSUPPORTED` status requires an explicit owner decision and a refusal test; none was warranted by the evidence.
