# 参与 Agent Failure Lab

[English](CONTRIBUTING.md) · **简体中文**

**欢迎并推荐用 AI 参与贡献。** 案例 Issue 只要两句话。每个 PR 都必须附本人亲历的线上故障。

## 用两句话分享一个案例

打开[案例表单](https://github.com/adminsisitery/agent-failure-lab/issues/new?template=scenario.md)，取个简短标题，填完下面两项就可以提交。中文、英文都欢迎。

> **业务场景**　我让 Agent 把周三的部门例会改到周四。

> **遇到的问题**　周四多了一场会，周三的会还在，同事收到了两份邀请。

到这里就完成了。无需找出根因、写测试或提交代码。还在琢磨场景？可以先去[讨论区](https://github.com/adminsisitery/agent-failure-lab/discussions)聊聊。遇到本站按钮失灵、显示错误等问题，请用[网站问题模板](https://github.com/adminsisitery/agent-failure-lab/issues/new?template=bug.md)。

发给 AI 或公开提交前，请把姓名、订单号和公司信息替换成虚构数据，移除密钥、原始日志和截图里的隐私信息。

## 让 AI 帮忙

只想整理案例？把这段和脱敏后的描述一起交给 AI，核对后贴到表单里。

> 请把下面的经历整理成一个简短标题和两句话。第一句说明我当时想让 Agent 做什么，第二句说明实际发生了什么。保留业务细节，别猜原因或补写没发生的事。信息不足时先问我。

想动手改代码？可以把下面的提示词交给能读取本地仓库的 AI。

> 请先阅读贡献指南和我提供的 Issue。复现问题，说明哪一步与预期不符，再做最小修改。行为变化请补回归测试。保留中英文与离线运行能力，不调用真实业务服务。运行 npm run check，列出改动、实际结果和还需要我手测的地方，等我检查后再提交。

## 提交 PR 前先准备真实案例

所有 PR 都要写一次你在开发或维护 Agent 时亲自参与排查的线上故障，包括文档、维护和仓库所有者自己的 PR。没有亲历案例或不便公开时，欢迎提 Issue 或参与讨论。AI 可以整理脱敏后的事实，禁止虚构证据、照搬他人经历或把模拟实验当作线上事故。

保留 [PR 模板](.github/pull_request_template.md) 的声明和全部七个标题，用中文或英文填写。写清你的职责、线上任务、影响和最早发现异常的信号。排查过程用 `1.` 和 `2.` 分行写，说明每步查了什么、看到了什么、据此排除了哪种可能。用脱敏的调用顺序、指标或对照结果支撑结论，说明仍不确定的地方。最后写出本次改动的实际价值和验证结果。请勿公开客户信息、原始日志或内网链接。实验代码只使用虚构数据。

## 第一次提交代码

1. 在[适合新人的任务](https://github.com/adminsisitery/agent-failure-lab/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22)或[全部 Issue](https://github.com/adminsisitery/agent-failure-lab/issues)里选一个。先看评论和关联的 PR，避免重复。可以留言「我想试试，打算这样验证……」。要加新实验，建议先用案例表单对齐预期。
2. 登录 GitHub，点击 [Fork](https://github.com/adminsisitery/agent-failure-lab/fork) 创建自己的副本。安装 Git 和 Node.js 24（与 CI 一致）。把下方的 `YOUR-USERNAME` 换成你的 GitHub 用户名。仅开发检查需要安装依赖。

```sh
git clone https://github.com/YOUR-USERNAME/agent-failure-lab.git
cd agent-failure-lab
git switch -c fix/quiz-review
npm ci --ignore-scripts
npm start
```

3. 打开[本地实验室](http://127.0.0.1:4317/#orders/2/zh)，按 Issue 的步骤复现。改完后用同样的输入复查。按 Ctrl+C 停止服务或另开终端执行下面的命令。

| 想改什么 | 从哪里开始 |
| --- | --- |
| 实验的执行轨迹和结果 | [engine.js](engine.js) 和 [测试](test/) |
| 双语文案、交互和答题页 | [lab.js](lab.js) |
| 图案和布局 | [art.js](art.js) 和 [styles.css](styles.css) |
| 新增网页文件 | 同步检查 [本地服务](server.mjs) 和 [发布文件清单](scripts/build.mjs) |

4. 运行检查。行为变化要有回归测试，例如「连续两次超时后，修复版仍然只有一笔订单」。界面改动请检查中英文、桌面和手机布局，并双击 `work/site/index.html` 验证离线运行。检查 AI 生成的内容，确认每处改动都和问题有关。

```sh
npm run check
git status --short
git diff
```

5. 下面以修改 `lab.js` 为例。换成你实际修改的文件、分支名和提交说明，记得加上新测试。

```sh
git add lab.js
git diff --cached
git commit -m "Clarify quiz review labels"
git push -u origin fix/quiz-review
```

6. 在 GitHub 点 **Compare & pull request**，目标选 `adminsisitery/agent-failure-lab` 的 `main`。填完整份报告，核实后勾选亲历声明。完整解决 Issue 时写 `Closes #123`（换成真实编号），部分解决用 `Refs #123`。没跑的检查如实说明。

## 满足哪些条件才能合并？

请将分支同步到最新的 `main`，解决所有审查对话，并通过以下四项检查。

- **lint** 用 ESLint 检查代码，警告也会阻止合并。**test** 运行回归测试并构建离线站点。首次从 Fork 提交可能要等维护者允许运行 CI，这与批准合并是两件事。检查失败时，在 Actions 展开失败步骤，本地修好后推送到同一分支。
- **incident-report** 检查亲历声明、标题和内容。每项至少 12 个汉字、字母或数字，排查过程合计至少 24 个。占位、重复填充或只贴链接会被拦截。直接修改 PR 正文就能重查。
- **maintainer-review** 由仓库所有者审阅代码，判断证据能否支撑结论、验证是否充分、改动是否有实际价值。虚构案例、无意义的排版改动或未经验证的结论都会被拒绝。外部 PR 须由所有者在最新提交上点 **Review changes → Approve**。所有者自己的 PR 核实后，须新发一条独立评论 `/confirm-incident <最新提交的完整40位SHA>`，尖括号及其内容替换为 PR 分支最新提交的哈希值。修改报告或推送新提交后需重新审核。若审核事件延迟，所有者可在 **Actions → Incident review → Run workflow** 选择 main，输入 PR 编号重查。

合入 `main` 后，[代码检查](https://github.com/adminsisitery/agent-failure-lab/actions/workflows/test.yml)会重新执行静态检查、测试和构建，通过后才发布到 [GitHub Pages](https://adminsisitery.github.io/agent-failure-lab/)。PR 本身不会触发部署。
