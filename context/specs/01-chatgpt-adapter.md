# P2 Unit 01 — ChatGPT 适配构建计划

## 背景

Claude MVP 已经实现，下一步可以考虑在上架 Chrome Web Store 前加入 ChatGPT 支持。这个计划的目标不是把产品变复杂，而是验证现有适配器架构能否低成本扩展到第二个平台。

ChatGPT 适配必须保持当前产品哲学：只做用户消息目录、点击跳转、当前项高亮、默认折叠 tab、主题跟随。不新增搜索、收藏、导出、设置页、平台切换 UI、拖拽宽度或任何需要用户理解的新模式。

本文件是 P2 阶段的 mini build plan，不是 `00-build-plan.md` 里的 MVP Unit 01。实施时仍以 `00-build-plan.md` 为总入口，并从其中的 P2 入口跳转到本文件。P2 使用一个实现分支一气呵成推进；下方子单元用于规定执行顺序、回归检查点和提交拆分参考，不作为独立分支边界。

这是一个产品 scope 变更计划。正式实现 P2-01 前必须先确认以下前置条件：

- P1 人工浏览器审阅已完成；或者明确接受在 P1 尚未人工审阅完成时推进 ChatGPT 适配的风险。
- `project-overview.md` 已从 Claude-only MVP 表述更新为 Claude + ChatGPT P2 方向，或明确记录 ChatGPT 仍是未发布的 P2 scope。
- `progress-tracker.md` 已把当前阶段从 P1 审阅状态切到 P2 计划/实施状态。

## 开源借鉴边界

开源项目只作为工程情报来源，不作为视觉或产品形态参考。

允许借鉴：

- ChatGPT DOM selector 候选。
- SPA 路由和内容更新处理经验。
- 长对话、streaming、历史消息懒加载等边界场景。
- 权限范围和域名兼容经验。
- 可转化为验证清单的失败案例。

不允许借鉴：

- 独立风格 sidebar。
- 顶部或右上角 "TOC" 浮动按钮。
- header 标题栏、工具栏、搜索框、checkbox、导出按钮。
- 折叠树、Markdown heading 层级目录、assistant 回复标题目录。
- 拖拽宽度、持久化偏好、设置页。
- 与 ChatGPT 原生视觉不一致的品牌色、重阴影、插件感 UI。

设计原则：同一个扩展在不同宿主页面中自然适配。ChatGPT 版本应像 ChatGPT 原生界面里长出来的低干扰目录，而不是另一个 ChatGPT TOC 插件的复制。

## 参考项目

- `cuongnbms/chatgpt-outline-extension`：证明 ChatGPT conversation outline 的产品形态可行；不采用其 background/service worker + extension icon 注入模型。
- `WindZZzzZZzz/gpt-toc-extension`：可参考 `[data-message-author-role="user"]` / `[data-message-author-role="assistant"]` 等 DOM 信号；不采用其 assistant heading TOC 产品形态。
- `revivalstack/ai-chat-exporter`：可参考 `section[data-testid^="conversation-turn-"]`、`data-turn`、`.whitespace-pre-wrap` 等提取线索；不采用其导出、搜索、checkbox、跨平台重 UI。
- `naihaoko/webgpt-analyzer-extension`：可参考其对 ChatGPT 数据结构演进的风险意识；不采用 API/认证/后台数据路线。

## Scope

### P2 做

- 新增 ChatGPT 平台适配器。
- 让现有内容脚本能根据 host 选择 Claude 或 ChatGPT adapter。
- 让同一套 engine、observer、sidebar、list、active highlight、flash 反馈在 ChatGPT 对话页工作。
- 为 ChatGPT 应用一组符合宿主页面的浅色/深色视觉 token。
- 扩展 manifest/content script matches 到 ChatGPT 域名。
- 保持 Claude 现有行为不回退。

### P2 不做

- 不支持 Gemini、Copilot、Grok、Perplexity、Poe 等其他平台。
- 不做 ChatGPT 历史对话列表搜索。
- 不读取 ChatGPT API、localStorage、IndexedDB、React internals 或任何认证 token。
- 不主动加载懒加载历史消息；目录只反映当前 DOM 中存在的用户消息。
- 不对 assistant 回复生成 Markdown heading 目录。
- 不新增除一次性位置提示标记所需 `storage` 以外的任何持久化权限。
- 不新增 background/service worker。
- 不新增设置项或平台开关。
- 不持久修改 ChatGPT 页面自身 DOM。与 Claude 一样，唯一允许触碰宿主消息元素的是点击跳转时临时添加 `ctoc-flash-target` class，并在动画结束后移除。

## 目标域名

第一版支持：

- `https://chatgpt.com/*`
- `https://chat.openai.com/*`

`chat.openai.com` 作为旧域名一起支持。即便它在多数情况下重定向到 `chatgpt.com`，第一版仍纳入 matches，减少用户从旧链接进入时的不确定性。

## 路由规则

ChatGPT 对话页候选模式：

- `/c/<conversation-id>`

非对话页必须静默不挂载：

- `/`
- `/gpts`
- `/g/<id>`
- `/library`
- `/settings`
- 其他非 conversation 页面

`getConversationId()` 只在确认当前是对话页时返回稳定 key；否则返回 `null`。

## DOM 探测要求

在写入 `src/adapters/chatgpt.ts` 前，必须先在真实 ChatGPT 页面验证以下候选。

本文件中的 DOM 验证规则按目标平台替换为 ChatGPT。这里的“实地确认”指开发实现时在真实浏览器里打开 `chatgpt.com` / `chat.openai.com` 的真实对话页面，运行探测脚本，验证选择器、文本提取、滚动容器、主题和 streaming 信号，然后再把确认过的结果写入实现。正式实施 P2 前，应同步把 `context/ai-workflow-rules.md` 中写死 Claude 的 DOM 验证描述泛化为“目标平台”。

### 用户消息 selector 候选

优先候选：

```js
document.querySelectorAll('section[data-testid^="conversation-turn-"][data-turn="user"]')
```

备选候选：

```js
document.querySelectorAll('[data-message-author-role="user"]')
```

辅助检查：

```js
document.querySelectorAll('section[data-testid^="conversation-turn-"]')
```

验收标准：

- 返回顺序与页面视觉顺序一致。
- 只返回用户消息，不混入 assistant、tool、system、reasoning、canvas 内容。
- 每个元素能作为 `scrollIntoView` 的目标。
- 编辑/重试/分支后的当前页面 DOM 不产生明显重复条目。

### 文本提取候选

优先从用户消息内部的正文容器取 `textContent`：

```js
el.querySelector('.whitespace-pre-wrap')?.textContent?.trim()
```

必要时 fallback 到：

```js
el.textContent?.trim()
```

验收标准：

- 普通文本消息非空。
- 多段文本保留可读空格，连续空白折叠后仍正确。
- 不混入 "You said"、复制按钮、编辑按钮、重试按钮、时间、隐藏辅助文本等 UI 文案。
- 不使用 `innerText` 作为默认路径；只有在实测 `textContent` 会混入不可接受内容时，才重新评估。

### 滚动容器

候选：

```js
document.scrollingElement ?? document.documentElement
```

如果 ChatGPT 使用内部滚动容器，必须实测确认：

- 容器拥有真实 scrollTop。
- 用户自然滚动时 IntersectionObserver 能正确触发 active 项变化。
- `scrollIntoView({ behavior: 'smooth' })` 能把目标消息滚到可见区域。

### Streaming 信号

候选只作为防抖/降噪辅助，不影响正确性。

需要实测：

- ChatGPT 生成中是否有稳定 Stop 按钮 aria-label。
- 生成中 user message 是否已经稳定出现在 DOM。
- streaming 期间扫描是否会导致重复条目或标题变化。

如果找不到稳定 streaming 信号，`isStreaming()` 可以保守返回 `false`，但必须通过 engine 的稳定 ID 和 observer 防抖避免 UI 抖动。

### 主题信号

需要实测：

- `<html>` / `<body>` 是否有 dark/light class 或 data attribute。
- `color-scheme` 是否可靠。
- body/main 背景亮度 fallback 是否可靠。

ChatGPT token 必须来自宿主页面近似 computed style，不复用 Claude token。

### 布局安全区

当前侧边栏 top/bottom、tab 中线位置最初按 Claude 页面调校。ChatGPT 适配必须额外验证：

- 右侧 tab 不遮挡 ChatGPT 顶部操作区。
- 展开面板不遮挡底部 composer 的主要输入和发送按钮。
- `--ctoc-panel-top`、`--ctoc-panel-bottom`、`--ctoc-floating-toggle-top` 是否需要平台级 token 覆盖。
- 移动或窄窗口下不引入新的覆盖问题；若无法优雅支持，第一版可以只保证常规桌面宽度。

## 分支

P2 ChatGPT 适配使用一个实现分支：

- `feat/p2-01-chatgpt-adapter`

下方子单元不是分支边界，而是执行顺序、回归检查点和提交拆分参考。整个 P2-01 可以一气呵成完成，但必须按子单元顺序推进：每完成一个子单元，运行对应验证并更新 `progress-tracker.md`。提交可以按子单元拆分，也可以在验证完整后整理为少量逻辑清晰的提交；不要把未验证的中间状态合回 main。

## P2 子单元列表

### 01.1 ChatGPT DOM probe

产出：

- 一段临时浏览器探测记录，确认 selector、文本提取、conversation id、主题信号和 streaming 信号。
- 确认 ChatGPT 页面布局安全区：panel top/bottom、tab 位置、composer 遮挡风险。
- 不写业务代码。

验证：

- 至少在一个普通长对话和一个正在生成的对话中验证。
- 记录哪个 selector 被采用，哪个 selector 被放弃，原因是什么。
- 验证 `chatgpt.com` 和 `chat.openai.com` 两个域名的实际跳转/加载行为。
- 需要同步：`context/progress-tracker.md`。如确认 token 或布局值，应同步 `context/ui-context.md`。

### 01.2 Manifest matches

产出：

- content script matches 增加确认后的 ChatGPT 域名。
- 除当前全局一次性位置提示标记所需 `storage` 外，不新增其他 `permissions`。
- 不声明 `host_permissions`。如果构建产物出现额外 host permissions，视为需要先审查的 manifest 变更。
- 在尚未接入 ChatGPT adapter 前，ChatGPT 页面允许注入 content script，但必须因为没有匹配 adapter 而静默返回，不挂载 UI。

验证：

- Claude 对话页仍能挂载。
- ChatGPT 页面不挂载、不打印 `[CTOC] loaded`、不抛错。
- 非目标域名不注入。
- 需要同步：`context/architecture.md` 的 Manifest 模型、`context/project-overview.md` 的支持平台范围、`context/progress-tracker.md`。

### 01.3 Adapter registry

产出：

- 内容脚本从单一 `claudeAdapter` 改为按 host 选择 adapter。
- 未匹配 host 静默返回。
- Claude 现有流程不变。
- registry 使用稳定平台 ID，而不是 adapter 的显示名作为内部 key。建议形态为 `{ id: 'claude' | 'chatgpt', adapter, tokens }` 或等价结构。

约束：

- 不把平台分支写进 engine/UI。
- debug window 指向当前 adapter。
- `PlatformAdapter.name` 继续作为显示名，不作为 token 或 registry 的稳定配置 key。

验证：

- Claude 对话页仍能挂载。
- ChatGPT 非对话页不挂载。
- 需要同步：如新增 adapter registry 模块或入口职责变化，更新 `context/architecture.md`。

### 01.4 ChatGPT adapter

产出：

- 新增 `src/adapters/chatgpt.ts`，实现 `PlatformAdapter`。

约束：

- 所有 ChatGPT DOM selector 只出现在此文件。
- `getUserMessages()` 出错返回 `[]`。
- `getMessageText()` 返回规范化纯文本。
- `getConversationId()` 非对话页返回 `null`。
- 不读取或修改 ChatGPT 消息内容。点击跳转的临时 flash class 必须由现有 engine/UI 路径处理，动画结束移除。

验证：

- `window.__ctoc_debug_adapter.getUserMessages()` 返回正确用户消息元素。
- `getMessageText()` 对每条用户消息返回非空真实文本。
- 不出现占位标题。
- 需要同步：`context/architecture.md` 的模块边界加入 `src/adapters/chatgpt.ts`。

### 01.5 ChatGPT theme tokens

产出：

- 新增 ChatGPT 浅色/深色 token。
- ThemeManager 根据当前 adapter 应用对应平台 token。
- token 选择采用稳定平台 ID，例如 `Record<PlatformId, Record<ThemeMode, CssTokenMap>>` 或等价的 `getPlatformTokens(platformId, mode)` 小函数；不要在 UI 中散落 `if adapter.name === ...` 分支。

约束：

- 不复用 Claude 视觉风格。
- 不引入新的 UI 组件。
- 不出现裸颜色；颜色进入 token。
- 不使用 `PlatformAdapter.name` 作为 token key。若需要新增 `PlatformId` 类型或 adapter registry 结构，应同步更新 `architecture.md`。
- 不修改 `PlatformAdapter` 接口，除非实测证明 registry 结构无法满足 token 选择。

验证：

- ChatGPT 浅色和深色模式下，tab、面板、hover、active、focus、flash 都可见且低干扰。
- Claude token 不受影响。
- 需要同步：`context/ui-context.md`，如 token 结构变化也同步 `context/architecture.md`。

### 01.6 End-to-end polish

产出：

- ChatGPT 上目录生成、点击跳转、目标闪烁、active 高亮、SPA 切换、默认折叠 tab 全部通过。

验证：

- `pnpm compile`
- `pnpm build`
- `pnpm zip`
- Claude 回归验证
- ChatGPT 手工浏览器验证
- 需要同步：`context/progress-tracker.md`。如果产品文案从 Claude-only 变为 Claude + ChatGPT，更新 `context/project-overview.md`。

## 验证矩阵

### Claude 回归

- Claude chat 页面能挂载。
- Claude 非 chat 页面不挂载。
- 目录条目仍显示真实用户消息。
- 点击跳转和 active 高亮仍正常。
- 浅色/深色主题仍正常。

### ChatGPT happy path

- 打开 `https://chatgpt.com/c/<id>` 后默认只显示右侧低干扰 tab。
- 展开后目录显示所有当前 DOM 中的用户消息。
- 每条目录标题来自真实用户消息文本。
- 点击条目滚动到对应用户消息。
- 目标消息短暂闪烁后恢复。
- 自然滚动时当前可见用户消息对应条目高亮。
- 点击多个条目不会自动收起，用户可以连续导航。
- 点击面板外部或按 Esc 收起。

### ChatGPT SPA

- 从首页进入对话后挂载。
- 从一个对话切到另一个对话后旧目录清空，新目录重建。
- 离开对话页后侧栏销毁。
- 浏览器后退/前进后状态正确。

### ChatGPT 边界

- 正在生成回复时不重复条目。
- 用户消息很短、重复、只有一句 "continue" 时 ID 不冲突。
- 用户消息很长时标题截断正常。
- 包含代码、列表、中文、英文、emoji 的用户消息提取可读。
- 文件/图片消息若无法可靠提取文本，可以不显示；不能显示错误 UI 文案。
- 历史消息懒加载导致 DOM 中不存在的消息，不强行补齐。

## 成功标准

1. Claude 行为无回退。
2. ChatGPT 普通长对话中，每条目录项都显示实际用户消息文本。
3. ChatGPT 不显示 `(消息 N)` 或类似占位。
4. ChatGPT 切换对话后 1 秒内旧条目消失，新条目重建。
5. ChatGPT 生成回复时目录不闪烁、不重复。
6. ChatGPT 浅色/深色模式下视觉低干扰且与宿主协调。
7. 引擎和 UI 中不出现 ChatGPT DOM selector。
8. 不新增后台、设置页、除一次性位置提示标记以外的 storage 用途或网络请求。
9. ChatGPT 页面不被持久修改；临时 flash class 会在动画结束后移除。

## 开放问题

- ChatGPT 是否存在更稳定的 user message selector：开发时在真实浏览器中实地确认后决定。
- ChatGPT 内部滚动容器是否与 Claude 一样可用 `document.scrollingElement`：开发时确认。
- ChatGPT streaming 信号是否足够稳定，是否值得实现：开发时确认；若不稳定，`isStreaming()` 可以保守返回 `false`。
- 文件/图片消息只以可可靠提取的文本为标题；没有文本则不显示该条，不能用附件名、按钮文案或占位符冒充标题。
