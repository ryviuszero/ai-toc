// Shared domain types for the TOC extension.
export type PlatformId = 'claude' | 'chatgpt';

export type ThemeMode = 'light' | 'dark';

export interface TocItem {
  id: string;
  index: number;
  title: string;
  fullText: string;
}
