import { sanitizeTerminalText } from '@flyingrobots/bijou';
import { MERMAID_KINDS, MERMAID_LIMITS, renderMermaidDiagram } from '@flyingrobots/bijou-mermaid';
import { z } from 'zod';
import { mcpContext } from '../context.js';
import { buildStructuredToolResult, stripOutputMode, withOutputMode, withStructuredToolOutput } from '../output.js';
import type { ToolRegistration } from '../types.js';

const inputShape = {
  source: z.string().min(1).max(MERMAID_LIMITS.sourceUnits)
    .describe('Mermaid diagram source, up to 50,000 UTF-16 code units.'),
  kind: z.enum(['auto', ...MERMAID_KINDS] as const).optional()
    .describe('Detect the header by default, or require a matching diagram kind.'),
  mode: z.enum(['interactive', 'static', 'pipe', 'accessible']).optional()
    .describe('Bijou output mode. Defaults to interactive. Use accessible for a semantic text description.'),
  terminalWidth: z.number().int().min(MERMAID_LIMITS.minWidth).max(MERMAID_LIMITS.maxWidth).optional()
    .describe('Maximum width in terminal columns (20 to 240, default 80).'),
};
const schema = z.object(withOutputMode(inputShape));

export const mermaidTool: ToolRegistration = withStructuredToolOutput({
  name: 'bijou_mermaid',
  description: 'Render a Mermaid diagram or chart as plain Unicode or accessible text. Supports 33 diagram kinds.',
  inputSchema: inputShape,
  handler: (args) => {
    try {
      const input = schema.parse(args);
      const { source, kind = 'auto', mode = 'interactive', terminalWidth = MERMAID_LIMITS.defaultWidth } = input;
      const diagram = renderMermaidDiagram(source, { kind, width: terminalWidth, ctx: mcpContext(terminalWidth, mode) });
      return buildStructuredToolResult(diagram.text, {
        ...stripOutputMode(input),
        kind: diagram.kind, mode, width: diagram.width, height: diagram.height,
      }, input.output);
    } catch (error) {
      const detail = error instanceof Error ? sanitizeTerminalText(error.message).slice(0, 500) : 'Invalid diagram.';
      return { isError: true, content: [{ type: 'text', text: `Mermaid rendering failed. ${detail}` }] };
    }
  },
});
