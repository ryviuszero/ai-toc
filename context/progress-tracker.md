# 进度跟踪

每完成一项有意义的实现变更后更新此文件。

## 当前阶段

- **Chrome Web Store 发布准备 — v0.1.2 Claude-only**

## 当前目标

- 将当前发布候选收窄为 Claude-only，移除 ChatGPT content script matches、adapter 注册、平台 token 和商店发布承诺，降低与 ChatGPT 官方灰度目录/导航能力混淆的风险。

## 已完成

- **v0.1.2 Claude-only 发布范围调整**：因 ChatGPT 官方正在灰度测试相似目录/页面导航能力，当前发布范围回退为 Claude-only；移除 `chatgpt.com` / `chat.openai.com` content script matches、ChatGPT adapter 注册、ChatGPT token 和发布文案承诺，版本提升到 `0.1.2`，privacy check 改为只允许 `https://claude.ai/*`。
- **移除 storage 权限与运行时位置提示**：为降低安装权限面和 Chrome Web Store 隐私表单复杂度，移除 `storage` permission、`src/ui/intro-state.ts`、运行时红圈/箭头位置提示及相关 CSS/token；右侧 tab 的位置改由商店截图和说明承担。版本提升到 `0.1.1`，privacy check 改为要求 manifest 无 `permissions` 且源码不得使用 storage API。
- **公开仓库准备**：新增 `README.md` 和 `LICENSE`，说明功能、隐私、本地开发、发布检查和非官方免责声明；README 将 `context/` 标注为可审计的项目笔记。
- **代码隐私检查脚本**：新增 `scripts/privacy-check.mjs` 和 `package.json` 脚本 `privacy:check`；检查 manifest 权限/matches、禁止 background/host_permissions、禁止网络 API/analytics/`console.log`/`innerText`，并禁止源码使用 storage API。
- **Review 修复：一次性提示并发保护**：将 `ctoc_intro_hint_seen` 的写入延后到当前异步挂载通过 `mountVersion` 校验并成为有效 app 之后，避免启动或路由事件重叠时由废弃 mount 消耗首次提示。
- **发布检查顺序修正**：将 README 和 Chrome Store 发布计划中的命令顺序统一为 `compile` -> `build` -> `privacy:check` -> `zip`，确保隐私检查读取的是最新 `.output/chrome-mv3/manifest.json`，而不是旧构建产物。
- **隐私政策草案**：新增 `context/specs/03-privacy-policy.md`，使用 Chrome Web Store 发布口径描述本地处理可见对话文本、不传输/不远程存储、不请求扩展 API 权限、不持久化任何数据；待用户补充 support email 或 issue tracker URL 并选择公开托管位置。
- **发布图标更新**：使用 imagegen 生成新的抽象目录/跳转图标，不使用 Claude、OpenAI 或 ChatGPT 官方标志；已裁切并替换 `public/icons/16.png`、`48.png`、`128.png`，manifest 路径保持不变。验证：`corepack pnpm build`、`corepack pnpm zip` 通过，发布 zip 已包含新图标。
- **Chrome Store 发布计划官方对照修订**：按官方 Chrome Web Store 文档修正 `context/specs/02-chrome-store-release.md`：截图尺寸固定为 `1280x800`，隐私披露改为“本地处理可见对话文本、不传输/不存储”，补充零权限 manifest、Private trusted testers、promo video/content rating 和 Test Instructions 可选性。
- **一次性位置提示修复**：将红圈/箭头位置引导从内容脚本生命周期内一次改为安装后全局一次；新增 `src/ui/intro-state.ts`，通过 `chrome.storage.local` 只保存 `ctoc_intro_hint_seen` 布尔值，不保存消息、URL、平台或对话 ID；manifest 增加 `storage` 权限，并同步更新架构、代码规范、UI 上下文和 Chrome Store 发布准备文档。验证：`corepack pnpm compile`、`corepack pnpm build`、`corepack pnpm zip` 通过；`.output/chrome-mv3/manifest.json` 仅含 `storage` permission，无 `host_permissions`、background/service worker。
- **Chrome Web Store 发布准备文档**：新增 `context/specs/02-chrome-store-release.md`，记录发布前硬性阻塞项、Claude/ChatGPT 人工 QA 矩阵、商店素材尺寸、Store Listing 文案草案、Privacy tab 填写口径、Distribution/Test Instructions 和提交步骤；发布准备先按文档推进，不改实现代码。
- **P2-01.1 — ChatGPT DOM probe**：新增 `context/probes/chatgpt-dom-probe.js` 作为真实 ChatGPT 对话页探测脚本；目标验证项覆盖 user message selector、文本提取、conversation id、scroll container、streaming stop 信号、主题和右侧布局安全区。本机浏览器自动化被沙箱拦截，后续通过手工 QA 截图反馈完成 ChatGPT 收起态可见性和 Claude 回归验证。
- **P2-01.2 — Manifest matches**：content script matches 增加 `https://chatgpt.com/*` 和 `https://chat.openai.com/*`；当前仍不声明 `permissions`、`host_permissions`、background/service worker。验证：`corepack pnpm compile` 通过。
- **P2-01.3 — Adapter registry**：新增 `src/adapters/registry.ts` 与稳定 `PlatformId`；入口按 host 选择当前 adapter，debug window 指向当前 adapter，ThemeManager 不再使用 `PlatformAdapter.name` 作为 token key。验证：`corepack pnpm compile` 通过。
- **P2-01.4 — ChatGPT adapter**：新增 `src/adapters/chatgpt.ts`；ChatGPT 专属 selector 只在该文件中，支持 `/c/<conversation-id>`、用户消息文本规范化、document scroll container、stop 按钮 streaming 辅助信号和主题探测；无可靠正文容器的用户消息返回空文本，由 engine 跳过。验证：`corepack pnpm compile` 通过。
- **P2-01.5 — ChatGPT theme tokens**：`src/config/tokens.ts` 改为 `PlatformId -> ThemeMode -> tokens`，新增 ChatGPT 浅色/深色 token；Claude token 保留。验证：`corepack pnpm compile` 通过。
- **P2-01.6 — End-to-end polish（构建部分）**：`corepack pnpm compile`、`corepack pnpm build`、`corepack pnpm zip` 通过；当前 `.output/chrome-mv3/manifest.json` 仅包含三组 content script matches，无 `permissions`、`host_permissions`、background/service worker。静态检查确认 ChatGPT DOM selector 只出现在 `src/adapters/chatgpt.ts`，未引入 `innerText`、`console.log` 或 `any`。
- **P2-01.6 — ChatGPT 折叠 tab 可见性修复**：根据手工 QA 反馈，ChatGPT 首次引导提示消失后 tab 看起来也消失；原因是 rail 默认背景仍使用透明值。已改为使用 `--ctoc-bg-tab`，并提高 ChatGPT 浅/深色 tab token 的不透明度，确保提示淡出后仍保留低干扰但可见的右侧入口。验证：`corepack pnpm compile`、`corepack pnpm build`、`corepack pnpm zip` 通过。
- **P2-01.6 — ChatGPT 折叠 tab 可见性修复 2**：根据截图反馈，提示消失后右侧区域连 chevron 都不可见。为避免 tab 贴边后被 ChatGPT 右侧内容/浏览器滚动条视觉吞掉，新增 `--ctoc-tab-inset-inline-end` 平台 token；Claude 保持 `0px`，ChatGPT 的 tab 和首次提示内收 `12px`，并给 rail 加 `--ctoc-border-default` 边框，面板本身仍贴右边。验证：`corepack pnpm compile`、`corepack pnpm build`、`corepack pnpm zip` 通过。
- **P2-01.6 — ChatGPT 折叠 tab 视觉微调**：根据手工截图反馈，收起态入口可见但偏独立按钮感。ChatGPT 平台 token 将 tab 缩窄为 `22px`、高度收为 `34px + space-4`、右侧内收改为 `10px`；rail 增加轻量 token 阴影，hover/focus 时略增强，让入口更像贴边把手而不是浮动按钮。验证：`corepack pnpm compile`、`corepack pnpm build`、`corepack pnpm zip` 通过。
- **P2-01.6 — ChatGPT 折叠 tab 视觉修复 3**：前一版将 tab 缩得过窄，手工截图显示入口再次不可见。回退到更可靠的 ChatGPT 中性 pill 形态：`30px` 宽、`38px + space-4` 高、右侧内收 `16px`、浅灰/深灰背景、稍强边框和 chevron 对比，目标是符合 ChatGPT 小型浮动控件语言且保持稳定可见。验证：`corepack pnpm compile`、`corepack pnpm build`、`corepack pnpm zip` 通过。
- **P2-01.6 — ChatGPT 折叠 tab 回到已验证可见基线**：复盘 QA 反馈后，确认唯一稳定可见版本依赖默认尺寸（`--ctoc-rail-width: 28px`、`--ctoc-edge-width: 32px`）+ ChatGPT 内收 `12px` + `--ctoc-bg-tab` 背景 + 边框。撤回后续过窄/过短/重阴影视觉试验，只保留符合 ChatGPT 中性控件语言的浅灰/深灰 pill 基线。验证：`corepack pnpm compile`、`corepack pnpm build`、`corepack pnpm zip` 通过。
- **P2-01.6 — ChatGPT 折叠 tab 视觉降噪**：根据 Claude 对照截图，ChatGPT 收起态存在感仍偏强。保持已验证可见的默认尺寸和 `12px` 内收不变，将 ChatGPT tab 背景、边框和 chevron 次级色调回 Claude 同级别的轻量 token，目标是两边收起态视觉权重一致。验证：`corepack pnpm compile`、`corepack pnpm build`、`corepack pnpm zip` 通过。
- **P2-01.6 — 折叠 tab 边界修正**：复盘确认共享 `.ctoc-sidebar__rail` 边框导致 Claude 收起态回退；同时 ChatGPT 使用 Claude 级别浅背景后在 ChatGPT 白底环境中再次不可见。已移除共享 rail 边框，Claude 回到无边框和 `0px` 贴边；ChatGPT 保持无边框但保留 `12px` 内收，并恢复已验证可见的高不透明度平台背景。验证：`corepack pnpm compile`、`corepack pnpm build`、`corepack pnpm zip` 通过。
- **P2-01.6 — ChatGPT 折叠 tab 融入背景**：根据手工截图反馈，ChatGPT 收起态浅灰块仍显得突出。保持无边框、默认尺寸和 `12px` 内收不变，将 ChatGPT tab 背景改为低透明白/深灰表面，只保留轻量 chevron 作为入口提示，使其更接近背景而非独立按钮。验证：`corepack pnpm compile`、`corepack pnpm build`、`corepack pnpm zip` 通过。
- **P2-01.6 — Review 修复：Claude 折叠态背景回归**：review 发现共享 rail 背景改为 `--ctoc-bg-tab` 后，Claude 折叠态不再是最初的透明背景。已将共享 `.ctoc-sidebar__rail` 恢复为透明背景，并仅通过 `#ctoc-sidebar[data-ctoc-platform="chatgpt"]` 为 ChatGPT 应用 `--ctoc-bg-tab`。验证：`corepack pnpm compile`、`corepack pnpm build`、`corepack pnpm zip` 通过。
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
- **折叠态回归修复**：`#ctoc-sidebar` 根容器改为不接收 pointer events，只让面板和浮动展开按钮接收事件；折叠后面板完整移出视口，展开按钮移到右侧中线，避免覆盖宿主 header/Share 区域。
- **右侧浮层 UI 调整**：侧栏面板从宿主 header 下方开始挂载，底部在宿主输入框上方结束，左上角加轻量圆角和弱阴影；目标是避免覆盖右上角 Share 操作区和底部 composer，同时保持 overlay 不推开宿主布局。
- **折叠 tab 交互调整**：默认只显示低干扰右侧展开 tab，不再常驻显示目录数字 rail；完整 280px 目录面板仅临时展开，点击目录项、点击面板外部或按 Esc 自动收起，降低对正文内容的长期遮挡和注意力干扰。
- **折叠 tab 视觉弱化**：展开 tab 改为贴边半透明控件，去掉阴影和完整边框，缩窄到 28px；hover/focus 时才提高可见度，更贴近 Claude 原生界面。
- **Tab 可见度与面板精简**：tab 改为与 Claude 左侧按钮接近的常规可见度，不再默认半透明；展开态和折叠态共用同一个贴边 tab；移除面板内“对话目录”标题，降低冗余 UI。
- **扩展图标**：替换 WXT 默认拼图图标，生成 `public/icons/16.png`、`48.png`、`128.png`；视觉采用 Claude 近似浅底、橘色 accent 和抽象目录条目，不使用 Claude 官方标志。
- **目录点击交互修正**：展开目录后点击条目只执行跳转，不再立即自动收起；用户可连续点击多个标题，仍可通过外部点击或 Esc 收起。
- **加载兜底与首次引导**：入口增加轻量 route reconcile 轮询和 `pageshow`/`popstate` 兜底，降低 Claude SPA 导航漏触发时不挂载的概率；当时内容脚本生命周期内首次挂载时显示一次红圈和箭头提示右侧 tab 位置，自动淡出且不写入 storage。后续一次性位置提示修复已改为安装后全局一次。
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

- 无。

## 下一步

- 重新生成 `0.1.2` 发布 zip，并在 Chrome Web Store 上传新包；截图和说明只展示 Claude。

## 待解决问题

- Codex 本机浏览器自动化仍被沙箱拦截，无法由代理直接复现真实登录态页面；当前浏览器验收依赖用户手工 QA 截图反馈。
- 深色主题 token 已实现自动探测和平台 token 分派；发布前建议在 Claude 深色主题做一次人工视觉抽查。

## 架构决策

- **"做好一件事"产品哲学**（关键决策）— 经过对市场上 7+ 个同类插件的调研，发现它们普遍犯同一个错：在小面板里堆功能（搜索、tab、工具图标、收藏），结果连"目录"这件最基本的事都做不好（Scroll 的截图显示 "No items found"）。本项目反向操作：MVP 只做目录+跳转+高亮+折叠+主题跟随，删除所有原计划中的 V1 功能（搜索、收藏、二级标题、配置页、导出等），只保留两个"对不用的人完全不存在"的可选增强（滚动条 mini-map、键盘快捷键）。**判断新功能的唯一标尺：它能不能不要？能不要就不要。** 配套的硬约束写在 `ui-context.md` 的 "Header 元素硬约束" 小节。
- **WXT + TypeScript + 无前端框架** — 2026 年严肃 Chrome 扩展的事实标准栈（Dark Reader、refined-github、SponsorBlock 都是 TS）。WXT 提供 HMR、自动 manifest、跨浏览器构建。前端框架对一个侧栏 + 列表 + 按钮的 UI 来说是杀鸡用牛刀，所以仍用原生 DOM。**初始决策曾选 vanilla JS + 无构建，调研后改为 WXT + TS——理由：适配器接口的契约约束特别受益于编译期检查，HMR 节省大量"改一行→重新加载扩展"的时间。**
- **Manifest V3 内容脚本独立运行** — 无 service worker，无 background。用户不在支持平台页面上时扩展什么也不做。
- **内容脚本覆盖支持平台域名，但仅对话页面激活** — 这样能覆盖用户从首页或列表页经 SPA 路由进入对话的路径；非对话页面不挂载 UI，不打印加载日志。
- **从第一天就用适配器模式** — 引擎和 UI 不能含 Claude 或 ChatGPT 专属选择器。这是 `architecture.md` 的不变量 1。
- **基于内容哈希 + 同文本出现序号的稳定 ID，而非全局数组下标 ID** — 修复原插件那一类 bug：编辑/分支某条消息会让所有后续下标错位，导致活跃高亮、跳转锚点指向错误目标。纯内容哈希会让重复的"继续"等短消息冲突，因此 ID 规则固定为文本哈希加同文本出现序号。
- **pnpm 作为包管理器** — 锁文件用 `pnpm-lock.yaml`，磁盘占用比 npm 小，安装更快。

## Session Notes

- 参考插件源码（从 Chrome Web Store 下载的 "AI 对话目录" v1.2.0）位于 `C:\Users\mywin\Desktop\下载\`。可用于交叉对照选择器策略——但它的 `getMessageText` 就是 bug 源头。
- 本轮 Codex 浏览器自动化受本机沙箱限制不可用；真实页面 QA 依赖用户手工浏览器反馈。后续若浏览器工具恢复，写入新平台选择器前仍应先实地验证。
