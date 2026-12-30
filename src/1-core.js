/* ===== Lõi: dữ liệu, tiện ích ===== */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const h = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = n => String(n).padStart(2, '0');
const iso = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dt = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = typeof s === 'string' ? dt(s) : new Date(s); d.setDate(d.getDate() + n); return iso(d); };
const isDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && iso(dt(s)) === s;
const isTime = s => /^([01]\d|2[0-3]):[0-5]\d$/.test(s || '');
const diffDays = (a, b = iso()) => Math.round((dt(a) - dt(b)) / 864e5);
const dow = s => (dt(s).getDay() + 6) % 7; // 0 = thứ 2
const THU = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'], T = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const dmy = s => { const d = dt(s); return lang === 'vi' ? `${d.getDate()}/${d.getMonth() + 1}` : d.toLocaleDateString(LOC, { day: 'numeric', month: 'short' }); };
const when = s => { if (!s) return 'Không hạn'; const n = diffDays(s); return n === 0 ? 'Hôm nay' : n === 1 ? 'Ngày mai' : n === -1 ? 'Hôm qua' : n < 0 ? `Trễ ${-n} ngày` : n < 7 ? `${THU[dow(s)]}, ${dmy(s)}` : dmy(s); };
const vn = (n, f = 1) => Number(n).toLocaleString(LOC, { maximumFractionDigits: f });
const mins = m => m < 60 ? `${Math.round(m)} phút` : `${Math.floor(m / 60)} giờ${Math.round(m % 60) ? ' ' + Math.round(m % 60) + ' phút' : ''}`;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const plain = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim();
const icon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;
const sum = a => a.reduce((x, y) => x + y, 0);

const LEVELS = ['Nhận biết', 'Thông hiểu', 'Vận dụng', 'Vận dụng cao'];
const KIND = { mcq: 'Trắc nghiệm', tf: 'Đúng/Sai', short: 'Trả lời ngắn', essay: 'Tự luận' };
const GK = { tx: 'Thường xuyên', gk: 'Giữa kì', ck: 'Cuối kì' };
const TONES = {
  than: ['Thân thiện (mình - bạn)', 'Xưng "mình", gọi "bạn". Ấm áp, khích lệ nhưng nói thẳng chỗ sai.'],
  nghiem: ['Nghiêm khắc (thầy/cô - em)', 'Xưng "thầy", gọi "em". Yêu cầu cao, ngắn gọn, không khen suông.'],
  banthan: ['Bạn thân (tao - mày)', 'Xưng "tao", gọi "mày" như bạn thân cùng lớp, hài hước, không chửi tục, không xúc phạm.']
};
const COMMON = ['Toán', 'Ngữ văn', 'Tiếng Anh', 'Vật lí', 'Hoá học', 'Sinh học', 'Lịch sử', 'Địa lí', 'Tin học', 'Kinh tế & Pháp luật'];

const DB = 'banhoc.data.v1', KEYDB = 'banhoc.keys.v1';
const blank = () => ({
  v: 1, onboarded: false, sample: false,
  profile: { name: '', grade: '', goal: '', daily: 90, strong: '', weak: '', style: '', free: '', tone: 'than' },
  memory: [], subjects: [], grades: [], classes: [], blocks: [], exams: [], tasks: [], works: [], mistakes: [],
  folders: [], decks: [], cards: [], notes: [], focus: [], chats: [], reports: [], tests: [], test: null, best: {}, log: {}, lastDaily: '', lastBackup: 0,
  timer: null,
  settings: { theme: 'auto', provider: 'claude', models: { claude: 'claude-opus-5-6', gemini: 'gemini-flash-latest', openai: '', custom: '' }, baseUrl: 'http://localhost:11434/v1', effort: 'medium', autoAssign: false, focusLen: 25, breakLen: 5, w: { tx: 1, gk: 2, ck: 3 }, keepKey: true, flash: { track: true }, learn: { side: 'f', mcq: true, write: true }, test: { which: 'all', side: 'f', n: 20, limit: 0, types: ['mcq', 'tf', 'match', 'write'], strict: false } }
});
function hydrate(o) {
  const b = blank(); if (!o || typeof o !== 'object' || Array.isArray(o)) return b;
  for (const k in b) {
    if (o[k] == null) continue;
    if (Array.isArray(b[k])) { if (Array.isArray(o[k])) b[k] = o[k].filter(x => x && typeof x === 'object'); }
    else if (b[k] && typeof b[k] === 'object') b[k] = { ...b[k], ...o[k] };
    else b[k] = o[k];
  }
  b.settings.models = { ...blank().settings.models, ...b.settings.models }; b.settings.w = { ...blank().settings.w, ...b.settings.w };
  b.cards.forEach(c => { c.f = String(c.f ?? ''); c.b = String(c.b ?? ''); });
  b.folders.forEach(f => { const seen = [f.id]; for (let x = b.folders.find(y => y.id === f.pid); x; x = b.folders.find(y => y.id === x.pid)) { if (seen.includes(x.id)) { f.pid = null; break; } seen.push(x.id); } }); // gỡ thư mục lồng vòng
  b.works.forEach(w => { if (w.status === 'gen') { w.status = 'err'; w.err = 'Trang bị đóng khi đang soạn bài.'; } if (w.status === 'grading') w.status = 'doing'; });
  return b;
}
let S; try { S = hydrate(carry.S || JSON.parse(localStorage.getItem(DB))); } catch { S = blank(); }
const framed = (() => { try { return window.top !== window; } catch { return true; } })();
let saveT, dirty = false;
function flush() {
  if (!dirty) return; clearTimeout(saveT); dirty = false; if (!canStore) return;
  try { localStorage.setItem(DB, JSON.stringify(S)); }
  catch { toast('Bộ nhớ trình duyệt đã đầy. Hãy tải bản sao lưu ở Cài đặt rồi xoá bớt hội thoại hoặc bài cũ.', null, true); }
}
function save() { dirty = true; clearTimeout(saveT); saveT = setTimeout(flush, 250); }
addEventListener('pagehide', flush); document.addEventListener('visibilitychange', () => document.hidden && flush());
addEventListener('storage', e => { if (e.key === DB && e.newValue && !dirty) { S = hydrate(JSON.parse(e.newValue)); if (!busyTyping()) render(); } });

const keyStore = () => S.settings.keepKey ? localStorage : sessionStorage;
const getKeys = () => { try { return JSON.parse(sessionStorage.getItem(KEYDB) || localStorage.getItem(KEYDB) || '{}'); } catch { return memKeys; } };
let memKeys = {};
function setKey(p, v) { const k = getKeys(); if (!canStore) { memKeys = { ...k, [p]: v }; return; } if (v) k[p] = v; else delete k[p]; localStorage.removeItem(KEYDB); sessionStorage.removeItem(KEYDB); keyStore().setItem(KEYDB, JSON.stringify(k)); }

const sub = id => S.subjects.find(x => x.id === id);
const sname = id => sub(id)?.name || 'Chung';
const chip = id => { const s = sub(id); return `<span class="chip"><i style="--c:var(--s${s ? s.color : 'x'})"></i>${h(s ? s.name : 'Chung')}</span>`; };
const nextColor = () => { for (let i = 0; i < 8; i++) if (!S.subjects.some(s => s.color === i)) return i; return S.subjects.length % 8; };
function findSub(name, create = true) {
  const p = plain(name); if (!p || p === 'chung') return null;
  let s = S.subjects.find(x => plain(x.name) === p) || S.subjects.find(x => plain(x.name).includes(p) || p.includes(plain(x.name)));
  if (!s && create) { s = { id: uid(), name: String(name).trim().slice(0, 60), color: nextColor(), target: 8, topics: [] }; S.subjects.push(s); }
  return s || null;
}
function topicOf(s, name, create = true) {
  if (!s || !name) return null; const p = plain(name);
  let t = s.topics.find(x => plain(x.name) === p);
  if (!t && create) { t = { id: uid(), name: String(name).trim().slice(0, 120), m: null, n: 0 }; s.topics.push(t); }
  return t;
}
const subOpts = (sel, none = 'Chung') => (none ? `<option value="">${none}</option>` : '') + S.subjects.map(s => `<option value="${h(s.id)}" ${s.id === sel ? 'selected' : ''}>${h(s.name)}</option>`).join('');
function mark(k, n = 1) { const d = S.log[iso()] ||= {}; d[k] = (d[k] || 0) + n; }
const active = d => { const l = S.log[d]; return l && sum(Object.values(l)) > 0; };
function streak() { let d = iso(), n = 0; if (!active(d)) d = addDays(d, -1); while (active(d)) { n++; d = addDays(d, -1); } return n; }
const focusOn = d => sum(S.focus.filter(f => f.date === d).map(f => f.min));
const whole = c => !!(c.f?.trim() && c.b?.trim());
const dueCards = did => S.cards.filter(c => whole(c) && (!did || c.did === did) && c.due <= iso());
const openWorks = () => S.works.filter(w => ['new', 'doing'].includes(w.status));

function avg(sid, term) {
  const g = S.grades.filter(x => x.sid === sid && x.term === term), w = S.settings.w; if (!g.length) return null;
  return sum(g.map(x => x.score * w[x.kind])) / sum(g.map(x => w[x.kind]));
}
function needCK(s, term) { // điểm cuối kì cần để đạt mục tiêu
  const g = S.grades.filter(x => x.sid === s.id && x.term === term), w = S.settings.w; if (!g.length || g.some(x => x.kind === 'ck')) return null;
  const W = sum(g.map(x => w[x.kind])), P = sum(g.map(x => x.score * w[x.kind]));
  return (s.target * (W + w.ck) - P) / w.ck;
}
const curTerm = () => { const m = new Date().getMonth() + 1; return m >= 8 || m === 1 ? 1 : 2; };
const mastery = s => { const t = s.topics.filter(x => x.m != null); return t.length ? sum(t.map(x => x.m)) / t.length : null; };

/* Markdown + công thức toán. Nội dung AI luôn được lọc trước khi hiển thị. */
const MATH = /(```[\s\S]*?(?:```|$)|`[^`\n]*`)|\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|\$(?![\s$])((?:\\.|[^$\\\n])+?)(?<!\s)\$(?!\d)/g;
function md(text, inline = false) {
  const m = [], t = String(text ?? '').replace(/[\uE000\uE001]/g, '').replace(MATH, (all, code, a, b, c, d) => {
    if (code) return code;
    const disp = (a ?? b) != null; let out;
    try { out = katex.renderToString((a ?? b ?? c ?? d).trim(), { displayMode: disp && !inline, throwOnError: false, strict: false, trust: false }); } catch { out = h(all); }
    m.push(out); return `\uE000${m.length - 1}\uE001`;
  });
  const html = inline ? marked.parseInline(t, { breaks: true }) : marked.parse(t, { breaks: true, gfm: true });
  return DOMPurify.sanitize(html, { FORBID_TAGS: ['img', 'style', 'form', 'input', 'button', 'iframe', 'video', 'audio', 'svg'], FORBID_ATTR: ['style', 'class', 'id'] })
    .replace(/<table>/g, '<div class="scroll"><table>').replace(/<\/table>/g, '</table></div>')
    .replace(/<a /g, '<a target="_blank" rel="noopener noreferrer" ').replace(/\uE000(\d+)\uE001/g, (_, i) => m[i] ?? '');
}

/* Thông báo, hộp thoại */
function toast(msg, act, bad) {
  const el = document.createElement('div'); el.className = 'toast' + (bad ? ' bad' : ''); el.setAttribute('role', bad ? 'alert' : 'status');
  el.innerHTML = `<span>${h(msg)}</span>${act ? `<button class="link">${h(act.label)}</button>` : ''}<button class="x" aria-label="Đóng">${icon('x')}</button>`;
  if (act) $('.link', el).onclick = () => { act.fn(); el.remove(); };
  $('.x', el).onclick = () => el.remove();
  const box = $('#toasts'); if (box.showPopover) { box.popover = 'manual'; if (box.matches(':popover-open')) box.hidePopover(); box.showPopover(); } // nổi lên trên cả hộp thoại
  box.append(el); while ($('#toasts').children.length > 2) $('#toasts').firstChild.remove();
  setTimeout(() => el.remove(), bad ? 12000 : 7000);
}
function modal(title, body, wide) {
  const d = $('#dlg'); d.className = wide ? 'wide' : '';
  d.innerHTML = `<header><h2>${h(title)}</h2><button class="icon" data-act="close" aria-label="Đóng">${icon('x')}</button></header><div class="dbody">${body}</div>`;
  if (!d.open) d.showModal(); ($('[autofocus]', d) || $('.dbody input:not([type=hidden]),.dbody textarea,.dbody select', d))?.focus();
}
const closeModal = () => $('#dlg').open && $('#dlg').close();
function ask(title, text, yes, fn) { modal(title, `<p>${h(text)}</p><div class="row end"><button class="btn" data-act="close">Thôi</button><button class="btn red" id="yes">${h(yes)}</button></div>`); $('#yes').onclick = () => { closeModal(); fn(); }; }
const busyTyping = () => { const a = document.activeElement; return $('#dlg')?.open || (a && $('#main')?.contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)); };
function removeWithUndo(list, id, msg) {
  const i = S[list].findIndex(x => x.id === id); if (i < 0) return; const [it] = S[list].splice(i, 1); save(); render();
  toast(msg, { label: 'Hoàn tác', fn: () => { S[list].splice(i, 0, it); save(); render(); } });
}
