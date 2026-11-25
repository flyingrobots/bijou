# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in Bijou, please report it
responsibly.

**Do not open a public issue.** Instead, email the maintainers
directly or use GitHub's private vulnerability reporting feature:

1. Go to the repository's **Security** tab.
2. Click **Report a vulnerability**.
3. Provide a description of the vulnerability, steps to reproduce,
   and any relevant context.

We will acknowledge receipt within 48 hours and aim to provide a fix
or mitigation within 7 days for critical issues.

## Supported Versions

Bijou provides security fixes for the latest stable release line published
to npm. That is 7.2.x until 8.0.0 is published; 8.0.0 is prepared on `main`
and available only as prereleases under the `next` dist-tag.

| Version | Supported |
|---------|-----------|
| 7.2.x   | Yes       |
| < 7.2   | No        |

## Scope

This policy covers the following packages:

- `@flyingrobots/bijou`
- `@flyingrobots/bijou-node`
- `@flyingrobots/bijou-mcp`
- `@flyingrobots/bijou-tui`
- `@flyingrobots/bijou-tui-app`
- `@flyingrobots/bijou-i18n`
- `@flyingrobots/bijou-i18n-tools`
- `@flyingrobots/bijou-i18n-tools-node`
- `@flyingrobots/bijou-i18n-tools-xlsx`
- `create-bijou-tui-app`

`@flyingrobots/bijou-web` is a workspace package that is not published to npm.

## Dependencies

Bijou's core package (`@flyingrobots/bijou`) has zero runtime
dependencies. The Node.js adapter and tooling packages have minimal
dependencies. CI does not run `npm audit`. Instead, a test in the sealed suite
(`tests/cycles/WF-166/dependency-security-closeout.test.ts`) holds packages with
known advisories at or above their patched versions.
