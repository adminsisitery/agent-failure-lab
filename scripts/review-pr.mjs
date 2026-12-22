import { readFile } from 'node:fs/promises';
import { approved, checkIncident } from './incident.mjs';

const { GITHUB_REPOSITORY: repo, GITHUB_EVENT_PATH: path, GH_TOKEN: token, GITHUB_RUN_ID: run } = process.env;
const [owner, name] = repo.split('/');
const event = JSON.parse(await readFile(path, 'utf8'));
const target = 'https://github.com/' + repo + '/actions/runs/' + run;

async function api(route, data) {
  const response = await fetch('https://api.github.com' + route, {
    method: data ? 'POST' : 'GET',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('GitHub API returned ' + response.status);
  const value = await response.json();
  if (value.errors) throw new Error('Unable to read current PR review state');
  return value;
}

// Fork review runs may have no associated PRs. Use the signal only as a hint.
// Re-read all decisions from GitHub, never from a PR artifact or the signal's result.
function pullNumber() {
  if (event.workflow_run) {
    const match = /^incident-([1-9]\d*)$/u.exec(event.workflow_run.display_title);
    return Number(match?.[1]);
  }
  return Number(event.pull_request?.number ?? event.issue?.number ?? event.inputs?.number);
}

async function load(number) {
  const query = `query($owner:String!, $name:String!, $number:Int!) {
    repository(owner:$owner, name:$name) {
      pullRequest(number:$number) {
        state baseRefName body createdAt lastEditedAt headRefOid isDraft author { login }
        comments(last:50) { nodes { author { login } body createdAt lastEditedAt } }
        latestOpinionatedReviews(first:100) { nodes { author { login } state submittedAt commit { oid } } }
      }
    }
  }`;
  const response = await api('/graphql', { query, variables: { owner, name, number } });
  return response.data.repository.pullRequest;
}

async function evaluate(number) {
  if (!Number.isSafeInteger(number) || number < 1) throw new Error('Invalid PR number');
  const pr = await load(number);
  if (pr.state !== 'OPEN' || pr.baseRefName !== 'main') return;
  const update = (context, state, description) => api('/repos/' + repo + '/statuses/' + pr.headRefOid,
    { context, state, description, target_url: target });
  // Invalidate the old decision before processing a new snapshot. Never log the submitted body.
  await update('maintainer-review', 'pending', 'Checking the current report and owner decision');
  const current = await load(number);
  if (current.state !== 'OPEN' || current.baseRefName !== 'main' || current.headRefOid !== pr.headRefOid) return;
  const errors = checkIncident(current.body);
  const accepted = !errors.length && !current.isDraft && approved(current, owner);
  const authorIsOwner = current.author?.login === owner;
  await update('maintainer-review', accepted ? 'success' : 'pending', accepted ? 'Current revision reviewed' :
    authorIsOwner ? 'Waiting for owner confirmation on this revision' : 'Waiting for owner approval on this revision');
  await update('incident-report', errors.length ? 'failure' : 'success', errors.length ?
    'Complete the firsthand incident template. See Details.' : 'Required sections present. Authenticity requires human review.');
  console.log('PR #' + number + ' at ' + pr.headRefOid);
  if (errors.length) {
    console.error('Use https://github.com/' + repo + '/blob/main/.github/pull_request_template.md');
    for (const error of errors) console.error('::error::' + error);
    process.exitCode = 1;
  } else if (!accepted && authorIsOwner) {
    console.log('After reviewing the current code and report, comment /confirm-incident ' + pr.headRefOid);
  }
}

await evaluate(pullNumber());
