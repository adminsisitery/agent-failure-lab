# Contributing to Agent Failure Lab

**English** · [简体中文](CONTRIBUTING.zh-CN.md)

**We welcome and encourage AI-assisted contributions.** If you know the workflow, you can contribute in two sentences. No code required.

## Share an agent failure

[Open the scenario form](https://github.com/adminsisitery/agent-failure-lab/issues/new?template=scenario.md), give it a short title and answer two questions in English or Chinese.

> **What were you trying to do?** I asked the agent to move Wednesday’s team meeting to Thursday.
>
> **What went wrong?** It created a Thursday meeting and kept the Wednesday one. Everyone got two invitations.

That’s a complete contribution. You can leave the diagnosis, tests and implementation to others. Unsure about an idea? Try [Discussions](https://github.com/adminsisitery/agent-failure-lab/discussions). For a broken button or display issue in the lab itself, [report a site bug](https://github.com/adminsisitery/agent-failure-lab/issues/new?template=bug.md).

Before sharing anything with AI or posting publicly, replace names, identifiers and company data with fictional details. Remove credentials, private logs and sensitive details in screenshots.

## Try these AI prompts

**For a scenario**, give the AI your anonymized story and check the result before posting.

> Turn this story into a short title and two sentences. Describe what I wanted the agent to do, then what actually happened. Keep the business context. Ask me for missing details instead of inventing events or causes.

**For a code change**, use an assistant that can read your checkout.

> Read the contribution guide and the issue I provide. Reproduce the failure, identify the first unexpected step and make a focused change. Add a regression test for changed behavior. Keep both languages and offline use working. Use simulated data only. Run npm test and npm run build. Summarize the diff, actual results and remaining manual checks. Let me review before committing.

## Open your first pull request

1. Browse [good first issues](https://github.com/adminsisitery/agent-failure-lab/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) or [all issues](https://github.com/adminsisitery/agent-failure-lab/issues). Check comments and linked PRs for work in progress. You can leave a short note describing what you plan to try. For a new lab, start with a scenario so we can agree on the expected outcome.
2. [Fork the repository](https://github.com/adminsisitery/agent-failure-lab/fork). Use Git and Node.js 20 or later (CI uses 24). Replace `YOUR-USERNAME` below with your GitHub username. There are no dependencies to install.

```sh
git clone https://github.com/YOUR-USERNAME/agent-failure-lab.git
cd agent-failure-lab
git switch -c fix/quiz-review
npm start
```

3. Visit the [local lab](http://127.0.0.1:4317/#orders/2/en). Reproduce the issue and try the same inputs after the change. Stop the server with Ctrl+C or use another terminal for the next steps.

| What you're changing | Start here |
| --- | --- |
| Simulation steps and outcomes | [engine.js](engine.js) and [tests](test/) |
| Bilingual text, controls and quiz | [lab.js](lab.js) |
| Artwork and layout | [art.js](art.js) and [styles.css](styles.css) |
| New site assets | Update the [local server](server.mjs) and [site file list](scripts/build.mjs) |

4. Run the checks below. For behavior changes, add a regression test with a measurable outcome, such as one order after two lost replies. For UI changes, check both languages at mobile and desktop widths. Open `work/site/index.html` offline. Review AI-generated changes and remove unrelated edits.

```sh
npm test
npm run build
git status --short
git diff
```

5. This example changes `lab.js`. Use your actual files, branch and commit message. Include any new tests.

```sh
git add lab.js
git diff --cached
git commit -m "Clarify quiz review labels"
git push -u origin fix/quiz-review
```

6. Choose **Compare & pull request** on GitHub. Target `main` in `adminsisitery/agent-failure-lab`. Describe the problem, change and verification in the PR template. Use `Closes #123` with the real number for a complete fix or `Refs #123` for partial work. Mention any checks you couldn’t run.

## What happens next?

- **Continuous integration (CI)** runs tests and builds the static site when you open a PR or push updates. Look under **Checks → test**. A first-time fork may need maintainer approval to run. If a step fails, open its log, reproduce the error locally, fix it, commit and run `git push` on the same branch. The PR updates automatically.
- **Review** stays with the maintainer. A passing PR does not merge itself or publish the demo.
- **Continuous deployment (CD)** reruns the checks on `main` after merge. Only after they pass does `deploy` publish the static files to [GitHub Pages](https://adminsisitery.github.io/agent-failure-lab/). Follow the run in [Actions](https://github.com/adminsisitery/agent-failure-lab/actions/workflows/test.yml). Contributors need no deployment credentials.
