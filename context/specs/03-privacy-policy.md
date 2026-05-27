# AI Chat TOC Privacy Policy

Last updated: May 27, 2026

AI Chat TOC is a Chrome extension that adds a lightweight table-of-contents sidebar to supported AI chat conversation pages, including Claude and ChatGPT.

## Summary

AI Chat TOC does not transmit, sell, share, or remotely store conversation content.

The extension processes visible conversation text locally in your browser only to build the table of contents shown on the same page. It does not send that text to any server.

## Data Processed Locally

When you open a supported conversation page, AI Chat TOC reads the visible user messages already present in the page DOM. This text is used to create clickable table-of-contents entries so you can navigate long conversations.

This processing happens locally in your browser tab. Conversation content is not uploaded, transmitted, or stored remotely.

## Data Stored Locally

AI Chat TOC stores one local boolean flag using `chrome.storage.local`:

```text
ctoc_intro_hint_seen
```

This flag only records whether the one-time tab discovery hint has already been shown. It is used to avoid showing the same hint repeatedly.

The extension does not store conversation text, URLs, account information, platform names, conversation IDs, or sidebar collapse state.

## Data Not Collected

AI Chat TOC does not collect:

- Conversation content for remote storage
- Account information
- Authentication tokens
- Cookies
- Browsing history
- Analytics events
- Payment information
- Personally identifying profile information

## Network Requests

AI Chat TOC does not make network requests to any backend service, analytics provider, AI API, or third-party server.

The extension does not call Anthropic, OpenAI, Claude, ChatGPT, or any other AI provider API.

## Permissions

AI Chat TOC requests the `storage` permission.

This permission is used only to save the local `ctoc_intro_hint_seen` boolean flag described above. It is not used to store conversation content or user preferences.

## Supported Sites

AI Chat TOC runs only on supported AI chat domains declared in the extension manifest:

- `https://claude.ai/*`
- `https://chatgpt.com/*`
- `https://chat.openai.com/*`

The extension only activates its sidebar on supported conversation pages. It does not modify, delete, rename, export, or share conversations.

## Third-Party Services

AI Chat TOC does not use third-party analytics, advertising SDKs, remote configuration, or external JavaScript.

## Changes to This Policy

This privacy policy may be updated if the extension behavior changes. Any future change that introduces new data processing, storage, permissions, or network behavior should be reflected in this policy before release.

## Contact

For privacy questions or support, contact:

```text
https://github.com/ryviuszero/ai-toc/issues
```

## Disclaimer

AI Chat TOC is not affiliated with Anthropic, Claude, OpenAI, or ChatGPT.
