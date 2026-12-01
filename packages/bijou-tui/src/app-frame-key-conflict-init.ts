import type { Cmd } from './types.js';
import type { FramePage } from './app-frame-page-contract.js';
import type { FramedAppMsg } from './app-frame-types.js';
import { wrapFrameMsg } from './app-frame-types.js';
import type { KeyMap } from './keybindings.js';
import type { FrameAction } from './app-frame-action-types.js';
import {
  describeKeyBindingConflict,
  findKeyBindingConflicts,
  type KeyBindingSource,
} from './keybindings-conflicts.js';

export interface FrameKeyConflictInitDependencies<PageModel, Msg> {
  readonly pages: readonly FramePage<PageModel, Msg>[];
  readonly frameKeys: KeyMap<FrameAction>;
  readonly keyPriority: 'frame-first' | 'page-first';
  readonly now: () => number;
}

/** Startup conflict warnings, and the pages whose frame collision they already report. */
export interface FrameKeyConflictInitResult<Msg> {
  readonly commands: readonly Cmd<FramedAppMsg<Msg>>[];
  readonly reportedFrameCollisionPageIds: readonly string[];
}

/**
 * Report key combos claimed twice, once per frame start, as runtime-issue
 * warnings. Under `frame-first` each page is checked against the frame and
 * against itself; under `page-first` a page overriding a frame key is a chosen
 * override, so only duplicates inside one page are reported. Two different
 * pages may reuse a key because only one page is active at a time. Sources are
 * ordered as routing checks them, so each message names the real winner.
 */
export function frameKeyConflictInitCommands<PageModel, Msg>(
  dependencies: FrameKeyConflictInitDependencies<PageModel, Msg>,
): FrameKeyConflictInitResult<Msg> {
  const { frameKeys, keyPriority, now, pages } = dependencies;
  const frame: KeyBindingSource = { source: 'frame', bindings: frameKeys.bindings() };
  const messages: string[] = [];
  const reportedFrameCollisionPageIds = new Set<string>();
  for (const { id, keyMap } of pages) {
    if (keyMap == null) continue;
    const page: KeyBindingSource = { source: `page "${id}"`, bindings: keyMap.bindings() };
    const sources = keyPriority === 'page-first' ? [page] : [frame, page];
    for (const conflict of findKeyBindingConflicts(sources)) {
      if (!conflict.claims.some((claim) => claim.source === page.source)) continue;
      messages.push(describeKeyBindingConflict(conflict));
      if (conflict.claims.some((claim) => claim.source === frame.source)) {
        reportedFrameCollisionPageIds.add(id);
      }
    }
  }
  const commands = messages.map((message): Cmd<FramedAppMsg<Msg>> => () =>
    wrapFrameMsg({
      type: 'runtime-issue',
      issue: { level: 'warning', source: 'runtime', message, atMs: now() },
    }),
  );
  return { commands, reportedFrameCollisionPageIds: [...reportedFrameCollisionPageIds] };
}
