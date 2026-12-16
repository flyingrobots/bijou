import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { basename, dirname, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { localPathViolations } from './no-local-path-policy.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const BINARY_EXTENSIONS = new Set([
  '.gif',
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.ico',
  '.pdf',
  '.zip',
  '.xlsx',
  '.woff',
  '.woff2',
  '.ttf',
]);

// The retained source corpus preserves original record bytes. Exact hashes prevent
// these exceptions from admitting new machine-specific content or mutable code.
const FROZEN_EVIDENCE = new Map([
  ['docs/book/source-corpus.json', '7278ff30ddeb8ffcae5db9c4ebf1c3cf6eedba50a41974d58b712ddaf359bf4a'],
]);

function listTrackedFiles(): string[] {
  return execFileSync('git', ['ls-files', '-z'], { cwd: ROOT, encoding: 'utf8' })
    .split('\0')
    .filter(Boolean);
}

function isBinaryLike(pathname: string, contents: Buffer): boolean {
  if (BINARY_EXTENSIONS.has(extname(pathname).toLowerCase())) {
    return true;
  }
  return contents.includes(0);
}

function isScannedFile(pathname: string): boolean {
  const name = basename(pathname);
  if (name === 'package-lock.json') {
    return true;
  }
  if (name.startsWith('.')) {
    return name === '.gitignore' || name === '.ignore' || name === '.npmrc';
  }
  return true;
}

describe('repo hygiene', () => {
  it('does not commit local absolute filesystem paths into tracked source or docs files', () => {
    const violations: string[] = [];

    for (const relativePath of listTrackedFiles()) {
      if (!isScannedFile(relativePath)) {
        continue;
      }

      const absolutePath = resolve(ROOT, relativePath);
      if (!existsSync(absolutePath)) {
        continue;
      }
      const buffer = readFileSync(absolutePath);
      const preservedHash = FROZEN_EVIDENCE.get(relativePath);
      if (preservedHash !== undefined) {
        expect(createHash('sha256').update(buffer).digest('hex'), relativePath)
          .toBe(preservedHash);
        continue;
      }
      if (isBinaryLike(relativePath, buffer)) {
        continue;
      }

      const text = buffer.toString('utf8');
      violations.push(...localPathViolations(relativePath, text)
        .map((path) => `${relativePath}: contains local absolute path: ${path}`));
    }

    expect(violations, violations.join('\n')).toEqual([]);
  });
});
