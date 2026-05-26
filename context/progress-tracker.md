# 进度跟踪

每完成一项有意义的实现变更后更新此文件。

## 当前阶段

- **P1 — Unit 01 项目脚手架完成，待进入 Unit 02**

## 当前目标

- 进入 Unit 02：实地 DOM 探测，确认 Claude 选择器、颜色 token、对话 ID 模式与流式输出检测信号。

## 已完成

- **Unit 01 — 项目脚手架**：已用 WXT 0.20.26 vanilla TypeScript 模板初始化根目录脚手架；配置最小 MV3 manifest、`storage` 权限、`https://claude.ai/*` content script matches、16/48/128 临时图标；content script 只在 `/chat/` 页面打印 `[CTOC] loaded`。验证通过：`corepack pnpm compile`、`corepack pnpm build`、`corepack pnpm dev` 启动并生成 `.output/chrome-mv3-dev/manifest.json`。
- 上下文系统建立（`CLAUDE.md` + `context/` 下 6 个上下文文件 + `context/specs/00-build-plan.md`）。
- 原 "AI 对话目录" 扩展的标题丢失 bug 根因已在浏览器中实测确认：claude.ai 的 user-message 元素有 `display: grid; overflow: hidden`，导致 `innerText` 返回 `""`。`textContent` 返回正确的消息文本。
- 适配器接口契约已在 `architecture.md` 中以 TypeScript `interface PlatformAdapter` 定义。
- 设计 token 初稿（浅色 + 深色）已记录在 `ui-context.md` 中，等待 Unit 02 实地校准。
- 构建单元拆分完成（11 个 MVP 单元 + 3 个 MVP 外可选单元），写入 `00-build-plan.md`。
- 技术栈调研完成，由 vanilla JS 改为 WXT + TypeScript。
- 市场调研完成（7+ 个同类插件），确立"做好一件事"产品哲学并落到所有相关文件。
- 文档 review 后的实现阻塞项已修正：在 `00-build-plan.md` 当前构建计划基础上，明确 manifest 权限、折叠动画策略、目标消息闪烁例外、重复文本稳定 ID 策略，并将 engine、observer、store 拆成独立单元。

## 进行中

- 无。等待开始 Unit 02。

## 下一步

- **Unit 02** — 实地 DOM 探测：在浏览器中跑侦察脚本，记录确认的选择器、颜色 token、对话 ID 模式、流式输出检测信号，同步更新 `ui-context.md` 与 `progress-tracker.md`。

## 待解决问题

- `getConversationId()` 应该解析哪种对话 ID 模式？URL 形如 `https://claude.ai/chat/<uuid>`，Unit 02 时确认。
- claude.ai 的左侧栏是否占据 `position: fixed` 空间？如果是，280px 右侧边栏在较窄视口下可能与消息列重叠。在 Unit 07 侧边栏外壳实现时验证并记录。
- 流式输出检测（`isStreaming()`）— Unit 02 时找到标志 DOM 信号。候选：`button[aria-label*="Stop"]` 的存在、打字光标元素的存在。

## 架构决策

- **"做好一件事"产品哲学**（关键决策）— 经过对市场上 7+ 个同类插件的调研，发现它们普遍犯同一个错：在小面板里堆功能（搜索、tab、工具图标、收藏），结果连"目录"这件最基本的事都做不好（Scroll 的截图显示 "No items found"）。本项目反向操作：MVP 只做目录+跳转+高亮+折叠+主题跟随，删除所有原计划中的 V1 功能（搜索、收藏、二级标题、配置页、导出等），只保留两个"对不用的人完全不存在"的可选增强（滚动条 mini-map、键盘快捷键）。**判断新功能的唯一标尺：它能不能不要？能不要就不要。** 配套的硬约束写在 `ui-context.md` 的 "Header 元素硬约束" 小节。
- **WXT + TypeScript + 无前端框架** — 2026 年严肃 Chrome 扩展的事实标准栈（Dark Reader、refined-github、SponsorBlock 都是 TS）。WXT 提供 HMR、自动 manifest、跨浏览器构建。前端框架对一个侧栏 + 列表 + 按钮的 UI 来说是杀鸡用牛刀，所以仍用原生 DOM。**初始决策曾选 vanilla JS + 无构建，调研后改为 WXT + TS——理由：适配器接口的契约约束特别受益于编译期检查，HMR 节省大量"改一行→重新加载扩展"的时间。**
- **Manifest V3 内容脚本独立运行** — 无 service worker，无 background。用户不在 claude.ai 上时扩展什么也不做。
- **内容脚本覆盖 `https://claude.ai/*`，但仅 chat 页面激活** — 这样能覆盖用户从首页或 Projects 经 SPA 路由进入对话的路径；非 chat 页面不挂载 UI，不打印加载日志。
- **从第一天就用适配器模式** — 即便 MVP 只支持 Claude，引擎和 UI 也不能含 Claude 专属选择器。这是 `architecture.md` 的不变量 1。
- **基于内容哈希 + 同文本出现序号的稳定 ID，而非全局数组下标 ID** — 修复原插件那一类 bug：编辑/分支某条消息会让所有后续下标错位，导致活跃高亮、跳转锚点指向错误目标。纯内容哈希会让重复的"继续"等短消息冲突，因此 ID 规则固定为文本哈希加同文本出现序号。
- **pnpm 作为包管理器** — 锁文件用 `pnpm-lock.yaml`，磁盘占用比 npm 小，安装更快。

## Session Notes

- 参考插件源码（从 Chrome Web Store 下载的 "AI 对话目录" v1.2.0）位于 `C:\Users\mywin\Desktop\下载\`。可用于交叉对照选择器策略——但它的 `getMessageText` 就是 bug 源头。
- Chrome MCP 浏览器已连接，可做实地 DOM 验证（`Browser 1`，device `549c5a0c-b0d1-46f1-8975-940090eaa440`）。在把任何选择器写进 `src/adapters/claude.ts` 前使用它验证。
