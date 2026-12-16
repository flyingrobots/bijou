import type { Theme } from './tokens.js';
import { compileRuleAuthoredPreset } from './preset-authoring.js';
import { minContrastWith, mostVivid, scope } from './theme-rules.js';

// Generated with Theme Book 0.6.0 from the Theme Survey medians (deck-data.json).
// Keep the median page and ink. Mix them for Surface depth and chrome, and
// adapt the syntax colors to distinct ANSI slots and readable terminal roles.
const darkTokens = {
  ink: {
    primary: '#d2d4d7',
    secondary: '#d2d4d7',
    elevated: '#d2d4d7',
    muted: '#b4b8be',
  },
  brand: {
    primary: '#b4b8be',
    accent: '#f363d8',
    success: '#3fea69',
    warning: '#ed9c48',
    error: '#f6753f',
    info: '#5dc9ed',
  },
  surfaceBase: {
    primary: '#22262e',
    secondary: '#292d35',
    elevated: '#2f333b',
    overlay: '#191c22',
    muted: '#262a32',
  },
  borderBase: {
    muted: '#8f9297',
    scrollTrack: '#96999e',
  },
  uiBase: {
    trackEmpty: '#86898e',
  },
};

const lightTokens = {
  ink: {
    primary: '#424447',
    secondary: '#424447',
    elevated: '#424447',
    muted: '#575a5c',
  },
  brand: {
    primary: '#575a5c',
    accent: '#a53f99',
    success: '#3c752a',
    warning: '#81603f',
    error: '#ab3f3f',
    info: '#3c6f7e',
  },
  surfaceBase: {
    primary: '#f9f9f9',
    secondary: '#efefef',
    elevated: '#fafafa',
    overlay: '#e8e8e8',
    muted: '#f4f4f4',
  },
  borderBase: {
    muted: '#7d7f81',
    scrollTrack: '#76787a',
  },
  uiBase: {
    trackEmpty: '#868789',
  },
};

/** Compile the survey median colors with Bijou's shared token roles. */
export function compileBijouPreset(mode: 'dark' | 'light'): Theme {
  const palette = mode === 'dark' ? darkTokens : lightTokens;
  return compileRuleAuthoredPreset({
    name: `bijou-${mode}`,
    mode,
    definitions: {
      ink: palette.ink,
      brand: palette.brand,
      surfaceBase: palette.surfaceBase,
      borderBase: palette.borderBase,
      uiBase: palette.uiBase,
      decision: {
        primaryText: minContrastWith({ ref: 'surface.primary.bg' }, scope('ink'), { ratio: 4.5 }),
      },
      status: {
        success: { ref: 'brand.success' },
        error: { ref: 'brand.error' },
        warning: { ref: 'brand.warning' },
        info: { ref: 'brand.info' },
        pending: { fg: { ref: 'ink.muted' } },
        active: { ref: 'semantic.accent' },
        muted: { fg: { ref: 'ink.muted' }, modifiers: ['strikethrough'] },
      },
      semantic: {
        success: { ref: 'status.success' },
        error: { ref: 'status.error' },
        warning: { ref: 'status.warning' },
        info: { ref: 'status.info' },
        accent: mostVivid(scope('brand'), {
          against: { ref: 'surface.primary.bg' },
          minContrast: 4.5,
          not: ['brand.success', 'brand.warning', 'brand.error', 'brand.info'],
        }),
        muted: { fg: { ref: 'ink.muted' } },
        primary: { fg: { ref: 'decision.primaryText' }, modifiers: ['bold'] },
      },
      border: {
        primary: { ref: 'brand.primary' },
        secondary: { ref: 'semantic.accent' },
        success: { ref: 'semantic.success' },
        warning: { ref: 'semantic.warning' },
        error: { ref: 'semantic.error' },
        muted: { ref: 'borderBase.muted' },
      },
      ui: {
        cursor: { ref: 'semantic.accent' },
        focusGutter: {
          fg: { ref: 'semantic.accent' },
          bg: { ref: 'surface.primary.bg' },
          modifiers: ['bold'],
        },
        scrollThumb: { ref: 'brand.primary' },
        scrollTrack: { ref: 'borderBase.scrollTrack' },
        sectionHeader: { fg: { ref: 'semantic.accent' }, modifiers: ['bold'] },
        logo: { ref: 'semantic.accent' },
        tableHeader: { fg: { ref: 'decision.primaryText' }, modifiers: ['bold'] },
        trackEmpty: { ref: 'uiBase.trackEmpty' },
      },
      surface: {
        primary: { fg: { ref: 'decision.primaryText' }, bg: { ref: 'surfaceBase.primary' } },
        secondary: { fg: { ref: 'ink.secondary' }, bg: { ref: 'surfaceBase.secondary' } },
        elevated: { fg: { ref: 'ink.elevated' }, bg: { ref: 'surfaceBase.elevated' } },
        overlay: { fg: { ref: 'ink.elevated' }, bg: { ref: 'surfaceBase.overlay' } },
        muted: { fg: { ref: 'ink.muted' }, bg: { ref: 'surfaceBase.muted' } },
      },
    },
    gradient: {
      brand: [{ ref: 'brand.primary' }, { ref: 'semantic.accent' }, { ref: 'brand.error' }],
      progress: [
        { ref: 'brand.primary' },
        { ref: 'brand.success' },
        { ref: 'semantic.accent' },
        { ref: 'brand.error' },
      ],
    },
  });
}
