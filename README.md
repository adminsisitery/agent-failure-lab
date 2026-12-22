# Agent Failure Lab

[简体中文](README.zh-CN.md) · **English**

**[Open the lab](https://adminsisitery.github.io/agent-failure-lab/#orders/2/en)** · [Take the five-question quiz](https://adminsisitery.github.io/agent-failure-lab/#quiz/en) · [Share a failure (no code)](https://github.com/adminsisitery/agent-failure-lab/issues/new?template=scenario.md)

**One pair of headphones. Three orders. Which call went wrong?**

Step through five AI agent failures, change the inputs, and replay the same case with a fix. Everything runs locally in the browser. No API keys, dependencies, or real purchases.

**AI-assisted contributions are welcome and encouraged.** [Tell us what you needed and what went wrong](https://github.com/adminsisitery/agent-failure-lab/issues/new?template=scenario.md). Two sentences are enough for an Issue. Every PR needs a production agent incident you personally investigated, evidence for your diagnosis and owner review. See the [AI prompts and first PR walkthrough](CONTRIBUTING.md) or [join the discussion](https://github.com/adminsisitery/agent-failure-lab/discussions).

![Two lost replies turn one purchase into three orders. Retrying with a stable key keeps one order.](docs/en.gif)

## Try it

Try the [interactive demo](https://adminsisitery.github.io/agent-failure-lab/#orders/2/en) or open `index.html` offline. You can also run `npm start` with Node.js 20+ and visit [the local lab](http://127.0.0.1:4317/#orders/2/en).

1. Select **Run failure**. Inspect the first timeout. The order already exists.
2. Set **Lost replies** to 3. The order count rises to four.
3. Select **Apply fix & rerun**. The calls still happen, but every retry returns the first receipt.

## Experiments

| Lab | Failure | Repair |
| --- | --- | --- |
| 01 | A timeout causes duplicate orders | Reuse a key and return the stored receipt |
| 02 | A stock query triggers a purchase | Restrict the available tools to reads |
| 03 | HTTP 200 hides a rejected booking | Check business status and receipt ID |
| 04 | A report tool keeps retrying without a region | Stop on repeated errors and ask for input |
| 05 | An early preference disappears from context | Preserve the active preference separately |

## What runs

[engine.js](engine.js) implements deterministic, in-memory scenarios. [lab.js](lab.js) controls playback and bilingual text. [art.js](art.js) draws the SVG illustrations. The patch snippets explain the decision being changed. The browser runs the corresponding simulation branch, never arbitrary code or a live model.

The order example covers sequential retries within one run. A real service needs durable storage, request scoping, payload checks and atomic handling of concurrent requests. The loop example has an independent lab limit. Token counts are illustrative.

## Development

Run `npm test` to check both languages, three settings per lab and the expected side effects. The static app works from a subdirectory. Serve `index.html`, `styles.css`, `logo.svg`, `engine.js`, `art.js` and `lab.js` together.

Run `npm run build` to check and package the offline site. For PRs, use Node.js 24, run `npm ci --ignore-scripts` and then `npm run check` for lint, tests and the build. After merge, the same checks run on `main` before [deployment](https://github.com/adminsisitery/agent-failure-lab/actions/workflows/test.yml). Use fictional data in simulations and redact production evidence.

[Contribution guide](CONTRIBUTING.md) · [MIT License](LICENSE)
