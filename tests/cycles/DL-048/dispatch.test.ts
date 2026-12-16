import { createTestContext } from '@flyingrobots/bijou/adapters/test';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { DEMOS_A } from '../../../packages/bijou-mermaid/examples/demo-samples-a.js';
import { DEMOS_B } from '../../../packages/bijou-mermaid/examples/demo-samples-b.js';
import { MermaidSession } from './stdio.js';

const kinds = [
  'flowchart', 'sequence', 'state', 'class', 'er', 'gantt', 'pie', 'quadrant',
  'xychart', 'treemap', 'sankey', 'radar', 'venn', 'timeline', 'journey', 'gitGraph',
  'mindmap', 'treeView', 'kanban', 'packet', 'railroad', 'ishikawa', 'info', 'block',
  'architecture', 'c4', 'requirement', 'agentflow', 'usecase', 'eventModeling',
  'swimlane', 'wardley', 'cynefin',
];

const examples = [...DEMOS_A, ...DEMOS_B];
const diagrams = kinds.map((kind) => {
  const demo = examples.find(({ name }) => name.toLowerCase() === kind.toLowerCase());
  if (!demo) throw new Error(`Missing Mermaid example for ${kind}`);
  // The demo passes a flowchart to a named renderer. Auto detection needs the native header.
  const source = kind === 'swimlane' ? demo.source.replace(/^flowchart/u, 'swimlane-beta') : demo.source;
  return { kind, source, render: demo.render };
});

describe('Mermaid discovery and dispatch over stdio', () => {
  const server = new MermaidSession();
  beforeAll(() => server.start());
  afterAll(() => server.close());

  it('advertises the DL-048 schema and structured results', async () => {
    const { tools } = await server.client.listTools(undefined, { timeout: 5_000 });
    const matches = tools.filter(({ name }) => name === 'bijou_mermaid');
    expect(matches).toHaveLength(1);
    const tool = matches[0];
    expect(tool).toHaveProperty('inputSchema.required', ['source']);
    expect(tool).toHaveProperty('inputSchema.properties.source.minLength', 1);
    expect(tool).toHaveProperty('inputSchema.properties.source.maxLength', 50_000);
    expect(tool).toHaveProperty('inputSchema.properties.kind.enum', expect.arrayContaining(['auto', ...kinds]));
    expect(tool).toHaveProperty('inputSchema.properties.mode.enum', expect.arrayContaining([
      'interactive', 'static', 'pipe', 'accessible',
    ]));
    expect(tool).toHaveProperty('inputSchema.properties.output.enum', expect.arrayContaining(['text', 'both', 'data']));
    expect(tool).toHaveProperty('inputSchema.properties.terminalWidth', expect.objectContaining({
      type: 'integer', minimum: 20, maximum: 240,
    }));
    expect(tool).toHaveProperty('outputSchema.required', expect.arrayContaining(['output', 'data']));
  });

  it('makes the registered tool discoverable through bijou_docs', async () => {
    const result = await server.call({ query: 'mermaid', output: 'data' }, 'bijou_docs');
    expect(result.structuredContent).toHaveProperty('data.entries.0', expect.objectContaining({
      tool: 'bijou_mermaid', mcpExposed: true,
      exampleOutput: 'Nodes:\n- Pack\n- Run\nEdges:\n- Pack -> Run',
    }));
  });

  it.each(diagrams.flatMap(({ kind, source, render }) => [
    { kind, source, render, selection: 'auto' },
    { kind, source, render, selection: kind },
  ]))('renders $kind with kind=$selection', async ({ kind, source, render, selection }) => {
    // Use the existing named renderer as the oracle, independently of the new dispatcher.
    const ctx = createTestContext({ mode: 'accessible', runtime: { columns: 240 } });
    const { text, surface } = render(ctx);
    expect(text.trim().length).toBeGreaterThan(0);
    expect(text).not.toMatch(/[\u2500-\u257f\u2800-\u28ff]/u);
    const result = await server.call({ kind: selection, source, mode: 'accessible', terminalWidth: 240 });
    expect(result.isError).not.toBe(true);
    expect(result.content).toEqual([{ type: 'text', text }]);
    expect(result.structuredContent).toEqual({
      output: 'text', rendered: text,
      data: { kind, mode: 'accessible', width: surface.width, height: surface.height, source, terminalWidth: 240 },
    });
  });

  it('detects the first header after frontmatter, blanks and comments while retaining the input', async () => {
    const source = '---\ntitle: Example\n---\n\n%% flowchart LR\n\nsequenceDiagram\nA->>B: hello';
    const result = await server.call({ source, mode: 'accessible' });
    expect(result.structuredContent).toMatchObject({ data: { kind: 'sequence', source } });
    expect(result.content[0]).toHaveProperty('text', expect.stringContaining('A -> B: hello'));
  });
});
