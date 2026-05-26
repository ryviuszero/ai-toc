export default defineContentScript({
  matches: ['https://claude.ai/*'],
  main(): void {
    if (!window.location.pathname.startsWith('/chat/')) {
      return;
    }

    console.debug('[CTOC] loaded');
  }
});
