// Claude-specific DOM adapter.
import type { PlatformAdapter } from './interface';
import type { ThemeMode } from '../types';

const USER_MESSAGE_SELECTOR = '[data-testid="user-message"]';
const STOP_BUTTON_SELECTOR = 'button[aria-label*="Stop"], button[aria-label*="停止"]';

function normalizeText(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

function luminanceFromRgb(rgb: string): number | null {
  const match = rgb.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
  if (!match) {
    return null;
  }

  const red = Number(match[1]);
  const green = Number(match[2]);
  const blue = Number(match[3]);
  return (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255;
}

export const claudeAdapter: PlatformAdapter = {
  name: 'Claude',

  match(host: string): boolean {
    return host === 'claude.ai' || host.endsWith('.claude.ai');
  },

  getUserMessages(): Element[] {
    try {
      return Array.from(document.querySelectorAll(USER_MESSAGE_SELECTOR));
    } catch (err) {
      console.debug('[CTOC] adapter:', err);
      return [];
    }
  },

  getMessageText(el: Element): string {
    return normalizeText(el.textContent ?? '');
  },

  getScrollContainer(): Element {
    return document.scrollingElement ?? document.documentElement;
  },

  isStreaming(): boolean {
    return document.querySelector(STOP_BUTTON_SELECTOR) !== null;
  },

  getConversationId(): string | null {
    const match = window.location.pathname.match(/^\/chat\/([^/?#]+)/);
    return match?.[1] ?? null;
  },

  themeProbe(): ThemeMode {
    const html = document.documentElement;
    if (html.classList.contains('dark')) {
      return 'dark';
    }

    const colorScheme = getComputedStyle(html).colorScheme.trim();
    if (colorScheme === 'dark') {
      return 'dark';
    }

    const bodyLuminance = luminanceFromRgb(getComputedStyle(document.body).backgroundColor);
    if (bodyLuminance !== null) {
      return bodyLuminance < 0.45 ? 'dark' : 'light';
    }

    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  },

  onThemeChange(cb: (mode: ThemeMode) => void): () => void {
    const emit = (): void => cb(this.themeProbe());
    const observer = new MutationObserver(emit);
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'style', 'data-theme']
    });
    media.addEventListener('change', emit);

    return (): void => {
      observer.disconnect();
      media.removeEventListener('change', emit);
    };
  }
};
