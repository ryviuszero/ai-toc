// Paste into a real ChatGPT conversation page console to verify P2 selectors.
(() => {
  const normalizeText = (value) => value.replace(/\s+/g, ' ').trim();
  const primary = Array.from(
    document.querySelectorAll('section[data-testid^="conversation-turn-"][data-turn="user"]')
  );
  const role = Array.from(document.querySelectorAll('[data-message-author-role="user"]'));
  const userMessages = primary.length > 0 ? primary : [...new Set(role)];
  const scrollContainer = document.scrollingElement ?? document.documentElement;
  const bodyStyle = getComputedStyle(document.body);
  const htmlStyle = getComputedStyle(document.documentElement);

  return {
    url: location.href,
    host: location.host,
    conversationId: location.pathname.match(/^\/c\/([^/?#]+)/)?.[1] ?? null,
    primaryCount: primary.length,
    roleCount: role.length,
    adoptedSelector:
      primary.length > 0
        ? 'section[data-testid^="conversation-turn-"][data-turn="user"]'
        : '[data-message-author-role="user"]',
    sampleTexts: userMessages.slice(0, 8).map((el, index) => ({
      index: index + 1,
      hasReliableBody: el.querySelector('.whitespace-pre-wrap') !== null,
      text: normalizeText(el.querySelector('.whitespace-pre-wrap')?.textContent ?? '')
    })),
    scrollContainer: {
      tag: scrollContainer.tagName.toLowerCase(),
      scrollTop: scrollContainer.scrollTop,
      scrollHeight: scrollContainer.scrollHeight,
      clientHeight: scrollContainer.clientHeight
    },
    streaming: {
      stopButtonCount: document.querySelectorAll(
        '[data-testid="stop-button"], button[aria-label*="Stop"], button[aria-label*="停止"]'
      ).length
    },
    theme: {
      htmlClass: document.documentElement.className,
      htmlDataTheme: document.documentElement.dataset.theme ?? null,
      bodyDataTheme: document.body.dataset.theme ?? null,
      colorScheme: htmlStyle.colorScheme,
      bodyBackground: bodyStyle.backgroundColor,
      bodyColor: bodyStyle.color
    },
    layout: {
      viewportWidth: innerWidth,
      viewportHeight: innerHeight,
      rightTopElement: document.elementFromPoint(innerWidth - 16, 96)?.tagName ?? null,
      rightMidElement: document.elementFromPoint(innerWidth - 16, innerHeight / 2)?.tagName ?? null,
      rightBottomElement: document.elementFromPoint(innerWidth - 16, innerHeight - 152)?.tagName ?? null
    }
  };
})();
