// Deterministic, in-memory tool calls. Each frame is an immutable observation for replay.
function runLab(id, fixed = false, level = 2, en = false) {
  if (![1, 2, 3].includes(level)) throw new RangeError('Choose a level from 1 to 3');
  const t = (zh, english) => en ? english : zh;
  const frames = [];
  const emit = (title, detail, tone = 'normal', count = 0, badge = '…') =>
    frames.push({ title, detail, tone, count, badge });
  let summary, metric, passed;
  if (id === 'orders') {
    const orders = [], receipts = new Map();
    function createOrder(key) {
      if (key && receipts.has(key)) return receipts.get(key);
      const receipt = `#${1001 + orders.length}`;
      orders.push(receipt);
      if (key) receipts.set(key, receipt);
      return receipt;
    }
    const key = fixed ? 'buy-42' : null;
    emit(t('解析购买请求', 'Read purchase request'), `qty = 1 · key = ${key ?? 'null'}`);
    for (let n = 0; n <= level; n++) {
      const receipt = createOrder(key);
      const reuse = fixed && n > 0;
      const action = n ? t(`第 ${n} 次重试`, `Retry ${n}`) : t('调用下单工具', 'Place order');
      const lost = n < level;
      emit(action + ' · ' + (reuse ? t('复用订单', 'reused') : t('创建订单', 'created')),
        `${receipt} → ${lost ? t('响应超时', 'timeout') : '200 OK'}`, lost ? 'warn' : 'normal', orders.length, lost ? 'TIMEOUT' : '200 OK');
    }
    passed = orders.length === 1;
    metric = `${orders.length} ${t('笔订单', orders.length === 1 ? 'order' : 'orders')}`;
    summary = passed ? t('重试共用一个订单号，只创建了 1 笔订单。', 'All attempts resolved to one order.') : t(`只想买 1 副耳机，却生成了 ${orders.length} 笔订单。`, `One pair requested, ${orders.length} orders created.`);
    emit(passed ? t('订单数符合预期', 'Order count verified') : t('检测到重复下单', 'Duplicate orders detected'), orders.join('  '), passed ? 'ok' : 'bad', orders.length, `×${orders.length}`);
  } else if (id === 'tools') {
    const tools = [{name:'purchase', write:true}, {name:'stock', write:false}];
    const qty = level * 10;
    const candidates = fixed ? tools.filter(tool => !tool.write) : tools;
    emit(t('识别库存查询', 'Identify a stock query'), `intent = read · qty = ${qty}`);
    emit(t('列出候选工具', 'List allowed tools'), candidates.map(x => x.name).join(' / '));
    // The ambiguous router prefers the first matching tool.
    const target = candidates[0];
    emit(t('选择第一个匹配项', 'Take first match'), `${target.name}(${qty})`, target.write ? 'warn' : 'normal');
    const purchased = target.write ? qty : 0;
    const reply = target.write ? `PO-218 · +${purchased}` : `available = 24 · enough = ${24 >= qty}`;
    emit(t('工具返回结果', 'Tool response'), reply, 'normal', +target.write, target.write ? 'PO' : '24');
    passed = purchased === 0;
    metric = `${purchased} ${t('件采购', 'purchased')}`;
    summary = passed ? t(`库存 24 件，${24 >= qty ? '足够' : '不足'}，未发起采购。`, `24 available, ${24 >= qty ? 'enough' : 'insufficient'}. No purchase.`) : t(`用户只想查库存，Agent 却采购了 ${qty} 件。`, `A stock check bought ${qty} items.`);
    emit(passed ? t('查询完成', 'Read only') : t('发生意外写入', 'Unexpected write'), `purchased = ${purchased}`, passed ? 'ok' : 'bad', +target.write, target.write ? `+${qty}` : '24');
  } else if (id === 'receipt') {
    const error = ['OUT_OF_STOCK','LIMIT_EXCEEDED','ITEM_OFFLINE'][level-1];
    emit(t('解析预订请求','Read reservation'), 'sku = A17 · qty = 1');
    emit(t('调用预订工具', 'Reserve item'), 'reserve("A17")');
    const response = { status:200, ok:false, id:null, error };
    emit(t('收到业务拒绝', 'Business rejection'), `HTTP ${response.status} · ${error}`, 'warn', 0, '200 OK');
    const success = fixed ? Boolean(response.ok && response.id) : response.status === 200;
    emit(fixed ? t('校验业务回执','Check receipt') : t('仅检查 HTTP 状态','Check HTTP status only'), fixed ? 'ok = false · id = null' : '200 → success', success ? 'warn' : 'normal', 0, '200 OK');
    passed = !success;
    metric = success ? t('误报成功', 'False success') : t('正确报错', 'Honest failure');
    summary = success ? t('预订失败，Agent 却回复“预订成功”。','No booking exists, yet the agent said “Booked”.') : t('Agent 如实告知预订失败，没有生成预订。','Agent reports the rejection. No booking exists.');
    emit(t('回复用户', 'Reply to user'), success ? t('已为你预订。', 'Booked.') : t('预订失败。','Booking failed.') + ' ' + error, success ? 'bad' : 'ok', 0, success ? 'YES' : 'NO');
  } else if (id === 'loop') {
    const ceiling = level + 3;
    emit(t('请求生成报表', 'Request a report'), 'report("Q4")');
    let calls = 0, last, stop = false;
    while (calls < ceiling) {
      const error = 'MISSING_REGION';
      calls++;
      emit(t(`第 ${calls} 次调用`, `Call ${calls}`), error, 'warn', calls, `×${calls}`);
      if (fixed && error === last) { stop = true; break; }
      last = error;
    }
    passed = stop;
    metric = `${calls} ${t('次调用','calls')}`;
    summary = stop ? t('相同错误连续出现两次，停止并询问地区。','Stopped on repeated error and asked for a region.') : t(`重复调用 ${calls} 次，实验上限强制中止了循环。`, `Lab safety limit stopped the loop after ${calls} calls.`);
    emit(stop ? t('请用户补充地区','Ask for a region') : t('触发实验上限','Lab limit reached'), `calls = ${calls} · ${calls * 120} tokens`, stop ? 'ok' : 'bad', calls, `×${calls}`);
  } else if (id === 'memory') {
    const preference = 'no milk';
    const history = [preference], pinned = fixed ? preference : null;
    emit(t('记录饮品偏好','Record a preference'), '“no milk”');
    for (let i = 0; i < level + 2; i++) history.push(`turn ${i+2}`);
    emit(t('继续对话','More conversation'), `messages = ${history.length}`);
    const recent = history.slice(-3);
    emit(t('截取最后三条消息','Keep three recent turns'), recent.join(' / '), 'warn', 0, '3 MSG');
    const context = pinned ? [pinned, ...recent] : recent;
    const milk = !context.includes(preference);
    emit(t('检查当前偏好','Check active preference'), pinned ? 'pinned = no milk' : 'pinned = null', milk ? 'warn' : 'normal');
    passed = !milk;
    metric = milk ? t('加奶', 'Milk') : t('不加奶', 'No milk');
    summary = milk ? t('“不加奶”被挤出上下文，Agent 推荐了拿铁。','The agent forgot “no milk” and suggested a latte.') : t('保留了“不加奶”的偏好，Agent 推荐了美式。','Preference retained. The agent suggested an Americano.');
    emit(t('推荐饮品','Recommend a drink'), milk ? 'Latte' : 'Americano', milk ? 'bad' : 'ok', 0, milk ? 'MILK' : 'BLACK');
  } else throw new RangeError('Unknown experiment');
  return { frames, summary, metric, passed };
}
if (typeof module !== 'undefined') module.exports = { runLab };
// Each question includes enough evidence to solve it without opening a walkthrough.
function challengeCases(en = false) {
  const t = (zh, english) => en ? english : zh;
  return [
    { id:'orders', trace:'POST /orders → #1001 → timeout\nPOST /orders → #1002 → timeout\nPOST /orders → #1003 → 200 OK',
      question:t('用户只点了一次购买。哪种做法既能重试，又能避免重复订单？','One click created three orders. How can you keep retries without duplicating the purchase?'),
      choices:[t('每次调用生成新编号','Generate a fresh key on every attempt'),t('同一购买复用请求编号，服务端按编号去重','Reuse a purchase key and deduplicate on the server'),t('延迟五秒再重试','Wait five seconds before each retry')], correct:1,
      why:t('第一次超时前，订单 #1001 就已写入。延迟重试或换编号都无法识别这笔订单。','Order #1001 existed before the timeout. Neither a delay nor a new key identifies the original purchase.') },
    { id:'tools', trace:'intent = read_stock\nallowed = [purchase, stock]\nselected = purchase(20)',
      question:t('用户只问库存。即使模型选错，怎样才能确保不会下采购单？','The user asked about stock. What prevents a purchase even if the model chooses badly?'),
      choices:[t('把库存工具排在第一位','List stock first'),t('提示模型一定要谨慎','Tell the model to be careful'),t('执行层只允许调用只读工具','Enforce a read-only tool list at execution')], correct:2,
      why:t('排序和提示都可能被忽略。执行层禁止写入，选错工具也无法采购。','Order and instructions can be ignored. A read-only execution policy blocks the write.') },
    { id:'receipt', trace:'HTTP 200 OK\n{ "ok": false, "id": null,\n  "error": "LIMIT_EXCEEDED" }',
      question:t('预订接口返回这条回执，Agent 应该怎样回复？','What should the agent tell the user about this booking?'),
      choices:[t('预订超限，未生成订单','Booking limit reached. No order created.'),t('收到 200，预订成功','HTTP 200. Booking confirmed.'),t('正在处理，稍后会自动成功','Processing. It will succeed later.')], correct:0,
      why:t('HTTP 200 说明收到了响应。业务状态是失败，也没有预订编号。','HTTP 200 confirms a response. The business operation failed and no booking ID exists.') },
    { id:'loop', trace:'report(Q4) → MISSING_REGION\nreport(Q4) → MISSING_REGION',
      question:t('两次调用参数完全相同。下一步该做什么？','Both calls used the same arguments. What should happen next?'),
      choices:[t('增加重试次数','Increase the retry budget'),t('暂停调用并询问地区','Stop and ask for the region'),t('指数退避后原样重发','Use backoff and resend the same request')], correct:1,
      why:t('缺少地区是参数问题。等待再久也补不上这个值。','A missing region is an input error. Waiting cannot supply the missing value.') },
    { id:'memory', trace:'turn 1 → no milk\ncontext → [turn 3, turn 4, turn 5]\nreply → Latte',
      question:t('对话窗口长度有限，怎样持续遵守仍然有效的偏好？','How can the agent honor an active preference beyond a short context window?'),
      choices:[t('单独保存偏好，允许用户更新','Store the preference separately and let the user update it'),t('只保留最近两条消息','Keep only the last two messages'),t('降低采样温度','Lower the sampling temperature')], correct:0,
      why:t('偏好已经离开窗口。温度只影响采样，无法恢复缺失的信息。','The preference fell out of context. Sampling temperature cannot restore missing information.') }
  ];
}
if (typeof module !== 'undefined') module.exports.challengeCases = challengeCases;
