# Chrome Web Store 发布准备

本文档记录 `AI Chat TOC` 上架 Chrome Web Store 前必须完成的检查、素材、文案和提交流程。它不是新的功能构建单元；除非明确标记为代码阻塞项，否则本文件只约束发布准备。

官方参考：

- Publish in the Chrome Web Store: https://developer.chrome.com/docs/webstore/publish
- Complete your listing information: https://developer.chrome.com/docs/webstore/cws-dashboard-listing
- Fill out the privacy fields: https://developer.chrome.com/docs/webstore/cws-dashboard-privacy
- Supplying Images: https://developer.chrome.com/docs/webstore/images

## 当前发布候选

- 扩展名：`AI Chat TOC`
- 版本：`0.1.0`
- 支持平台：Claude、ChatGPT
- 包管理：pnpm
- 技术形态：Manifest V3 内容脚本扩展
- 发布包命令：`corepack pnpm zip`
- 发布包路径：`.output/claude-toc-extension-0.1.0-chrome.zip`

发布前必须重新生成 zip，不要复用旧产物。

```powershell
corepack pnpm compile
corepack pnpm build
corepack pnpm privacy:check
corepack pnpm zip
```

## 发布前硬性阻塞项

以下任一项未完成，不提交审核。

- `corepack pnpm compile` 通过。
- `corepack pnpm build` 通过。
- `corepack pnpm privacy:check` 通过，且检查的是刚生成的 `.output/chrome-mv3/manifest.json`。
- `corepack pnpm zip` 通过。
- `.output/chrome-mv3/manifest.json` 只包含 `storage` permission，不包含 `host_permissions`、`background` 或 service worker。
- content script matches 只覆盖当前支持平台域名：
  - `https://claude.ai/*`
  - `https://chatgpt.com/*`
  - `https://chat.openai.com/*`
- 源码中无远程脚本加载、analytics SDK、外部 API 调用或用户数据上报。
- 源码中 `chrome.storage` 只用于 `src/ui/intro-state.ts` 的一次性引导标记；无 `chrome.identity` 或其他未在架构中声明的权限路径。
- 源码中无 `console.log`。
- 源码中不使用 `innerText` 提取消息正文。
- Claude 和 ChatGPT 人工 QA 均完成。
- 隐私政策 URL 已准备并可公开访问。
- `1280x800` 商店截图、small promo tile、store icon 已准备。
- Privacy tab、隐私政策和 Store Listing 文案对本地处理可见消息文本的描述一致。

## 人工 QA 矩阵

Codex 当前无法直接进入用户登录态页面，真实页面验收依赖人工浏览器检查。每次提交审核前至少完成以下矩阵。

### Claude

- `https://claude.ai/` 非对话页不挂载侧栏。
- `https://claude.ai/projects` 非对话页不挂载侧栏。
- `https://claude.ai/chat/<id>` 默认只显示右侧低干扰 tab。
- 展开后目录项来自真实用户消息文本。
- 20 轮左右长对话中不出现占位标题。
- 点击目录项滚动到对应用户消息。
- 目标消息短暂闪烁后恢复。
- 自然滚动时 active 高亮跟随当前可见用户消息。
- 切换到另一个对话后旧目录清空，新目录重建。
- 离开对话页后侧栏销毁。
- 浅色和深色主题都可见、低干扰、不遮挡 Share 或输入框。
- 控制台无 error。

### ChatGPT

- `https://chatgpt.com/` 非对话页不挂载侧栏。
- `https://chatgpt.com/c/<id>` 默认只显示右侧低干扰 tab。
- 展开后目录项来自真实用户消息文本。
- 长对话中不出现占位标题。
- 点击目录项滚动到对应用户消息。
- 目标消息短暂闪烁后恢复。
- 自然滚动时 active 高亮跟随当前可见用户消息。
- 从首页进入对话后挂载。
- 切换到另一个对话后旧目录清空，新目录重建。
- 离开对话页后侧栏销毁。
- 正在生成回复时目录不重复、不闪烁。
- 浅色和深色主题都可见、低干扰、不遮挡 composer。
- 控制台无 error。

### 边界样例

- 重复短消息，例如多次输入 `continue`，目录项仍能逐条跳转到正确位置。
- 中文、英文、代码块、列表混合的用户消息标题可读。
- 很长用户消息在目录中正常截断。
- 附件或图片消息如果无法可靠提取正文，可以不显示；不能显示按钮文案或占位符冒充标题。

## 商店素材

官方要求至少提供 store icon、small promotional image 和 1 张 `1280x800` 截图。为了首版质量，建议一次准备 3 张截图。

### 必需素材

- Store icon：`128x128` PNG。当前 zip 内已有 `public/icons/128.png`，发布前仍需检查透明边距、浅深背景可读性、是否避免官方品牌误导。
- Screenshot：至少 1 张 `1280x800`，最多 5 张。截图必须展示真实使用体验，不加内边距。
- Small promo tile：`440x280` PNG 或 JPEG。

### 推荐素材

- 3 张 `1280x800` 截图：
  - Claude 长对话中展开目录，显示真实用户消息标题。
  - ChatGPT 长对话中展开目录，显示右侧目录与正文关系。
  - 折叠 tab 状态，展示低干扰入口。
- Marquee promo tile：`1400x560` PNG 或 JPEG。可选，但如果后续想争取更好的商店展示位置，建议准备。
- Promo video：Dashboard 可能提供 YouTube video 字段。按官方图像指南，必需素材是 icon、small promo image 和 screenshot；video 如 Dashboard 当前 UI 标为必填则补齐，否则可跳过。
- Content rating / mature content：本扩展不包含 mature content；Dashboard 如出现该项，选择非 mature。

### 素材原则

- 不使用 Claude、Anthropic、OpenAI 或 ChatGPT 官方 logo。
- 不暗示这是官方功能。
- 不展示敏感真实对话；截图内容使用测试对话或公开无风险内容。
- 截图核心必须是产品真实界面，不做与实际 UI 不一致的营销 mock。
- promo tile 可以使用抽象目录视觉，但不要堆大量文字。

## Store Listing 文案草案

### Short description

```text
A minimal table-of-contents sidebar for Claude and ChatGPT conversations.
```

### Detailed description

```text
AI Chat TOC adds a lightweight table-of-contents sidebar to long Claude and ChatGPT conversations.

It lists your own messages in order, so you can jump back to earlier questions without manually scrolling through the entire thread. The sidebar stays collapsed by default, follows the host page theme, and only appears on supported conversation pages.

Core features:
- User-message table of contents for long conversations
- Click any item to jump back to that message
- Current visible message highlight while scrolling
- Default collapsed tab to avoid covering the chat
- Automatic light and dark theme matching
- Works on Claude and ChatGPT conversation pages

Privacy:
- No account system
- No analytics
- No external API calls
- No message upload
- Visible conversation text is processed locally on the page to build the table of contents
- No local or remote storage of conversation content
- Only a local boolean flag is stored to avoid showing the one-time tab discovery hint repeatedly

AI Chat TOC is not affiliated with Anthropic, Claude, OpenAI, or ChatGPT.
```

### Category

建议选择 `Productivity`。如果 Dashboard 分类名称变动，以最接近“生产力 / 工具”的官方分类为准。

### Language

首版建议 `English`。如果后续要做中文商店页，必须保证各语言版本描述的功能范围一致。

## Privacy tab 填写草案

### Single purpose

```text
AI Chat TOC provides a lightweight table-of-contents sidebar for supported AI chat conversation pages, listing the user's visible messages so they can quickly navigate long conversations.
```

### Permissions justification

当前 manifest 只应声明 `storage` 权限。如果 Dashboard 显示其他需要解释的权限，先停止提交并检查 manifest；不要为了过审临时编造解释。

`storage` 权限说明草案：

```text
The storage permission is used only to remember whether the one-time tab discovery hint has already been shown. It does not store conversation content, URLs, account data, or user preferences.
```

### Remote code

选择：

```text
No, I am not using remote code.
```

本项目不应加载或执行任何远程托管 JavaScript。

### Data usage

建议披露：

```text
The extension processes visible conversation text locally on the page to build the table of contents. It does not transmit, sell, or remotely store conversation content.
```

说明口径：

- 内容脚本会读取当前页面 DOM 中已经可见的用户消息文本，用于在同一页面内生成目录。
- 消息文本只存在于页面内存中。
- 扩展只向 `chrome.storage.local` 写入一个布尔值，用于避免重复显示一次性位置提示。
- 扩展不发送网络请求。
- 扩展不调用 Claude、OpenAI 或任何第三方 API。
- 扩展不使用 analytics。

### Privacy policy URL

发布前必须准备一个公开 URL。隐私政策建议包含：

- 扩展名称和用途。
- 本地读取并处理支持平台对话页中已经可见的用户消息文本，用于生成目录。
- 只在本地页面内读取可见消息文本生成目录。
- 不持久化对话内容。
- 不发送网络请求。
- 不出售、不共享用户数据。
- `chrome.storage.local` 只保存一个一次性位置提示布尔值。
- 支持联系邮箱或 issue URL。

## Distribution 设置

首版建议使用以下策略之一：

- `Unlisted`：适合先发给少量用户试用，不进入公开搜索。
- `Public` + deferred publishing：适合先过审，审核通过后手动决定发布时间。
- `Private`：适合先通过 Chrome Web Store 给 trusted testers 测试。选择此项时，必须先在 Developer Dashboard 的账号设置中配置 trusted tester 邮箱或 Google Groups。

如果还没有完成 Claude 和 ChatGPT 双平台人工 QA，优先选择 `Unlisted` 或继续本地测试，不直接 Public。

不做付费功能，支付相关字段保持免费。

## Test Instructions 草案

官方说明 Test Instructions 不是发布必需项，只在扩展需要受限凭据或付费账号才能完整测试时最有用。本扩展不需要额外服务账号，但功能依赖 reviewer 已能访问 Claude 或 ChatGPT 对话页。若提交该字段，使用以下说明；如果 Dashboard 不要求且没有可提供的测试账号，可留空。

```text
To test the extension:

1. Install the extension in Chrome.
2. Sign in to Claude or ChatGPT with any existing account that can open conversation pages.
3. Open a conversation page with multiple user messages:
   - https://claude.ai/chat/<conversation-id>
   - https://chatgpt.com/c/<conversation-id>
4. A small tab appears on the right side of the page.
5. Click the tab to open the table-of-contents sidebar.
6. Click a listed user message to scroll back to that message.

The extension does not require a separate extension account, backend service, API key, or paid plan. It only runs on supported conversation pages. Conversation text is processed locally on the page to build the table of contents and is not transmitted or stored.
```

## 提交步骤

1. 从最终分支确认工作区差异，只包含本次发布应包含的改动。
2. 运行 `corepack pnpm compile`。
3. 运行 `corepack pnpm build`。
4. 运行 `corepack pnpm privacy:check`。
5. 运行 `corepack pnpm zip`。
6. 检查 `.output/chrome-mv3/manifest.json`。
7. 在 Chrome 中加载 `.output/chrome-mv3` 做人工 QA。
8. 准备 store icon、`1280x800` 截图、small promo tile、隐私政策 URL。
9. 登录 Chrome Developer Dashboard。
10. Add new item，上传 `.output/claude-toc-extension-0.1.0-chrome.zip`。
11. 填写 Store Listing。
12. 填写 Privacy。
13. 设置 Distribution。
14. 如需要，填写 Test Instructions。
15. 选择是否 deferred publishing。
16. Submit for Review。

## 发布后检查

- 确认商店页描述、截图和隐私声明显示正确。
- 安装商店版本，而不是本地 unpacked 版本。
- 在 Claude 和 ChatGPT 各完成一次 smoke test。
- 记录审核反馈或拒审原因到 `context/progress-tracker.md`。
- 如果需要上传修复版本，先 bump manifest/package version，再重新 build/zip。

## 不要做

- 不为上架临时扩大权限。
- 不使用 storage 保存折叠状态、对话内容、URL、账号或平台信息；`storage` 仅用于一次性位置提示标记。
- 不添加 background/service worker。
- 不添加 analytics 或远程配置。
- 不使用官方品牌 logo。
- 不写“official”“native”“by Claude”“by OpenAI”等可能误导的文案。
- 不在 listing 中承诺未实现的平台或功能。
- 不展示用户真实敏感对话截图。
