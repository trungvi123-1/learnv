// Chạy mọi bài thử song song và in tóm tắt. node tests/all.cjs [old | lang]
const { execFile } = require('child_process');
const path = require('path'), out = path.join(__dirname, 'out'); require('fs').mkdirSync(out, { recursive: true }); let hong = 0;
const runs = [['ban-link.cjs'], ['co-ban.cjs'], ['ai-va-sao-luu.cjs'], ['hoc-the.cjs', 'a'], ['hoc-the.cjs', 'b'], ['hoc-the.cjs', 'c'], ['du-lieu.cjs'], ['thu-muc.cjs'], ['soan-the.cjs', 'a'], ['soan-the.cjs', 'b'], ['soan-the.cjs', 'c'], ['so-do.cjs'], ['nhan.cjs'], ['khung-xem-truoc.cjs']];
const extra = ['vi', 'en', 'zh', 'ja', 'ko'].map(l => ['ngon-ngu.cjs', l]); if (process.argv[2] === 'lang') runs.length = 0; if (process.argv[2] !== 'old') runs.push(...extra);
const one = a => new Promise(done => execFile('node', [path.join(__dirname, a[0]), ...a.slice(1)], { cwd: out, timeout: 55000 }, (err, out, er) => {
  const l = (out + er).split('\n'), bad = l.filter(x => /FAIL|CRASH|errors/.test(x) && !/errors:? none/.test(x));
  if (err || bad.length) hong++;
  console.log(a.join(' '), l.filter(x => x.startsWith('ok')).length + ' ok', err ? 'EXIT ' + (err.code || err.signal) : '', bad.join(' | ').slice(0, 600));
  if (a[0] === 'so-do.cjs') console.log(l.filter(x => x.includes('điểm nằm')).join('\n'));
  done();
}));
(async () => { const q = [...runs]; await Promise.all([1, 2, 3, 4, 5].map(async () => { while (q.length) await one(q.shift()); })); process.exitCode = hong ? 1 : 0; })();
