import type { TextModifier, Theme } from './tokens.js';
import { compileRuleAuthoredPreset } from './preset-authoring.js';
import { createSapphireReferencePalette } from './sapphire-palette.js';
import { minContrastWith, mostVivid, scope } from './theme-rules.js';

// Theme Book 0.6.0 high-contrast palette, Rampensau, lavender seed #b7a0ff.
// The terminal book sets the canvas to the fourth-darkest neutral and mixes
// foreground ink into it for Surface depth, muted labels, and chrome.
const darkTokens = {
  ink: { primary: '#f8f8f9', secondary: '#f0f0f0', elevated: '#ffffff', muted: '#d4d4d5' },
  brand: {
    primary: '#d4d4d5',
    accent: '#b7a0ff',
    success: '#13cc61',
    warning: '#df9c01',
    error: '#ff6e6a',
    info: '#00bde8',
  },
  surfaceBase: {
    primary: '#141415',
    secondary: '#212122',
    elevated: '#2a2a2b',
    overlay: '#09090a',
    muted: '#1a1a1b',
  },
  borderBase: { muted: '#7e7e7f', scrollTrack: '#8a8a8b' },
  uiBase: { trackEmpty: '#585859' },
};

// Generated light tokens from theme-book 0.6.0.
// theme-book theme --seed "#0f4f95" --seed "#228044" --preset shadcn --mood editorial --generator poline --hex --audit
const lightTokens = {
  ink: { primary: '#1c2024', muted: '#4f565e' },
  brand: {
    accent: '#0f4f95',  // primary
    success: '#007838', // chart-1
    info: '#6b4cae',    // chart-3
    warning: '#7a6000', // chart-5
    error: '#af3433',   // destructive
  },
  surfaceBase: {
    primary: '#fcfdff',   // background
    secondary: '#ecf0f8', // secondary
    elevated: '#ffffff',  // card
    overlay: '#f7f8fa',   // sidebar
    muted: '#e4edf7',     // accent
  },
  uiBase: { trackEmpty: '#dedfe1' },
};

/** Compile a first-party mode with its own reference colors and shared token roles. */
export function compileSapphirePreset(mode: 'dark' | 'light'): Theme {
  const reference = mode === 'light' ? createSapphireReferencePalette('light') : darkTokens;
  const palette = mode === 'light' ? {
    ...reference,
    ink: { ...reference.ink, ...lightTokens.ink },
    brand: { ...reference.brand, ...lightTokens.brand },
    surfaceBase: lightTokens.surfaceBase,
    uiBase: lightTokens.uiBase,
  } : reference;
  const subdued: TextModifier[] = mode === 'light' ? ['dim'] : [];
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
        pending: { fg: { ref: 'ink.muted' }, modifiers: subdued },
        active: { ref: 'semantic.accent' },
        muted: { fg: { ref: 'ink.muted' }, modifiers: [...subdued, 'strikethrough'] },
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
        muted: { fg: { ref: 'ink.muted' }, modifiers: subdued },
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
