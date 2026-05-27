// Platform adapter contract between host DOMs and the platform-neutral core.
import type { ThemeMode } from '../types';

export interface PlatformAdapter {
  readonly name: string;

  match(host: string): boolean;

  getUserMessages(): Element[];

  getMessageText(el: Element): string;

  getScrollContainer(): Element;

  isStreaming(): boolean;

  getConversationId(): string | null;

  themeProbe(): ThemeMode;

  onThemeChange(cb: (mode: ThemeMode) => void): () => void;
}
