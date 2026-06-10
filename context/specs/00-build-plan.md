# 构建计划

Claude 对话目录扩展按顺序排列的单元列表。每个单元只产出一个可见可验证的结果，且只跨一个系统边界。按顺序构建，不跳跃。

一个单元"完成"的定义：本文件中该单元的产出已经实现，横跨所有单元的验证项通过，且 `progress-tracker.md` 已更新。

## 单元列表

| # | 名称 | 产出 | 依赖 |
|---|------|------|------|
| 01 | 项目脚手架 | `pnpm dlx wxt@latest init` 初始化项目（选 "vanilla" 模板，TS）。调整目录结构以符合 `architecture.md` 的模块边界。配置 `wxt.config.ts` 的 matches/icons：matches 为 `https://claude.ai/*`，不声明额外 permissions，图标先使用 16/48/128 三个临时占位 PNG。一个空的 `entrypoints/content/index.ts` 在 chat 页面向 console 打印 `[CTOC] loaded`，在非 chat 页面静默返回。验证 `pnpm dev` 起得起来、扩展能加载、`pnpm compile` 类型检查通过。 | — |
| 02 | 实地 DOM 探测 | 一段浏览器端的侦察脚本（放在 `context/probes/`，不打包），记录：确认的选择器、读取到的颜色 token、对话 ID 模式、流式输出检测信号。同步更新 `ui-context.md` 的 token 值与 `progress-tracker.md` 的开放问题。 | 01 |
| 03 | Claude 适配器 | `src/adapters/interface.ts`（TypeScript 接口契约）与 `src/adapters/claude.ts`（按已验证的选择器实现接口）。手动验证：在浏览器控制台执行 `window.__ctoc_debug_adapter.getUserMessages()` 应返回正确元素，`getMessageText` 应返回非空文本。`pnpm compile` 通过。 | 02 |
| 04 | 引擎 | `src/core/engine.ts`。引擎接入适配器；通过 `update` 事件抛出 items（每项带稳定 ID：消息文本哈希 + 同文本出现序号，以及已缓存标题）。此单元尚无 UI、observer、storage——通过手动调用 scan 并在 console 打印 items 数组验证。 | 03 |
| 05 | Observer | `src/core/observer.ts`。封装 `MutationObserver` + 定时轮询，共享防抖，只抛出单一 `change` 事件并触发 engine rescan。通过模拟 DOM 变化观察 items 更新验证。 | 04 |
| 06 | UI 状态策略 | 不持久化折叠状态或任何用户偏好；侧边栏每次页面加载默认折叠成低干扰 tab。入口发现通过商店截图和说明完成，不在运行时显示一次性位置提示。 | 05 |
| 07 | 侧边栏外壳 + 主题 | `src/ui/sidebar.ts`、`src/ui/theme.ts`、`entrypoints/content/style.css`。空的侧边栏挂载到 claude.ai chat 页面，根据当前主题应用正确的 token 集，能折叠/展开。尚不渲染列表。 | 06 |
| 08 | 列表渲染 + 点击跳转 | `src/ui/list.ts`。侧边栏显示真实的目录条目。点击任一条目 → 页面滚动到对应消息 → 目标闪烁。完成 MVP 端到端的 happy path 验证。 | 07 |
| 09 | 活跃条目高亮 | 在侧边栏内接入 `IntersectionObserver`，把当前视口中可见消息对应的条目高亮。在浅色和深色主题下都可见。 | 08 |
| 10 | SPA 路由处理 | 内容脚本入口处理 URL 变化：在 `https://claude.ai/*` 已注入的内容脚本中，仅当 URL 进入 `/chat/` 时挂载；离开 chat 或切换对话时拆掉旧的引擎/UI，为新对话重建。切换对话时无残留条目。 | 09 |
| 11 | 抛光打磨 | 空状态/加载态、挂载动画、焦点样式、ARIA 角色、清理 console 报错。`pnpm zip` 产出可上架包。锁定 MVP。 | 10 |

## MVP 之外（11 完成、用户验证后再考虑）

按"做好一件事"哲学，MVP 之外只保留**对不使用它的人完全不存在**的无感增强：

| # | 名称 | 产出 |
|---|------|------|
| 12 | 滚动条 mini-map | 在原生滚动条对应位置叠加小色块，标记每条用户消息位置。无 header 元素新增，无设置项。 |
| 13 | 键盘快捷键 | `Cmd/Ctrl + ↑/↓` 在用户消息间跳转。无可见 UI。 |
| P2-01 | ChatGPT 适配（暂停） | 详见 `context/specs/01-chatgpt-adapter.md`。由于 ChatGPT 官方正在灰度测试相似目录/页面导航能力，当前 Chrome Web Store 发布范围回退为 Claude-only；如后续恢复 ChatGPT 支持，必须重新评估是否与官方 UI 冲突，并按该文件重新验证 DOM、manifest matches、adapter、theme tokens 和 E2E。 |

**已审议后明确放弃的功能**（不要再提议为 spec）：

- 搜索过滤、收藏/星标、Markdown 二级标题、自定义宽度位置、配置页、对话导出、"只看提问"toggle。理由见 `project-overview.md` 的"明确不做的事"。

## 排序理由

- **02 在 03 之前**：未经实地验证的 Claude 适配器，就是我们正在修的 bug。先探测。
- **04、05、06 分开**：engine、observer、UI 状态策略分别跨数据建模、DOM 变化监听、权限/持久化决策三个边界，拆开后每步都能独立验证。
- **04 在 07 之前**：引擎必须先产生正确数据，UI 再消费它；否则 UI bug 和数据 bug 会缠在一起。
- **07 在 08 之前**：先渲染外壳但不渲染列表，可以隔离主题应用的正确性验证。
- **10（SPA 路由）在 11（打磨）之前**：一个抛光但切换对话会坏的 UI，比一个不抛光但每个对话都正常工作的 UI 更糟。
- **11 之后只保留无感增强**：详细放弃理由见 `project-overview.md`"明确不做的事"。这里只保留滚动条 mini-map、键盘快捷键两项 V1 候选——它们对不使用的用户完全不存在。

## 分支

每个构建单元对应一个分支，命名为 `feat/<两位单元号>-<简短英文名>`，例如 `feat/01-scaffolding`。分支命名、工作流、main 不变量、commit 风格等完整 Git 纪律见 `context/ai-workflow-rules.md`。

## 每个单元的验证策略

横跨所有单元的反复检查项：

- 在 `https://claude.ai/chat/*` 上扩展加载无 console 报错。
- 在 `https://claude.ai/`、`https://claude.ai/projects` 等非 chat 页面不挂载侧边栏、不打印 `[CTOC] loaded`。
- `pnpm compile` 通过（TypeScript 类型检查）。
- `architecture.md` 中的不变量没有新增违反。
- `progress-tracker.md` 反映了本次工作。
- UI 类单元：浅色和深色 Claude 主题都可见且正常。
- 适配器/引擎类单元：在浏览器中实地验证，而非仅靠读代码。
