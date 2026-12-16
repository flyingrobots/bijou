/**
 * Shared Bijou context for MCP tool rendering.
 *
 * Defaults to an interactive `createTestContext` to get Unicode
 * box-drawing layout. The default `plainStyle()` adds no styling escapes.
 * Components that generate terminal controls independently, such as hyperlinks,
 * must explicitly select their plain-text fallback for chat, Markdown and logs.
 */

import { createTestContext } from '@flyingrobots/bijou/adapters/test';
import type { BijouContext, OutputMode } from '@flyingrobots/bijou';

export function mcpContext(columns = 80, mode: OutputMode = 'interactive'): BijouContext {
  return createTestContext({
    mode,
    runtime: { columns },
  });
}
