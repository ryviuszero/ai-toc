# UI 上下文

## 主题策略：寄生于宿主

扩展不发明自己的视觉语言。它镜像当前宿主页面的视觉语言，让侧边栏读起来像页面的一部分而不是一层覆盖物。由此衍生出三条具体规则：

1. **继承宿主字体栈**。永远不设置 `font-family`。侧边栏用 `<body>` 当前渲染的字体。
2. **自动跟随宿主主题**。探测当前平台的浅色/深色模式，应用对应的 token 集；主题切换时重新探测。
3. **强调克制而非舍弃**。只借用当前宿主的低调 accent 用于"当前活跃条目"的高亮，其余一律保持中性。

下表的 token 值按平台分派。Claude 值来自 P1 浏览器探测和后续视觉回归；ChatGPT 值来自 P2 实现和手工 QA 反馈。后续视觉微调应同步修改 `src/config/tokens.ts` 和本文件。

## Unit 02 探测记录

浏览器端侦察脚本位于 `context/probes/claude-dom-probe.js`。当前实现确认并使用以下信号：

- 用户消息选择器：`[data-testid="user-message"]`
- 文本提取：`textContent`，并折叠连续空白；不使用 `innerText`
- 对话 ID：`location.pathname` 匹配 `/chat/<id>`
- 流式输出候选信号：`button[aria-label*="Stop"], button[aria-label*="停止"]`
- 主题探测：优先读取 `<html>` 的 `dark` class / `color-scheme`，再用 `body` 背景亮度兜底

当前 token 值继续采用下表记录的 Claude 近似值；后续视觉微调只应修改 `src/config/tokens.ts` 和本文件。

## 颜色

所有值以 CSS 自定义属性的形式作用于 `#ctoc-sidebar`。JS 永远不读写裸的颜色——只设置平台的 token 映射。

### 浅色（Claude 默认）

| 角色                  | CSS 变量                       | 临时值                     | 来源                            |
| --------------------- | ------------------------------ | -------------------------- | ------------------------------- |
| 侧边栏背景            | `--ctoc-bg-surface`            | `#FAF9F5`                  | Claude 侧栏背景                 |
| 侧边栏边框（左侧）    | `--ctoc-border-default`        | `rgba(0,0,0,0.08)`         | Claude 侧栏右边框               |
| 主文本                | `--ctoc-text-primary`          | `#1F1E1D`                  | Claude 主文本                   |
| 次要文本（序号）      | `--ctoc-text-muted`            | `#8C8A85`                  | Claude 次要文本                 |
| Hover 背景            | `--ctoc-bg-hover`              | `rgba(0,0,0,0.04)`         | Claude hover 状态               |
| 活跃条目背景          | `--ctoc-bg-active`             | `rgba(204, 120, 92, 0.10)` | Claude 橘色带透明                |
| 活跃条目文本          | `--ctoc-text-active`           | `#CC785C`                  | Claude accent 橘色              |
| 焦点环                | `--ctoc-focus-ring`            | `rgba(204, 120, 92, 0.40)` | accent 的透明态                 |
| 面板阴影              | `--ctoc-panel-shadow`          | `rgba(0, 0, 0, 0.08)`      | 轻量浮层分离                    |

### 深色（Claude 深色模式）

| 角色                  | CSS 变量                       | 临时值                     |
| --------------------- | ------------------------------ | -------------------------- |
| 侧边栏背景            | `--ctoc-bg-surface`            | `#262624`                  |
| 侧边栏边框（左侧）    | `--ctoc-border-default`        | `rgba(255,255,255,0.08)`   |
| 主文本                | `--ctoc-text-primary`          | `#F0EEE6`                  |
| 次要文本              | `--ctoc-text-muted`            | `#A19F98`                  |
| Hover 背景            | `--ctoc-bg-hover`              | `rgba(255,255,255,0.05)`   |
| 活跃条目背景          | `--ctoc-bg-active`             | `rgba(204, 120, 92, 0.18)` |
| 活跃条目文本          | `--ctoc-text-active`           | `#E8A18A`                  |
| 焦点环                | `--ctoc-focus-ring`            | `rgba(204, 120, 92, 0.50)` |
| 面板阴影              | `--ctoc-panel-shadow`          | `rgba(0, 0, 0, 0.28)`      |

这些值已经在 Claude P1 探测和后续回归中使用；后续如调整 Claude 视觉，应继续通过浏览器回归确认。

### ChatGPT 浅色

P2 当前值记录在 `src/config/tokens.ts` 的 `PLATFORM_TOKENS.chatgpt.light`。采用 ChatGPT 近似白色 surface、中性正文和绿色 accent；收起态 tab 通过低透明 surface 和 `--ctoc-tab-inset-inline-end` 融入背景，同时保留可发现性。

### ChatGPT 深色

P2 当前值记录在 `src/config/tokens.ts` 的 `PLATFORM_TOKENS.chatgpt.dark`。采用 ChatGPT 近似深灰 surface、中性浅色正文和绿色 accent；深色主题仍建议在发布前做一次人工视觉抽查。

## 字体

| 用途       | 来源                                 | 变量                 |
| ---------- | ------------------------------------ | -------------------- |
| 所有 UI 文本 | 继承自 `<body>`（不要主动设置） | `--ctoc-font-sans`   |

字号：

| 用途               | 字号  | 字重 |
| ------------------ | ----- | ---- |
| 侧边栏标题         | 13px  | 600  |
| 目录条目文本       | 13px  | 400  |
| 编号数字           | 11px  | 600  |
| 空状态 / 加载提示  | 13px  | 400  |

行高：正文 `1.45`，编号 `1.2`。

## 间距

以 4px 为基础单位。项目使用的完整刻度：

| Token              | 值    |
| ------------------ | ----- |
| `--ctoc-space-1`   | 4px   |
| `--ctoc-space-2`   | 8px   |
| `--ctoc-space-3`   | 12px  |
| `--ctoc-space-4`   | 16px  |
| `--ctoc-space-5`   | 24px  |

常用搭配：条目内边距 `space-2 space-3`、条目间距 `space-1`、头部内边距 `space-3 space-4`。

## 圆角

| 用途                    | Token              | 值    |
| ----------------------- | ------------------ | ----- |
| 目录条目、hover 表面    | `--ctoc-radius-sm` | 6px   |
| （MVP 仅此一档）        | —                  | —     |

侧边栏面板贴着视口右边缘，但不再占满全高；顶部必须避开宿主 header / 分享等顶部操作区。面板左上角允许使用 `--ctoc-radius-sm`，用于弱化浮层突兀感。

## 布局

- **容器**：`position: fixed; right: 0; top: var(--ctoc-panel-top); bottom: var(--ctoc-panel-bottom); width: 280px;`，z-index 99998（低于宿主可能用到的 modal z-index）。`--ctoc-panel-top` 默认为 96px，必须避开宿主 header / 分享等顶部操作区；`--ctoc-panel-bottom` 默认为 152px，必须避开宿主底部输入框。
- **侧边栏内部布局**：flex 纵向。Header（固定高度约 44px）+ 可滚动列表区域（`flex: 1`）。没有 footer。
- **折叠态 / tab**：默认状态不是完整面板，也不是常驻数字 rail，而是右侧一个贴边、低对比度、半透明的展开 tab。tab 必须避开宿主顶部操作区和底部输入框，不保留透明遮罩；默认不要像独立浮块一样抢注意力，hover/focus 时再显现。不影响宿主页面内容——侧边栏是 overlay，不是 push 推开。
- **首次引导**：安装后第一次在支持平台的对话页面挂载时，在 tab 附近显示一个短暂红圈和箭头，帮助用户发现入口。该提示必须自动淡出，点击 tab 时立即消失，并通过 `chrome.storage.local` 的 `ctoc_intro_hint_seen` 布尔值保证后续不再重复出现；不得保存消息、URL、平台或对话 ID。
- **展开态**：点击 tab 展开 280px 面板。展开后允许连续点击多个目录项进行导航；点击面板外部或按 Esc 后自动回到 tab，避免长期遮挡正文。
- **边框**：左侧 1px 边框，使用 `--ctoc-border-default`。
- **阴影**：只允许一个很轻的面板阴影，用于让右侧浮层和正文分离；不要使用重阴影或彩色阴影。

## Header 元素硬约束

完整面板内不显示标题 header，列表就是主体。折叠/展开控制统一放在贴边 tab 上，不在面板顶部重复放置。

历史方案中，侧边栏 header 内最多只允许出现两个元素：

1. 标题文字（"对话目录"或类似）
2. 折叠/展开按钮（一个 chevron）

**不允许出现**：

- Tab 切换（"全部 / 收藏"等）
- Toggle 按钮（"只看提问 / 全部"等）
- 过滤/搜索输入框
- 工具栏图标（导出、复制、同步、设置等）
- 计数徽章、状态指示器
- 任何其他 affordance

这条约束直接对应 `project-overview.md` 的"设计哲学"。任何想往 header 加元素的提案，必须先回答："它能不能不要？"——能不要就不要。

参考反例：Scroll 插件的 header 含 3 个工具图标 + tab 切换 + 过滤框，结果列表自身经常显示 "No items found"。功能堆得最满的地方，往往是最忘了本的地方。

## 动效

| 元素                    | 动画属性               | 时长   | 缓动       |
| ----------------------- | ---------------------- | ------ | ---------- |
| 侧边栏挂载              | opacity、translateX    | 200ms  | ease-out   |
| 折叠 / 展开             | transform                   | 180ms  | ease       |
| 条目 hover 背景         | background-color       | 120ms  | ease       |
| 活跃条目高亮            | background-color、color | 150ms | ease       |
| 跳转目标消息闪烁        | outline-color、outline-offset | 1200ms | ease-out，一次性 |

不要弹跳、不要缩放、不要旋转。克制胜过花哨。

目标消息闪烁是唯一允许触碰宿主用户消息元素 class 的交互反馈：点击目录条目后临时添加 `ctoc-flash-target`，动画结束后移除。该 class 只设置 `outline` 相关视觉样式，不读写消息内容，不改变布局。

## 组件库

无前端框架。每个 UI 元素都是手写的 `<div>`/`<button>` 加 `ctoc-` class。原因：

- WXT 支持任意 Vite-兼容前端框架，但本项目 UI 面积太小——侧边栏外壳、列表、列表项、空状态——引入 React/Vue/Svelte 是杀鸡用牛刀。
- 用 TypeScript 直接操作 DOM，类型够用、心智负担最低。
- 未来如果设置页变复杂，可以为 `entrypoints/popup/` 独立选择前端框架——内容脚本无需跟随。

## 图标

- 折叠/展开：单一的左/右朝向 chevron。内联 SVG，描边使用 `currentColor`，尺寸 16×16。不引入图标字体。
- 扩展图标（工具栏）：静态 PNG，放在 `public/icons/`，三种尺寸。
- MVP 不引入其他图标。后续如有可选增强（mini-map、键盘快捷键），它们都不需要新图标。

## 可访问性

- 侧边栏根节点为 `<aside role="complementary" aria-label="对话目录">`。
- 每个目录条目是 `<button>`，当前活跃条目带 `aria-current="true"`。
- 折叠按钮是 `<button>`，用 `aria-expanded` 反映状态。
- 键盘：折叠按钮可通过 Tab 到达。条目是 button，Enter / Space 即触发跳转。
- 焦点样式使用 `--ctoc-focus-ring`；绝不裸用 `outline: none` 而不提供替代。
