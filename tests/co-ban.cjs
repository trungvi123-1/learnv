const { chromium } = require('playwright');
const URL0 = require('url').pathToFileURL(require('path').join(__dirname, '../learnv.html')).href + '';
const ok = (c, m) => console.log(c ? 'ok  ' : 'FAIL', m);
const sse = a => a.map(x => `data: ${JSON.stringify(x)}\n\n`).join('');
const cl = (t, stop = 'end_turn') => sse([{ type: 'message_start' }, ...t.match(/[\s\S]{1,37}/g).map(x => ({ type: 'content_block_delta', delta: { type: 'text_delta', text: x } })), { type: 'message_delta', delta: { stop_reason: stop } }]);
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(), errs = []; p.setDefaultTimeout(4000);
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push('C ' + m.text()));
  const reqs = []; let badGrade = false;
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
  await p.route(/https:\/\//, async r => {
    const q = r.request(), u = q.url(); if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
    if (/models(\?|$)/.test(u)) return r.fulfill({ headers: cors, json: u.includes('google') ? { models: [{ name: 'models/gemini-flash-latest', supportedGenerationMethods: ['generateContent'] }] } : { data: [{ id: 'claude-opus-5-6' }, { id: 'claude-haiku-5-5' }] } });
    const d = q.postDataJSON(); reqs.push({ u, d, h: q.headers() }); let sys = typeof d.system === 'string' ? d.system : JSON.stringify(d), t;
    if (/soạn một bài tập/.test(sys)) t = String.raw`{"subject":"Toán","title":"Oxyz","reason":"Vì yếu Oxyz","questions":[{"type":"mcq","topic":"Hình không gian Oxyz","q":"Tính $\frac{1}{2}+\sqrt{4}$ và $\\text{abc}$\nDòng hai","options":["A. $\frac{5}{2}$","$\beta$","$\theta$","$1$"],"statements":[],"answer":"A","explain":"$\frac12+2$","hint":"","points":1},{"type":"short","topic":"Tích phân","q":"$\int_0^1 2x\,dx$","options":[],"statements":[],"answer":"0,50","explain":"x","hint":"h","points":1},{"type":"essay","topic":"Tích phân","q":"Chứng minh","options":[],"statements":[],"answer":"mẫu","explain":"","hint":"","points":2},{"type":"mcq","topic":"x","q":"hỏng","options":["a"],"statements":[],"answer":"Z","explain":"","hint":"","points":1}]}`;
    else if (/chấm bài/.test(sys)) t = badGrade ? 'xin lỗi' : JSON.stringify({ items: [{ i: 2, score: .5, comment: 'Thiếu bước' }], feedback: 'Khá. Xem lại $x^2$.', memory: ['Hay thiếu bước lập luận'] });
    else t = 'Chào bạn, $x^2$ và \\(y\\). <img src=x onerror=alert(1)> Đã giao bài.\n\n```hanhdong\n[{"loai":"giao_bai","mon":"Toán","chu_de":"Oxyz","so_cau":3,"muc_do":2,"dang":["mcq"],"han":"bad"},{"loai":"them_viec","ten":"Ôn từ vựng","mon":"Tiếng Anh","han":"2027-01-02"},{"loai":"nho","noi_dung":"Thích học tối"},{"loai":"tao_the","bo":"T","mon":"Toán","the":[{"truoc":"$\\\\frac12$","sau":"0.5"}]}]\n```';
    if (u.includes('google')) return r.fulfill({ headers: { ...cors, 'content-type': 'text/event-stream' }, body: sse([{ candidates: [{ content: { parts: [{ text: 'nghĩ', thought: true }, { text: t }] }, finishReason: 'STOP' }] }]) });
    if (u.includes('/chat/completions')) return r.fulfill({ headers: { ...cors, 'content-type': 'text/event-stream' }, body: sse([{ choices: [{ delta: { content: t } }] }, { choices: [{ delta: {}, finish_reason: 'stop' }] }]) + 'data: [DONE]\n\n' });
    r.fulfill({ headers: { ...cors, 'content-type': 'text/event-stream' }, body: cl(t) });
  });
  const shot = n => p.screenshot({ path: n + '.png' }), go = async h => { await p.evaluate(h => location.hash = '#/' + h, h); await p.waitForTimeout(120); }, db = () => p.evaluate(() => new Promise(r => setTimeout(() => r(JSON.parse(localStorage.getItem('banhoc.data.v1'))), 350)));
  await p.goto(URL0); await p.waitForTimeout(300); await shot('intro');
  // onboarding thật
  await p.fill('#in-name', 'Nam <b>x</b>'); await p.fill('#in-more', 'GDCD, Nhạc'); await p.click('text=Mở vở'); await p.waitForTimeout(150);
  ok(p.url().endsWith('#/caidat'), 'sang cài đặt khi chưa có key'); let d = await db(); ok(d.subjects.length === 5, 'tạo 5 môn');
  await go('home'); await shot('home-empty'); ok(!(await p.$('.nhan dd b')), 'tên được escape');
  await p.click('text=Chọn bài giúp tôi'); ok(await p.isVisible('text=Chưa có API key'), 'nhắc thiếu key');
  // lưu key
  await go('caidat'); await p.fill('#k-key', 'sk-ant-test'); await p.click('text=Lưu và kiểm tra'); await p.waitForSelector('text=Kết nối được'); ok(true, 'kiểm tra key'); await shot('caidat');
  // xoá, dùng mẫu
  await go('home'); await p.evaluate(() => localStorage.setItem('x', 1));
  await go('caidat'); await p.click('text=Xoá tất cả'); await p.click('#yes'); await p.waitForTimeout(100); ok(!(await p.evaluate(() => localStorage.getItem('banhoc.keys.v1'))), 'xoá sạch cả key');
  await p.click('text=Xem thử với dữ liệu mẫu'); await p.waitForTimeout(300); await shot('home');
  for (const r of ['bai', 'sai', 'lich', 'viec', 'taptrung', 'the', 'ghichu', 'mon', 'diem', 'thongke', 'hoso']) { await go(r); await p.evaluate(() => { const m = document.documentElement; if (m.scrollWidth > innerWidth) console.error('tràn ngang ' + location.hash) }); await p.screenshot({ path: r + '.png', fullPage: ['thongke', 'mon', 'sai', 'hoso'].includes(r) }); }
  await go('caidat'); await p.fill('#k-key', 'sk-ant-test'); await p.click('text=Lưu và kiểm tra'); await p.waitForSelector('text=Kết nối được');
  // chat
  await go('giasu'); await shot('chat-empty'); await p.fill('#msg', 'Giao bài cho tôi'); await p.keyboard.press('Enter'); await p.waitForSelector('.acts'); await p.waitForTimeout(400);
  ok((await p.$$('.acts li')).length === 4, 'chat thực hiện 4 hành động'); ok(!(await p.$('.md img')), 'lọc ảnh trong markdown'); ok(!(await p.innerText('#msgs')).includes('hanhdong'), 'ẩn khối hành động'); await shot('chat');
  const c = reqs.find(r => /hanhdong/.test(r.d.system)); ok(c.d.output_config.effort === 'medium' && c.d.fallbacks === 'default' && c.h['anthropic-beta'], 'tham số Claude'); ok(/Minh Anh/.test(c.d.system) && /Oxyz 36/.test(c.d.system), 'AI nhận hồ sơ');
  d = await db(); let w = d.works.at(-1); ok(w.status === 'new' && w.questions.length === 3, 'soạn đề, bỏ câu hỏng: ' + w.status + ' ' + (w.err || w.questions.length)); ok(w.questions[0].q.includes('\\frac') && w.questions[0].q.includes('\\text{abc}$\nDòng'), 'sửa LaTeX: ' + JSON.stringify(w.questions[0].q)); ok(w.questions[0].options[1] === '$\\beta$' && w.questions[0].options[0].startsWith('$'), 'phương án');
  await p.locator('.acts li', { hasText: 'Ôn từ vựng' }).getByText('Hoàn tác').click(); d = await db(); ok(!d.tasks.some(t => t.title === 'Ôn từ vựng'), 'hoàn tác');
  // làm bài
  await go('bai/' + w.id); await shot('sheet'); await p.click('.opt >> nth=1'); await p.fill('#a1', '0.5'); await p.fill('#a2', 'Bài làm'); await p.waitForTimeout(1200); ok((await p.innerText('#cnt')).startsWith('3/3'), 'đếm câu');
  await p.click('.sheettop .btn'); await p.waitForSelector('.sheet.graded'); await p.waitForTimeout(100); await p.screenshot({ path: 'graded.png', fullPage: true }); d = await db(); w = d.works.find(x => x.id === w.id); ok(w.score === 5, 'điểm = 5: ' + w.score); ok(d.memory.some(m => m.text === 'Hay thiếu bước lập luận'), 'AI ghi nhớ'); ok(d.mistakes.length >= 2, 'sổ lỗi');
  // chấm lỗi -> tự chấm
  badGrade = true; await p.click('text=Làm lại bài này'); await p.waitForTimeout(100); await p.fill('#a2', 'x'); await p.click('.sheettop .btn'); await p.click('#yes'); await p.waitForSelector('.self'); await p.click('.self >> text=Đúng một phần'); ok(await p.isVisible('.tick'), 'tự chấm khi AI lỗi');
  // hỏi gia sư câu này
  await p.click('text=Hỏi gia sư câu này >> nth=0'); await p.waitForSelector('.m.me'); await p.waitForSelector('.tools'); ok((await p.innerText('.m.me')).includes('Giảng lại'), 'hỏi câu này');
  // thẻ
  await go('the'); await p.click('[data-act=review]'); await p.keyboard.press('Space'); await p.waitForTimeout(80); await shot('review'); await p.keyboard.press('1'); await p.keyboard.press('Space'); await p.keyboard.press('3'); await p.waitForTimeout(80); ok(await p.isVisible('text=Lật thẻ'), 'ôn thẻ bằng phím'); await p.click('text=Dừng ôn');
  // timer
  await go('taptrung'); await p.fill('#f-l', 'Đọc sách'); await p.click('.fr >> text=Bắt đầu'); await p.waitForTimeout(2300); ok((await p.innerText('#mini')).startsWith('24:5'), 'đồng hồ chạy');
  await p.evaluate(() => { const k = 'banhoc.data.v1'; }); await p.click('text=Kết thúc sớm');
  // lịch: bấm ô trống, form
  await go('lich'); await p.locator('.day').nth(6).click({ position: { x: 40, y: 46 * 9 + 5 } }); ok(await p.inputValue('#e-st') === '15:00', 'bấm ô trống tạo buổi: ' + await p.inputValue('#e-st')); await p.fill('#e-ti', 'Tự ôn'); await p.click('dialog >> text=Lưu'); ok(await p.isVisible('.ev >> text=Tự ôn'), 'thêm buổi');
  await go('bai'); await p.click('text=Giao bài mới'); await shot('genform'); await p.keyboard.press('Escape'); await p.keyboard.press('Control+k'); await p.keyboard.type('thong ke'); await shot('palette'); await p.keyboard.press('Enter'); await p.waitForTimeout(100); ok(p.url().endsWith('thongke'), 'Ctrl K: ' + p.url().split('#')[1]);
  // các nhà cung cấp khác
  for (const [id, key] of [['gemini', 'AIza'], ['openai', 'sk-x'], ['custom', '']]) { await go('caidat'); await p.click(`[data-id=${id}]`); await p.fill('#k-key', key); if (id !== 'gemini') await p.fill('#k-model', 'm1'); if (id === 'custom') await p.fill('#k-base', 'https://x.test/v1'); await p.click('text=Lưu và kiểm tra'); await p.waitForTimeout(200); await go('giasu'); await p.click('text=Cuộc trò chuyện mới'); await p.fill('#msg', 'hi'); await p.keyboard.press('Enter'); await p.waitForSelector('.acts', { timeout: 4000 }); await p.waitForTimeout(200); d = await db(); ok(d.works.at(-1).status === 'new' && !(await p.innerText('#msgs')).includes('nghĩ'), id + ' trò chuyện + soạn đề'); }
  // tải lại giữ dữ liệu
  await p.reload(); await p.waitForTimeout(200); ok((await db()).chats.length >= 4, 'giữ dữ liệu sau khi tải lại');
  // tối + hẹp
  await p.emulateMedia({ colorScheme: 'dark' }); await go('home'); await p.waitForTimeout(100); await shot('dark-home'); await go('bai/' + w.id); await shot('dark-sheet'); await go('thongke'); await shot('dark-stat');
  await p.emulateMedia({ colorScheme: 'light' }); await p.setViewportSize({ width: 820, height: 900 }); await go('home'); await shot('n-home'); await p.setViewportSize({ width: 400, height: 800 }); for (const r of ['home', 'bai', 'giasu', 'lich', 'caidat', 'thongke', 'diem']) { await go(r); const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (o > 0) console.log('FAIL tràn', r, o); } await go('home'); await shot('m-home');
  console.log('errors:', errs.length ? errs : 'none'); await b.close();
})().catch(e => { console.error('CRASH', e.message.slice(0, 900)); process.exit(1); });
