import {
  BIJOU_DARK,
  BIJOU_LIGHT,
  extendTheme,
  hexToRgb,
  mix,
  themeContrastRatio,
  tv,
  type Theme,
  type TokenValue,
} from '@flyingrobots/bijou';
import type { FrameShellThemeSpec } from '@flyingrobots/bijou-tui';
import { SURVEY_PALETTES } from './survey-theme-palettes.js';

type SurveyPalette = (typeof SURVEY_PALETTES)[number]['dark' | 'light'];

function readable(hex: string, ink: TokenValue, background: string): TokenValue {
  const source = tv(hex);
  for (let step = 0; step < 10; step++) {
    const candidate = mix(source, ink, step / 10);
    if ((themeContrastRatio(candidate.hex, background) ?? 0) >= 4.5) return candidate;
  }
  return ink;
}

function createSurveyTheme(base: Theme, palette: SurveyPalette, name: string): Theme {
  const ink = tv(palette.ink);
  const page = tv(palette.page);
  const canvas = { ...ink, bg: page.hex };
  const raised = { ...ink, bg: mix(page, ink, 0.06).hex };
  const muted = readable(palette.muted, ink, raised.bg);
  const accent = readable(palette.accent, ink, raised.bg);
  const success = readable(palette.success, ink, raised.bg);
  const info = readable(palette.info, ink, raised.bg);
  const warning = readable(palette.warning, ink, raised.bg);
  const error = readable(palette.error, ink, raised.bg);

  return extendTheme({ ...base, name }, {
    surface: { primary: canvas, secondary: raised, elevated: raised, overlay: raised, muted: raised },
    semantic: { primary: tv(ink.hex, ['bold']), muted, accent, success, info, warning, error },
    status: { pending: muted, muted: tv(muted.hex, ['strikethrough']), active: accent, success, info, warning, error },
    border: { primary: accent, secondary: info, muted, success, warning, error },
    ui: {
      cursor: accent,
      focusGutter: { ...accent, bg: page.hex, modifiers: ['bold'] },
      scrollThumb: accent,
      scrollTrack: muted,
      sectionHeader: tv(accent.hex, ['bold']),
      logo: accent,
      tableHeader: tv(ink.hex, ['bold']),
      trackEmpty: muted,
    },
    gradient: {
      brand: [{ pos: 0, color: hexToRgb(accent.hex) }, { pos: 1, color: hexToRgb(info.hex) }],
      progress: [{ pos: 0, color: hexToRgb(accent.hex) }, { pos: 1, color: hexToRgb(success.hex) }],
    },
  });
}

export const SURVEY_SHELL_THEMES: readonly FrameShellThemeSpec[] = SURVEY_PALETTES.map((pair) => {
  const id = `survey-${pair.extension.toLowerCase()}`;
  return {
    id,
    label: pair.label,
    modes: [
      {
        id: 'dark',
        label: 'Dark',
        description: `${pair.dark.name} · Pair score ${pair.score.toFixed(2)}`,
        theme: createSurveyTheme(BIJOU_DARK, pair.dark, `${id}-dark`),
      },
      {
        id: 'light',
        label: 'Light',
        description: `${pair.light.name} · Pair score ${pair.score.toFixed(2)}`,
        theme: createSurveyTheme(BIJOU_LIGHT, pair.light, `${id}-light`),
      },
    ],
  };
});
