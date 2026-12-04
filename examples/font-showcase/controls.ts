import { createKeyMap, type KeyMsg } from '@flyingrobots/bijou-tui';

type EditorField = 'text' | 'color' | 'sample-size';

export interface SpecimenControls {
  readonly text?: string | undefined;
  readonly color?: string | undefined;
  readonly size: number;
  readonly extraSizes?: readonly number[];
  readonly firstSample?: number;
  readonly editor?: { readonly field: EditorField; readonly draft: string } | undefined;
  readonly notice?: string | undefined;
}

export type ControlMessage =
  | { readonly type: 'edit'; readonly field: EditorField }
  | { readonly type: 'edit-key'; readonly key: KeyMsg }
  | { readonly type: 'set-color'; readonly color: string }
  | { readonly type: 'scroll-samples'; readonly delta: number }
  | { readonly type: 'size'; readonly delta: number };

export const EDITOR_KEYS = createKeyMap<never>();
const HEX = /^#?[0-9a-f]{6}$/iu;

export function sampleSizes(controls: SpecimenControls): number[] {
  const { size, extraSizes = [] } = controls;
  const defaults = [size, Math.max(5, Math.floor(size * 0.6)), Math.max(4, Math.floor(size * 0.3))];
  return [...new Set([...defaults.filter((rows) => rows <= size).map((rows) => rows * 4), ...extraSizes])];
}

export function updateControls(controls: SpecimenControls, msg: ControlMessage, sample: string): SpecimenControls {
  switch (msg.type) {
    case 'set-color':
      return { ...controls, color: msg.color, notice: undefined };
    case 'scroll-samples':
      return { ...controls, firstSample: Math.max(0, Math.min(
        sampleSizes(controls).length - 1, (controls.firstSample ?? 0) + msg.delta,
      )) };
    case 'size':
      return { ...controls, firstSample: 0, size: Math.min(12, Math.max(4, controls.size + msg.delta)) };
    case 'edit':
      return { ...controls, notice: undefined, editor: {
        field: msg.field, draft: msg.field === 'text' ? controls.text ?? sample : msg.field === 'color' ? controls.color ?? '' : '',
      } };
    case 'edit-key': {
      const editor = controls.editor;
      if (editor === undefined) return controls;
      const { key, ctrl, alt, shift } = msg.key;
      if (key === 'escape') return { ...controls, editor: undefined };
      if (key === 'enter') {
        if (editor.field === 'text') return { ...controls, text: editor.draft, editor: undefined };
        if (editor.field === 'sample-size') {
          const pixels = Number(editor.draft);
          if (!/^\d+$/u.test(editor.draft) || pixels < 16 || pixels > 96) {
            return { ...controls, notice: 'Enter a whole number from 16 to 96.' };
          }
          const sizes = sampleSizes(controls);
          const existing = sizes.indexOf(pixels);
          if (existing >= 0) return { ...controls, editor: undefined, firstSample: existing, notice: undefined };
          return {
            ...controls, editor: undefined, notice: undefined,
            extraSizes: [...(controls.extraSizes ?? []), pixels], firstSample: sizes.length,
          };
        }
        if (editor.draft === '') return { ...controls, color: undefined, editor: undefined };
        if (HEX.test(editor.draft)) {
          const color = editor.draft.startsWith('#') ? editor.draft : '#' + editor.draft;
          return { ...controls, color, editor: undefined };
        }
        return { ...controls, notice: 'Enter six hex digits, or clear the value for the theme color.' };
      }
      const characters = Array.from(editor.draft);
      const input = key === 'space' ? ' ' : shift && /^[a-z]$/u.test(key) ? key.toUpperCase() : key;
      const draft = ctrl && key === 'u' ? '' : key === 'backspace' ? characters.slice(0, -1).join('')
        : !ctrl && !alt && (key === 'space' || Array.from(key).length === 1) && characters.length < 100
          ? editor.draft + input : editor.draft;
      return { ...controls, editor: { ...editor, draft }, notice: undefined };
    }
  }
}

export function previewColor(controls: SpecimenControls): string | undefined {
  const editor = controls.editor;
  if (editor?.field !== 'color' || !HEX.test(editor.draft)) return controls.color;
  return editor.draft.startsWith('#') ? editor.draft : '#' + editor.draft;
}
