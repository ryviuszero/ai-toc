## 项目上下文入口

在编写任何实现代码或做出任何架构决策之前，依次阅读以下文件：

1. `context/project-overview.md` — 产品定义、目标、功能、范围
2. `context/architecture.md` — 系统结构、模块边界、存储模型、不变量
3. `context/ui-context.md` — 主题、颜色、字体、组件规范
4. `context/code-standards.md` — 实现规则与代码规范
5. `context/ai-workflow-rules.md` — 开发流程、scope 规则、交付方式
6. `context/progress-tracker.md` — 当前阶段、已完成工作、待解决问题、下一步
7. `context/specs/00-build-plan.md` — 按依赖顺序排列的构建单元列表

每次完成一项有意义的实现变更后，更新 `context/progress-tracker.md`。

如果实现过程中改动了上述文件中描述的架构、范围或规范，必须在继续之前先更新对应的上下文文件。
