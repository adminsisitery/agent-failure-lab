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

test('showScore review buttons expose localized correct/incorrect status via aria-label', () => {
  const fs = require('node:fs');
  const vm = require('node:vm');
  const labSrc = fs.readFileSync(require('node:path').join(__dirname, '..', 'lab.js'), 'utf8');
  const match = labSrc.match(/function showScore\(\) \{[\s\S]*?\n\}/);
  assert.ok(match, 'showScore function not found in lab.js');

  for (const isEn of [false, true]) {
    const els = new Map();
    const getEl = id => {
      if (!els.has(id)) els.set(id, { innerHTML: '', focus() {}, onclick: null });
      return els.get(id);
    };
    const questions = challengeCases(isEn);
    const t = (zh, enText) => (isEn ? enText : zh);
    const context = vm.createContext({
      en: isEn,
      answers: [false, true, true, true, true],
      questions,
      ids: ['orders', 'tools', 'receipt', 'loop', 'memory'],
      catalog: () => [
        { name: t('重复下单', 'Duplicate orders') },
        { name: t('工具选错', 'Wrong tool') },
        { name: t('回执缺失', 'Missing receipt') },
        { name: t('无限循环', 'Runaway loop') },
        { name: t('记忆串扰', 'Memory bleed') },
      ],
      t,
      icon: name => `<svg data-icon="${name}" aria-hidden="true"></svg>`,
      $: getEl,
      quiz: { close() {} },
      select() {},
      start() {},
      index: 0,
      navigator: {},
      showQuestion() {},
    });
    vm.runInContext(match[0] + '; showScore();', context);
    const html = getEl('quizBody').innerHTML;
    const labels = [...html.matchAll(/aria-label="([^"]+)"/g)].map(m => m[1]);
    assert.equal(labels.length, 5);
    if (isEn) {
      assert.equal(labels[0], 'Duplicate orders, incorrect');
      assert.equal(labels[1], 'Wrong tool, correct');
    } else {
      assert.equal(labels[0], '重复下单，答错');
      assert.equal(labels[1], '工具选错，答对');
    }
    assert.match(html, /data-icon="bad"/);
    assert.match(html, /data-icon="ok"/);
  }
});
