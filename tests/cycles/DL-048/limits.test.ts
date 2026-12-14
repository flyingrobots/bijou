import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { MermaidSession } from './stdio.js';

const flow = 'flowchart LR\nA --> B';
const guard = new URL('./limit-allocations.mjs', import.meta.url).href;

// Keep the parser input constant. An astral character occupies two UTF-16 code units.
const prefix = flow + '\n%% ';
const atLimit = prefix.padEnd(49_998, 'x') + '🚀';

function mindmap(shortChildren: number, lastLength: number): string {
  return 'mindmap\n  Root\n' + '    x\n'.repeat(shortChildren) + '    ' + 'y'.repeat(lastLength);
}

async function expectError(server: MermaidSession, input: Record<string, unknown>, reason = /\S/u): Promise<void> {
  const result = await server.call(input);
  expect(result.isError).toBe(true);
  expect(result.content[0]).toHaveProperty('type', 'text');
  expect(result.content[0]).toHaveProperty('text', expect.stringMatching(reason));
  expect(result.structuredContent).toBeUndefined();
}

describe('Mermaid limits and errors over stdio', () => {
  const server = new MermaidSession(undefined, ['--import', guard]);
  beforeAll(() => server.start());
  afterAll(() => server.close());

  it.each([19, 20.5, 241])('rejects terminalWidth=%s', async (terminalWidth) => {
    await expectError(server, { source: flow, terminalWidth }, /width/iu);
  });

  it.each([
    { name: 'missing source', input: {} },
    { name: 'empty source', input: { source: '' } },
    { name: 'comment-only source', input: { source: '\n%% sequenceDiagram\n' } },
    { name: 'unknown header', input: { source: 'unrecognized\nflowchart LR\nA --> B' } },
    { name: 'unknown explicit kind', input: { source: flow, kind: 'graphviz' } },
    { name: 'unknown mode', input: { source: flow, mode: 'ansi' } },
    { name: 'unknown output', input: { source: flow, output: 'json' } },
    { name: 'sequence as flowchart', input: { source: 'sequenceDiagram\nA->>B: hi', kind: 'flowchart' } },
    // These two kinds use the same parser, so a successful parse cannot prove a matching header.
    { name: 'swimlane as flowchart', input: { source: 'swimlane-beta LR\nA --> B', kind: 'flowchart' } },
    { name: 'flowchart as info', input: { source: flow, kind: 'info', output: 'data' } },
    { name: 'XY chart as pie', input: { source: 'xychart-beta\n  bar [1, 2]', kind: 'pie' } },
  ])('rejects $name as a tool error', async ({ input }) => {
    await expectError(server, input);
  });

  it('survives a parser error and handles the next request on the same connection', async () => {
    await expectError(server, { source: 'flowchart LR\nA[unfinished', output: 'both' });
    const result = await server.call({ source: flow, mode: 'accessible' });
    expect(result.content[0]).toHaveProperty('text', expect.stringContaining('A -> B'));
    expect(result.isError).not.toBe(true);
  });

  it('accepts exactly 50,000 UTF-16 code units', async () => {
    expect(atLimit.length).toBe(50_000);
    const result = await server.call({ source: atLimit, mode: 'accessible' });
    expect(result.content[0]).toHaveProperty('text', expect.stringContaining('A -> B'));
    expect(result.structuredContent).toHaveProperty('data.source', atLimit);
  });

  it('rejects 50,001 units even when they encode only 50,000 code points', async () => {
    await expectError(server, { source: atLimit + 'x' }, /source|50[,_ ]?000/iu);
  });

  // Accessible output preserves parallel edges and avoids laying out hundreds of nodes.
  it.each(['flowchart LR', 'stateDiagram-v2', 'agentflow-beta LR'])(
    'accepts exactly 500 edges in %s',
    async (header) => {
      const source = header + '\n  A --> B'.repeat(500);
      const result = await server.call({ source, mode: 'accessible' });
      expect(result.isError).not.toBe(true);
      const block = result.content[0];
      expect(block?.type === 'text' && block.text.match(/^- A -[->] B$/gmu)).toHaveLength(500);
    },
  );

  it.each(['flowchart LR', 'stateDiagram-v2', 'agentflow-beta LR'])(
    'rejects the 501st edge in %s before accessible lowering',
    async (header) => {
      const source = header + '\n  A --> B'.repeat(501);
      await expectError(server, { source, mode: 'accessible' }, /edge|500/iu);
    },
  );

  it('counts Git parent links, excluding the initial commit', async () => {
    const commits = Array.from({ length: 501 }, (_, i) => `  commit id: "c${String(i)}"`);
    const source = 'gitGraph\n' + commits.join('\n');
    const result = await server.call({ source, mode: 'accessible' });
    expect(result.isError).not.toBe(true);
    await expectError(server, { source: source + '\n  commit id: "extra"', mode: 'accessible' }, /edge|500/iu);
  });

  it('counts expanded edges even with fewer than 500 arrows', async () => {
    const source = 'flowchart LR' + '\n  A & B --> C'.repeat(250) + '\n  A --> C';
    await expectError(server, { source, mode: 'accessible' }, /edge|500/iu);
  });

  it('enforces the graph cap for default rendering with data-only output', async () => {
    const source = 'flowchart LR' + '\n  A --> B'.repeat(501);
    await expectError(server, { source, output: 'data' }, /edge|500/iu);
  });
});

describe('Mermaid Surface allocation limits', () => {
  let server: MermaidSession;
  beforeEach(async () => {
    server = new MermaidSession(undefined, ['--import', guard]);
    await server.start();
  });
  afterEach(() => server.close());

  it('allows a mindmap of exactly 250,000 cells', async () => {
    // The renderer adds nine columns to the longest child and three rows to the child count.
    const result = await server.call({ source: mindmap(2_496, 91), terminalWidth: 100, output: 'data' });
    expect(result.structuredContent).toMatchObject({ data: { kind: 'mindmap', width: 100, height: 2_500 } });
  });

  it('rejects an extra row before allocating a 100 by 2,501 Surface', async () => {
    await expectError(server, { source: mindmap(2_497, 91), terminalWidth: 100 }, /cell|surface|250[,_ ]?000/iu);
  });

  it('rejects the DL-048 mindmap before allocating its content-sized Surface', async () => {
    const source = mindmap(3_999, 25_900);
    expect(source.length).toBeLessThan(50_000);
    await expectError(server, { source }, /cell|surface|250[,_ ]?000/iu);
    const result = await server.call({ source: 'mindmap\n  Root\n    Leaf' });
    expect(result.content[0]).toHaveProperty('text', expect.stringContaining('Leaf'));
  });
});
