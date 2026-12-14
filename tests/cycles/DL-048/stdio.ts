import { dirname, resolve } from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { CallToolResultSchema, type CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { expect } from 'vitest';

const workspaceBin = resolve(import.meta.dirname, '../../../packages/bijou-mcp/bin/bijou-mcp.js');
const options = { timeout: 10_000 };

/** Drive the same public entry point in the workspace and the isolated consumer. */
export class MermaidSession {
  readonly client = new Client({ name: 'bijou-mermaid-test', version: '1.0.0' });
  private readonly transport: StdioClientTransport;

  constructor(bin = workspaceBin, flags: string[] = []) {
    this.transport = new StdioClientTransport({
      command: process.execPath,
      args: ['--max-old-space-size=192', '--no-global-search-paths', ...flags, bin],
      cwd: dirname(bin),
      env: { NODE_DISABLE_COMPILE_CACHE: '1' },
      maxBufferSize: 1_048_576,
    });
  }

  async start(): Promise<void> {
    await this.client.connect(this.transport, options);
  }

  async close(): Promise<void> {
    try {
      await this.client.close();
    } finally {
      await this.transport.close();
    }
  }

  async call(args: Record<string, unknown>, name = 'bijou_mermaid'): Promise<CallToolResult> {
    const result = await this.client.callTool({ name, arguments: args }, CallToolResultSchema, options);
    // The SDK also reports an unregistered tool as isError. It must never satisfy a rejection test.
    const response = CallToolResultSchema.parse(result);
    const first = response.content[0];
    if (response.isError && first?.type === 'text') {
      expect(first.text).not.toContain(`Tool ${name} not found`);
    }
    return response;
  }
}
