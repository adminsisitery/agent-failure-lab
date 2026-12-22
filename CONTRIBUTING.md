# Contributing to Agent Failure Lab

**English** · [简体中文](CONTRIBUTING.zh-CN.md)

**We welcome and encourage AI-assisted contributions.** Two sentences are enough for a scenario Issue. Every PR requires a firsthand production incident.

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

> Read the contribution guide and the issue I provide. Reproduce the failure, identify the first unexpected step and make a focused change. Add a regression test for changed behavior. Keep both languages and offline use working. Use simulated data only. Run npm run check. Summarize the diff, actual results and remaining manual checks. Let me review before committing.

## Prepare a firsthand report

Every PR, including documentation, maintenance and the owner's own changes, needs a real production incident you personally investigated while developing or operating an agent. If you cannot share one safely, use an Issue or Discussion. AI can help organize redacted facts. Never invent evidence, claim someone else's incident or submit a simulation as production experience.

Keep the checkbox and all seven headings in the [PR template](.github/pull_request_template.md). Write in English or Chinese. Explain your role, the live task, its impact and the first signal you noticed. Under Investigation, use two separate numbered lines (`1.` and `2.`). Say what you checked, what each step revealed and which hypothesis you ruled out. Summarize a sanitized trace, metric or comparison, then give your conclusion and any uncertainty. Explain the value of the diff and how you verified it. Keep customer data, raw logs and internal links out of the PR. Use fictional data in the lab itself.

## Open your first pull request

1. Browse [good first issues](https://github.com/adminsisitery/agent-failure-lab/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) or [all issues](https://github.com/adminsisitery/agent-failure-lab/issues). Check comments and linked PRs for work in progress. You can leave a short note describing what you plan to try. For a new lab, start with a scenario so we can agree on the expected outcome.
2. [Fork the repository](https://github.com/adminsisitery/agent-failure-lab/fork). Use Git and Node.js 24 to match CI. Replace `YOUR-USERNAME` below with your GitHub username. Only development checks need dependencies.

```sh
git clone https://github.com/YOUR-USERNAME/agent-failure-lab.git
cd agent-failure-lab
git switch -c fix/quiz-review
npm ci --ignore-scripts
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
npm run check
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

6. Choose **Compare & pull request** on GitHub. Target `main` in `adminsisitery/agent-failure-lab`. Complete the report above and check the declaration. Use `Closes #123` with the real number for a complete fix or `Refs #123` for partial work. Mention any checks you couldn’t run.

## What blocks a merge?

Keep your branch up to date with `main` and resolve review threads. All four checks must pass.

- **lint** runs ESLint with zero warnings allowed. **test** runs regression tests and builds the offline site. First-time forks may need permission to run CI. This is separate from approval. Check the failing step in Actions, fix locally and push to the same branch.
- **incident-report** checks the declaration, headings and details. Use at least 12 letters or digits per answer (Chinese characters count), 24 total for Investigation. Placeholder text, repeated answers and links alone fail. Edit the PR description to retry.
- **maintainer-review** requires the owner to read the diff, weigh the evidence against the diagnosis and check the result. Invented reports, cosmetic churn without a user benefit and unverified claims are grounds for rejection. For an external PR, the owner must select **Review changes → Approve** on the latest commit. For the owner's own PR, the owner must post a new standalone comment containing `/confirm-incident <full 40-character head SHA>` after review. Replace the placeholder with the PR branch commit hash. Editing the report or pushing a new commit requires fresh review. If review events are delayed, the owner can run **Actions → Incident review → Run workflow** on main with the PR number.

After merge, [Code checks](https://github.com/adminsisitery/agent-failure-lab/actions/workflows/test.yml) reruns lint, tests and the build on `main` before publishing to [GitHub Pages](https://adminsisitery.github.io/agent-failure-lab/). PRs never deploy.
