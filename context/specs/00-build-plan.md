# 构建计划

Claude 对话目录扩展按顺序排列的单元列表。每个单元只产出一个可见可验证的结果，且只跨一个系统边界。按顺序构建，不跳跃。

一个单元"完成"的定义：它自己的 spec 文件里的验证检查表全部通过，且 `progress-tracker.md` 已更新。

## 单元列表

| # | 名称 | 产出 | 依赖 |
|---|------|------|------|
| 01 | 项目脚手架 | `pnpm dlx wxt@latest init` 初始化项目（选 "vanilla" 模板，TS）。调整目录结构以符合 `architecture.md` 的模块边界。配置 `wxt.config.ts` 的 matches/permissions/icons。一个空的 `entrypoints/content/index.ts` 在 claude.ai 上向 console 打印 `[CTOC] loaded`。验证 `pnpm dev` 起得起来、扩展能加载、`pnpm compile` 类型检查通过。 | — |
| 02 | 实地 DOM 探测 | 一段浏览器端的侦察脚本（放在 `context/probes/`，不打包），记录：确认的选择器、读取到的颜色 token、对话 ID 模式、流式输出检测信号。同步更新 `ui-context.md` 的 token 值与 `progress-tracker.md` 的开放问题。 | 01 |
| 03 | Claude 适配器 | `src/adapters/interface.ts`（TypeScript 接口契约）与 `src/adapters/claude.ts`（按已验证的选择器实现接口）。手动验证：在浏览器控制台执行 `window.__ctoc_debug_adapter.getUserMessages()` 应返回正确元素，`getMessageText` 应返回非空文本。`pnpm compile` 通过。 | 02 |
| 04 | 引擎 + Observer + Store | `src/core/engine.ts`、`src/core/observer.ts`、`src/core/store.ts`。引擎接入适配器；通过 `update` 事件抛出 items（每项带稳定的内容哈希 ID 和已缓存标题）。Store 封装 `chrome.storage.local`。此单元尚无 UI——通过 console 打印 items 数组验证。 | 03 |
| 05 | 侧边栏外壳 + 主题 | `src/ui/sidebar.ts`、`src/ui/theme.ts`、`entrypoints/content/style.css`。空的侧边栏挂载到 claude.ai 上，根据当前主题应用正确的 token 集，能折叠/展开且状态持久化。尚不渲染列表。 | 04 |
| 06 | 列表渲染 + 点击跳转 | `src/ui/list.ts`。侧边栏显示真实的目录条目。点击任一条目 → 页面滚动到对应消息 → 目标闪烁。完成 MVP 端到端的 happy path 验证。 | 05 |
| 07 | 活跃条目高亮 | 在侧边栏内接入 `IntersectionObserver`，把当前视口中可见消息对应的条目高亮。在浅色和深色主题下都可见。 | 06 |
| 08 | SPA 路由处理 | 内容脚本入口处理 URL 变化：拆掉旧的引擎/UI，为新对话重建。切换对话时无残留条目。 | 07 |
| 09 | 抛光打磨 | 空状态/加载态、挂载动画、焦点样式、ARIA 角色、清理 console 报错。`pnpm zip` 产出可上架包。锁定 v0.1.0 MVP。 | 08 |

## MVP 之外（09 完成、用户验证后再考虑）

按"做好一件事"哲学，MVP 之外只保留**对不使用它的人完全不存在**的无感增强：

| # | 名称 | 产出 |
|---|------|------|
| 10 | 滚动条 mini-map | 在原生滚动条对应位置叠加小色块，标记每条用户消息位置。无 header 元素新增，无设置项。 |
| 11 | 键盘快捷键 | `Cmd/Ctrl + ↑/↓` 在用户消息间跳转。无可见 UI。 |
| 12 | ChatGPT 适配器 | 仅当 Claude MVP 在真实用户中获得验证后才考虑。新建 `src/adapters/chatgpt.ts`；引擎和 UI 不动。 |

**已审议后明确放弃的功能**（不要再提议为 spec）：

- 搜索过滤、收藏/星标、Markdown 二级标题、自定义宽度位置、配置页、对话导出、"只看提问"toggle。理由见 `project-overview.md` 的"明确不做的事"。

## 排序理由

- **02 在 03 之前**：未经实地验证的 Claude 适配器，就是我们正在修的 bug。先探测。
- **04 在 05 之前**：引擎必须先产生正确数据，UI 再消费它；否则 UI bug 和数据 bug 会缠在一起。
- **05 在 06 之前**：先渲染外壳但不渲染列表，可以隔离主题应用的正确性验证。
- **08（SPA 路由）在 09（打磨）之前**：一个抛光但切换对话会坏的 UI，比一个不抛光但每个对话都正常工作的 UI 更糟。
- **9 之后只保留无感增强**：详细放弃理由见 `project-overview.md`"明确不做的事"。这里只保留滚动条 mini-map、键盘快捷键两项 V1 候选——它们对不使用的用户完全不存在。

## 分支

每个 spec 对应一个分支，命名为 `feat/<spec 文件名去掉 .md>`。分支命名、工作流、main 不变量、commit 风格等完整 Git 纪律见 `context/ai-workflow-rules.md`。

## 每个单元的验证策略

每个单元的 spec 文件（`01-scaffolding.md`、`02-dom-probe.md` 等）都带自己的检查表。横跨所有单元的反复检查项：

- 在 `https://claude.ai/` 上扩展加载无 console 报错。
- `pnpm compile` 通过（TypeScript 类型检查）。
- `architecture.md` 中的不变量没有新增违反。
- `progress-tracker.md` 反映了本次工作。
- UI 类单元：浅色和深色 Claude 主题都可见且正常。
- 适配器/引擎类单元：在浏览器中实地验证，而非仅靠读代码。
