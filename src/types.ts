// Shared domain types for the Claude TOC extension.
export type ThemeMode = 'light' | 'dark';

export interface TocItem {
  id: string;
  index: number;
  title: string;
  fullText: string;
}
