// Keep this module dependency-free. The privileged workflow reads only trusted base files.
const headings = [
  "Incident / 本人遇到的线上故障",
  "Detection / 怎么发现的",
  "Investigation / 本人排查过程",
  "Evidence / 脱敏证据",
  "Conclusion / 定位结果",
  "Change / 这次改动的价值",
  "Verification / 实际验证"
];
const declaration = 'I personally investigated this real production agent incident. / 我本人参与排查了这起真实的 Agent 线上故障。';

function prose(text) {
  return text.normalize('NFKC').toLowerCase()
    .replace(/https?:\/\/\S+/gu, ' ')
    .replace(/[^\p{L}\p{N}]+/gu, '');
}

export function checkIncident(body) {
  const lines = (body || '').replace(/<!--[\s\S]*?(?:-->|$)/gu, '').split(/\r?\n/u);
  const errors = [];
  const sections = new Map();
  let current, confirmed = false, fence;
  for (const raw of lines) {
    const line = raw.trim();
    const marker = line.match(/^(`{3,}|~{3,})/u)?.[1];
    if (fence) {
      if (marker?.startsWith(fence) && marker === line) fence = undefined;
      continue;
    }
    if (marker) { fence = marker; continue; }
    if (line.startsWith('>') || /^(?: {4}|\t)/u.test(raw)) continue;
    if (line.replace(/^- \[X\]/u, '- [x]') === '- [x] ' + declaration) {
      confirmed = true;
      continue;
    }
    if (/^##\s/u.test(line)) {
      current = line.slice(3).trim();
      if (headings.includes(current)) {
        if (sections.has(current)) errors.push('Duplicate heading / 重复标题 ' + current);
        sections.set(current, []);
      }
    } else if (!line.startsWith('#') && !/^- \[[ xX]\]/u.test(line)) {
      sections.get(current)?.push(line);
    }
  }
  if (!confirmed) errors.push('Check the firsthand declaration / 请确认本人亲历');
  const seen = new Set();
  for (const heading of headings) {
    const details = sections.get(heading) || [];
    const answer = details.join(' ');
    const key = prose(answer);
    const min = heading === headings[2] ? 24 : 12;
    const placeholder = /(?:\b(?:todo|tbd|lorem ipsum|n\/a)\b|待补|待填|占位|稍后补|无可奉告|同上|见上文)/iu;
    if ([...key].length < min || placeholder.test(answer)
        || new Set(key).size < 6 || /^(.{1,20})\1+$/u.test(key)) {
      errors.push('Add concrete details / 请补充具体事实 ' + heading);
    } else if (heading === headings[2]) {
      const steps = details.filter(line => /^[12][.)、．]\s*/u.test(line));
      const content = steps.map(line => prose(line.slice(2)));
      if (steps[0]?.[0] !== '1' || steps[1]?.[0] !== '2' || content[0] === content[1] ||
          content.slice(0, 2).some(step => [...step].length < 6)) {
        errors.push('Describe two distinct steps on separate lines / 请分行写两步具体排查过程 (1. / 2.)');
      }
    }
    if (key && seen.has(key)) {
      errors.push('Repeated answer / 内容重复 ' + heading);
    }
    seen.add(key);
  }
  return errors;
}

export function approved(pr, owner) {
  const since = pr.lastEditedAt || pr.createdAt;
  const recent = date => Date.parse(date) > Date.parse(since);
  if (pr.author?.login === owner) {
    return pr.comments.nodes.some(c => c.author?.login === owner && !c.lastEditedAt &&
      recent(c.createdAt) && c.body.trim() === '/confirm-incident ' + pr.headRefOid);
  }
  return pr.latestOpinionatedReviews.nodes.some(r => r.author?.login === owner &&
    r.state === 'APPROVED' && r.commit?.oid === pr.headRefOid && recent(r.submittedAt));
}
