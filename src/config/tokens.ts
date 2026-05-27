// Design tokens applied to the sidebar root.
import type { PlatformId, ThemeMode } from '../types';

export type CssTokenMap = Record<`--ctoc-${string}`, string>;

export const PLATFORM_TOKENS: Record<PlatformId, Record<ThemeMode, CssTokenMap>> = {
  claude: {
    light: {
      '--ctoc-bg-surface': '#FAF9F5',
      '--ctoc-bg-tab': 'rgba(250, 249, 245, 0.72)',
      '--ctoc-border-default': 'rgba(0,0,0,0.08)',
      '--ctoc-panel-shadow': 'rgba(0, 0, 0, 0.08)',
      '--ctoc-tab-inset-inline-end': '0px',
      '--ctoc-text-primary': '#1F1E1D',
      '--ctoc-text-muted': '#8C8A85',
      '--ctoc-bg-hover': 'rgba(0,0,0,0.04)',
      '--ctoc-bg-active': 'rgba(204, 120, 92, 0.10)',
      '--ctoc-text-active': '#CC785C',
      '--ctoc-focus-ring': 'rgba(204, 120, 92, 0.40)',
      '--ctoc-flash-color': 'rgba(204, 120, 92, 0.70)',
      '--ctoc-intro-color': '#D5482F',
      '--ctoc-intro-shadow': 'rgba(213, 72, 47, 0.18)'
    },
    dark: {
      '--ctoc-bg-surface': '#262624',
      '--ctoc-bg-tab': 'rgba(38, 38, 36, 0.72)',
      '--ctoc-border-default': 'rgba(255,255,255,0.08)',
      '--ctoc-panel-shadow': 'rgba(0, 0, 0, 0.28)',
      '--ctoc-tab-inset-inline-end': '0px',
      '--ctoc-text-primary': '#F0EEE6',
      '--ctoc-text-muted': '#A19F98',
      '--ctoc-bg-hover': 'rgba(255,255,255,0.05)',
      '--ctoc-bg-active': 'rgba(204, 120, 92, 0.18)',
      '--ctoc-text-active': '#E8A18A',
      '--ctoc-focus-ring': 'rgba(204, 120, 92, 0.50)',
      '--ctoc-flash-color': 'rgba(204, 120, 92, 0.82)',
      '--ctoc-intro-color': '#F06A4F',
      '--ctoc-intro-shadow': 'rgba(240, 106, 79, 0.22)'
    }
  },
  chatgpt: {
    light: {
      '--ctoc-bg-surface': '#FFFFFF',
      '--ctoc-bg-tab': 'rgba(255, 255, 255, 0.36)',
      '--ctoc-border-default': 'rgba(0,0,0,0.08)',
      '--ctoc-panel-shadow': 'rgba(0, 0, 0, 0.06)',
      '--ctoc-tab-inset-inline-end': '12px',
      '--ctoc-text-primary': '#202123',
      '--ctoc-text-muted': '#8C8A85',
      '--ctoc-bg-hover': 'rgba(0, 0, 0, 0.035)',
      '--ctoc-bg-active': 'rgba(16, 163, 127, 0.10)',
      '--ctoc-text-active': '#0F7B63',
      '--ctoc-focus-ring': 'rgba(16, 163, 127, 0.38)',
      '--ctoc-flash-color': 'rgba(16, 163, 127, 0.68)',
      '--ctoc-intro-color': '#10A37F',
      '--ctoc-intro-shadow': 'rgba(16, 163, 127, 0.18)'
    },
    dark: {
      '--ctoc-bg-surface': '#212121',
      '--ctoc-bg-tab': 'rgba(33, 33, 33, 0.36)',
      '--ctoc-border-default': 'rgba(255,255,255,0.08)',
      '--ctoc-panel-shadow': 'rgba(0, 0, 0, 0.30)',
      '--ctoc-tab-inset-inline-end': '12px',
      '--ctoc-text-primary': '#ECECEC',
      '--ctoc-text-muted': '#A19F98',
      '--ctoc-bg-hover': 'rgba(255, 255, 255, 0.05)',
      '--ctoc-bg-active': 'rgba(25, 195, 125, 0.18)',
      '--ctoc-text-active': '#7ED7B8',
      '--ctoc-focus-ring': 'rgba(25, 195, 125, 0.46)',
      '--ctoc-flash-color': 'rgba(25, 195, 125, 0.78)',
      '--ctoc-intro-color': '#19C37D',
      '--ctoc-intro-shadow': 'rgba(25, 195, 125, 0.22)'
    }
  }
};

export function getPlatformTokens(platformId: PlatformId, mode: ThemeMode): CssTokenMap {
  return PLATFORM_TOKENS[platformId][mode];
}

export const STATIC_TOKENS: CssTokenMap = {
  '--ctoc-transparent': 'transparent',
  '--ctoc-width': '280px',
  '--ctoc-edge-width': '32px',
  '--ctoc-rail-width': '28px',
  '--ctoc-intro-width': '112px',
  '--ctoc-intro-height': '96px',
  '--ctoc-panel-top': '96px',
  '--ctoc-panel-bottom': '152px',
  '--ctoc-floating-toggle-top': '50%',
  '--ctoc-border-width': '1px',
  '--ctoc-z-index': '99998',
  '--ctoc-space-1': '4px',
  '--ctoc-space-2': '8px',
  '--ctoc-space-3': '12px',
  '--ctoc-space-4': '16px',
  '--ctoc-space-5': '24px',
  '--ctoc-radius-sm': '6px',
  '--ctoc-header-height': '44px',
  '--ctoc-title-size': '13px',
  '--ctoc-item-size': '13px',
  '--ctoc-index-size': '11px',
  '--ctoc-line-height': '1.45',
  '--ctoc-index-line-height': '1.2',
  '--ctoc-mount-duration': '200ms',
  '--ctoc-collapse-duration': '180ms',
  '--ctoc-hover-duration': '120ms',
  '--ctoc-active-duration': '150ms',
  '--ctoc-flash-duration': '1200ms',
  '--ctoc-intro-duration': '4500ms'
};
