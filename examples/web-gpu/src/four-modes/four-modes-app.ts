import { createSurface, paintLayoutNode, resolveSafeCtx, setDefaultContext, type BijouContext, type Surface } from '@flyingrobots/bijou';
import { isKeyMsg, isMouseMsg, isResizeMsg, type App, type Cmd } from '@flyingrobots/bijou-tui';
import type { ShowcaseApp, ShowcaseBuild } from '../apps.js';
import { tagged, type InnerMsg } from './four-modes-cmds.js';
import { BADGE, hit, plain, quadrants, sameCells, textOf, write } from './four-modes-layout.js';

interface LoadedMsg { readonly type: 'four-modes:loaded'; readonly target: number; readonly build: ShowcaseBuild }
type Msg = InnerMsg | LoadedMsg;

/** A pane's runtime size, which a resize updates, so an app reading `ctx.runtime` sees its quadrant. */
interface PaneRuntime { columns: number; rows: number }
interface Pane { readonly ctx: BijouContext; readonly runtime: PaneRuntime; readonly app: App<unknown, unknown>; readonly model: unknown }

/** What the last view saw, for the browser suite: whether all four panes matched, and each pane's text. */
export interface Seen { same: boolean | null; texts: string[] }

export interface FourModesModel {
  readonly target: string;
  readonly title: string;
  /** Bumped by a target switch, so a late message from the previous target's apps is dropped. */
  readonly generation: number;
  readonly columns: number;
  readonly rows: number;
  readonly panes: readonly Pane[];
  readonly seen: Seen;
}

const TITLE_FG = [230, 232, 240] as const;
const TITLE_BG = [24, 26, 36] as const;

/** Build `target` once per mode, each with a context in that mode and its quadrant's size. */
function panes(outer: BijouContext, build: ShowcaseBuild, columns: number, rows: number, generation: number): [Pane[], Cmd<Msg>[]] {
  const cmds: Cmd<Msg>[] = [];
  const built = quadrants(columns, rows).map((quadrant, index): Pane => {
    const runtime: PaneRuntime = { columns: quadrant.body.width, rows: quadrant.body.height };
    const base = outer.runtime;
    const ctx: BijouContext = {
      ...outer, mode: quadrant.mode,
      runtime: { env: (key) => base.env(key), stdoutIsTTY: base.stdoutIsTTY, stdinIsTTY: base.stdinIsTTY, refreshRate: base.refreshRate, get columns() { return runtime.columns; }, get rows() { return runtime.rows; } },
    };
    const app = build.build(ctx);
    const [model, init] = app.init();
    cmds.push(...tagged(init, generation, index));
    return { ctx, runtime, app, model };
  });
  return [built, cmds];
}

/**
 * One pane's view as a Surface, drawn with the pane's context as the default, for apps that call Components
 * without one. The default is restored after; with none set before, the demo's own context becomes it.
 */
function paint(pane: Pane, width: number, height: number, outer: BijouContext): Surface {
  const previous = resolveSafeCtx() ?? outer;
  setDefaultContext(pane.ctx);
  try {
    const output = pane.app.view(pane.model);
    if ('cells' in output) return output;
    const surface = createSurface(width, height);
    paintLayoutNode(surface, output);
    return surface;
  } finally {
    setDefaultContext(previous);
  }
}

/**
 * Show `targets[start]` four times, once per output mode, in a 2×2 grid driven by the same keys. F8 and
 * Shift+F8 switch to the next or previous target. Every pane runs live; a real `static`, `pipe` or
 * `accessible` run draws its first frame once and exits.
 */
export function createFourModesApp(outer: BijouContext, targets: readonly ShowcaseApp[], start: number, startBuild: ShowcaseBuild): App<FourModesModel, Msg> {
  const columns = outer.runtime.columns;
  const rows = outer.runtime.rows;
  const make = (target: number, build: ShowcaseBuild, generation: number, size: { columns: number; rows: number }): [FourModesModel, Cmd<Msg>[]] => {
    const entry = targets[target];
    const [built, cmds] = panes(outer, build, size.columns, size.rows, generation);
    return [{ target: entry?.id ?? '', title: entry?.title ?? '', generation, ...size, panes: built, seen: { same: null, texts: [] } }, cmds];
  };
  const step = (model: FourModesModel, by: number): Cmd<Msg> => {
    const index = (targets.findIndex((entry) => entry.id === model.target) + by + targets.length) % targets.length;
    const entry = targets[index];
    return async () => (entry === undefined ? undefined : { type: 'four-modes:loaded', target: index, build: await entry.load() });
  };
  const toAll = (model: FourModesModel, msg: (index: number) => unknown): [FourModesModel, Cmd<Msg>[]] => {
    const cmds: Cmd<Msg>[] = [];
    const next = model.panes.map((pane, index) => {
      const [paneModel, out] = pane.app.update(msg(index), pane.model);
      cmds.push(...tagged(out, model.generation, index));
      return { ...pane, model: paneModel };
    });
    return [{ ...model, panes: next }, cmds];
  };
  return {
    init: () => make(start, startBuild, 0, { columns, rows }),
    update(msg, model) {
      if (msg.type === 'four-modes:loaded') return make(msg.target, msg.build, model.generation + 1, { columns: model.columns, rows: model.rows });
      if (msg.type === 'four-modes:inner') {
        const pane = model.panes[msg.index];
        if (msg.generation !== model.generation || pane === undefined) return [model, []];
        const [paneModel, out] = pane.app.update(msg.msg, pane.model);
        return [{ ...model, panes: model.panes.map((each, index) => (index === msg.index ? { ...each, model: paneModel } : each)) }, tagged(out, model.generation, msg.index)];
      }
      if (isKeyMsg(msg) && msg.key === 'f8' && !msg.ctrl && !msg.alt) return [model, [step(model, msg.shift ? -1 : 1)]];
      if (isResizeMsg(msg)) {
        const sized = { ...model, columns: msg.columns, rows: msg.rows };
        const bodies = quadrants(msg.columns, msg.rows).map((quadrant) => quadrant.body);
        bodies.forEach((body, index) => { const pane = model.panes[index]; if (pane !== undefined) { pane.runtime.columns = body.width; pane.runtime.rows = body.height; } });
        return toAll(sized, (index) => ({ type: 'resize', columns: bodies[index]?.width ?? 1, rows: bodies[index]?.height ?? 1 }));
      }
      if (isMouseMsg(msg)) {
        // Only the pane under the pointer gets it, in that pane's own cells.
        const at = hit(model.columns, model.rows, msg.col, msg.row);
        const pane = at === null ? undefined : model.panes[at.index];
        if (at === null || pane === undefined) return [model, []];
        const [paneModel, out] = pane.app.update({ ...msg, col: at.col, row: at.row }, pane.model);
        return [{ ...model, panes: model.panes.map((each, index) => (index === at.index ? { ...each, model: paneModel } : each)) }, tagged(out, model.generation, at.index)];
      }
      return toAll(model, () => msg);
    },
    view(model) {
      const surface = createSurface(model.columns, model.rows);
      write(surface, 0, 0, model.columns, ` Four modes · ${model.title} · F8 next app · Shift+F8 previous `.padEnd(model.columns), TITLE_FG, TITLE_BG);
      const raw: Surface[] = [];
      quadrants(model.columns, model.rows).forEach((quadrant, index) => {
        const pane = model.panes[index];
        if (pane === undefined) return;
        const drawn = paint(pane, quadrant.body.width, quadrant.body.height, outer);
        raw.push(drawn);
        write(surface, quadrant.badge.x, quadrant.badge.y, quadrant.badge.width, ` ${quadrant.mode} `.padEnd(quadrant.badge.width), [10, 10, 16], BADGE[quadrant.mode]);
        const shown = quadrant.mode === 'pipe' || quadrant.mode === 'accessible' ? plain(drawn) : drawn;
        surface.blit(shown, quadrant.body.x, quadrant.body.y, 0, 0, quadrant.body.width, quadrant.body.height);
      });
      const first = raw[0];
      const same = first !== undefined && raw.length === 4 && raw.every((each) => sameCells(each, first));
      model.seen.same = same;
      model.seen.texts = raw.map(textOf);
      const note = same
        ? ` ${model.title} looks the same in every mode: nothing it draws here depends on the output mode. `
        : ' Every pane runs live here; a real static, pipe or accessible run draws its first frame once and exits. ';
      write(surface, 0, model.rows - 1, model.columns, note.padEnd(model.columns), TITLE_FG, TITLE_BG);
      return surface;
    },
  };
}
