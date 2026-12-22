# Contributing · 参与贡献

Start with [a scenario](https://github.com/adminsisitery/agent-failure-lab/issues/new?template=scenario.md) or [a bug report](https://github.com/adminsisitery/agent-failure-lab/issues/new?template=bug.md). English and Chinese are both welcome. Use invented names, IDs and traces. No live credentials or company logs.

欢迎用中文或英文提出新实验或报告问题。请使用虚构的名称、编号和执行轨迹，不要提交真实凭据或公司日志。

## A good first contribution · 从哪里开始

- Replay one case and explain which step confused you. Include the language and parameter value.
- 复现一个实验，指出最难理解的一步，附上界面语言和参数值。
- For a new case, show the shortest failing trace and one measurable invariant. For example, two retries must still produce exactly one order.
- 提议新案例时，写出最短失败轨迹和一个可验证条件。例如，重试两次后只能有一笔订单。

## Before opening a PR · 提交前检查

1. Run `npm test` with Node.js 20+ and add a regression test for changed behavior.
2. Run `npm start`. Check both languages on mobile and desktop. Keep the offline entry point working without dependencies.
3. Describe what failed, what changed and how you verified the result. Link a related issue if one exists.

请补充回归测试并运行 `npm test`。用 `npm start` 检查手机和桌面上的中英文界面，确保双击 HTML 文件依然可用。PR 请说明原问题、改动和验证结果。
