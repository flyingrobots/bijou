import { existsSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { z } from 'zod';
import { PackedConsumer } from './packed-consumer.js';
import { MermaidSession } from './stdio.js';

const dependencies = z.record(z.string(), z.string()).default({});
const manifest = z.object({
  dependencies, peerDependencies: dependencies, optionalDependencies: dependencies,
  private: z.boolean().optional(), license: z.string(),
});

function readPackage(dir: string) {
  const raw: unknown = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
  return manifest.parse(raw);
}

function notices(dir: string): string {
  return readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((file) => file.isFile() && /licen[cs]e|notice|attribution|third.party/iu.test(file.name))
    .map((file) => readFileSync(join(file.parentPath, file.name), 'utf8'))
    .join('\n').replace(/\s+/gu, ' ');
}

describe('Option A packed MCP consumer', () => {
  let consumer: PackedConsumer;
  beforeAll(() => {
    consumer = new PackedConsumer();
    consumer.install();
  }, 120_000);
  afterAll(() => {
    consumer.dispose();
  });

  it('keeps Mermaid private and ships no private or non-registry runtime dependencies', () => {
    const mermaid = readPackage(resolve(import.meta.dirname, '../../../packages/bijou-mermaid'));
    expect(mermaid.private).toBe(true);
    const pkg = readPackage(consumer.mcp);
    expect(pkg.private).not.toBe(true);
    expect(pkg.license).toBe('Apache-2.0');
    for (const section of [pkg.dependencies, pkg.peerDependencies, pkg.optionalDependencies]) {
      expect(Object.keys(section)).not.toContain('@flyingrobots/bijou-mermaid');
      expect(Object.keys(section)).not.toContain('pele');
      expect(Object.values(section).join(' ')).not.toMatch(/[:/]|\.tgz\b/u);
    }
    expect(existsSync(join(consumer.modules, '@flyingrobots/bijou-mermaid'))).toBe(false);
    expect(existsSync(join(consumer.modules, 'pele'))).toBe(false);
  });

  it('isolates the installed runtime from all workspace links', () => {
    const root = realpathSync(consumer.modules) + sep;
    const links = readdirSync(consumer.modules, { withFileTypes: true, recursive: true })
      .filter((entry) => entry.isSymbolicLink());
    const external = links.filter((entry) => !realpathSync(join(entry.parentPath, entry.name)).startsWith(root));
    expect(external.map((entry) => entry.name)).toEqual([]);
  });

  it('includes the Apache license and MIT notices for both bundled packages', () => {
    expect(readFileSync(join(consumer.mcp, 'LICENSE'), 'utf8')).toContain('Apache License');
    const text = notices(consumer.mcp);
    expect({
      mermaid: text.includes('@flyingrobots/bijou-mermaid'),
      pele: /\bpele\b/iu.test(text) && /copyright[^.]{0,80}kepano/iu.test(text),
      mit: /\bMIT\b/u.test(text),
      grant: text.includes('Permission is hereby granted, free of charge')
        && text.includes('The above copyright notice and this permission notice shall be included'),
      disclaimer: text.includes('THE SOFTWARE IS PROVIDED "AS IS"'),
    }).toEqual({ mermaid: true, pele: true, mit: true, grant: true, disclaimer: true });
  });

  it('runs the installed bin and renders a diagram through the bundled Pele parser', async () => {
    const bin = realpathSync(join(consumer.modules, '.bin/bijou-mcp'));
    expect(bin.startsWith(realpathSync(consumer.mcp) + sep)).toBe(true);
    expect(realpathSync(consumer.mcp)).toBe(join(realpathSync(consumer.root), 'node_modules/@flyingrobots/bijou-mcp'));
    const server = new MermaidSession(bin);
    try {
      await server.start();
      const result = await server.call({ source: 'flowchart LR\nPack --> Run', mode: 'accessible', output: 'both' });
      expect(result.content[0]).toHaveProperty('text', expect.stringContaining('Pack -> Run'));
      expect(result.structuredContent).toMatchObject({ output: 'both', data: { kind: 'flowchart' } });
    } finally {
      await server.close();
    }
  });
});
