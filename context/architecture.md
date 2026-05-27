# 架构上下文

## 技术栈

| 层级       | 技术                                | 角色                                                        |
| ---------- | ----------------------------------- | ----------------------------------------------------------- |
| 运行时     | Chrome Extension Manifest V3        | 纯内容脚本扩展；无 service worker，无 background            |
| 框架       | [WXT](https://wxt.dev) ≥ 0.20       | 扩展框架：自动生成 manifest、HMR、跨浏览器构建              |
| 语言       | TypeScript（strict 模式）           | 类型安全，特别用于约束适配器接口契约                        |
| 构建       | Vite（由 WXT 内置驱动）             | TS 编译、HMR、产物输出到 `.output/chrome-mv3/`              |
| 包管理     | pnpm                                | 安装更快，磁盘占用更小，monorepo 友好                       |
| UI 渲染    | 原生 DOM + 单一 CSS 文件            | 命令式创建 DOM；不用 React/Vue/Svelte                       |
| 持久化     | `chrome.storage.local`             | 只记录一次性引导提示是否已展示；不持久化消息或 UI 折叠状态 |
| 样式       | CSS 自定义属性 + 带前缀的类名       | 所有 token 用 `--ctoc-*` 变量；所有类名用 `ctoc-` 前缀      |
| DOM 监听   | `MutationObserver` + 定时轮询       | 双策略以抵御 React 重渲染                                   |
| 可见性追踪 | `IntersectionObserver`              | 高亮当前可见消息对应的目录条目                              |

开发期：`pnpm dev` 启动 WXT 开发服务器（HMR + 自动重载扩展）。打包：`pnpm zip` 产出可上架 zip。跨浏览器构建：`pnpm zip:firefox` 等。

## 模块边界

- `wxt.config.ts` — WXT 配置。声明 manifest 选项（matches、permissions、icons 等）。
- `package.json` — 依赖与脚本（`dev`、`build`、`zip`、`compile`）。
- `tsconfig.json` — TypeScript 严格模式配置；继承 WXT 的基底。
- `entrypoints/content/index.ts` — WXT 约定的内容脚本入口。检测平台、等待对话容器、实例化引擎与 UI、挂载 SPA 路由变化处理器。**绝不**直接使用 DOM 选择器。
- `entrypoints/content/style.css` — 内容脚本伴随的样式（由 WXT 自动注入）。
- `src/core/engine.ts` — 平台无关。维护规范的 `items` 数组。持有标题缓存、稳定 ID 生成、变更通知。通过构造函数接收平台适配器；绝不直接 import 适配器。
- `src/core/observer.ts` — 封装 `MutationObserver` + 定时轮询，共享防抖。只抛出单一的 `change` 事件；不关心变了什么。
- `src/adapters/interface.ts` — 用 TypeScript `interface` 定义适配器契约。新增适配器时编译期就能提示缺少哪个方法。
- `src/adapters/registry.ts` — 平台注册表。用稳定 `PlatformId` 按 host 选择 adapter；`PlatformAdapter.name` 只作显示名，不作配置 key。
- `src/adapters/claude.ts` — 实现 `PlatformAdapter` 接口。持有所有 Claude 专属 DOM 选择器，持有 Claude 的对话 ID 解析，持有 Claude 的主题探测逻辑。
- `src/adapters/chatgpt.ts` — 实现 `PlatformAdapter` 接口。持有所有 ChatGPT 专属 DOM 选择器，持有 ChatGPT 的 `/c/<id>` 对话 ID 解析、文本提取、流式信号和主题探测逻辑。
- `src/ui/sidebar.ts` — 侧边栏外壳：挂载/卸载、折叠/展开、主题应用。不关心消息内容；接收 `items` 并将点击转发给引擎。
- `src/ui/intro-state.ts` — 一次性引导提示状态。通过 `chrome.storage.local` 只保存 `ctoc_intro_hint_seen` 布尔值；失败时静默降级为不显示提示。
- `src/ui/list.ts` — 渲染目录条目列表。纯渲染：输入 `items`，输出 DOM。
- `src/ui/theme.ts` — 观察 `<html>` 上标志浅色/深色模式的 class 变化；将对应的 CSS 自定义属性集应用到侧边栏根元素。
- `src/config/defaults.ts` — 面向用户的默认配置（宽度、位置、防抖等）。入口启动时 import。
- `src/config/tokens.ts` — 各支持平台的设计 token。映射 `PlatformId → { light: {...}, dark: {...} }` 的 CSS 变量值。
- `src/types.ts` — 跨模块共享的类型（`TocItem`、`ThemeMode` 等）。
- `public/icons/` — 静态扩展图标（16、48、128 PNG）。`public/` 下的内容会被 WXT 原样拷贝。
- `context/` — 六文件上下文系统（本目录）。不打包到发布包里。

## 存储模型

- **仅内存（引擎中）**：TOC items 数组和标题缓存 `Map<stableId, string>`。每次页面加载时从 DOM 重建；消息文本不做持久化。
- **`chrome.storage.local`**：只保存 `ctoc_intro_hint_seen: true`，用于让位置引导提示在安装后的第一次对话页挂载后不再重复出现。该值不包含消息文本、URL、平台、账号或对话 ID。
- **没有远程持久化。没有 service worker。没有 background 页**。所有目录数据存在于页面的内容脚本世界中。

## Manifest 模型

当前 `wxt.config.ts` / content script 必须生成一个最小权限 Manifest V3：

- `matches`: `https://claude.ai/*`、`https://chatgpt.com/*`、`https://chat.openai.com/*`
- `permissions`: `["storage"]`
- 不声明 `host_permissions`
- 不声明 `background` 或 service worker
- 图标路径指向 `public/icons/16.png`、`public/icons/48.png`、`public/icons/128.png`

内容脚本会注入支持平台的所有匹配页面，以便覆盖从首页或列表页经 SPA 路由进入对话的路径；但只有 Claude 的 `/chat/<id>` 或 ChatGPT 的 `/c/<id>` 才挂载侧边栏和目录逻辑。非对话页面静默返回，不打印 `[CTOC] loaded`，不挂载 UI。

Unit 01 使用临时占位 PNG 作为扩展图标；正式图标属于 Unit 11 抛光打磨。后续若要扩大 matches 到其他域名、增加 host permissions、加入 background，或持久化除一次性引导标记以外的任何数据，必须先更新本文件和构建计划。

## 认证与访问模型

扩展本身不做任何认证。它运行在用户已经登录的宿主页面（Claude 或 ChatGPT）的内容脚本上下文中。它不读取 cookie、token，不调用 Anthropic 或 OpenAI 的 API，不向外发送用户的任何数据。

## 适配器接口

每个平台适配器都实现以下 TypeScript 接口（定义于 `src/adapters/interface.ts`）：

```ts
export type ThemeMode = 'light' | 'dark';

export interface PlatformAdapter {
  /** 平台显示名，例如 'Claude' */
  readonly name: string;

  /** 判断当前主机名是否由此适配器处理 */
  match(host: string): boolean;

  /** 按顺序返回页面中所有用户消息元素 */
  getUserMessages(): Element[];

  /**
   * 从用户消息元素中提取纯文本。
   * 必须用 textContent，不是 innerText（参见 architecture 不变量 3）。
   */
  getMessageText(el: Element): string;

  /** 用户正在阅读的可滚动容器 */
  getScrollContainer(): Element;

  /** AI 正在生成回复时返回 true */
  isStreaming(): boolean;

  /** 从 URL 解析的、对话级稳定 key；非对话页返回 null */
  getConversationId(): string | null;

  /** 当前宿主页面的主题 */
  themeProbe(): ThemeMode;

  /** 订阅主题变化，返回取消订阅函数 */
  onThemeChange(cb: (mode: ThemeMode) => void): () => void;
}
```

新增平台 = 在 `src/adapters/` 下新建一个 `.ts` 文件，导出一个实现 `PlatformAdapter` 接口的对象。少实现任何一个方法，TypeScript 编译就会报错。引擎、UI 和 Observer 的代码不动。

## 不变量

代码库必须永远遵守以下规则。违反这些规则的实现就是错的，无论看起来多合理。

1. **`src/adapters/` 之外不出现适配器逻辑**。引擎和 UI 中绝不允许出现任何平台专属的 DOM 选择器。任何按平台分支的行为都通过 `PlatformAdapter` 接口完成。
2. **TS 或 CSS 规则中不出现裸的颜色、字体或间距值**。所有视觉值来自 `tokens.ts` 定义的 CSS 自定义属性，并应用到侧边栏根元素上。
3. **不能用 `Element.innerText` 提取用户消息内容**。必须用 `textContent`。这就是我们正在修复的 bug。
4. **不持久修改宿主站点自身的 DOM**。扩展只能向 `<body>` 添加自己的侧边栏元素，并应用范围限定在自己类前缀下的 CSS。不允许改变宿主结构，不允许给宿主元素挂业务事件监听器（除 observer 之外）。点击跳转时允许对目标用户消息元素临时添加一个 `ctoc-flash-target` class 来产生闪烁反馈；必须在动画结束后移除，且不得写入消息内容或持久属性。
5. **不与宿主页面发生命名冲突**。每一个 DOM ID、class 名、CSS 变量都用 `ctoc-` 前缀。
6. **不向页面抛出异常**。所有适配器、存储、observer 失败必须被捕获，通过 `console.debug('[CTOC]', …)` 记录。侧边栏失败时安静地降级为"暂无条目"，绝不破坏页面。
7. **不持久化消息内容**。消息文本只在内存中存在。MVP 不写任何本地或远程存储。
8. **稳定 ID 不基于全局数组下标**。`items[i].id` 必须由消息文本哈希和同文本出现序号组成，例如 `hash-2` 表示同一文本的第 3 次出现。这样重复的"继续"不会冲突，同时插入不同文本的消息不会改变其他无关消息的 ID。
9. **TypeScript 必须 strict 模式**。`tsconfig.json` 中 `strict: true` 不可关闭。任何业务代码不允许使用 `any`，需要时用 `unknown` 加类型收窄。
