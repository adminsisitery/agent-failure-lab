# 参与 Agent Failure Lab

[English](CONTRIBUTING.md) · **简体中文**

**欢迎并推荐用 AI 参与贡献。** 如果你了解业务，只需要告诉我们两件事。不会写代码也能贡献。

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

> 请先阅读贡献指南和我提供的 Issue。复现问题，说明哪一步与预期不符，再做最小修改。行为变化请补回归测试。保留中英文与离线运行能力，不调用真实业务服务。运行 npm test 和 npm run build，列出改动、实际结果和还需要我手测的地方，等我检查后再提交。

## 第一次提交代码

1. 在[适合新人的任务](https://github.com/adminsisitery/agent-failure-lab/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22)或[全部 Issue](https://github.com/adminsisitery/agent-failure-lab/issues)里选一个。先看评论和关联的 PR，避免重复。可以留言「我想试试，打算这样验证……」。要加新实验，建议先用案例表单对齐预期。
2. 登录 GitHub，点击 [Fork](https://github.com/adminsisitery/agent-failure-lab/fork) 创建自己的副本。安装 Git 和 Node.js 20 或更高版本（CI 用 24）。把下方的 `YOUR-USERNAME` 换成你的 GitHub 用户名。项目无需安装依赖。

```sh
git clone https://github.com/YOUR-USERNAME/agent-failure-lab.git
cd agent-failure-lab
git switch -c fix/quiz-review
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
npm test
npm run build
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

6. 在 GitHub 点 **Compare & pull request**，目标选 `adminsisitery/agent-failure-lab` 的 `main`。按模板写清问题、改动和验证结果。完整解决 Issue 时写 `Closes #123`（换成真实编号），部分解决用 `Refs #123`。没跑的检查如实说明。

## 提交后会发生什么？

- **自动检查（CI）**　打开 PR 或往同一分支推送修改后，在 **Checks → test** 查看测试和站点构建。首次从 Fork 提交可能要等维护者批准运行。若失败，展开红色步骤，在本地复现、修正、提交，再 `git push`。原 PR 会更新。
- **人工审核**　维护者检查业务结果和改动。检查通过后仍需维护者合并，PR 不会部署网站。
- **自动部署（CD）**　合入 `main` 后重新测试和构建，成功后 `deploy` 才会把静态文件发布到 [GitHub Pages](https://adminsisitery.github.io/agent-failure-lab/)。可在 [Actions](https://github.com/adminsisitery/agent-failure-lab/actions/workflows/test.yml) 查看结果。贡献者无需部署权限或密钥。
