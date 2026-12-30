/* ===== Dữ liệu mẫu, sự kiện, khởi động ===== */
function sampleData() {
  const st = S.settings; S = blank(); S.settings = st; S.onboarded = S.sample = true; const t = iso(), at = n => dt(addDays(t, -n)).getTime() + 72e6;
  Object.assign(S.profile, { name: 'Minh Anh', grade: 'Lớp 12', goal: 'Khối A00, 26 điểm', daily: 120, weak: 'Hình không gian, hay sai dấu', strong: 'Đại số, Vật lí nhiệt', style: 'Nhiều ví dụ, ít lí thuyết', free: 'Tối 19:30-22:30, chiều chủ nhật' });
  const mk = (n, tg, tp) => { const s = findSub(n); s.target = tg; s.topics = tp.map(([a, m, c]) => ({ id: uid(), name: a, m, n: c })); return s.id; };
  const to = mk('Toán', 9, [['Đạo hàm và ứng dụng', 74, 22], ['Tích phân', 58, 12], ['Hình không gian Oxyz', 36, 10], ['Xác suất có điều kiện', 47, 6], ['Mũ và logarit', 81, 15], ['Thống kê', null, 0]]),
    li = mk('Vật lí', 8.5, [['Vật lí nhiệt', 69, 14], ['Khí lí tưởng', 52, 9], ['Từ trường', 41, 8], ['Vật lí hạt nhân', null, 0]]), ho = mk('Hoá học', 8.5, [['Ester và lipid', 78, 12], ['Pin điện và điện phân', 44, 7], ['Đại cương kim loại', 60, 5]]), en = mk('Tiếng Anh', 8, [['Mệnh đề quan hệ', 71, 10], ['Đọc hiểu', 63, 8]]);
  ['Hay bỏ sót điều kiện xác định khi giải nhanh.', 'Làm trắc nghiệm nhanh nhưng câu cuối thường tính ẩu.', 'Hiểu bài nhanh hơn khi có hình vẽ hoặc ví dụ thực tế.'].forEach((x, i) => S.memory.push({ id: uid(), text: x, src: i < 2 ? 'ai' : 'me', at: at(9 - i * 3) }));
  [[0, '07:00', '08:30', to], [0, '08:45', '10:15', li], [1, '07:00', '08:30', ho], [1, '08:45', '10:15', en], [2, '07:00', '08:30', li], [2, '08:45', '10:15', to], [3, '07:00', '08:30', en], [3, '08:45', '10:15', ho], [4, '07:00', '08:30', to], [4, '08:45', '09:30', li], [5, '07:00', '08:30', ho]].forEach(([d, a, b, s]) => S.classes.push({ id: uid(), day: d, start: a, end: b, sid: s, room: 'P.204' }));
  [[0, '19:30', '20:15', to, 'Khoảng cách trong Oxyz, 10 câu'], [0, '20:30', '21:10', ho, 'Ôn pin điện, vẽ lại sơ đồ'], [1, '19:30', '20:20', li, 'Từ trường: quy tắc bàn tay trái'], [2, '19:30', '20:15', to, 'Xác suất có điều kiện'], [3, '20:00', '20:45', en, 'Một bài đọc hiểu bấm giờ']].forEach(([d, a, b, s, x]) => S.blocks.push({ id: uid(), date: addDays(t, d), start: a, end: b, sid: s, title: x, done: false, src: 'ai' }));
  S.exams.push({ id: uid(), sid: to, title: 'cuối kì 1 môn Toán', date: addDays(t, 12), note: 'Hết chương Oxyz' }, { id: uid(), sid: li, title: 'cuối kì 1 môn Vật lí', date: addDays(t, 15), note: '' });
  [['Nộp báo cáo thực hành Hoá', ho, 0, 3], ['Học 20 từ vựng Unit 5', en, 0, 2], ['Đề cương chương Từ trường', li, 3, 2], ['Đọc trước bài Thống kê', to, 6, 1]].forEach(([a, s, d, p]) => S.tasks.push({ id: uid(), title: a, sid: s, due: addDays(t, d), pri: p, done: false }));
  const Q = [{ type: 'mcq', topic: 'Hình không gian Oxyz', q: 'Trong không gian $Oxyz$, khoảng cách từ điểm $M(1;2;3)$ đến mặt phẳng $(P): 2x - y + 2z - 3 = 0$ bằng', options: ['$1$', '$\\dfrac{1}{3}$', '$3$', '$\\dfrac{5}{3}$'], answer: 'A', explain: '$$d = \\frac{|2\\cdot 1 - 2 + 2\\cdot 3 - 3|}{\\sqrt{2^2+(-1)^2+2^2}} = \\frac{3}{3} = 1$$', hint: 'Thay toạ độ $M$ vào vế trái rồi chia cho độ dài vectơ pháp tuyến.', points: 1 },
  { type: 'tf', topic: 'Đạo hàm và ứng dụng', q: 'Cho hàm số $f(x) = x^3 - 3x + 1$.', statements: [{ s: '$f\'(x) = 3x^2 - 3$', correct: true }, { s: 'Hàm số đồng biến trên khoảng $(-1;1)$', correct: false }, { s: 'Điểm cực đại của hàm số là $x = -1$', correct: true }, { s: 'Giá trị cực tiểu bằng $-1$', correct: true }], answer: '', explain: "$f'(x)=0 \\Leftrightarrow x = \\pm 1$. Trên $(-1;1)$ thì $f'(x) < 0$ nên hàm số nghịch biến. $f(1) = -1$ là giá trị cực tiểu.", hint: "Lập bảng xét dấu $f'(x)$.", points: 1 },
  { type: 'short', topic: 'Tích phân', q: 'Tính $\\displaystyle\\int_0^2 (3x^2 - 2x)\\,dx$.', answer: '4', explain: '$\\left[x^3 - x^2\\right]_0^2 = 8 - 4 = 4$.', hint: 'Tìm nguyên hàm từng hạng tử.', points: 1 },
  { type: 'essay', topic: 'Hình không gian Oxyz', q: 'Viết phương trình mặt phẳng $(Q)$ đi qua $A(1;0;2)$ và song song với $(P): 2x - y + 2z - 3 = 0$. Trình bày lời giải.', answer: '$(Q)$ song song $(P)$ nên có dạng $2x - y + 2z + d = 0$ với $d \\ne -3$. Thay $A$: $2 + 4 + d = 0 \\Rightarrow d = -6$ (thoả mãn). Vậy $(Q): 2x - y + 2z - 6 = 0$.', explain: 'Nhớ kiểm tra $d \\ne -3$, nếu không hai mặt phẳng trùng nhau.', hint: 'Hai mặt phẳng song song có cùng vectơ pháp tuyến.', points: 2 }];
  const W = (o, q) => { const w = { id: uid(), sid: to, title: '', topic: '', level: 2, at: at(1), due: t, limit: 20, questions: structuredClone(q || Q), ans: {}, status: 'new', spent: 0, reason: '', req: { count: 4, types: ['mcq'] }, ...o }; S.works.push(w); return w; };
  [['Mũ và logarit cơ bản', to, 8.2, 26], ['Ester và lipid', ho, 7.5, 22], ['Khí lí tưởng', li, 5.6, 17], ['Mệnh đề quan hệ', en, 7.8, 13], ['Pin điện', ho, 5.2, 10], ['Khảo sát hàm số', to, 8.4, 7], ['Từ trường', li, 6.1, 5]].forEach(([a, s, v, d]) => W({ title: a, sid: s, score: v, status: 'graded', doneAt: at(d), spent: 900 }, []));
  const g = W({ title: 'Oxyz và tích phân', status: 'graded', doneAt: at(1), spent: 1080, ans: { 0: 'B', 1: [true, false, true, false], 2: '4', 3: 'Mp song song nên (Q): 2x - y + 2z + d = 0. Thay A vào: 2 + 4 + d = 0 => d = -6. Vậy 2x - y + 2z - 6 = 0' }, feedback: 'Tích phân chắc tay. Câu 1 em chia thêm cho 3 một lần nữa nên ra $\\frac13$: viết đủ tử số trước rồi mới rút gọn. Câu 4 đúng nhưng thiếu điều kiện $d \\ne -3$. Tối nay làm thêm 5 câu khoảng cách.' });
  g.questions.forEach((q, i) => { q.res = i === 3 ? { s: .85, c: 'Đúng hướng và đúng kết quả. Thiếu điều kiện $d \\ne -3$ để hai mặt phẳng không trùng nhau.', ai: 1 } : autoGrade(q, g.ans[i]); q.counted = true; if (q.res.s < .75) { const { res, counted, ...x } = q; S.mistakes.push({ id: uid(), sid: to, wid: g.id, topic: q.topic, q: x, ans: g.ans[i], c: '', at: at(1), fixed: false }); } }); scoreWork(g);
  W({ title: 'Khoảng cách và mặt phẳng trong Oxyz', reason: 'Bài hôm qua bạn mất điểm ở công thức khoảng cách, mà 12 ngày nữa thi hết chương này. Làm lại cho chắc.' });
  addCards('Từ vựng Unit 5', en, [['resilient', '**(adj)** kiên cường, mau hồi phục\n\n*She is resilient after every failure.*'], ['sustainable', '**(adj)** bền vững\n\n*We need sustainable energy.*'], ['to cope with', '**(phr.v)** đương đầu, xoay xở với'], ['drawback', '**(n)** mặt hạn chế']]);
  addCards('Công thức Toán 12', to, [["$(\\ln u)'$", "$\\dfrac{u'}{u}$"], ['$\\displaystyle\\int \\cos x\\,dx$', '$\\sin x + C$'], ['Khoảng cách từ $M(x_0;y_0;z_0)$ đến $(P)$', '$\\dfrac{|Ax_0+By_0+Cz_0+D|}{\\sqrt{A^2+B^2+C^2}}$']]);
  addCards('Từ vựng Unit 5', en, [['to adapt', '**(v)** thích nghi'], ['awareness', '**(n)** nhận thức'], ['reluctant', '**(adj)** miễn cưỡng'], ['shortage', '**(n)** sự thiếu hụt'], ['to postpone', '**(v)** trì hoãn'], ['reliable', '**(adj)** đáng tin cậy'], ['outcome', '**(n)** kết quả'], ['to encourage', '**(v)** khuyến khích']]);
  const hk = uid(), fe = uid(), ft = uid(); S.folders.push({ id: hk, name: 'Học kì 1', pid: null, sid: null }, { id: fe, name: 'Tiếng Anh', pid: hk, sid: en }, { id: ft, name: 'Toán', pid: hk, sid: to }); S.decks[0].fid = fe; S.decks[1].fid = ft;
  S.cards.forEach((c, i) => { c.lv = [3, 3, 2, 1, 2, 0, 0, 1, 2, 1, 0, 0, 2, 0, 1][i] ?? 0; c.r = c.lv * 2; c.w = c.lv === 1 ? 2 : 0; c.star = c.lv === 1; });
  [[12, 12], [8, 12], [5, 10], [2, 10]].forEach(([d, n], i) => S.tests.push({ id: uid(), name: 'Từ vựng Unit 5', dids: [S.decks[0].id], at: at(d), n, right: [5, 7, 7, 9][i], pct: Math.round([5, 7, 7, 9][i] / n * 100), spent: 240 - i * 22, limit: 300 }));
  S.cards.slice(0, 2).forEach(c => { c.iv = 24; c.reps = 4; c.due = addDays(t, 9); });
  S.notes.push({ id: uid(), title: 'Phương trình mặt phẳng', sid: to, at: at(2), body: '# Phương trình mặt phẳng\n\nMặt phẳng qua $M(x_0;y_0;z_0)$, vectơ pháp tuyến $\\vec n=(A;B;C)$:\n\n$$A(x-x_0)+B(y-y_0)+C(z-z_0)=0$$\n\n- Song song với $(P)$ thì dùng chung $\\vec n$, **nhớ kiểm tra không trùng nhau**.\n- Qua 3 điểm: $\\vec n = [\\vec{AB},\\vec{AC}]$.' });
  [[to, 'tx', 8.5], [to, 'tx', 7.75], [to, 'gk', 8], [li, 'tx', 7], [li, 'gk', 7.5], [ho, 'tx', 9], [ho, 'tx', 8], [ho, 'gk', 7.25], [en, 'tx', 8], [en, 'gk', 8.2]].forEach(([s, k, v]) => S.grades.push({ id: uid(), sid: s, kind: k, score: v, term: ui.term, date: addDays(t, k === 'gk' ? -45 : -70), label: '' }));
  const P = [70, 0, 95, 120, 45, 110, 60, 130, 90, 0, 75, 105, 50]; for (let i = 1; i < 100; i++) { const m = P[(i * 7 + (i >> 3)) % 13]; if (!m || (i > 60 && i % 3)) continue; const a = Math.round(m * .6), s = [to, li, ho, en, to]; S.focus.push({ id: uid(), sid: s[i % 5], date: addDays(t, -i), min: a, label: '', at: at(i) }, { id: uid(), sid: s[(i + 2) % 5], date: addDays(t, -i), min: m - a, label: '', at: at(i) }); S.log[addDays(t, -i)] = { f: 2, w: i % 4 ? 0 : 1, c: i % 3 * 8, t: i % 2 }; }
  S.focus.push({ id: uid(), sid: to, date: t, min: 45, label: 'Tích phân từng phần', at: Date.now() }); S.log[t] = { f: 1 };
  return S;
}

/* Sự kiện dùng chung */
document.addEventListener('click', e => {
  const sb = e.target.closest('form[data-form] button'); if (sb && sb.type === 'submit' && !sb.dataset.act) { e.preventDefault(); if (!sb.disabled) sendForm(sb.form); return; }
  const lk = framed && e.target.closest('a[href^="#/"]'); if (lk) { e.preventDefault(); return go(decodeURIComponent(lk.getAttribute('href').slice(2))); }
  const b = e.target.closest('[data-act]');
  if (b && b.dataset.act && !b.disabled) { hideTip(); return A[b.dataset.act]?.(b, e); }
  const d = e.target.closest('.day[data-slot]'); if (d) { const y = e.clientY - d.getBoundingClientRect().top; A.slot(d.dataset.slot, clamp(Math.floor((y / 46 * 60 + H0 * 60) / 30) * 30, H0 * 60, 23 * 60)); }
  if (e.target.id === 'dlg') { const r = e.target.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeModal(); }
});
/* Tự gửi biểu mẫu thay vì nhờ trình duyệt, vì khung xem trước chặn việc gửi biểu mẫu */
function sendForm(f) { if (f?.dataset.form && f.reportValidity()) F[f.dataset.form]?.(new FormData(f), f); }
document.addEventListener('submit', e => { const f = e.target.closest('[data-form]'); if (!f) return; e.preventDefault(); sendForm(f); });
document.addEventListener('input', e => {
  const t = e.target, d = t.dataset;
  if (d.in && t.tagName !== 'SELECT') I[d.in](t.value);
  if (d.ans != null && t.type !== 'radio') setAns(+d.ans, t.value);
  if (d.note === 'title' || d.note === 'body') { const n = curNote(); n[d.note] = t.value; n.at = Date.now(); save(); if (d.note === 'title') { const x = $('.ci.on button'); if (x) x.firstChild.data = t.value || 'Không tiêu đề'; } }
  if (d.tq != null && t.type !== 'radio') tset(+d.tq, t.value);
  if (t.closest('[data-form=test]')) tmax();
  if (t.id === 'msg') { grow(t); ui.draft = ''; }
});
document.addEventListener('change', async e => {
  const t = e.target, d = t.dataset;
  if (d.in && t.tagName === 'SELECT') I[d.in](t.value);
  if (d.ans != null && t.type === 'radio') setAns(+d.ans, t.value);
  if (d.tf != null) { const w = curWork(), a = { ...(w.ans[d.tf] || {}) }; a[d.k] = t.value === 'true'; setAns(+d.tf, a); }
  if (d.tq != null && t.type === 'radio') tset(+d.tq, t.value);
  if (d.tmQ != null) tset(+d.tmQ, t.value, d.c);
  if (t.closest('[data-form=test]')) tmax();
  if (t.id === 'cimgf' && t.files[0]) await cardImage(t.files[0]);
  if (d.note === 'sid') { curNote().sid = t.value || null; save(); }
  if (d.set) { S.settings[d.set] = t.checked; save(); daily(); }
  if (d.w) { S.settings.w[d.w] = clamp(+t.value || 1, .5, 10); save(); }
  if (t.id === 'cfile') { ui.files.push(...await readFiles(t.files)); drawFiles(); t.value = ''; }
  if (t.id === 'afile') { ui.af = await readFiles(t.files); $('#afn').textContent = ui.af.map(f => f.name).join(', '); }
  if (t.id === 'gfile') { ui.gf = await readFiles(t.files); $('#gfn').textContent = ui.gf.map(f => f.name).join(', '); }
  if (d.essay) { ESSAY[d.essay] = await readFiles(t.files); const i = d.essay.slice(route[1].length); $('#ef' + i).textContent = ESSAY[d.essay].length + ' ảnh'; }
});
document.addEventListener('paste', async e => { if (route[0] !== 'giasu' || $('#dlg').open) return; const f = [...(e.clipboardData?.files || [])]; if (f.length) { e.preventDefault(); ui.files.push(...await readFiles(f)); drawFiles(); } });
document.addEventListener('dragover', e => { if (route[0] === 'giasu') e.preventDefault(); });
document.addEventListener('drop', async e => { if (route[0] !== 'giasu' || !e.dataTransfer.files.length) return; e.preventDefault(); ui.files.push(...await readFiles(e.dataTransfer.files)); drawFiles(); });
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); return A.palette(); }
  if (e.target.id === 'msg' && e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (!live) sendForm(e.target.form); return; }
  if (e.key === 'Enter' && !e.isComposing && !e.defaultPrevented && e.target.tagName === 'INPUT' && e.target.type !== 'file' && e.target.form?.dataset.form) { e.preventDefault(); return sendForm(e.target.form); }
  if (e.target.id === 'pal' && e.key === 'Enter') { e.preventDefault(); const l = $$('#pall button'), v = plain(e.target.value); (l.find(b => b.dataset.act === 'palGo' && plain(b.innerText).startsWith(v)) || l[0])?.click(); return; }
  cardKey(e);
});
/* Chú thích khi rê chuột */
const tip = $('#tip'), hideTip = () => tip.hidden = true;
document.addEventListener('pointerover', e => { const t = e.target.closest?.('[data-tip]'); if (!t) return hideTip(); tip.textContent = t.dataset.tip; tip.hidden = false; const r = t.getBoundingClientRect(), w = tip.offsetWidth; tip.style.left = clamp(r.left + r.width / 2 - w / 2, 8, innerWidth - w - 8) + 'px'; tip.style.top = (r.top - tip.offsetHeight - 6 < 4 ? r.bottom + 6 : r.top - tip.offsetHeight - 6) + 'px'; });
addEventListener('scroll', hideTip, true); let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => route[0] === 'thongke' && after.thongke(), 150); });

function nav() {
  route = (here() || 'home').split('/'); if (!V[route[0]] || route[0] === 'intro') route = ['home'];
  closeModal(); if (route[0] !== 'giasu') ui.files = []; if (route[2] !== 'lat') stopAuto(); hush(); recStop(); if (ss && ss.key !== route[1] + '/' + route[2]) ss = null; if (edId && !(route[0] === 'the' && route[1] === edId && route[2] === 'sua')) sweep(); render(); scrollTo(0, 0); if (ui.edf) edFocus();
  if (ui.auto && route[0] === 'giasu') { const t = ui.auto; ui.auto = ''; sendMsg(t).then(ok => { if (ok === false) { const m = $('#msg'); if (m) { m.value = t; grow(m); } } }); }
}
addEventListener('hashchange', nav);
function daily() { if (!WEB && S.onboarded && !S.sample && S.settings.autoAssign && S.lastDaily !== iso() && hasAI() && S.subjects.length) { S.lastDaily = iso(); newWork({ title: 'Bài hôm nay', level: 2, req: { auto: true, count: 8, types: ['mcq', 'short'], timed: true, note: 'Đây là bài hằng ngày, chọn mức độ hợp với độ vững hiện tại.' } }); refresh(['home', 'bai']); } }
let today = iso(); setInterval(() => { if (iso() !== today) { today = iso(); daily(); if (!busyTyping()) render(); } }, 6e4);
theme(); nav(); daily();
