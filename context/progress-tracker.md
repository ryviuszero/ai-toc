# 进度跟踪

每完成一项有意义的实现变更后更新此文件。

## 当前阶段

- **P1 — MVP Unit 01-11 已实现，待人工浏览器审阅**

## 当前目标

- 人工审阅完整 MVP：侧边栏显示、目录条目、跳转闪烁、活跃高亮、默认折叠 tab、SPA 切换清理。

## 已完成

- **Unit 01 — 项目脚手架**：已用 WXT 0.20.26 vanilla TypeScript 模板初始化根目录脚手架；配置最小 MV3 manifest、`https://claude.ai/*` content script matches、16/48/128 临时图标；content script 只在 `/chat/` 页面打印 `[CTOC] loaded`。验证通过：`corepack pnpm compile`、`corepack pnpm build`、`corepack pnpm dev` 启动并生成 `.output/chrome-mv3-dev/manifest.json`。
- **Unit 02 — 实地 DOM 探测**：新增 `context/probes/claude-dom-probe.js`；实现采用 `[data-testid="user-message"]`、`textContent`、`/chat/<id>` 对话 ID、Stop/停止按钮流式信号、HTML class/color-scheme/body 背景亮度主题探测。
- **Unit 03 — Claude 适配器**：新增 `src/adapters/interface.ts` 与 `src/adapters/claude.ts`；所有 Claude 专属选择器集中在适配器。
- **Unit 04 — 引擎**：新增 `src/core/engine.ts`；生成消息文本哈希 + 同文本出现序号的稳定 ID，缓存标题，暴露 debug engine。
- **Unit 05 — Observer**：新增 `src/core/observer.ts`；MutationObserver + 定时轮询共享防抖，engine 仅在 items 或目标元素变化时通知 UI，避免自触发重绘循环。
- **Unit 06 — UI 状态策略**：MVP 不声明 `storage` 权限，不持久化折叠状态；每次页面加载默认回到低干扰折叠 tab。
- **Unit 07 — 侧边栏外壳 + 主题**：新增 `src/ui/sidebar.ts`、`src/ui/theme.ts`、`src/config/tokens.ts`；侧边栏挂载、主题 token 应用、折叠/展开交互。
- **Unit 08 — 列表渲染 + 点击跳转**：新增 `src/ui/list.ts`；渲染真实用户消息目录，点击滚动到消息并临时闪烁目标。
- **Unit 09 — 活跃条目高亮**：engine 接入 IntersectionObserver，当前可见用户消息同步到列表 active 状态。
- **Unit 10 — SPA 路由处理**：content script 监听 WXT `wxt:locationchange`，进入 chat 时挂载，离开或切换对话时销毁并重建。
- **Unit 11 — 抛光打磨**：补齐空状态、挂载动画、ARIA、焦点样式；`corepack pnpm compile`、`corepack pnpm build`、`corepack pnpm zip` 均通过。
- **折叠态回归修复**：`#ctoc-sidebar` 根容器改为不接收 pointer events，只让面板和浮动展开按钮接收事件；折叠后面板完整移出视口，展开按钮移到右侧中线，避免覆盖 Claude header/Share 区域。
- **右侧浮层 UI 调整**：侧栏面板从 Claude header 下方开始挂载，底部在 Claude 输入框上方结束，左上角加轻量圆角和弱阴影；目标是避免覆盖右上角 Share 操作区和底部 composer，同时保持 overlay 不推开宿主布局。
- **折叠 tab 交互调整**：默认只显示低干扰右侧展开 tab，不再常驻显示目录数字 rail；完整 280px 目录面板仅临时展开，点击目录项、点击面板外部或按 Esc 自动收起，降低对正文内容的长期遮挡和注意力干扰。
- **折叠 tab 视觉弱化**：展开 tab 改为贴边半透明控件，去掉阴影和完整边框，缩窄到 28px；hover/focus 时才提高可见度，更贴近 Claude 原生界面。
- **Tab 可见度与面板精简**：tab 改为与 Claude 左侧按钮接近的常规可见度，不再默认半透明；展开态和折叠态共用同一个贴边 tab；移除面板内“对话目录”标题，降低冗余 UI。
- **扩展图标**：替换 WXT 默认拼图图标，生成 `public/icons/16.png`、`48.png`、`128.png`；视觉采用 Claude 近似浅底、橘色 accent 和抽象目录条目，不使用 Claude 官方标志。
- **目录点击交互修正**：展开目录后点击条目只执行跳转，不再立即自动收起；用户可连续点击多个标题，仍可通过外部点击或 Esc 收起。
- **加载兜底与首次引导**：入口增加轻量 route reconcile 轮询和 `pageshow`/`popstate` 兜底，降低 Claude SPA 导航漏触发时不挂载的概率；内容脚本生命周期内首次挂载时显示一次红圈和箭头提示右侧 tab 位置，自动淡出且不写入 storage。
- **Review 修复**：路由挂载增加版本 token，避免 SPA 快速切换时旧异步挂载覆盖新页面；清理已移除 header 对应的死代码和 CSS。
- **Review 修复 2**：移除未使用的 Store/storage 路径和 `storage` 权限，挂载流程恢复同步；上下文文件同步改为“默认折叠、不持久化 UI 状态”。
- **Review 修复 3**：按当前实际 UI 更新产品概述；面板阴影颜色移入 token，避免 CSS 裸色值。
- **Review 修复 4**：主题探测中 `color-scheme` 只在精确等于 `dark` 时判定暗色，避免 `light dark` 支持声明被误判为当前暗色主题。
- 上下文系统建立（`CLAUDE.md` + `context/` 下 6 个上下文文件 + `context/specs/00-build-plan.md`）。
- 原 "AI 对话目录" 扩展的标题丢失 bug 根因已在浏览器中实测确认：claude.ai 的 user-message 元素有 `display: grid; overflow: hidden`，导致 `innerText` 返回 `""`。`textContent` 返回正确的消息文本。
- 适配器接口契约已在 `architecture.md` 中以 TypeScript `interface PlatformAdapter` 定义。
- 设计 token 初稿（浅色 + 深色）已记录在 `ui-context.md` 中，等待 Unit 02 实地校准。
- 构建单元拆分完成（11 个 MVP 单元 + 3 个 MVP 外可选单元），写入 `00-build-plan.md`。
- 技术栈调研完成，由 vanilla JS 改为 WXT + TypeScript。
- 市场调研完成（7+ 个同类插件），确立"做好一件事"产品哲学并落到所有相关文件。
- 文档 review 后的实现阻塞项已修正：在 `00-build-plan.md` 当前构建计划基础上，明确 manifest 权限、折叠动画策略、目标消息闪烁例外、重复文本稳定 ID 策略，并将 engine、observer、store 拆成独立单元。

## 进行中

- 无。等待人工浏览器审阅。

## 下一步

- 在 Chrome 扩展页 Reload 本地 `.output/chrome-mv3`，刷新 Claude 测试对话，截图确认侧栏不覆盖 Share；再检查目录跳转、默认折叠 tab 和 SPA 切换。

## 待解决问题

- 右侧 280px overlay 仍可能遮挡正文右缘；当前按 spec 不推开宿主布局，人工审阅时重点观察是否需要进一步改成更窄宽度或自动收起。
- 深色主题 token 仍需人工视觉确认；实现已支持自动探测和切换。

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
