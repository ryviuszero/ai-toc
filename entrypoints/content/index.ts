import './style.css';
import { getPlatformForHost, type PlatformRegistryEntry } from '../../src/adapters/registry';
import type { PlatformAdapter } from '../../src/adapters/interface';
import { ROUTE_RECONCILE_INTERVAL_MS } from '../../src/config/defaults';
import { TocEngine } from '../../src/core/engine';
import { ChangeObserver } from '../../src/core/observer';
import { Sidebar } from '../../src/ui/sidebar';
import { ThemeManager } from '../../src/ui/theme';

interface CtocDebugWindow extends Window {
  __ctoc_debug_adapter?: PlatformAdapter;
  __ctoc_debug_engine?: TocEngine;
}

interface AppInstance {
  conversationId: string;
  destroy(): void;
}

const platform = getPlatformForHost(window.location.host);
let app: AppInstance | null = null;
let hasShownIntro = false;

export default defineContentScript({
  matches: ['https://claude.ai/*', 'https://chatgpt.com/*', 'https://chat.openai.com/*'],
  main(ctx): void {
    if (platform === null) {
      return;
    }

    const debugWindow = window as CtocDebugWindow;
    debugWindow.__ctoc_debug_adapter = platform.adapter;

    const reconcile = (): void => {
      mountForCurrentRoute(debugWindow);
    };
    const routePollId = window.setInterval(reconcile, ROUTE_RECONCILE_INTERVAL_MS);

    reconcile();
    ctx.addEventListener(window, 'wxt:locationchange', reconcile);
    ctx.addEventListener(window, 'pageshow', reconcile);
    ctx.addEventListener(window, 'popstate', reconcile);
    ctx.onInvalidated(() => {
      window.clearInterval(routePollId);
      app?.destroy();
      app = null;
    });
  }
});

function mountForCurrentRoute(debugWindow: CtocDebugWindow): void {
  if (platform === null) {
    return;
  }

  const conversationId = platform.adapter.getConversationId();

  if (conversationId === null) {
    app?.destroy();
    app = null;
    return;
  }

  if (app?.conversationId === conversationId) {
    return;
  }

  if (document.body === null) {
    return;
  }

  app?.destroy();
  try {
    app = createApp(platform, conversationId, debugWindow);
  } catch (err) {
    app = null;
    console.debug('[CTOC] mount:', err);
  }
}

function createApp(
  platformEntry: PlatformRegistryEntry,
  conversationId: string,
  debugWindow: CtocDebugWindow
): AppInstance {
  const showIntro = !hasShownIntro;
  hasShownIntro = true;

  const sidebar = new Sidebar({ showIntro });
  const theme = new ThemeManager(platformEntry.id, platformEntry.adapter, sidebar.element);
  const engine = new TocEngine(platformEntry.adapter);
  let activeId: string | null = null;
  const observer = new ChangeObserver(() => {
    engine.scan();
  });

  debugWindow.__ctoc_debug_engine = engine;

  engine.onUpdate((items) => sidebar.render(items, activeId, (id) => engine.scrollTo(id)));
  engine.onActiveChange((id) => {
    activeId = id;
    sidebar.setActive(id);
  });

  sidebar.mount();
  theme.start();
  engine.scan();
  observer.start();
  console.debug('[CTOC] loaded');

  return {
    conversationId,
    destroy(): void {
      observer.stop();
      theme.stop();
      engine.destroy();
      sidebar.destroy();
      if (debugWindow.__ctoc_debug_engine === engine) {
        delete debugWindow.__ctoc_debug_engine;
      }
    }
  };
}
