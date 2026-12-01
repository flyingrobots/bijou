const ESCAPE = String.fromCharCode(0x1b);
const CSI_MOD_KEY_RE = new RegExp(`^${ESCAPE}\\[1;(\\d+)([ABCDHFPQRS])$`, 'u');

const CSI_MOD_KEY_MAP: Readonly<Record<string, string>> = {
  'A': 'up', 'B': 'down', 'C': 'right', 'D': 'left', 'H': 'home', 'F': 'end',
  'P': 'f1', 'Q': 'f2', 'R': 'f3', 'S': 'f4',
};

/** A key name with the modifiers decoded from an xterm modifier parameter. */
export interface ModifiedKey {
  readonly key: string;
  readonly ctrl: boolean;
  readonly alt: boolean;
  readonly shift: boolean;
}

/** Decode an xterm modifier parameter (`1 + bits`) into `[shift, alt, ctrl]`. */
export function decodeModifier(modifier: number): [boolean, boolean, boolean] {
  if (Number.isNaN(modifier) || modifier <= 1) return [false, false, false];
  const bits = modifier - 1;
  return [(bits & 1) !== 0, (bits & 2) !== 0, (bits & 4) !== 0];
}

/**
 * Parse the `CSI 1;modifier X` form terminals send for modified arrows, Home,
 * End and F1–F4, for example `ESC [1;6D` for Ctrl+Shift+Left.
 */
export function parseCsiModifierKey(raw: string): ModifiedKey | undefined {
  const match = CSI_MOD_KEY_RE.exec(raw);
  const key = CSI_MOD_KEY_MAP[match?.[2] ?? ''];
  if (match == null || key === undefined) return undefined;
  const [shift, alt, ctrl] = decodeModifier(parseInt(match[1] ?? '', 10));
  return { key, ctrl, alt, shift };
}
