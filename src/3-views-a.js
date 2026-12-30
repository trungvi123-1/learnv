/* ===== Khung, Hôm nay, Gia sư, Bài tập, Sổ lỗi ===== */
const NAV = [['home', 'house', 'Hôm nay'], ['giasu', 'chat', 'Gia sư AI'], ['bai', 'pen', 'Bài tập'], ['sai', 'x-square', 'Sổ lỗi sai'], 0,
['lich', 'calendar', 'Lịch học'], ['viec', 'check', 'Việc cần làm'], ['taptrung', 'timer', 'Tập trung'], 0,
['the', 'cards', 'Thẻ ghi nhớ'], ['ghichu', 'note', 'Ghi chú'], ['mon', 'book', 'Môn học'], ['diem', 'award', 'Điểm số'], ['thongke', 'chart', 'Thống kê'], 0,
['hoso', 'user', 'AI hiểu tôi'], ['caidat', 'settings', 'Cài đặt']];
let route = ['home'], ui = { chat: null, mode: 'giasu', files: [], bai: 'todo', week: 0, term: curTerm(), note: null, deck: null, prev: false, range: 7, saiSub: '', tsub: '', tdone: false };
/* Logo: chữ V là ngòi bút máy, nhánh phải vươn cao thành dấu tick. Nét vẽ ở src/logo.json */
const MARK = `<svg class="mark-v" viewBox="8 6 89 89" aria-hidden="true"><path d="${LOGO.l}"/><path class="vy" d="${LOGO.r}"/></svg>`, WORD = `<span class="word" role="img" aria-label="LearnV"><span aria-hidden="true">Learn</span>${MARK}</span>`;
const V = {}, A = {}, F = {}, I = {}; // màn hình, hành động bấm, biểu mẫu, ô nhập
/* Trong khung xem trước, trình duyệt không cho đổi địa chỉ hay gửi biểu mẫu: tự giữ đường dẫn, xem thêm sendForm ở 5-main */
let vpath = framed ? carry.at || '' : null;
const here = () => vpath ?? decodeURIComponent(location.hash.replace(/^#\/?/, ''));
const go = p => { if (here() === p) render(); else if (framed) { vpath = p; setTimeout(() => { closeMenu(); nav(); }); } else location.hash = '#/' + p; };
const frameNote = () => WEB ? (canStore ? '' : '<div class="sample">Trang này chưa lưu được dữ liệu trên trình duyệt của bạn. Hãy sao lưu trong Cài đặt trước khi đóng.</div>') : framed || !canStore ? `<div class="sample">${framed ? 'Bạn đang mở trong khung xem trước' : 'Trình duyệt đang chặn lưu dữ liệu'}, ${canStore ? 'dữ liệu có thể không được giữ lại' : 'đóng lại là mất hết dữ liệu'}. Để dùng thật, tải tệp về máy rồi mở bằng Chrome hoặc Edge.</div>` : '';
const refresh = rs => { if (rs.includes(route[0]) && !(route[0] === 'bai' && route[1])) { if (route[0] === 'giasu') drawMsgs(); else if (!busyTyping()) render(); } side(); };
const head = (t, extra = '', subt = '') => `<header class="top"><div><h1>${t}</h1>${subt ? `<p class="muted">${subt}</p>` : ''}</div><div class="row">${extra}</div></header>`;
const empty = (t, d, b = '') => `<div class="empty"><h3>${t}</h3><p>${d}</p>${b}</div>`;
const bar = (v, tip = '') => `<span class="bar" ${tip ? `data-tip="${h(tip)}"` : ''}><i style="width:${clamp(v, 0, 100)}%"></i></span>`;

function side() {
  const n = { bai: openWorks().length, the: dueCards().length, viec: S.tasks.filter(t => !t.done && t.due && t.due <= iso()).length, sai: S.mistakes.filter(m => !m.fixed).length };
  const y = $('#side nav')?.scrollTop || 0;
  $('#side').innerHTML = `<a class="brand" href="#/home">${WORD}</a><nav aria-label="Chức năng">${NAV.map(x => x ? `<a href="#/${x[0]}" ${route[0] === x[0] ? 'aria-current="page"' : ''} title="${x[2]}">${icon(x[1])}<span>${x[2]}</span>${n[x[0]] ? `<em>${n[x[0]]}</em>` : ''}</a>` : '<hr>').join('')}</nav>
  <div id="mini">${miniTimer()}</div><button class="kbtn" data-act="palette">${icon('search')}<span>Tìm hoặc hỏi AI</span><kbd>Ctrl K</kbd></button><div class="lang"><label>${icon('globe')}${langSel('s-lang')}</label><span>Bản ${VERSION}</span></div>`; $('#side nav').scrollTop = y;
}
function render() {
  if (!S.onboarded) { document.body.className = 'intro'; $('#main').innerHTML = frameNote() + V.intro(); return; }
  document.body.className = ''; side(); const [r, ...a] = route; $('#main').className = 'v-' + r;
  $('#main').innerHTML = frameNote() + (S.sample ? `<div class="sample">Đang xem dữ liệu mẫu. <button class="link" data-act="endSample">Xoá và bắt đầu của tôi</button></div>` : '') + (V[r] || V.home)(...a);
  after[r]?.(...a);
}
const after = {};

/* ---- Bắt đầu ---- */
V.intro = () => `<form class="cover" data-form="intro"><div class="covertop"><label class="clang">${icon('globe')}${langSel('in-lang')}</label><h1>${WORD}</h1><p>Lịch, bài tập, thẻ nhớ, điểm số và một gia sư AI biết bạn đang yếu chỗ nào.</p></div>
<div class="nhan big"><b class="nh">Nhãn vở</b>
<label>Tên bạn<input name="name" id="in-name" required maxlength="40" autocomplete="off"></label>
<label>Lớp / trình độ<input name="grade" id="in-grade" placeholder="Lớp 12, năm 2 đại học…" maxlength="60"></label>
<label>Mục tiêu<input name="goal" id="in-goal" placeholder="Thi THPT khối A00 được 26 điểm" maxlength="160"></label></div>
<fieldset><legend>Bạn đang học môn nào?</legend><div class="picks">${COMMON.map((m, i) => `<label class="pick"><input type="checkbox" name="sub" value="${h(m)}" ${i < 3 ? 'checked' : ''}><span>${h(m)}</span></label>`).join('')}</div><input name="more" id="in-more" aria-label="Môn khác" placeholder="Môn khác, cách nhau bằng dấu phẩy"></fieldset>
<div class="two"><label>Mỗi ngày tự học (phút)<input type="number" name="daily" id="in-daily" value="90" min="10" max="900" step="5"></label><label>Gia sư nói chuyện kiểu<select name="tone" id="in-tone">${Object.entries(TONES).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('')}</select></label></div>
<label>Bạn thấy mình yếu chỗ nào? <input name="weak" id="in-weak" placeholder="Hình không gian, viết đoạn nghị luận, hay sai dấu…" maxlength="300"></label>
<div class="row"><button class="btn pri">Mở vở</button><button type="button" class="btn" data-act="sample">Xem thử với dữ liệu mẫu</button><button type="button" class="link" data-act="import">Khôi phục từ bản sao lưu</button></div>
<p class="muted">${WEB ? 'Dữ liệu nằm trong trình duyệt này. Khi bạn dùng AI, nội dung liên quan được gửi tới Claude.' : 'Dữ liệu nằm trên máy này, không gửi đi đâu ngoài nhà cung cấp AI bạn chọn.'}</p></form>`;
F.intro = d => {
  S = blank(); S.onboarded = true; Object.assign(S.profile, { name: d.get('name').trim(), grade: d.get('grade').trim(), goal: d.get('goal').trim(), daily: +d.get('daily') || 90, tone: d.get('tone'), weak: d.get('weak').trim() });
  [...d.getAll('sub'), ...d.get('more').split(',')].map(x => x.trim()).filter(Boolean).forEach(x => findSub(x)); save(); flush();
  if (!WEB && !hasAI()) { go('caidat'); toast('Bước cuối: dán API key để bật gia sư AI. Các phần khác dùng được ngay.'); } else go('home'); render();
};
A.sample = () => { S = sampleData(); save(); go('home'); render(); };
A.endSample = () => ask('Xoá dữ liệu mẫu?', 'Bạn sẽ quay lại màn hình bắt đầu. API key đã lưu vẫn còn.', 'Xoá dữ liệu mẫu', () => { const st = S.settings; S = blank(); S.settings = st; save(); go('home'); });

/* ---- Hôm nay ---- */
V.home = () => {
  const t = iso(), p = S.profile, ex = S.exams.filter(e => e.date >= t).sort((a, b) => a.date < b.date ? -1 : 1), hr = new Date().getHours();
  const tl = [...S.classes.filter(c => c.day === dow(t)).map(c => ({ at: c.start, to: c.end, sid: c.sid, t: 'Tiết ' + sname(c.sid) + (c.room ? `, ${c.room}` : ''), cls: 1 })), ...S.blocks.filter(b => b.date === t).map(b => ({ at: b.start, to: b.end, sid: b.sid, t: b.title, b }))].sort((a, b) => a.at < b.at ? -1 : 1);
  const td = S.tasks.filter(x => (x.due && x.due <= t && !x.done) || (x.done && x.doneAt === t)).sort((a, b) => a.done - b.done || b.pri - a.pri), w = S.works.filter(x => x.status !== 'graded').reverse(), dc = dueCards().length, f = focusOn(t), left = tl.filter(x => x.b && !x.b.done).length + td.filter(x => !x.done).length + w.length + (dc ? 1 : 0);
  const last = S.works.filter(x => x.status === 'graded' && x.feedback).slice(-1)[0];
  return `<section class="hero"><div class="nhan"><b class="nh">${hr < 11 ? 'Chào buổi sáng' : hr < 14 ? 'Chào buổi trưa' : hr < 18 ? 'Chào buổi chiều' : 'Chào buổi tối'}</b><dl><dt>Họ tên</dt><dd>${h(p.name)}</dd><dt>Lớp</dt><dd>${h(p.grade || '…')}</dd><dt>Mục tiêu</dt><dd>${h(p.goal || '…')}</dd></dl></div>
  <div class="heroR"><p>${THU[dow(t)]}, ${dmy(t)}</p>${ex.length ? `<p class="huge">${diffDays(ex[0].date) || 'Hôm nay'}</p><p>${diffDays(ex[0].date) ? 'ngày nữa thi' : 'thi'} ${h(ex[0].title)}</p>${ex[1] ? `<p class="dim">Sau đó: ${h(ex[1].title)}, ${dmy(ex[1].date)}</p>` : ''}` : `<p class="huge">${streak()}</p><p>ngày học liên tục</p><button class="btn inv" data-act="examAdd">Thêm ngày thi để đếm ngược</button>`}</div></section>
  <div class="cols"><section><h2>${left ? `Còn ${left} việc hôm nay` : 'Hôm nay xong hết rồi'}</h2><ul class="today">
  ${tl.map(x => `<li class="${x.b?.done ? 'done' : ''}">${x.b ? `<button class="ck" data-act="blockDone" data-id="${x.b.id}" aria-pressed="${!!x.b.done}" aria-label="Đánh dấu xong ${h(x.t)}">${icon('tick')}</button>` : `<i class="ck fix"></i>`}<div><b>${h(x.t)}</b><small>${x.at} - ${x.to}</small></div>${chip(x.sid)}${x.b && !x.b.done ? `<button class="btn sm" data-act="focusOn" data-sid="${x.sid || ''}" data-label="${h(x.t)}">Bắt đầu</button>` : ''}</li>`).join('')}
  ${td.map(taskRow).join('')}
  ${w.map(x => `<li><i class="ck ai">${icon('pen')}</i><div><b>${h(x.title)}</b><small>${x.status === 'gen' ? `<span data-gen="${x.id}">${genText(x.id)}</span>` : x.status === 'err' ? 'Soạn lỗi' : `${x.questions.length} câu AI giao, ${when(x.due).toLowerCase()}`}</small></div>${chip(x.sid)}${x.status === 'err' ? `<button class="btn sm" data-act="regen" data-id="${x.id}">Soạn lại</button>` : x.status === 'gen' || x.status === 'grading' ? '' : `<a class="btn sm" href="#/bai/${x.id}">${x.status === 'doing' ? 'Làm tiếp' : 'Làm bài'}</a>`}</li>`).join('')}
  ${dc ? `<li><i class="ck ai">${icon('cards')}</i><div><b>Ôn ${dc} thẻ ghi nhớ</b><small>Khoảng ${Math.max(1, Math.round(dc * .15))} phút</small></div><button class="btn sm" data-act="review">Ôn ngay</button></li>` : ''}
  </ul>${!tl.length && !td.length && !w.length && !dc ? empty('Trang còn trắng', 'Để AI giao bài, hoặc tự thêm việc cho hôm nay.') : ''}
  <form class="quick" data-form="taskQuick"><input name="t" id="q-task" aria-label="Việc mới" placeholder="Thêm việc cho hôm nay" autocomplete="off"><select name="sid" id="q-sid" aria-label="Môn">${subOpts()}</select><button class="btn">Thêm</button></form></section>
  <aside><div class="give"><h2>Giao bài cho tôi</h2><p>AI đọc hồ sơ, chỗ yếu và lịch thi của bạn rồi tự chọn bài.</p><div class="row"><button class="btn inv" data-act="autoWork">Chọn bài giúp tôi</button><button class="btn ghost" data-act="genForm">Tự chọn chủ đề</button></div></div>
  <div class="facts"><p><b>${f ? vn(f, 0) : 0}<small>/${p.daily} phút</small></b><span>đã tập trung</span>${bar(f / p.daily * 100)}</p><p><b>${streak()}<small> ngày</small></b><span>học liên tục</span></p></div>
  <h3>7 ngày qua <small>nét đứt: mục tiêu ${p.daily} phút</small></h3>${weekBars()}
  ${last ? `<h3>Lời phê gần nhất</h3><blockquote class="phe">${md(last.feedback)}<footer>${h(last.title)}, <b>${vn(last.score)}</b> điểm</footer></blockquote>` : ''}</aside></div>`;
};
function weekBars() {
  const d = [...Array(7)].map((_, i) => addDays(iso(), i - 6)), v = d.map(focusOn), mx = Math.max(...v, S.profile.daily, 1);
  return `<div class="wbars" role="img" aria-label="Phút tập trung 7 ngày: ${d.map((x, i) => `${T[dow(x)]} ${Math.round(v[i])}`).join(', ')}">${d.map((x, i) => `<div data-tip="${THU[dow(x)]}, ${dmy(x)}: ${mins(v[i])}"><span><i style="height:${v[i] / mx * 100}%"></i></span><small ${i === 6 ? 'class="now"' : ''}>${T[dow(x)]}</small></div>`).join('')}<u style="bottom:calc(22px + ${S.profile.daily / mx} * (100% - 22px))"></u></div>`;
}
A.blockDone = el => { const b = S.blocks.find(x => x.id === el.dataset.id); b.done = !b.done; if (b.done) mark('t'); save(); render(); };

/* ---- Trò chuyện với gia sư ---- */
const FILES = {}; let ctl = null, live = null;
const chatOf = () => S.chats.find(c => c.id === ui.chat);
V.giasu = () => {
  if (ui.chat && !chatOf()) ui.chat = null; const c = chatOf(); if (c) ui.mode = c.mode;
  return `<div class="chat"><aside class="clist"><button class="btn pri" data-act="newChat">${icon('plus')}Cuộc trò chuyện mới</button>${S.chats.slice().reverse().map(x => `<div class="ci ${x.id === ui.chat ? 'on' : ''}"><button data-act="openChat" data-id="${x.id}">${h(x.title)}<small>${(MODES[x.mode] || MODES.giasu)[0]}</small></button><button class="icon" data-act="delChat" data-id="${x.id}" aria-label="Xoá ${h(x.title)}">${icon('trash')}</button></div>`).join('')}</aside>
  <section class="talk"><div class="modes" role="group" aria-label="Kiểu trò chuyện">${Object.entries(MODES).map(([k, m]) => `<button data-act="mode" data-k="${k}" aria-pressed="${ui.mode === k}">${m[0]}</button>`).join('')}</div>
  <div id="msgs" tabindex="0" aria-label="Tin nhắn"></div>
  <form class="compose" data-form="send"><div id="cfiles"></div><textarea id="msg" name="m" rows="1" aria-label="Tin nhắn" placeholder="Hỏi bài, nhờ giao bài, xếp lịch… Dán ảnh đề vào đây cũng được"></textarea><label class="icon file" title="Đính kèm ảnh, PDF, văn bản">${icon('clip')}<input type="file" id="cfile" multiple accept="image/*,.pdf,.txt,.md,.csv" aria-label="Đính kèm tệp"></label><button class="btn pri" id="sendb"></button></form></section></div>`;
};
after.giasu = () => { drawMsgs(); drawFiles(); if (ui.draft) { $('#msg').value = ui.draft; ui.draft = ''; } grow($('#msg')); $('#msg').focus(); };
const split = t => { const i = t.search(/```\s*hanhdong/); return i < 0 ? [t.replace(/`{1,3}\s*(h(a(n(h(d(o(ng?)?)?)?)?)?)?)?$/, ''), null] : [t.slice(0, i).trimEnd(), t.slice(i).replace(/^```\s*hanhdong\s*/, '').replace(/```[\s\S]*$/, '')]; };
const actCard = (a, mi, i) => { const w = a.k === 'works' && S.works.find(x => x.id === a.id); return `<li class="${a.undone ? 'undone' : ''}">${icon('tick')}<span>${h(a.t)}${w && w.status === 'gen' ? `<small data-gen="${w.id}">${genText(w.id)}</small>` : w && w.status === 'err' ? `<small>${h(w.err)}</small>` : ''}</span>${w && !a.undone && !['gen', 'err'].includes(w.status) ? `<a class="btn sm" href="#/bai/${w.id}">${w.status === 'graded' ? 'Xem lại' : 'Làm bài'}</a>` : w && w.status === 'err' && !a.undone ? `<button class="btn sm" data-act="regen" data-id="${w.id}">Soạn lại</button>` : ''}${a.k && !a.undone ? `<button class="link" data-act="undoAct" data-m="${mi}" data-i="${i}">Hoàn tác</button>` : ''}</li>`; };
function drawMsgs() {
  const box = $('#msgs'); if (!box) return; const c = chatOf(), m = MODES[ui.mode], near = box.scrollHeight - box.scrollTop - box.clientHeight < 120;
  box.innerHTML = !c ? `<div class="hello"><h1>${m[0]}</h1><p>${{ giasu: 'Hỏi bài thì gia sư gợi ý từng bước. Nhờ giao bài, xếp lịch, tạo thẻ thì làm luôn vào ứng dụng.', giai: 'Giải thích thẳng, đủ bước, có ví dụ.', hoi: 'Từng câu một, có chấm điểm, khó dần.', day: 'Bạn giảng, AI đóng vai người chưa biết và hỏi vặn.', hoso: 'Vài câu hỏi ngắn để AI biết mục tiêu, lỗ hổng và thói quen của bạn. Những gì nó ghi lại nằm ở mục "AI hiểu tôi", sửa hay xoá được.' }[ui.mode]}</p><div class="sug">${m[2].map(q => `<button data-act="suggest">${h(q)}</button>`).join('')}</div></div>`
    : c.msgs.map((x, i) => x.r === 'user' ? `<div class="m me">${(x.files || []).map(n => `<span class="ftag">${icon('clip')}${h(n)}</span>`).join('')}<p>${h(x.t)}</p></div>` : `<div class="m ai"><div class="md">${md(split(x.t)[0])}</div>${x.acts?.length ? `<ul class="acts">${x.acts.map((a, k) => actCard(a, i, k)).join('')}</ul>` : ''}${x.err ? `<p class="err">${h(x.err)} <button class="link" data-act="retry">Thử lại</button></p>` : `<div class="tools"><button class="link" data-act="copyMsg" data-i="${i}">Chép</button><button class="link" data-act="msgNote" data-i="${i}">Lưu ghi chú</button><button class="link" data-act="msgCards" data-i="${i}">Tạo thẻ</button></div>`}</div>`).join('') + (live && live.id === c.id ? `<div class="m ai"><div class="md" id="live">${live.t ? md(split(live.t)[0]) : '<span class="think">Đang nghĩ</span>'}</div></div>` : '');
  if (near || !c || live) box.scrollTop = c ? box.scrollHeight : 0;
  const b = $('#sendb'); b.innerHTML = live ? 'Dừng' : 'Gửi'; b.type = live ? 'button' : 'submit'; b.dataset.act = live ? 'stop' : '';
}
function drawFiles() { const b = $('#cfiles'); if (b) b.innerHTML = ui.files.map((f, i) => `<span class="ftag">${icon('clip')}${h(f.name)}<button type="button" data-act="rmFile" data-i="${i}" aria-label="Bỏ ${h(f.name)}">${icon('x')}</button></span>`).join(''); }
const grow = t => { if (!t) return; t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, 220) + 'px'; };
async function sendMsg(text, files = []) {
  text = text.trim(); if ((!text && !files.length) || live || !needAI()) return false;
  let c = chatOf(); if (!c) { c = { id: uid(), title: (text || files[0].name).slice(0, 48), mode: ui.mode, msgs: [] }; S.chats.push(c); ui.chat = c.id; if (S.chats.length > 60) S.chats.shift(); }
  const id = uid(); FILES[id] = files; c.msgs.push({ id, r: 'user', t: text, files: files.map(f => f.name) }); save();
  if (route[0] === 'giasu') render(); reply(c); return true;
}
async function reply(c) {
  live = { id: c.id, t: '' }; ctl = new AbortController(); drawMsgs(); let raf = 0; const m = { id: uid(), r: 'ai', t: '' };
  try {
    let hist = c.msgs.slice(-30); while (hist[0]?.r !== 'user') hist.shift();
    m.t = await callAI({
      system: persona() + `\n\nKiểu trò chuyện "${MODES[c.mode][0]}": ${MODES[c.mode][1]}\n` + ACTDOC + ctxBlock(), signal: ctl.signal,
      messages: hist.filter(x => x.t || x.files?.length).map(x => ({ role: x.r === 'user' ? 'user' : 'assistant', files: FILES[x.id] || [], text: x.r === 'user' ? x.t + (x.files?.length && !FILES[x.id] ? `\n(Tệp đã gửi trước đây, không còn xem được: ${x.files.join(', ')})` : '') : split(x.t)[0] + (x.acts?.length ? `\n(Đã thực hiện: ${x.acts.filter(a => !a.undone).map(a => a.t).join('; ')})` : '') })),
      onText: t => { live.t = t; if (!raf) raf = requestAnimationFrame(() => { raf = 0; const e = $('#live'), b = $('#msgs'); if (e && live) { const near = b.scrollHeight - b.scrollTop - b.clientHeight < 120; e.innerHTML = md(split(live.t)[0]); if (near) b.scrollTop = b.scrollHeight; } }); }
    });
    const [txt, js] = split(m.t); if (js) { try { m.acts = doActs(readJSON(js)); } catch { m.err = 'Gia sư định thao tác nhưng gửi sai định dạng.'; } m.t = txt || 'Xong rồi nhé.'; }
  } catch (e) { m.t = split(live.t)[0]; if (e.name === 'AbortError') m.t += m.t ? '\n\n*(Đã dừng)*' : '*(Đã dừng)*'; else m.err = e.message; }
  live = null; ctl = null; c.msgs.push(m); save(); if (route[0] === 'giasu') drawMsgs(); side();
}
F.send = async (d, f) => { const t = $('#msg'), v = t.value, fs = ui.files; ui.files = []; if (!await sendMsg(v, fs)) { ui.files = fs; } };
A.stop = () => ctl?.abort(); A.newChat = () => { ui.chat = null; render(); }; A.openChat = el => { ui.chat = el.dataset.id; render(); };
A.delChat = el => { if (live?.id === el.dataset.id) ctl?.abort(); removeWithUndo('chats', el.dataset.id, 'Đã xoá cuộc trò chuyện.'); };
A.mode = el => { ui.mode = el.dataset.k; const c = chatOf(); if (c) { c.mode = ui.mode; save(); } $$('.modes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === ui.mode)); if (!c) drawMsgs(); };
A.suggest = el => sendMsg(el.textContent); A.rmFile = el => { ui.files.splice(+el.dataset.i, 1); drawFiles(); };
A.retry = () => { const c = chatOf(); if (live || !needAI()) return; c.msgs.pop(); reply(c); };
A.copyMsg = async el => { try { await navigator.clipboard.writeText(chatOf().msgs[+el.dataset.i].t); toast('Đã chép.'); } catch { toast('Trình duyệt không cho chép tự động. Bôi đen rồi nhấn Ctrl+C.', null, true); } };
A.msgNote = el => { const c = chatOf(), n = { id: uid(), title: c.title, sid: null, body: c.msgs[+el.dataset.i].t, at: Date.now() }; S.notes.push(n); save(); toast('Đã lưu vào Ghi chú.', { label: 'Mở', fn: () => { ui.note = n.id; go('ghichu'); } }); };
A.msgCards = el => cardsFrom(chatOf().msgs[+el.dataset.i].t, chatOf().title);
A.undoAct = el => { const a = chatOf().msgs[+el.dataset.m].acts[+el.dataset.i], ids = a.ids || [a.id]; S[a.k] = S[a.k].filter(x => !ids.includes(x.id)); a.undone = true; save(); drawMsgs(); side(); };
const askTutor = (text, mode = 'giai') => { ui.chat = null; ui.mode = mode; route = ['giasu']; if (here() !== 'giasu') { ui.auto = text; go('giasu'); } else sendMsg(text); };
A.interview = () => askTutor('Bắt đầu tìm hiểu tôi đi', 'hoso');

/* ---- Bài tập ---- */
V.bai = id => {
  if (id) return sheet(S.works.find(w => w.id === id));
  const all = S.works.slice().reverse(), todo = all.filter(w => w.status !== 'graded'), done = all.filter(w => w.status === 'graded'), l = ui.bai === 'todo' ? todo : done;
  return head('Bài tập', `<button class="btn" data-act="autoWork">Chọn bài giúp tôi</button><button class="btn pri" data-act="genForm">${icon('plus')}Giao bài mới</button>`) +
    `<div class="tabs" role="group"><button data-act="baiTab" data-k="todo" aria-pressed="${ui.bai === 'todo'}">Cần làm (${todo.length})</button><button data-act="baiTab" data-k="done" aria-pressed="${ui.bai === 'done'}">Đã chấm (${done.length})</button></div>
  ${l.length ? `<ul class="works">${l.map(w => `<li class="${w.status}"><div class="sc">${w.status === 'graded' ? `<b class="mark">${vn(w.score)}</b>` : icon('pen')}</div><div class="wm"><h3>${h(w.title)}</h3><p>${chip(w.sid)}<span>${LEVELS[w.level - 1]}</span>${w.status === 'gen' ? `<span class="think" data-gen="${w.id}">${genText(w.id)}</span>` : w.status === 'err' ? `<span class="err">${h(w.err)}</span>` : `<span>${w.questions.length} câu</span>${w.limit ? `<span>${w.limit} phút</span>` : ''}<span>${w.status === 'graded' ? 'Chấm ' + when(iso(new Date(w.doneAt))).toLowerCase() : 'Hạn: ' + when(w.due).toLowerCase()}</span>`}</p>${w.reason ? `<p class="why">${h(w.reason)}</p>` : ''}</div><div class="row">${w.status === 'err' ? `<button class="btn" data-act="regen" data-id="${w.id}">Soạn lại</button>` : ['gen', 'grading'].includes(w.status) ? '' : `<a class="btn ${w.status === 'graded' ? '' : 'pri'}" href="#/bai/${w.id}">${w.status === 'graded' ? 'Xem lại' : w.status === 'doing' ? 'Làm tiếp' : 'Làm bài'}</a>`}<button class="icon" data-act="delWork" data-id="${w.id}" aria-label="Xoá ${h(w.title)}">${icon('trash')}</button></div></li>`).join('')}</ul>` : ui.bai === 'todo' ? empty('Chưa có bài nào chờ', 'AI soạn đề theo chỗ bạn đang yếu, chấm xong thì ghi lỗi sai và cập nhật độ vững từng chủ đề.', '<button class="btn pri" data-act="genForm">Giao bài mới</button>') : empty('Chưa có bài đã chấm', 'Làm xong một bài, điểm và lời phê nằm ở đây.')}`;
};
A.baiTab = el => { ui.bai = el.dataset.k; render(); }; A.delWork = el => removeWithUndo('works', el.dataset.id, 'Đã xoá bài.');
A.regen = el => { if (!needAI()) return; genWork(el.dataset.id); render(); };
A.autoWork = () => { if (!needAI()) return; newWork({ title: 'AI đang chọn bài', level: 2, req: { auto: true, count: 8, types: ['mcq', 'short'], timed: true, note: 'Chọn mức độ hợp với độ vững hiện tại.' } }); ui.bai = 'todo'; toast('AI đang soạn bài. Bạn cứ làm việc khác, xong sẽ báo.'); render(); };
A.genForm = (el = { dataset: {} }) => {
  const d = el.dataset; ui.gf = [];
  modal('Giao bài mới', `<form data-form="gen"><div class="two"><label>Môn<select name="sid" id="g-sid">${subOpts(d.sid, 'AI tự chọn')}</select></label><label>Chủ đề<input name="topic" id="g-topic" list="g-top" value="${h(d.topic || '')}" placeholder="Để trống: AI chọn chỗ yếu nhất" autofocus></label></div><datalist id="g-top">${S.subjects.flatMap(s => s.topics).map(t => `<option value="${h(t.name)}">`).join('')}</datalist>
  <div class="three"><label>Số câu<input type="number" name="count" id="g-count" min="1" max="40" value="10"></label><label>Mức độ<select name="level" id="g-level">${LEVELS.map((l, i) => `<option value="${i + 1}" ${i === 1 ? 'selected' : ''}>${l}</option>`).join('')}</select></label><label>Hạn<input type="date" name="due" id="g-due" value="${iso()}"></label></div>
  <fieldset><legend>Dạng câu</legend><div class="picks">${Object.entries(KIND).map(([k, v], i) => `<label class="pick"><input type="checkbox" name="types" value="${k}" ${i === 0 ? 'checked' : ''}><span>${v}</span></label>`).join('')}</div></fieldset>
  <label>Yêu cầu thêm<input name="note" id="g-note" value="${h(d.note || '')}" placeholder="Giống đề minh hoạ, tập trung bẫy dấu âm…"></label>
  <details ${d.src ? 'open' : ''}><summary>Ra đề từ tài liệu của tôi</summary><textarea name="src" id="g-src" rows="5" aria-label="Nội dung tài liệu" placeholder="Dán nội dung bài học vào đây">${h(d.src || '')}</textarea><label class="btn file">${icon('clip')}Chọn ảnh hoặc PDF<input type="file" id="gfile" multiple accept="image/*,.pdf,.txt,.md"></label><span id="gfn" class="muted"></span></details>
  <label class="ckl"><input type="checkbox" name="timed" checked> Tính giờ làm bài</label><div class="row end"><button class="btn pri">Soạn đề</button></div></form>`, true);
};
F.gen = d => {
  if (!needAI()) return; const topic = d.get('topic').trim(), src = d.get('src').trim(), types = d.getAll('types');
  newWork({ sid: d.get('sid') || null, topic, title: topic || (src || ui.gf.length ? 'Đề từ tài liệu' : 'AI đang chọn bài'), level: +d.get('level'), due: d.get('due') || iso(), files: ui.gf, req: { auto: !topic && !src && !ui.gf.length, count: clamp(+d.get('count') || 10, 1, 40), types: types.length ? types : ['mcq'], note: d.get('note').trim(), src, timed: !!d.get('timed') } });
  closeModal(); ui.bai = 'todo'; toast('AI đang soạn đề. Bạn cứ làm việc khác, xong sẽ báo.'); go('bai');
};
const L8 = 'ABCDEFGH', l8 = 'abcdefgh';
function sheet(w) {
  if (!w) return empty('Không tìm thấy bài này', 'Có thể bài đã bị xoá.', '<a class="btn" href="#/bai">Về danh sách</a>');
  if (w.status === 'gen' || w.status === 'err') return empty(w.status === 'gen' ? 'Đang soạn đề' : 'Chưa soạn được', w.status === 'gen' ? `<span data-gen="${w.id}">${genText(w.id)}</span>` : h(w.err), '<a class="btn" href="#/bai">Về danh sách</a>');
  if (w.status === 'grading') return `<div class="grading"><p class="phe">Đang chấm bài…</p><p class="muted">AI đọc từng câu và viết lời phê.</p></div>`;
  const g = w.status === 'graded', nd = w.questions.filter((q, i) => answered(q, w.ans[i])).length, un = w.questions.filter(q => !q.res).length;
  return `<div class="sheettop"><a class="link" href="#/bai">${icon('left')}Bài tập</a>${g ? '' : `<span id="clock" role="timer">${clock(w)}</span><span id="cnt">${nd}/${w.questions.length} câu</span><button class="btn pri" data-act="submit" data-id="${w.id}">Nộp bài</button>`}</div>
  <article class="sheet ${g ? 'graded' : ''}"><header><div class="diem"><small>Điểm</small>${g ? `<b>${vn(w.score)}</b>` : ''}</div><div class="loiphe"><small>${g ? 'Lời phê' : 'Vì sao có bài này'}</small>${g ? `<div class="phe">${w.feedback ? md(w.feedback) : un ? 'Còn câu chưa chấm, xem bên dưới.' : w.score >= 8 ? 'Tốt.' : 'Xem lại các câu sai bên dưới.'}</div>` : `<p>${h(w.reason || 'Bài luyện theo yêu cầu của bạn.')}</p>`}</div></header>
  <h1>${h(w.title)}</h1><p class="muted">${h(sname(w.sid))}, ${LEVELS[w.level - 1].toLowerCase()}${w.limit ? `, ${w.limit} phút` : ''}${g ? `, làm trong ${mins(Math.max(1, w.spent / 60))}` : ''}</p>
  <ol>${w.questions.map((q, i) => qHTML(w, q, i, g)).join('')}</ol>
  ${g ? `<div class="row"><button class="btn pri" data-act="again" data-id="${w.id}">Luyện tiếp dạng câu sai</button><button class="btn" data-act="wrongCards" data-id="${w.id}">Tạo thẻ từ câu sai</button><button class="btn" data-act="redo" data-id="${w.id}">Làm lại bài này</button></div>` : `<div class="row end"><button class="btn pri" data-act="submit" data-id="${w.id}">Nộp bài</button></div>`}</article>`;
}
function qHTML(w, q, i, g) {
  const a = w.ans[i], r = q.res, st = !g ? '' : !r ? 'un' : r.s >= .75 ? 'ok' : r.s > 0 ? 'half' : 'no', n = `q${i}`;
  let b = '';
  if (q.type === 'mcq') b = `<div class="opts">${q.options.map((o, k) => `<label class="opt ${g ? (L8[k] === q.answer ? 'right' : a === L8[k] ? 'wrong' : '') : ''}"><input type="radio" name="${n}" value="${L8[k]}" data-ans="${i}" ${a === L8[k] ? 'checked' : ''} ${g ? 'disabled' : ''}><b>${L8[k]}</b><span>${md(o, true)}</span></label>`).join('')}</div>`;
  if (q.type === 'tf') b = `<div class="tf">${q.statements.map((s, k) => `<div class="${g ? (a?.[k] === s.correct ? 'right' : 'wrong') : ''}"><span>${l8[k]}) ${md(s.s, true)}</span><span class="seg">${[[true, 'Đúng'], [false, 'Sai']].map(([v, t]) => `<label><input type="radio" name="${n}-${k}" value="${v}" data-tf="${i}" data-k="${k}" ${a?.[k] === v ? 'checked' : ''} ${g ? 'disabled' : ''}><span>${t}</span></label>`).join('')}</span>${g && a?.[k] !== s.correct ? `<small>Đáp án: ${s.correct ? 'Đúng' : 'Sai'}</small>` : ''}</div>`).join('')}</div>`;
  if (q.type === 'short') b = g ? `<p class="mine">Bạn trả lời: <b>${h(a || '(bỏ trống)')}</b></p><p>Đáp án: <b>${md(q.answer, true)}</b></p>` : `<input class="ans" id="a${i}" data-ans="${i}" value="${h(a || '')}" aria-label="Trả lời câu ${i + 1}" placeholder="Đáp án" autocomplete="off">`;
  if (q.type === 'essay') b = g ? `<div class="mine">${a ? h(a).replace(/\n/g, '<br>') : '(không gõ bài làm)'}</div><details ${r ? '' : 'open'}><summary>Lời giải mẫu</summary><div class="md">${md(q.answer)}</div></details>` : `<textarea class="ans" id="a${i}" rows="6" data-ans="${i}" aria-label="Bài làm câu ${i + 1}" placeholder="Viết bài làm, hoặc chụp bài làm tay">${h(a || '')}</textarea><label class="btn sm file">${icon('clip')}Ảnh bài làm<input type="file" multiple accept="image/*" data-essay="${w.id + i}"></label><span class="muted" id="ef${i}">${ESSAY[w.id + i]?.length ? ESSAY[w.id + i].length + ' ảnh' : ''}</span>`;
  return `<li class="q ${st}"><div class="qh"><b>Câu ${i + 1}</b><small>${KIND[q.type]}${q.topic ? ', ' + h(q.topic) : ''}</small>${g && r ? `<span class="tick">${r.s >= .75 ? icon('tick') : r.s > 0 ? '' : icon('x')}${vn(r.s * q.points, 2)}/${vn(q.points, 2)}</span>` : ''}</div><div class="md">${md(q.q)}</div>${b}
  ${g ? `${r?.c ? `<div class="phe">${md(r.c)}</div>` : ''}${!r ? `<div class="self"><span>Tự đối chiếu rồi chấm:</span>${[[1, 'Đúng'], [.5, 'Đúng một phần'], [0, 'Sai']].map(([v, t]) => `<button class="btn sm" data-act="self" data-id="${w.id}" data-i="${i}" data-v="${v}">${t}</button>`).join('')}</div>` : ''}${q.explain ? `<details ${st === 'ok' ? '' : 'open'}><summary>Giải thích</summary><div class="md">${md(q.explain)}</div></details>` : ''}<button class="link" data-act="askQ" data-id="${w.id}" data-i="${i}">Hỏi gia sư câu này</button>` : q.hint ? `<details class="hint"><summary>Gợi ý</summary><div class="md">${md(q.hint)}</div></details>` : ''}</li>`;
}
const clock = w => { const s = w.limit ? w.limit * 60 - w.spent : w.spent, a = Math.abs(s); return `${s < 0 ? 'Quá giờ ' : ''}${pad(Math.floor(a / 60))}:${pad(Math.floor(a % 60))}`; };
const curWork = () => route[0] === 'bai' && route[1] ? S.works.find(w => w.id === route[1]) : null;
function setAns(i, v) { const w = curWork(); if (!w || w.status === 'graded') return; w.ans[i] = v; w.status = 'doing'; save(); const c = $('#cnt'); if (c) c.textContent = `${w.questions.filter((q, k) => answered(q, w.ans[k])).length}/${w.questions.length} câu`; }
A.submit = el => { const w = S.works.find(x => x.id === el.dataset.id), miss = w.questions.filter((q, i) => !answered(q, w.ans[i]) && !ESSAY[w.id + i]?.length).length; miss ? ask('Nộp bài?', `Còn ${miss} câu bạn chưa trả lời. Câu bỏ trống tính 0 điểm.`, 'Vẫn nộp', () => gradeWork(w)) : gradeWork(w); };
A.self = el => { const w = S.works.find(x => x.id === el.dataset.id), i = +el.dataset.i, y = scrollY; w.questions[i].res = { s: +el.dataset.v }; countQ(w, i); scoreWork(w); save(); render(); scrollTo(0, y); };
const qText = q => q.q + (q.options ? '\n' + q.options.map((o, k) => `${L8[k]}. ${o}`).join('\n') : '') + (q.statements ? '\n' + q.statements.map((s, k) => `${l8[k]}) ${s.s}`).join('\n') : '');
const right = q => q.type === 'tf' ? q.statements.map((s, k) => `${l8[k]}) ${s.correct ? 'Đúng' : 'Sai'}`).join(', ') : q.type === 'mcq' ? `${q.answer}. ${q.options['ABCDEFGH'.indexOf(q.answer)]}` : q.answer;
const mineOf = (q, a) => q.type === 'tf' ? q.statements.map((s, k) => `${l8[k]}) ${a?.[k] == null ? 'bỏ trống' : a[k] ? 'Đúng' : 'Sai'}`).join(', ') : q.type === 'mcq' && a ? `${a}. ${q.options['ABCDEFGH'.indexOf(a)]}` : a || '(bỏ trống)';
A.askQ = el => { const w = S.works.find(x => x.id === el.dataset.id), i = +el.dataset.i, q = w.questions[i]; askTutor(`Giảng lại giúp tôi câu này:\n\n${qText(q)}\n\nTôi trả lời: ${mineOf(q, w.ans[i])}\nĐáp án: ${right(q)}`); };
A.redo = el => { const o = S.works.find(x => x.id === el.dataset.id), w = { ...structuredClone(o), id: uid(), at: Date.now(), due: iso(), ans: {}, spent: 0, status: 'new', feedback: '', score: null }; w.questions.forEach(q => { delete q.res; delete q.counted; }); S.works.push(w); save(); go('bai/' + w.id); };
A.again = el => { if (!needAI()) return; const w = S.works.find(x => x.id === el.dataset.id), bad = w.questions.filter(q => q.res && q.res.s < .75); newWork({ sid: w.sid, topic: [...new Set((bad.length ? bad : w.questions).map(q => q.topic))].slice(0, 4).join(', '), title: 'Luyện lại: ' + w.title, level: w.level, req: { count: clamp(bad.length * 2 || 8, 5, 12), types: [...new Set(w.questions.map(q => q.type))], timed: true, note: bad.length ? 'Ra câu CÙNG DẠNG nhưng khác số liệu với các câu làm sai:\n' + bad.slice(0, 6).map(q => q.q).join('\n') : 'Khó hơn bài trước một chút.' } }); ui.bai = 'todo'; toast('AI đang soạn bài luyện lại.'); go('bai'); };
A.wrongCards = el => { const w = S.works.find(x => x.id === el.dataset.id), c = addCards('Câu sai: ' + sname(w.sid), w.sid, w.questions.filter(q => q.res && q.res.s < .75).map(q => [qText(q), right(q) + (q.explain ? '\n\n' + q.explain : '')])); save(); side(); toast(c.length ? `Đã tạo ${c.length} thẻ từ câu sai.` : 'Bài này không có câu sai.'); };

/* ---- Sổ lỗi sai ---- */
V.sai = () => {
  const all = S.mistakes.filter(m => !m.fixed), l = all.filter(m => !ui.saiSub || m.sid === ui.saiSub).slice().reverse(), top = Object.entries(l.reduce((o, m) => (o[m.topic || 'Khác'] = (o[m.topic || 'Khác'] || 0) + 1, o), {})).sort((a, b) => b[1] - a[1]).slice(0, 5);
  return head('Sổ lỗi sai', `<select data-in="saiSub" id="sai-sub" aria-label="Lọc theo môn">${subOpts(ui.saiSub, 'Tất cả môn')}</select>${l.length ? '<button class="btn pri" data-act="saiWork">Ra đề từ lỗi sai</button>' : ''}`, l.length ? `${l.length} câu chưa khắc phục` : '') +
    (l.length ? `<div class="rank">${top.map(([t, n]) => `<div><span>${h(t)}</span>${bar(n / top[0][1] * 100)}<b>${n}</b></div>`).join('')}</div><ul class="saiL">${l.slice(0, 60).map(m => `<li><p>${chip(m.sid)}<small>${h(m.topic)}, ${dmy(iso(new Date(m.at)))}</small></p><div class="md">${md(qText(m.q).replace(/\n(?=[A-Ha-h][.)])/g, '\n\n'))}</div><p class="mine">Bạn: <s>${md(String(mineOf(m.q, m.ans)), true)}</s></p><p>Đúng: <b>${m.q.type === 'essay' ? 'xem lời giải' : md(right(m.q), true)}</b></p><details><summary>Giải thích</summary><div class="md">${md(m.c || '')}${md(m.q.type === 'essay' ? m.q.answer : m.q.explain)}</div></details><div class="row"><button class="btn sm" data-act="fixed" data-id="${m.id}">Đã hiểu</button><button class="btn sm" data-act="saiAsk" data-id="${m.id}">Hỏi gia sư</button></div></li>`).join('')}</ul>` : empty('Chưa có lỗi nào', 'Mỗi câu làm sai tự vào đây kèm lời giải, để ôn trước khi thi.', '<a class="btn" href="#/bai">Đi làm bài</a>'));
};
I.saiSub = v => { ui.saiSub = v; render(); };
A.fixed = el => { const m = S.mistakes.find(x => x.id === el.dataset.id); m.fixed = true; save(); render(); toast('Đã gạch khỏi sổ.', { label: 'Hoàn tác', fn: () => { m.fixed = false; save(); render(); } }); };
A.saiAsk = el => { const m = S.mistakes.find(x => x.id === el.dataset.id); askTutor(`Tôi từng sai câu này, giảng lại giúp tôi:\n\n${qText(m.q)}\n\nTôi trả lời: ${mineOf(m.q, m.ans)}\nĐáp án: ${right(m.q)}`); };
A.saiWork = () => { if (!needAI()) return; const l = S.mistakes.filter(m => !m.fixed && (!ui.saiSub || m.sid === ui.saiSub)), sid = ui.saiSub || l.at(-1).sid, q = l.filter(m => m.sid === sid).slice(-8); newWork({ sid, title: 'Ôn lỗi sai ' + sname(sid), topic: [...new Set(q.map(m => m.topic))].slice(0, 4).join(', '), level: 2, req: { count: clamp(q.length * 2, 5, 14), types: ['mcq', 'short'], timed: true, note: 'Ra câu cùng dạng, khác số liệu với các câu từng sai:\n' + q.map(m => m.q.q).join('\n') } }); ui.bai = 'todo'; toast('AI đang soạn đề từ lỗi sai.'); go('bai'); };
