import { createSurface, graphemeWidth, type Surface } from '@flyingrobots/bijou';

export function makeSurface(w: number, h: number): Surface {
  return createSurface(Math.max(1, w), Math.max(1, h));
}

export function writeSurfaceText(
  surface: Surface,
  x: number,
  y: number,
  text: string,
  fg?: string,
  bg?: string,
  modifiers?: readonly ('bold' | 'dim' | 'italic' | 'underline')[],
): void {
  let col = Math.round(x);
  const row = Math.round(y);
  if (row < 0 || row >= surface.height) return;
  for (const ch of text) {
    const w = Math.max(1, graphemeWidth(ch));
    if (col >= 0 && col < surface.width) {
      surface.set(col, row, {
        char: ch,
        fg,
        bg,
        modifiers: modifiers ? [...modifiers] : undefined,
      });
    }
    col += w;
  }
}

export function drawSurfaceBox(
  surface: Surface,
  x: number,
  y: number,
  w: number,
  h: number,
  opts: {
    rounded?: boolean;
    dashed?: boolean;
    fg?: string;
    bg?: string;
  } = {},
): void {
  const x0 = Math.round(x);
  const y0 = Math.round(y);
  const x1 = x0 + Math.max(2, Math.round(w)) - 1;
  const y1 = y0 + Math.max(2, Math.round(h)) - 1;

  const tl = opts.rounded ? '╭' : '┌';
  const tr = opts.rounded ? '╮' : '┐';
  const bl = opts.rounded ? '╰' : '└';
  const br = opts.rounded ? '╯' : '┘';
  const horiz = opts.dashed ? '┄' : '─';
  const vert = opts.dashed ? '┆' : '│';

  for (let r = y0; r <= y1; r++) {
    for (let c = x0; c <= x1; c++) {
      if (r === y0 && c === x0) surface.set(c, r, { char: tl, fg: opts.fg, bg: opts.bg });
      else if (r === y0 && c === x1) surface.set(c, r, { char: tr, fg: opts.fg, bg: opts.bg });
      else if (r === y1 && c === x0) surface.set(c, r, { char: bl, fg: opts.fg, bg: opts.bg });
      else if (r === y1 && c === x1) surface.set(c, r, { char: br, fg: opts.fg, bg: opts.bg });
      else if (r === y0 || r === y1) surface.set(c, r, { char: horiz, fg: opts.fg, bg: opts.bg });
      else if (c === x0 || c === x1) surface.set(c, r, { char: vert, fg: opts.fg, bg: opts.bg });
      else surface.set(c, r, { char: ' ', bg: opts.bg });
    }
  }
}
