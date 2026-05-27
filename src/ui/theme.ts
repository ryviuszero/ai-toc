// Theme token application for the sidebar.
import type { PlatformAdapter } from '../adapters/interface';
import { getPlatformTokens, STATIC_TOKENS } from '../config/tokens';
import type { PlatformId, ThemeMode } from '../types';

export class ThemeManager {
  private _unsubscribe: (() => void) | null = null;

  constructor(
    private readonly _platformId: PlatformId,
    private readonly _adapter: PlatformAdapter,
    private readonly _root: HTMLElement
  ) {}

  start(): void {
    this.apply(this._adapter.themeProbe());
    this._unsubscribe = this._adapter.onThemeChange((mode) => this.apply(mode));
  }

  stop(): void {
    this._unsubscribe?.();
    this._unsubscribe = null;
  }

  apply(mode: ThemeMode): void {
    this._applyTokens(STATIC_TOKENS);
    this._applyTokens(getPlatformTokens(this._platformId, mode));
    this._root.dataset.ctocTheme = mode;
    this._root.dataset.ctocPlatform = this._platformId;
  }

  private _applyTokens(tokens: Record<string, string>): void {
    for (const [name, value] of Object.entries(tokens)) {
      this._root.style.setProperty(name, value);
    }
  }
}
