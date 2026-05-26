# AI 工作流规则

这些规则约束任何 AI 编码代理——以及任何人类协作者——在本项目上的工作方式。目的是避免方法论里指出的两种失败模式：vibe-coding 崩塌和功能漂移。

## 总体方式

用 spec 驱动的增量方式构建本项目。

- 按 `context/specs/00-build-plan.md` 中定义的顺序，一次完成一个单元。
- 每个单元有自己的 spec 文件，位于 `context/specs/NN-name.md`。按 spec 实现，不按记忆或假设实现。
- 不要推断 spec 没写的行为。如果 spec 对某件事保持沉默，答案就是"这个单元不做"。

## Scope 规则

- 一次只做一个单元。完成它，验证它，再进入下一个。
- 不要碰单元 scope 之外的文件，哪怕只是顺手做点小改进。如果你发现什么值得做的事，把它记到 `progress-tracker.md` 的 "Open Questions" 里。
- 不要在一步里混合无关的系统边界。适配器变更、引擎变更、UI 变更应该是独立的单元，除非 spec 明确把它们放在一起。
- 优先做小而可验证的增量。如果一个单元感觉太大无法一次性验证，开始之前先拆。

## 何时拆分工作

如果当前步骤同时包含以下任意两类，拆分：

- DOM 选择器变更（适配器）**和** 渲染变更（UI）
- `architecture.md` 不变量变更 **和** 任何实现
- 新增平台适配器 **和** 引擎或 UI 的改动
- spec 没有明确描述的行为

如果你不能在几分钟内通过浏览器端到端验证一个改动，scope 就太大了。

## 处理缺失需求

- 不要发明 `project-overview.md` 或当前单元 spec 中没有的产品行为。
- 如果某个需求模糊不清，先到对应的上下文文件（overview / architecture / ui-context）中解决它，**然后再**写实现代码。
- 如果某个需求完全缺失，把它作为一条记录加到 `progress-tracker.md` 的 "Open Questions"，然后停下。不要自己选一个默认值就继续。
- 选择器也是需求的一部分。如果 `getUserMessages()` 返回空，那是需求缺失（选择器变了），不是要绕过去的 bug。先在浏览器中验证、更新 `src/adapters/claude.ts`，再继续。

## 受保护的文件

未经明确指示，不要修改以下文件：

- `context/architecture.md` 的"不变量"小节——增删不变量是架构决策，不是实现步骤。
- `wxt.config.ts` — manifest 配置（matches、permissions、版本）都是审慎决策。
- `public/icons/` — 视觉资源由独立步骤产出。
- `context/` 下除 `progress-tracker.md` 之外的所有文件——只有当对应行为变化时才允许更新其他上下文文件。

## 保持文档与实现同步

在引发文档变更的同一步骤里，更新对应的上下文文件：

- 新增模块 → 更新 `architecture.md` 的"模块边界"。
- 新增惯例或模式 → 更新 `code-standards.md`。
- 新增视觉 token 或布局决策 → 更新 `ui-context.md`。
- scope 决策（增删功能）→ 更新 `project-overview.md`。
- 单元开始和结束时各更新一次 `progress-tracker.md`。

总原则：**如果文档描述的状态与代码不一致，文档就是错的**。在同一个 commit 里把文档修正。

## DOM 验证规则

任何涉及宿主页面选择器的工作：

1. 通过 Chrome MCP 工具在连接的浏览器里打开 claude.ai。
2. 跑一段 `javascript_tool` 查询，确认选择器返回了预期的元素，并且文本提取返回非空字符串。
3. 只有这之后，才能把选择器写进 `src/adapters/claude.ts`。

这条规则的存在是因为原始 bug（`innerText` 返回空）从代码评审上看不出来——必须读取活动 DOM 才能发现。**未经浏览器验证的选择器变更，按定义就是不完整的**。

## 单元完成判断

以下所有条件必须为真。任何一条不满足，单元就没完成：

1. 单元产生了 spec 的 Goal 小节描述的可见结果。
2. spec 的 Verification 检查表每一项都通过。
3. `architecture.md` 中任何不变量都未被违反。
4. `progress-tracker.md` 反映了已完成的工作——从 "In Progress" 移到 "Completed"。
5. 扩展在 Chrome 中重新加载后，进入一个全新的 claude.ai 对话页面，控制台没有报错。
6. 由本单元引发的所有上下文文件改动都已写入。

## 代理卡住时

如果在同一个单元上的实现尝试连续 3 次仍无法满足验证检查表：

- 停下。不要用同样的思路做第 4 次尝试。
- 在 `progress-tracker.md` 的 Session Notes 里写一段简短诊断：试过什么、为什么失败。
- 从头到尾重读 spec 和相关上下文文件。
- 如果问题模糊不清，那 spec 就是问题。先把 spec 精化，再继续。

## 单 prompt 工作流模板

**实现**：

> 阅读 `context/specs/NN-name.md`。把 `context/progress-tracker.md` 中此单元标记为进行中。严格按 spec 实现。不要超出本单元的 scope。

**纠正**：

> [具体元素] 与 `context/specs/NN-name.md` 中的 spec 不符。期望：[spec 怎么写的]。当前：[实际是什么]。只修这一处，不要改其他任何东西。

**收尾**：

> 实现已完成并通过 `context/specs/NN-name.md` 中的检查表验证。在 `context/progress-tracker.md` 中把单元 NN 标记为已完成。
