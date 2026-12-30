const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 820, height: 900 } })).newPage(), errs = []; p.setDefaultTimeout(4000); p.on('pageerror', e => errs.push(e.message));
  const U = require('url').pathToFileURL(require('path').join(__dirname, '../learnv.html')).href + '', K = 'banhoc.data.v1';
  await p.goto(U); await p.click('text=Xem thử với dữ liệu mẫu'); await p.waitForTimeout(400);
  // dữ liệu kiểu bản cũ: không có trường mới
  const old = await p.evaluate(K => { const d = JSON.parse(localStorage.getItem(K)); for (const k of ['tests','test','best']) delete d[k]; for (const k of ['flash','learn','test']) delete d.settings[k]; d.cards.forEach(c => ['lv','star','ok','no','img','streak'].forEach(k => delete c[k])); return JSON.stringify(d); }, K);
  const q = await (await b.newContext({ viewport: { width: 820, height: 900 } })).newPage(); q.setDefaultTimeout(4000); q.on('pageerror', e => errs.push(e.message));
  await q.goto(U); await q.evaluate(([K, v]) => localStorage.setItem(K, v), [K, old]); await q.reload(); await q.waitForTimeout(200);
  const d = JSON.parse(old), id = d.decks[0].id;
  for (const r of ['home','the','the/'+id,'the/'+id+'/lat','the/'+id+'/hoc','the/'+id+'/ghep','the/'+id+'/ban','the/'+id+'/on','the/all','thongke','hoso']) { await q.evaluate(r => location.hash = '#/' + r, r); await q.waitForTimeout(120); const o = await q.evaluate(() => document.documentElement.scrollWidth - innerWidth), t = await q.innerText('main'); console.log(o > 0 || /undefined|NaN/.test(t) ? 'FAIL' : 'ok  ', r, o); }
  await q.evaluate(r => location.hash = '#/' + r, 'the/' + id); await q.waitForTimeout(100); await q.click('.cmodes >> text=Kiểm tra'); await q.click('text=Bắt đầu làm bài'); await q.waitForSelector('.sheettop'); await q.waitForTimeout(350);
  const n = await q.evaluate(K => { const x = JSON.parse(localStorage.getItem(K)); return [x.cards.length, x.test.n, x.test.limit]; }, K); console.log(n[0] === d.cards.length && n[1] === 12 ? 'ok  ' : 'FAIL', 'dữ liệu cũ giữ nguyên, tạo bài được', n);
  console.log('errors', errs.length ? errs : 'none'); await b.close();
})().catch(e => { console.log('CRASH', e.message.slice(0, 500)); process.exit(1); });
