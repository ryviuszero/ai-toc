# AI Chat TOC

AI Chat TOC is a minimal Chrome extension that adds a table-of-contents sidebar to long Claude and ChatGPT conversations.

It lists your own messages in order, so you can jump back to earlier questions without manually scrolling through the whole thread. The sidebar stays collapsed by default, follows the host page theme, and only appears on supported conversation pages.

## Supported Sites

- `https://claude.ai/chat/*`
- `https://chatgpt.com/c/*`
- `https://chat.openai.com/c/*`

Non-conversation pages are ignored.

## Features

- User-message table of contents for long conversations
- Click any item to jump back to that message
- Current visible message highlight while scrolling
- Default collapsed tab to avoid covering the chat
- One-time tab discovery hint after installation
- Automatic light and dark theme matching
- No account, backend, analytics, or external API calls

## Privacy

AI Chat TOC processes visible conversation text locally in the browser tab to build the table of contents. It does not transmit, sell, share, or remotely store conversation content.

The extension uses `chrome.storage.local` only for a single boolean flag, `ctoc_intro_hint_seen`, to avoid showing the one-time tab discovery hint repeatedly.

See [Privacy Policy](context/specs/03-privacy-policy.md).

## Development

Install dependencies:

```powershell
corepack pnpm install
```

Run type checking:

```powershell
corepack pnpm compile
```

Build the extension:

```powershell
corepack pnpm build
```

Run the privacy guard against the latest build output:

```powershell
corepack pnpm privacy:check
```

Create a Chrome Web Store zip:

```powershell
corepack pnpm zip
```

## Local Installation

1. Run `corepack pnpm build`.
2. Open `chrome://extensions`.
3. Enable Developer mode.
4. Click "Load unpacked".
5. Select `.output/chrome-mv3`.

## Release Checklist

Release preparation is tracked in [context/specs/02-chrome-store-release.md](context/specs/02-chrome-store-release.md).

Before submitting to the Chrome Web Store, run:

```powershell
corepack pnpm compile
corepack pnpm build
corepack pnpm privacy:check
corepack pnpm zip
```

Then complete manual QA in a real logged-in browser session for both Claude and ChatGPT.

## Project Notes

The `context/` directory contains product, architecture, UI, workflow, progress, and release planning notes used during development. It is intentionally kept in the repository so implementation decisions remain auditable.

## Disclaimer

AI Chat TOC is not affiliated with Anthropic, Claude, OpenAI, or ChatGPT.

