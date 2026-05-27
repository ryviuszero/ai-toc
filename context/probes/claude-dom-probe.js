// Paste into a claude.ai chat page console to inspect DOM signals used by CTOC.
(() => {
  const userMessages = Array.from(document.querySelectorAll('[data-testid="user-message"]'));
  const html = document.documentElement;
  const bodyStyles = getComputedStyle(document.body);
  const rootStyles = getComputedStyle(html);
  const stopButtons = Array.from(document.querySelectorAll('button[aria-label*="Stop"], button[aria-label*="停止"]'));
  const pathMatch = window.location.pathname.match(/^\/chat\/([^/?#]+)/);

  const sampleMessages = userMessages.slice(0, 5).map((el, index) => ({
    index,
    textContent: el.textContent?.replace(/\s+/g, ' ').trim().slice(0, 120) ?? '',
    innerText: el instanceof HTMLElement ? el.innerText.slice(0, 120) : '',
    display: getComputedStyle(el).display,
    overflow: getComputedStyle(el).overflow
  }));

  console.table(sampleMessages);
  console.info('[CTOC probe]', {
    url: window.location.href,
    conversationId: pathMatch?.[1] ?? null,
    userMessageSelector: '[data-testid="user-message"]',
    userMessageCount: userMessages.length,
    bodyBackground: bodyStyles.backgroundColor,
    bodyText: bodyStyles.color,
    htmlColorScheme: rootStyles.colorScheme,
    htmlClass: html.className,
    stopSignalCount: stopButtons.length,
    stopSignals: stopButtons.map((button) => button.getAttribute('aria-label'))
  });
})();
