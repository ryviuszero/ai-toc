// Design tokens applied to the sidebar root.
import type { ThemeMode } from '../types';

export type CssTokenMap = Record<`--ctoc-${string}`, string>;

export const CLAUDE_TOKENS: Record<ThemeMode, CssTokenMap> = {
  light: {
    '--ctoc-bg-surface': '#FAF9F5',
    '--ctoc-bg-tab': 'rgba(250, 249, 245, 0.72)',
    '--ctoc-border-default': 'rgba(0,0,0,0.08)',
    '--ctoc-panel-shadow': 'rgba(0, 0, 0, 0.08)',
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
};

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
