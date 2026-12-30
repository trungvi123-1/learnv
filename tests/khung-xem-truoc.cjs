const { chromium } = require('playwright'), http = require('http'), fs = require('fs');
const html = fs.readFileSync(require('path').join(__dirname, '../learnv.html'), 'utf8');
const modes = { 'iframe chỉ allow-scripts': ['allow-scripts', 'src'], 'iframe + same-origin, không forms': ['allow-scripts allow-same-origin', 'src'], 'srcdoc chỉ allow-scripts': ['allow-scripts', 'srcdoc'], 'srcdoc + same-origin + forms': ['allow-scripts allow-same-origin allow-forms', 'srcdoc'], 'blob allow-scripts allow-forms': ['allow-scripts allow-forms', 'blob'] };
(async () => {
  const s = http.createServer((q, r) => { r.setHeader('content-type', 'text/html; charset=utf-8'); if (q.url === '/app') return r.end(html); r.end('<body style="margin:0"><script>const f=document.createElement("iframe");f.style="width:1400px;height:880px;border:0";const [sb,k]=JSON.parse(decodeURIComponent(location.search.slice(1)));f.sandbox=sb;fetch("/app").then(r=>r.text()).then(t=>{k==="src"?f.src="/app":k==="blob"?f.src=URL.createObjectURL(new Blob([t],{type:"text/html"})):f.srcdoc=t;document.body.append(f)})</script>'); }).listen(0); const port = s.address().port;
  const b = await chromium.launch();
  await Promise.all(Object.entries(modes).map(async ([name, m]) => {
    const p = await b.newPage({ viewport: { width: 1420, height: 900 } }), log = [], er = new Set(); p.on('pageerror', e => er.add('PE ' + e.message.slice(0, 130))); p.on('console', c => c.type() === 'error' && er.add(c.text().slice(0, 150))); 
    const step = async (n, f) => { try { log.push((await f() === false ? 'FAIL ' : 'ok   ') + n); } catch (e) { log.push('FAIL ' + n + ': ' + e.message.split('\n')[0]); } };
    await p.goto(`http://localhost:${port}/?${encodeURIComponent(JSON.stringify(m))}`); await p.waitForTimeout(700); const f = p.frames()[1]; const o = { timeout: 5000 };
    await step('vào app', () => f.click('text=Xem thử với dữ liệu mẫu', o));
    await step('menu Thẻ ghi nhớ', async () => { await f.click('#side >> text=Thẻ ghi nhớ', o); await f.waitForSelector('#dl', o); });
    await step('form đổi tên', async () => { await f.click('[aria-label="Đổi tên Từ vựng Unit 5"]', o); await f.fill('#rn-n', 'ABC', o); await f.click('dialog .btn.pri', o); await p.waitForTimeout(150); return f.isVisible('h3:has-text("ABC")'); });
    if (await f.$('dialog[open]')) await p.keyboard.press('Escape');
    await step('tạo bài kiểm tra', async () => { await f.click('#side >> text=Thẻ ghi nhớ', o); await f.click('.top [data-act=testForm]', o); await f.click('text=Bắt đầu làm bài', o); await f.waitForSelector('#tclock', o); await f.click('#side >> text=Thẻ ghi nhớ', o); });
    await step('vào bộ thẻ, đổi tên tại chỗ', async () => { await f.click('#dl h3 >> nth=0', o); await f.click('.ttl', o); await f.fill('#ttl-in', 'XYZ', o); await p.keyboard.press('Enter'); await p.waitForTimeout(100); return (await f.innerText('h1')).trim() === 'XYZ'; });
    await step('đổi sang tiếng Anh, giữ tên vừa đặt', async () => { await f.selectOption('#s-lang', 'en'); await p.waitForTimeout(900); const g = p.frames()[1]; await g.waitForSelector('#side >> text=Flashcards', o); await g.click('#side >> text=Flashcards', o); await g.waitForSelector('#dl', o); return g.isVisible('h3:has-text("XYZ")'); });
    console.log(`== ${name}\n${log.join('\n')}\n   ${[...er].slice(0, 4).join('\n   ')}`);
  })); await b.close(); s.close();
})();
