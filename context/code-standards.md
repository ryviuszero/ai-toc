# 代码规范

## 通用原则

- 模块保持小而单一职责。一个能用一句话说清自己用途的文件，就是合适的大小。
- 修根因，不堆补丁。如果一个选择器返回空，先弄清楚为什么，再考虑加 fallback。
- 不跨模块边界混合职责。适配器代码不渲染。UI 代码不查询宿主 DOM。引擎代码不碰 storage。当前唯一允许的 storage 路径是 `src/ui/intro-state.ts` 的一次性引导标记。
- 倾向删除，而非抽象。在没有第二个平台之前，平台适配器模式是唯一需要的抽象。
- 三行相似代码胜过一个仓促的抽象。

## TypeScript

- `tsconfig.json` 必须开启 `strict: true`，不可关闭（参见 `architecture.md` 不变量 9）。
- 业务代码不允许使用 `any`。需要时用 `unknown` 加类型收窄（`if (typeof x === 'string') …`）。
- 跨模块边界的公开 API 必须显式标注参数和返回类型。函数内部局部变量可依赖推断。
- 共享类型放在 `src/types.ts`，模块自己专属的类型与代码同文件。
- 优先用 `interface` 描述对象形状（适配器、items 等），用 `type` 描述联合 / 工具类型。
- 启用 `noUncheckedIndexedAccess`：访问数组下标得到 `T | undefined`，强制处理空。
- 不写 `// @ts-ignore`。需要时用 `// @ts-expect-error 原因` 并附注释；这样将来类型修好后会主动报错。
- chrome.* API 的类型来自 `@types/chrome`，由 WXT 自动引入。

## WXT 约定

- 入口文件放在 `entrypoints/` 下。内容脚本入口为 `entrypoints/content/index.ts`（目录形式 entry，便于伴随 CSS）。
- `wxt.config.ts` 是 manifest 的真相源——不要手写 `manifest.json`，更不要在源码里硬编码 manifest 内容。
- WXT 的自动导入（`defineContentScript` 等）允许使用，但**业务代码不依赖自动导入**：自己写的工具/类必须显式 `import`，便于阅读和重构。
- 静态资源放 `public/`。`public/icons/` 会被原样拷到产物。

## 命名

- 类：`PascalCase` — `TocEngine`、`Sidebar`、`Observer`。
- 接口：`PascalCase`，不加 `I` 前缀 — `PlatformAdapter`，不是 `IPlatformAdapter`。
- 类型别名：`PascalCase` — `TocItem`、`ThemeMode`。
- 函数和变量：`camelCase` — `getUserMessages`、`titleCache`。
- 模块级常量：`UPPER_SNAKE_CASE` — `DEFAULT_DEBOUNCE_MS`。
- 类的私有字段和方法：TypeScript `private` 关键字 + 下划线前缀 — `private _scan()`、`private _titleCache`。
- 文件名：`kebab-case.ts` — 例如不应叫 `tocEngine.ts`，而是放在 `core/engine.ts`，靠目录命名空间区分。
- 适配器文件名 = 小写的平台名 — `claude.ts`、`chatgpt.ts`。

## CSS

- 所有类名使用 `ctoc-` 前缀。例：`.ctoc-sidebar`、`.ctoc-item`、`.ctoc-item--active`。
- 所有自定义属性使用 `--ctoc-` 前缀。例：`--ctoc-bg-surface`。
- 规则里不出现裸的颜色、`font-family` 或间距值。引用自定义属性。
- 采用 BEM-lite 修饰符语法（双中划线）：`.ctoc-item--active`、`.ctoc-sidebar--collapsed`。
- 动画只用 `transform` 和 `opacity`。不要去动画化 `width`、`height`、`top`、`left`。
- 所有样式集中在 `entrypoints/content/style.css`。除非是无法用 class 表达的动态值（例如计算得到的 `transform: translateX(Npx)`），否则不写行内样式。

## DOM

- 提取内容时绝不用 `Element.innerText`，始终用 `textContent`（参见 `architecture.md` 不变量 3）。
- 不持久修改宿主页面的 DOM。扩展只能向 `<body>` 追加自己的元素，并仅在自己的子树上挂监听器。唯一例外是点击跳转时对目标用户消息临时添加 `ctoc-flash-target` class，动画结束后必须移除。
- 除 `MutationObserver` / `IntersectionObserver` 外，不在宿主 DOM 元素上挂任何事件监听。
- 扩展自己的元素的所有 ID 和 class 名都用 `ctoc-` 前缀。
- DOM 查询的返回值用 `Element` / `HTMLElement` 类型；需要更具体子类型时显式断言并解释为什么安全。

## 错误处理

- 适配器选择器查不到时返回空数组（`[]`），不返回 `null` 或 `undefined`。
- `chrome.storage` 只允许用于 `ctoc_intro_hint_seen` 这类非内容、非账号、非 URL 的一次性引导状态。任何新增持久化字段必须先更新 `architecture.md` 和构建计划，并用 `try`/`catch` 包裹所有异步路径。
- 不允许任何异常传播到宿主页面。即使扩展每行代码都抛错，页面也必须正常工作。
- 当适配器找不到任何用户消息时，侧边栏显示空状态（"等待消息…"），不是错误。

## 日志

- 用 `console.debug('[CTOC]', …)` 记录诊断日志。前缀固定。
- 仅在发生可恢复的降级时（选择器变化、走 fallback）使用 `console.warn('[CTOC]', …)`。
- 除非扩展处于不可恢复状态，不要用 `console.error`。
- 提交代码中不允许残留 `console.log`。

## 注释

- 文件头：一句话说清文件用途。不写 JSDoc 块，不写版权声明。
- 行内注释解释 **为什么**，绝不解释 **做什么**。如果注释只是重述代码，删掉。
- 已知的 DOM 怪异点值得注释。例：`// Claude 的 user-message 用了 overflow:hidden，导致 innerText 返回 ''；textContent 可用。`
- TypeScript 的类型已经表达"做什么"，所以接口和函数签名几乎不需要 JSDoc——除非有约束类型表达不了的语义（例如返回顺序、是否允许并发调用）。

## 包管理

- 包管理器固定为 `pnpm`。仓库根有 `pnpm-lock.yaml`，禁止提交 `package-lock.json` 或 `yarn.lock`。
- 开发依赖（`devDependencies`）能用就别放到运行时依赖（`dependencies`）。本项目按 MVP 设计应当**没有运行时依赖**。
- 升级 WXT 或 TS 大版本前，在 `progress-tracker.md` 中记录原因和验证步骤。

## 脚本

`package.json` 提供以下脚本，业务代码与文档只引用这些命令：

| 命令              | 用途                                          |
| ----------------- | --------------------------------------------- |
| `pnpm dev`        | 启动 WXT 开发服务器（HMR）                    |
| `pnpm dev:firefox`| Firefox 开发                                  |
| `pnpm build`      | 生产构建 Chrome 产物到 `.output/chrome-mv3/`  |
| `pnpm zip`        | 生产构建 + 打成 zip 用于上架                  |
| `pnpm compile`    | 仅做 TypeScript 类型检查，不出文件            |

## 文件组织

- `wxt.config.ts` — WXT/manifest 配置
- `package.json`、`tsconfig.json` — 工具链配置
- `entrypoints/` — WXT 入口（content script 等）
- `src/core/` — 平台无关逻辑（engine、observer、store）
- `src/adapters/` — 每个支持平台一个文件 + 契约定义 `interface.ts`
- `src/ui/` — 侧边栏外壳、列表渲染、主题应用
- `src/config/` — 默认配置和设计 token
- `src/types.ts` — 跨模块共享类型
- `public/icons/` — 仅扩展图标
- `context/` — 六文件上下文系统；不打包

## 未经明确指示不得修改的文件

- `wxt.config.ts` — manifest 相关变更都是审慎决策。
- `package.json` 中 `dependencies` / `devDependencies` 部分 — 新增依赖需要明确理由。
- `public/icons/` — Unit 01 允许放临时占位 PNG；正式图标资源由 Unit 11 的抛光步骤产出。
- `context/architecture.md` 的"不变量"小节 — 增删一条不变量是架构决策，不是实现变更。
