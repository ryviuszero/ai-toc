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

## Git 纪律

本节是 Git 工作流的唯一真相源。`00-build-plan.md` 只提一句"每个 spec 一个分支"并指回这里。

### 分支模型

**一个 spec = 一个分支**。spec 是项目里最小可验证粒度——把分支锚定在 spec 上，规则就只有一条：一个 spec、一个分支、一次合并。

| 类型           | 命名格式               | 示例                                       |
| -------------- | ---------------------- | ------------------------------------------ |
| spec 实现      | `feat/<spec-filename>` | `feat/01-scaffolding`、`feat/04a-engine`   |
| Bug 修复       | `fix/<简短描述>`       | `fix/spa-route-leak`                       |
| 纯文档修订     | `docs/<简短描述>`      | `docs/refine-philosophy`                   |

`<spec-filename>` 是 `context/specs/NN-name.md` 去掉 `.md`。

**单元 vs spec**：构建计划里的"单元"是逻辑分组，可能对应 1 个或多个 spec；分支永远跟 spec 走。例：Unit 04 若拆为 `04a-engine.md`、`04b-observer.md`、`04c-store.md`，对应三个分支 `feat/04a-engine` 等。

如果某个 spec 单独无法独立验证 → spec 拆错了，回去合并 spec，不要改分支策略。

### Spec 工作流

1. 从最新 main 切出分支：
   ```bash
   git checkout main
   git pull --ff-only
   git checkout -b feat/<spec-filename>
   ```
2. 阅读 `context/specs/<spec-filename>.md`，把 `progress-tracker.md` 标记为进行中。
3. 实现 spec；每个原子改动提交一次（见下方"原子性"）。
4. 完成判定（见下方"单元完成判断"，全部满足）。
5. 合并回 main：
   ```bash
   git checkout main
   git merge --ff-only feat/<spec-filename>     # 提交较少、希望保留历史
   # 或
   git merge --squash feat/<spec-filename> && git commit   # 多次提交、希望压一条
   ```
6. 删除分支：`git branch -d feat/<spec-filename>`。本地 + 远程都删。

### main 分支的不变量

- main 上的每个 commit 都必须是一个"完成的 spec"或独立的文档/缺陷修订。
- main 上 `pnpm compile` 永远通过。
- main 上 `pnpm dev` 启动后能在 claude.ai 上无报错运行。
- **永远不在 main 上直接做实现工作**——哪怕"就改一行"也要切分支。
- **永远不强制推送 main**（`git push --force` 禁用）。

### Commit 风格

- Subject 一行 imperative 祈使句，不超过 72 字符。中文/英文都行，但项目内保持一致。
  - 好：`add Claude adapter with verified selectors`、`修复 SPA 路由切换时残留条目`
  - 不好：`Fixed bug.`、`update`、`WIP`
- 单条 commit 的 subject 必须能描述这条 commit 做了什么；body（可选）说明**为什么**。
- 不写"做什么"的 body（diff 已经说了），只写"为什么这么做"。

### 原子性

- 一个 commit = 一个逻辑改动。不要把"加适配器"和"改 CSS 间距"放同一个 commit。
- 一个 commit 内的所有改动应该可以用一句话总结。如果你被迫写 "和" / "并且" / "同时" → 拆开。
- `git add -p` 是默认工具，按 hunk 选择性 stage。`git add .` 仅在确认 working tree 是干净的、本次所有改动都属于同一逻辑单元时使用。

### 与 main 保持同步

- 在自己分支上工作期间，定期把 main 最新的改动拉进来：
  ```bash
  git fetch origin
  git rebase origin/main         # 推荐：保持线性历史
  # 或
  git merge origin/main          # 也可：保留 merge 记录
  ```
- **rebase 仅限你自己的未公开分支**。已 push 给别人的分支不要 rebase（会改写历史）。
- 解决冲突时**理解再合并**，不要无脑选一边。

### 禁用操作

以下操作除非用户在当前会话中明确授权，否则不得使用：

- `git push --force` 任何分支（main 永远禁用，私人分支需明确授权）
- `git commit --amend` 修改任何**已 push** 的 commit
- `git rebase -i` 修改任何**已 push** 的 commit
- `--no-verify` 跳过 pre-commit / pre-push hook
- `--no-gpg-sign` 绕过签名
- `git reset --hard` 任何含未提交改动的分支
- `git push --force-with-lease` 也归"force"范畴

如果 hook 失败 → 修底层问题，不绕过。如果 main 上不小心提交了错误 → 在新分支上做"反向 commit"（`git revert`），不要重写历史。

### 何时 squash，何时不

- spec 实现期间多次提交，合并回 main 时：
  - 提交少（1-3 条）且每条都干净 → `git merge --ff-only`，保留历史
  - 提交多或含中间试错 → `git merge --squash` 压成一条
- 文档单字修订、明显 typo → 直接一条 commit，不需要 squash
- **从不强制选一种策略**——按这次实际情况判断哪种历史更有用。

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
