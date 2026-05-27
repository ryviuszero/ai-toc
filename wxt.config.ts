import { defineConfig } from 'wxt';

export default defineConfig({
  manifest: {
    name: 'AI Chat TOC',
    description: 'A minimal table-of-contents sidebar for Claude and ChatGPT conversations.',
    version: '0.1.0',
    permissions: ['storage'],
    icons: {
      16: 'icons/16.png',
      48: 'icons/48.png',
      128: 'icons/128.png'
    }
  }
});
