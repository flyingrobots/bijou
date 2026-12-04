import { createKeyMap, type KeyMsg } from '@flyingrobots/bijou-tui';

export interface SpecimenControls {
  readonly text?: string | undefined;
  readonly color?: string | undefined;
  readonly size: number;
  readonly editor?: { readonly field: 'text' | 'color'; readonly draft: string } | undefined;
  readonly notice?: string | undefined;
}

export type ControlMessage =
  | { readonly type: 'edit'; readonly field: 'text' | 'color' }
  | { readonly type: 'edit-key'; readonly key: KeyMsg }
  | { readonly type: 'size'; readonly delta: number };

export const EDITOR_KEYS = createKeyMap<never>();
const HEX = /^#?[0-9a-f]{6}$/iu;

export function updateControls(controls: SpecimenControls, msg: ControlMessage, sample: string): SpecimenControls {
  switch (msg.type) {
    case 'size':
      return { ...controls, size: Math.min(12, Math.max(4, controls.size + msg.delta)) };
    case 'edit':
      return { ...controls, notice: undefined, editor: {
        field: msg.field, draft: msg.field === 'text' ? controls.text ?? sample : controls.color ?? '',
      } };
    case 'edit-key': {
      const editor = controls.editor;
      if (editor === undefined) return controls;
      const { key, ctrl, alt, shift } = msg.key;
      if (key === 'escape') return { ...controls, editor: undefined };
      if (key === 'enter') {
        if (editor.field === 'text') return { ...controls, text: editor.draft, editor: undefined };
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
