const $ = id => document.getElementById(id);
const ids = ['orders', 'tools', 'receipt', 'loop', 'memory'];
const paths = {
  guide:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  globe:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2c-6 6-6 14 0 20 6-6 6-14 0-20Z',
  play:'M6 4v16l13-8z', pause:'M6 5h4v14H6zm8 0h4v14h-4z',
  restart:'M4 11a8 8 0 1 1 2 7M4 4v7h7', next:'M5 5v14l10-7zM19 5v14', prev:'M19 5v14L9 12zM5 5v14',
  log:'M3 5l7 7-7 7m9 0h9', fix:'M14 4a6 6 0 0 0-5 8L3 18a2 2 0 0 0 3 3l6-6a6 6 0 0 0 8-7l-4 4-4-4 4-4z',
  why:'M10 17a7 7 0 1 0 0-14 7 7 0 1 0 0 14zm5-2 6 6M10 7v3m0 3h.01',
  arrow:'M3 12h17m-7-7 7 7-7 7', ok:'M4 12l5 5L20 6', bad:'M12 8v5m0 3h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z',
  user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21a8 7 0 0 1 16 0',
  code:'M7 7l-5 5 5 5m10-10 5 5-5 5M14 3l-4 18',
  lab:'M8 3h8m-6 0v7L4 20h16l-6-10V3M8 14h8'
};
function icon(name) {
  return `<svg width="18" height="18" viewBox="0 0 24 24" fill="${['play','pause'].includes(name)?'currentColor':'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
}
let en = false, index = 0, level = 2, fixed = false, pos = 0, timer = null, speed = 1;
let run, baseline, info;
const t = (zh, english) => en ? english : zh;
function catalog() {
  return [
    {name:t('重复下单','Duplicate orders'), topic:'Idempotency',
      title:t(`只买一副耳机，怎么下了${'一二三四'[level]}单？`,`One pair of headphones. Why ${level+1} orders?`),
      prompt:t('帮我买一副降噪耳机。','Buy me one pair of noise-cancelling headphones.'),
      labels:[t('订单服务','Order API'),t('实际订单','Orders')],
      cause:t('订单已经写入，但回执在路上丢了。Agent 把超时当成下单失败，每次重试又创建了一笔订单。','The order was saved before the response timed out. Each retry created a new order.'),
      setting:t('连续超时次数','Lost replies'), options:[1,2,3],
      fix:t('重试时复用幂等键','Reuse one key per purchase'),
      before:'retry(() => createOrder(null))', after:'retry(() => createOrder(request.id))',
      hint:t('服务端按请求编号保存回执。重试命中同一编号，就返回原订单。','Store receipts by request ID on the server. Return the saved receipt on retries.')},
    {name:t('工具选错','Wrong tool'),topic:'Tool selection',
      title:t('只是查个库存，怎么就采购了？','Why did a stock check buy more items?'),
      prompt:t(`仓库里的键盘够发 ${level*10} 件吗？`,`Do we have ${level*10} keyboards in stock?`),
      labels:[t('工具路由','Router'),t('执行结果','Result')],
      cause:t('查询和采购都能匹配商品名。路由器直接选第一个工具，把查询变成了写入。','Both tools match the item. Picking the first match turns a read into a purchase.'),
      setting:t('查询数量','Quantity'),options:[10,20,30],fix:t('查询时只开放只读工具','Restrict queries to read-only tools'),
      before:'pick(tools)',after:'pick(tools.filter(t => !t.write))',
      hint:t('执行层也要检查权限。查询请求只能访问库存读取接口。','Enforce permissions at execution time too. Only expose stock reads for queries.')},
    {name:t('虚假成功','False success'),topic:'Result validation',title:t('预订失败了，为什么说成功？','Why did a failed booking look successful?'),
      prompt:t('帮我预订一台 A17 相机。','Reserve an A17 camera for me.'),labels:[t('预订接口','Booking API'),t('业务回执','Receipt')],
      cause:t('HTTP 200 表示接口正常响应。Agent 没读响应里的拒绝原因，也没检查预订编号。','HTTP 200 means the server answered. The agent ignored the rejection and missing receipt ID.'),
      setting:t('拒绝原因','Rejection'),options:en?['No stock','Limit','Offline']:['缺货','超限','下架'],fix:t('检查业务状态和回执编号','Check status and receipt ID'),before:'success = res.status === 200',after:'success = Boolean(res.ok && res.id)',
      hint:t('修复只纠正回复。预订仍然失败，用户需要知道失败原因。','The booking remains rejected. Report the reason to the user.')},
    {name:t('无限循环','Retry loop'),topic:'Loop control',title:t('同一个错误，为什么一直重试？','Why retry the very same error?'),prompt:t('帮我生成第四季度报表。','Generate the Q4 report.'),labels:[t('报表工具','Reports'),t('调用次数','Calls')],
      cause:t('生成报表需要地区。每次调用都缺同一个参数，重试只会重复消耗 Token。','The report needs a region. Repeating the same incomplete request wastes tokens.'),
      setting:t('实验调用上限','Lab limit'),options:[4,5,6],fix:t('识别重复错误并追问','Stop and ask for missing input'),before:'if (error) retry()',after:'if (error === lastError) askUser()',hint:t('这里固定了调用参数。实际系统还应比较参数并设置调用预算。','Arguments are constant here. Compare them in production and set a hard budget.')},
    {name:t('记忆丢失','Lost context'),topic:'Context management',title:t('说过不加奶，怎么还推荐拿铁？','No milk. Why recommend a latte?'),prompt:t('我喝咖啡不加奶，帮我推荐一杯。','I take my coffee without milk. Any suggestions?'),labels:[t('对话窗口','Context'),t('推荐饮品','Drink')],
      cause:t('窗口只保留最近三条消息。经过几轮对话，最早说的“不加奶”已经不在 Agent 能看到的内容里。','Only the last three messages survive. The original preference has fallen out of context.'),
      setting:t('后续消息数','Extra turns'),options:[3,4,5],fix:t('单独保留用户偏好','Keep explicit preferences'),before:'context = history.slice(-3)',after:'context = [pref, ...history.slice(-3)]',hint:t('只保留仍然有效的偏好，用户改变主意时应及时更新。','Keep relevant preferences and update them when the user changes their mind.')}
  ];
}
function setButton(id, symbol, label, show = false) {
  $(id).innerHTML = icon(symbol) + (show ? label : '');
  $(id).title = label;
  $(id).setAttribute('aria-label', label);
}
function draw() {
  const last = run.frames.length - 1;
  const final = pos === last, frame = run.frames[pos];
  const tone = final ? (run.passed ? 'ok' : 'bad') : 'normal';
  $('scene').innerHTML = drawScene(ids[index],frame,final,run.passed,['Agent',...info.labels],!!timer);
  $('result').className = tone;
  $('result').innerHTML = icon(final ? tone : 'log') + `<b>${final ? run.summary : frame.title + ' · ' + frame.detail}</b>`;
  $('status').className = tone;
  $('status').textContent = final ? (run.passed ? t('修复通过','Passed') : t('故障已复现','Failed')) : timer ? t('运行中','Running') : t('已暂停','Paused');
  $('events').innerHTML = run.frames.map((f,i)=>`<button data-step="${i}" class="event ${i>pos?'future':f.tone} ${i===pos?'current':''}" aria-current="${i===pos?'step':'false'}"><span class="dot"></span><span>${f.title}<small>${f.detail}</small></span><time>${String(i+1).padStart(2,'0')}</time></button>`).join('');
  $('seek').max = last;
  $('seek').value = pos;
  $('seek').style.setProperty('--progress', `${100*pos/last}%`);
  $('position').textContent = `${pos+1} / ${last+1}`;
  $('prev').disabled = pos === 0;
  $('next').disabled = final;
  setButton('play',timer?'pause':'play',timer?t('暂停','Pause'):t('播放','Play'));
  setButton('run','play',t('复现故障','Run failure'),true);
  setButton('fix','fix',fixed && final?t('再次验证','Run fix again'):t('应用修复并重跑','Apply fix & rerun'),true);
  $('comparison').textContent = fixed && final ? `${t('修复前','Before')}  ${baseline.metric}   →   ${t('修复后','After')}  ${run.metric}` : info.hint;
  $('comparison').className = fixed && final ? 'verified' : '';
  $('diff').className = fixed?'applied':'';
}
function setup(reset = true) {
  const labs = catalog();
  info = labs[index];
  document.documentElement.lang = en ? 'en' : 'zh-CN';
  document.title = info.name + ' · Agent Failure Lab';
  $('cases').setAttribute('aria-label',t('选择实验','Experiments'));
  $('cases').innerHTML = labs.map((lab,i)=>`<button data-index="${i}" aria-pressed="${index===i}"><span>0${i+1}</span>${lab.name}</button>`).join('');
  const activeTab = $('cases').children[index];
  $('cases').scrollLeft = activeTab.offsetLeft - $('cases').offsetLeft - ($('cases').clientWidth - activeTab.offsetWidth) / 2;
  $('topic').innerHTML = `<b>LAB 0${index+1}</b> <span>/</span> ${info.topic}`;
  document.querySelector('h1').textContent = info.title;
  $('request').innerHTML = icon('user') + info.prompt;
  $('logtitle').innerHTML = icon('log') + t('执行轨迹','Execution trace');
  $('why').innerHTML = icon('why') + t('故障原因','Root cause');
  $('cause').textContent = info.cause;
  $('strategy').innerHTML = icon('code') + info.fix;
  $('tuning').innerHTML = `<span>${info.setting}</span><div>${info.options.map((value,i)=>`<button data-level="${i+1}" aria-pressed="${level===i+1}">${value}</button>`).join('')}</div>`;
  $('diff').innerHTML = '<code></code><code></code>';
  $('diff').firstChild.textContent = '−  ' + info.before;
  $('diff').lastChild.textContent = '+  ' + info.after;
  setButton('guide','guide',t('实验指南','Guide'),true);
  setButton('challenge','lab',t('挑战 5 题','5-question quiz'),true);
  $('feedback').textContent=t('提建议 ↗','Feedback ↗');
  $('dismiss').setAttribute('aria-label',t('关闭挑战','Close quiz'));
  setButton('language','globe',t('EN','中文'),true);
  setButton('restart','restart',t('回到起点','Rewind'));
  setButton('prev','prev',t('上一步','Previous step'));
  setButton('next','next',t('下一步','Next step'));
  $('seek').setAttribute('aria-label',t('执行步骤','Step'));
  $('speed').title = t('播放速度','Playback speed');
  $('note').innerHTML = icon('lab') + t('本地模拟 · 不调用模型或真实业务接口','Local simulation · No LLM or live services');
  $('advance').innerHTML = t('下一个实验','Next lab') + icon('arrow');
  $('close').setAttribute('aria-label',t('关闭','Close'));
  baseline = runLab(ids[index],false,level,en);
  run = fixed ? runLab(ids[index],true,level,en) : baseline;
  if (reset) pos = run.frames.length - 1;
  draw();
}
function pause() { clearInterval(timer); timer = null; }
function seek(n) { pause(); pos = Math.max(0,Math.min(n,run.frames.length-1)); draw(); }
function play() {
  pause();
  if (pos === run.frames.length - 1) pos = 0;
  timer = setInterval(()=>{
    pos++;
    if (pos >= run.frames.length - 1) pause();
    draw();
  }, 940 / speed);
  draw();
}
function start(repaired) {
  pause(); fixed = repaired; pos = 0;
  setup(false); play();
  if (window.innerWidth < 850) document.querySelector('.stage').scrollIntoView({block:'start'});
}
function loadCase() {
  pause();
  const [name,option,lang] = location.hash.slice(1).split('/');
  index = Math.max(0, ids.indexOf(name));
  level = ['1','2','3'].includes(option) ? Number(option) : 2;
  en = lang === 'en' || (name==='quiz' && option==='en') || (!name && !navigator.language.startsWith('zh')); fixed = false;
  setup();
  if ($('quiz').open) $('quiz').close();
  if (name==='quiz') beginQuiz();
}
function save() { history.replaceState(null,'',`#${ids[index]}/${level}/${en?'en':'zh'}`); }
function select(i) { location.hash = `${ids[i]}/2/${en?'en':'zh'}`; window.scrollTo(0,0); }
window.addEventListener('hashchange',loadCase);
$('cases').onclick = e => { const b=e.target.closest('button'); if (b && +b.dataset.index !== index) select(+b.dataset.index); };
$('advance').onclick = () => select((index+1)%ids.length);
$('tuning').onclick = e => { const b=e.target.closest('button'); if(b){ pause(); level=+b.dataset.level; fixed=false; save(); setup(); } };
$('language').onclick = () => { en=!en; save(); setup(false); };
$('run').onclick = () => start(false);
$('fix').onclick = () => start(true);
$('play').onclick = () => timer ? seek(pos) : play();
$('prev').onclick = () => seek(pos-1);
$('next').onclick = () => seek(pos+1);
$('restart').onclick = () => seek(0);
$('seek').oninput = e => seek(+e.target.value);
$('events').onclick = e => { const b=e.target.closest('button'); if (b) seek(+b.dataset.step); };
$('speed').onclick = () => { speed = speed===1 ? 2 : speed===2 ? 0.5 : 1; $('speed').textContent = `${speed}×`; if (timer) play(); };
const dialog = document.querySelector('dialog');
$('guide').onclick = () => {
  if (timer) seek(pos);
  $('instructions').innerHTML = t('<h2>实验指南</h2><p>打开实验时，画面停在故障现场。点「复现故障」从头看一次，或点任意轨迹查看那一步。</p><p>修改左下方的参数，观察故障如何变化。绿色代码展示修复思路，点「应用修复并重跑」对比同一条件下的结果。</p><p>所有结果都由浏览器本地规则计算。代码片段是示意，刷新页面可回到原始故障。</p>', '<h2>Lab guide</h2><p>Each lab opens at the failure. Run it from the start or select a trace step to inspect it.</p><p>Change a parameter, read the suggested patch and rerun to compare results under identical conditions.</p><p>Simulations use local rules. Snippets are illustrative. Reload to return to the failure.</p>');
  dialog.showModal();
};
$('close').onclick = () => dialog.close();
const quiz = $('quiz');
let questions, answers;
function beginQuiz() {
  if (timer) seek(pos);
  questions = challengeCases(en);
  answers = [];
  showQuestion();
  quiz.showModal();
}
function showQuestion() {
  const n = answers.length, q = questions[n];
  if (!q) return showScore();
  $('quizBody').innerHTML = `<div class="counter">${t('故障诊断','DEBUG QUIZ')} · ${n+1} / ${questions.length}</div>
    <h2 id="question" tabindex="-1">${q.question}</h2><pre class="evidence"></pre>
    <div id="options">${q.choices.map((choice,i)=>`<button data-choice="${i}"><b>${'ABC'[i]}</b>${choice}</button>`).join('')}</div>
    <div id="reason" role="status"></div><button id="continue" hidden></button>`;
  $('quizBody').querySelector('pre').textContent = q.trace;
  if (quiz.open) $('question').focus();
  $('options').onclick = event => {
    const choice = event.target.closest('button');
    if (!choice || answers.length !== n) return;
    const correct = +choice.dataset.choice === q.correct;
    answers.push(correct);
    for (const button of $('options').children) {
      button.disabled = true;
      if (+button.dataset.choice === q.correct) button.classList.add('right');
    }
    if (!correct) choice.classList.add('wrong');
    $('reason').textContent = (correct ? t('答对了！','Correct! ') : t(`正确答案是 ${'ABC'[q.correct]}。`,`Answer ${'ABC'[q.correct]}. `)) + q.why;
    $('continue').hidden = false;
    $('continue').textContent = n+1===questions.length ? t('查看成绩','View results') : t('下一题','Next question');
    $('continue').onclick = showQuestion;
    $('continue').focus();
  };
}
function showScore() {
  const score = `${answers.filter(Boolean).length} / ${questions.length}`;
  const labs = catalog();
  $('quizBody').innerHTML = `<div class="counter">${t('挑战完成','QUIZ COMPLETE')}</div>
    <h2 id="question" tabindex="-1">${score} ${t('题答对','correct')}</h2>
    <p>${t('选择一题，回放故障并验证修复。','Choose a lab to replay the failure and verify a fix.')}</p>
    <div id="review">${questions.map((q,i)=>{
      const name = labs[ids.indexOf(q.id)].name;
      const status = answers[i] ? t('答对','correct') : t('答错','incorrect');
      const label = t(`${name}，${status}`, `${name}, ${status}`);
      return `<button data-lab="${ids.indexOf(q.id)}" aria-label="${label}">${icon(answers[i]?'ok':'bad')}${name}${icon('arrow')}</button>`;
    }).join('')}</div>
    <div class="quizActions"><button id="retryQuiz">${t('再试一次','Try again')}</button><button id="share">${t('复制挑战链接','Copy quiz link')}</button></div><div id="copyResult" role="status"></div>`;
  $('question').focus();
  $('retryQuiz').onclick = () => { answers=[]; showQuestion(); };
  $('review').onclick = e => {
    const b = e.target.closest('button');
    if (b) { quiz.close(); select(+b.dataset.lab); if(index===+b.dataset.lab) start(false); }
  };
  $('share').onclick = async () => {
    const url = `https://adminsisitery.github.io/agent-failure-lab/#quiz/${en?'en':'zh'}`;
    try {
      await navigator.clipboard.writeText(url);
      $('copyResult').textContent=t('挑战链接已复制，不含个人成绩。','Quiz link copied without your score.');
    } catch { $('copyResult').textContent=url; }
  };
}
$('challenge').onclick = beginQuiz;
$('dismiss').onclick = () => quiz.close();
quiz.onclose = () => { if (!quiz.open && location.hash.startsWith('#quiz/')) save(); };
loadCase();
