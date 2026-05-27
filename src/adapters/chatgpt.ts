// ChatGPT-specific DOM adapter.
import type { ThemeMode } from '../types';
import type { PlatformAdapter } from './interface';

const USER_TURN_SELECTOR = 'section[data-testid^="conversation-turn-"][data-turn="user"]';
const AUTHOR_ROLE_SELECTOR = '[data-message-author-role="user"]';
const MESSAGE_BODY_SELECTOR = '.whitespace-pre-wrap';
const STOP_BUTTON_SELECTOR =
  '[data-testid="stop-button"], button[aria-label*="Stop"], button[aria-label*="停止"]';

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

function uniqueElements(elements: Element[]): Element[] {
  return [...new Set(elements)];
}

export const chatgptAdapter: PlatformAdapter = {
  name: 'ChatGPT',

  match(host: string): boolean {
    return host === 'chatgpt.com' || host.endsWith('.chatgpt.com') || host === 'chat.openai.com';
  },

  getUserMessages(): Element[] {
    try {
      const primary = Array.from(document.querySelectorAll(USER_TURN_SELECTOR));
      if (primary.length > 0) {
        return primary;
      }

      return uniqueElements(Array.from(document.querySelectorAll(AUTHOR_ROLE_SELECTOR)));
    } catch (err) {
      console.debug('[CTOC] adapter:', err);
      return [];
    }
  },

  getMessageText(el: Element): string {
    const body = el.querySelector(MESSAGE_BODY_SELECTOR);
    if (body !== null) {
      return normalizeText(body.textContent ?? '');
    }

    return '';
  },

  getScrollContainer(): Element {
    return document.scrollingElement ?? document.documentElement;
  },

  isStreaming(): boolean {
    return document.querySelector(STOP_BUTTON_SELECTOR) !== null;
  },

  getConversationId(): string | null {
    const match = window.location.pathname.match(/^\/c\/([^/?#]+)/);
    return match?.[1] ?? null;
  },

  themeProbe(): ThemeMode {
    const html = document.documentElement;
    const body = document.body;
    const declaredTheme = `${html.dataset.theme ?? ''} ${body.dataset.theme ?? ''}`.toLowerCase();

    if (html.classList.contains('dark') || declaredTheme.includes('dark')) {
      return 'dark';
    }

    const colorScheme = getComputedStyle(html).colorScheme.trim();
    if (colorScheme === 'dark') {
      return 'dark';
    }

    const bodyLuminance = luminanceFromRgb(getComputedStyle(body).backgroundColor);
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
    if (document.body !== null) {
      observer.observe(document.body, {
        attributes: true,
        attributeFilter: ['class', 'style', 'data-theme']
      });
    }
    media.addEventListener('change', emit);

    return (): void => {
      observer.disconnect();
      media.removeEventListener('change', emit);
    };
  }
};
