const test = require('node:test');
const assert = require('node:assert/strict');
const {runLab} = require('../engine');

for (const id of ['orders','tools','receipt','loop','memory']) {
  for (const level of [1,2,3]) {
    test(`${id}, level ${level}: same inputs reproduce failure and verify repair`, () => {
      const broken = runLab(id,false,level);
      const repaired = runLab(id,true,level);
      assert.equal(broken.passed,false);
      assert.equal(repaired.passed,true);
      assert.equal(broken.frames.at(-1).tone,'bad');
      assert.equal(repaired.frames.at(-1).tone,'ok');
      assert.deepEqual(runLab(id,false,level),broken);
      for (const fixed of [false,true]) {
        const english = runLab(id,fixed,level,true);
        const signature = run => run.frames.map(({tone,count,badge}) => [tone,count,badge]);
        assert.deepEqual(signature(english),signature(fixed ? repaired : broken));
        assert.equal(english.passed,fixed);
      }
      switch (id) {
        case 'orders':
          assert.equal(broken.frames.at(-1).count,level+1);
          assert.equal(repaired.frames.at(-1).count,1);
          assert.equal(repaired.frames.filter(f=>f.badge==='TIMEOUT').length,level);
          assert.equal(repaired.frames.length,broken.frames.length);
          for (const frame of repaired.frames.slice(1)) assert.match(frame.detail,/#1001/);
          break;
        case 'tools':
          assert.match(broken.frames[2].detail,/purchase/);
          assert.equal(repaired.frames[2].detail,`stock(${level*10})`);
          assert.equal(repaired.frames[3].detail,`available = 24 · enough = ${level<3}`);
          assert.equal(repaired.frames.at(-1).detail,'purchased = 0');
          break;
        case 'receipt':
          assert.deepEqual(broken.frames[2],repaired.frames[2]);
          assert.match(broken.frames.at(-1).detail,/已为你预订/);
          assert.match(repaired.frames.at(-1).detail,/预订失败/);
          assert.ok(repaired.frames.at(-1).detail.includes(broken.frames[2].detail.split(' · ')[1]));
          break;
        case 'loop':
          assert.equal(broken.frames.at(-1).count,level+3);
          assert.equal(repaired.frames.at(-1).count,2);
          assert.match(repaired.frames.at(-1).title,/地区/);
          break;
        case 'memory':
          assert.equal(broken.frames.at(-1).detail,'Latte');
          assert.equal(repaired.frames.at(-1).detail,'Americano');
          assert.equal(repaired.frames[1].detail,`messages = ${level+3}`);
      }
    });
  }
}
test('reject invalid scenario and out-of-range parameters',()=>{
  assert.throws(()=>runLab('unknown'),RangeError);
  assert.throws(()=>runLab('loop',false,100),RangeError);
});
