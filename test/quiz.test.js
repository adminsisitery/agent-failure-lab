const { test } = require('node:test');
const assert = require('node:assert/strict');
const { challengeCases, runLab } = require('../engine');

test('the quiz covers each lab and has a stable answer key in both languages', () => {
  const zh = challengeCases(), en = challengeCases(true);
  assert.deepEqual(zh.map(q=>q.id), ['orders','tools','receipt','loop','memory']);
  for (const quiz of [zh,en]) {
    assert.deepEqual(quiz.map(q=>q.correct), [1,2,0,1,0]);
    for (const q of quiz) {
      assert.equal(new Set(q.choices).size,3);
      assert.ok(q.choices[q.correct] && q.question && q.why && q.trace);
      assert.ok(runLab(q.id,true,2,quiz===en).passed);
    }
  }
  for (const [i,q] of zh.entries()) {
    assert.equal(q.trace,en[i].trace);
    assert.equal(q.id,en[i].id);
    assert.notEqual(q.question,en[i].question);
  }
});
