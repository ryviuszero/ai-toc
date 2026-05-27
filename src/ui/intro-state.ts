// Persists whether the one-time tab discovery hint has already been shown.
import { browser } from 'wxt/browser';

const INTRO_HINT_SEEN_KEY = 'ctoc_intro_hint_seen';

export async function shouldShowIntroHint(): Promise<boolean> {
  try {
    const stored = await browser.storage.local.get(INTRO_HINT_SEEN_KEY);
    return stored[INTRO_HINT_SEEN_KEY] !== true;
  } catch (err) {
    console.debug('[CTOC] intro state:', err);
    return false;
  }
}

export async function markIntroHintSeen(): Promise<void> {
  try {
    await browser.storage.local.set({ [INTRO_HINT_SEEN_KEY]: true });
  } catch (err) {
    console.debug('[CTOC] intro state:', err);
  }
}
