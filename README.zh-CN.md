# Agent Failure Lab · AI 智能体翻车实验室

**简体中文** · [English](README.md)

**[在线体验](https://adminsisitery.github.io/agent-failure-lab/#orders/2/zh)** · [挑战 5 道故障诊断题](https://adminsisitery.github.io/agent-failure-lab/#quiz/zh) · [分享案例（无需代码）](https://github.com/adminsisitery/agent-failure-lab/issues/new?template=scenario.md)

**只买一副耳机，怎么下了三单？**

点击执行轨迹中的任意一步，查看订单到底是什么时候写入的。改变超时次数，再用同样的输入验证修复效果。所有实验都在浏览器本地运行，无需 API Key，也不会发起真实交易。

**欢迎并推荐用 AI 参与贡献。** [说说你的业务场景和遇到的问题](https://github.com/adminsisitery/agent-failure-lab/issues/new?template=scenario.md)，提 Issue 两句话就够了。每个 PR 都必须附上本人亲历的 Agent 线上故障、发现和排查过程及脱敏证据，由仓库所有者审核。可以直接用[贡献指南里的 AI 提示词](CONTRIBUTING.zh-CN.md)，也可以来[讨论区](https://github.com/adminsisitery/agent-failure-lab/discussions)聊聊。

![重复下单实验。修复前生成三个订单号，修复后只返回原订单。](docs/zh.gif)

## 开始实验

直接双击 `index.html`。也可以在 Node.js 20 及以上版本运行 `npm start`，然后打开[本地实验室](http://127.0.0.1:4317/)。无需安装依赖。

1. 点击「复现故障」，观察第一次超时时订单是否已经写入。
2. 把「连续超时次数」调到 3，观察为什么会生成 4 笔订单。
3. 点击「应用修复并重跑」。调用次数不变，服务端每次都返回同一笔订单。

| 实验 | 故障 | 修复方式 |
| --- | --- | --- |
| 01 重复下单 | 回执超时后重试，导致重复写入 | 同一购买请求复用幂等键，服务端返回已有回执 |
| 02 工具选错 | 查库存触发了采购 | 查询时只提供只读工具 |
| 03 虚假成功 | 接口返回 HTTP 200，业务却拒绝了预订 | 同时检查业务状态和回执编号 |
| 04 无限循环 | 缺少地区参数，报表工具反复报错 | 发现重复错误后停止并追问 |
| 05 记忆丢失 | 对话截断时丢失饮品偏好 | 独立保留有效偏好 |

## 代码与边界

[engine.js](engine.js) 根据本地规则计算每一步结果，[lab.js](lab.js) 控制回放和中英文文案，[art.js](art.js) 绘制 SVG 插图。界面中的代码差异用于讲解，修复按钮运行对应的模拟逻辑。实验不连接真实模型或业务服务。

订单实验仅模拟单次运行内的顺序重试。生产服务还需要持久化、区分请求归属、检查请求内容，并用原子操作处理并发。循环实验设有独立上限，Token 数量为演示估算值。

运行 `npm test` 验证每个实验的三档参数、双语输出结构和业务结果。运行 `npm run build` 检查并打包离线站点。提交 PR 前用 Node.js 24 运行 `npm ci --ignore-scripts`，再用 `npm run check` 完成静态检查、测试和构建。合入 `main` 后再次通过检查才会[自动部署](https://github.com/adminsisitery/agent-failure-lab/actions/workflows/test.yml)。实验用虚构数据，真实事故报告请先脱敏。

[贡献指南](CONTRIBUTING.zh-CN.md) · [MIT 许可证](LICENSE)
