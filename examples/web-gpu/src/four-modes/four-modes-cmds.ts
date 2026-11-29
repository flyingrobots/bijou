import { QUIT, type Cmd } from '@flyingrobots/bijou-tui';

/** A message from one pane's app, tagged with its pane and the target generation that made it. */
export interface InnerMsg { readonly type: 'four-modes:inner'; readonly generation: number; readonly index: number; readonly msg: unknown }

/** What a tagged command may resolve to: a tagged message, a cleanup handle, the quit signal, or nothing. */
type TaggedResult = Awaited<ReturnType<Cmd<InnerMsg>>>;

const inner = (generation: number, index: number, msg: unknown): InnerMsg => ({ type: 'four-modes:inner', generation, index, msg });

/** A command's cleanup handle, quit signal or empty result, which pass through unchanged; anything else is a message. */
function passesThrough(result: unknown): result is Exclude<TaggedResult, InnerMsg> {
  return result === undefined || result === QUIT || typeof result === 'function'
    || (typeof result === 'object' && result !== null && 'dispose' in result && typeof result.dispose === 'function');
}

/**
 * Wrap one pane's commands so every message they emit or return comes back tagged with that pane: a tick
 * one pane asked for goes to that pane only, not to all four.
 */
export function tagged(cmds: readonly Cmd<unknown>[], generation: number, index: number): Cmd<InnerMsg>[] {
  return cmds.map((cmd): Cmd<InnerMsg> => async (emit, caps) => {
    const result: unknown = await cmd((msg) => { emit(inner(generation, index, msg)); }, caps);
    return passesThrough(result) ? result : inner(generation, index, result);
  });
}
