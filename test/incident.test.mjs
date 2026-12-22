import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { approved, checkIncident } from '../scripts/incident.mjs';

const template = readFileSync(new URL('../.github/pull_request_template.md', import.meta.url), 'utf8');
// Synthetic test data only. No submitted report is stored in this repository.
const answers = [
  '我负责日历助手，线上用户要求移动会议却收到了两封邀请。',
  '客服反馈改期后原来的邀请仍在日历上，两个参与人都看到了。',
  '1. 先比对两条邀请的事件编号，发现编号不同。\n2. 再查工具调用顺序，确认第二次执行选择的是创建操作。',
  '原事件仍是周三，周四的邀请记录指向新事件，轨迹只有一次创建调用。',
  '路由选择了新增工具，改期所需的原事件编号没有传递。',
  '新增改期场景以展示重复邀请，验证更新操作沿用原来的事件编号。',
  '同一输入在修复前得到两条邀请，修复后只保留周四的一条。',
];
function fixture(values = answers) {
  let i = 0;
  return template.replace('[ ]', '[x]').replace(/<!--[^\n]*-->/gu, () => values[i++]);
}

test('empty template, missing declaration and missing sections all fail', () => {
  assert.equal(checkIncident(template).length, 8);
  assert.equal(checkIncident('').length, 8);
  assert.equal(checkIncident(fixture().replace('[x]', '[ ]')).length, 1);
  for (const value of answers) assert.ok(checkIncident(fixture().replace(value, '')).length);
});

test('complete Chinese and English reports pass structure checks only', () => {
  assert.deepEqual(checkIncident(fixture().replaceAll('\n', '\r\n')), []);
  assert.deepEqual(checkIncident(fixture([
    'I maintained a scheduling agent that sent duplicate invitations.',
    'A user reported two active invitations after moving a meeting.',
    '1. I compared both event IDs.\n2. I checked the tool trace to rule out a duplicate email.',
    'The two event IDs differed and the trace showed one create call.',
    'The router created a new event without passing the original ID.',
    'The simulation now shows how to keep the original meeting ID.',
    'The same request now leaves one active event on Thursday.',
  ])), []);
});

test('template hints, quotes, placeholders, copied responses and link-only answers fail', () => {
  for (const filler of ['TODO complete later when ready', '待补充具体内容明天回来写完',
    'https://example.com/a-long-path', '~~~js\n' + answers[1] + '\n~~~',
    '> ' + answers[1], '<!-- ' + answers[1] + ' -->', answers[2], 'abcdefg'.repeat(10)]) {
    assert.ok(checkIncident(fixture().replace(answers[1], filler)).length);
  }
  assert.ok(checkIncident(fixture() + '\n## Detection / 怎么发现的\n' + answers[1]).length);
});

test('investigation needs two distinct steps, even when one long line meets the length limit', () => {
  for (const value of [answers[2].replace('\n2.', ''),
    '1. I checked the scheduler trace.\n2. I checked the scheduler trace.',
    '1. The first check compared both identifiers.\n2. ok']) {
    assert.ok(checkIncident(fixture().replace(answers[2], value)).length);
  }
});

const head = 'a'.repeat(40);
const author = { login: 'owner' };
const early = '2026-01-01T00:00:00Z', late = '2026-01-02T00:00:00Z';
const pr = { author: { login: 'contributor' }, headRefOid: head, createdAt: early };

test('external PRs need the owner’s formal approval of the current code and report', () => {
  const review = { author, state: 'APPROVED', commit: { oid: head }, submittedAt: late };
  const decision = (change, edits = {}) => approved({ ...pr, ...edits,
    latestOpinionatedReviews: { nodes: [{ ...review, ...change }] } }, 'owner');
  assert.ok(decision({}));
  for (const change of [{ author: pr.author }, { commit: { oid: 'old' } }, { state: 'DISMISSED' },
    { state: 'CHANGES_REQUESTED' }, { state: 'COMMENTED' }]) assert.equal(decision(change), false);
  assert.equal(decision({}, { lastEditedAt: late }), false);
});

test('owner self-confirmation requires an original, recent comment for the full head SHA', () => {
  const c = { author, body: '/confirm-incident ' + head, createdAt: late };
  const decision = (change, edits = {}) => approved({ ...pr, author, ...edits,
    comments: { nodes: [{ ...c, ...change }] } }, 'owner');
  assert.ok(decision({}));
  for (const change of [{ author: pr.author }, { body: '/confirm-incident' }, { lastEditedAt: late }]) {
    assert.equal(decision(change), false);
  }
  assert.equal(decision({}, { lastEditedAt: late }), false);
  assert.equal(decision({}, { headRefOid: 'b'.repeat(40) }), false);
});
