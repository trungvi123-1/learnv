/* ===== Thẻ sơ đồ (gắn nhãn lên hình) và ghi âm ===== */
/* Bộ có d.dia (ảnh) là bộ sơ đồ. Thẻ có c.pt = [x%, y%] là một điểm trên hình, c.pn là số điểm. Ghi âm: c.snd, thuộc mặt c.snk. */
const DIA = new Map();
function diaURL(d) {
  if (!/^data:image\/[a-z]+;base64,/.test(d?.dia || '')) return ''; const k = d.id + d.dia.length + d.dia.slice(-24); if (DIA.has(k)) return DIA.get(k);
  try { const s = atob(d.dia.split(',')[1]), u = URL.createObjectURL(new Blob([Uint8Array.from(s, x => x.charCodeAt(0))], { type: 'image/jpeg' })); DIA.set(k, u); return u; } catch { return ''; }
}
const ptOf = c => Array.isArray(c?.pt) && c.pt.length === 2 && c.pt.every(Number.isFinite) ? c.pt : null, pinAt = p => `left:${clamp(p[0], 0, 100)}%;top:${clamp(p[1], 0, 100)}%`;
const diaPic = c => { const p = ptOf(c), u = p && diaURL(S.decks.find(d => d.id === c.did)); return u ? `<span class="dia"><img src="${u}" alt="Sơ đồ, vị trí ${+c.pn || ''}"><i class="pin" style="${pinAt(p)}">${+c.pn || ''}</i></span>` : ''; };

/* ---- Soạn sơ đồ ---- */
function diaEdit(id) {
  const u = diaURL(deckOf(id)); if (!u) return `<div class="edia none"><p><b>Thẻ sơ đồ</b><br>Chọn một hình (tế bào, bản đồ, mạch điện…), bấm vào từng chỗ trên hình rồi gõ tên. Mỗi chỗ thành một thẻ.</p><label class="btn file">${icon('img')}Chọn hình<input type="file" accept="image/*" id="diaf"></label></div>`;
  return `<div class="edia"><div class="row"><b>Sơ đồ</b><span class="muted grow">Bấm lên hình để thêm điểm, kéo điểm để dời, bấm vào điểm để đổi tên</span><label class="btn sm file">Đổi hình<input type="file" accept="image/*" id="diaf"></label><button class="btn sm" data-act="diaDel">Bỏ sơ đồ</button></div><div class="diabox"><div class="dia big" id="dia"><img src="${u}" alt="Sơ đồ" draggable="false">${rawOf(id).filter(ptOf).map(c => `<button class="pin ${c.f.trim() ? '' : 'new'}" style="${pinAt(ptOf(c))}" data-p="${c.id}" aria-label="Điểm ${c.pn}: ${h(c.f)}" data-tip="${h(c.f || 'Chưa có tên')}">${+c.pn || ''}</button>`).join('')}</div></div></div>`;
}
const diaDraw = () => { const x = $('.edia'); if (x && edId) x.outerHTML = diaEdit(edId); };
function pinName(c) { // ô gõ tên ngay dưới điểm vừa bấm
  $('#pin-in')?.remove(); const p = ptOf(c), i = document.createElement('input'); i.id = 'pin-in'; i.value = c.f; i.placeholder = 'Tên chỗ này'; i.autocomplete = 'off'; i.setAttribute('aria-label', 'Tên điểm ' + c.pn); i.style.cssText = `left:clamp(0px,calc(${p[0]}% - 100px),calc(100% - 200px));top:calc(${p[1]}% + 20px)`;
  i.oninput = () => { c.f = i.value; save(); const t = $(`#edl [data-c="${c.id}"] [data-ed=f]`); if (t) { t.value = i.value; t.nextElementSibling.innerHTML = pvw(i.value); } };
  i.onkeydown = e => { if (!e.isComposing && (e.key === 'Enter' || e.key === 'Escape')) { e.preventDefault(); e.stopPropagation(); diaDraw(); } }; i.onblur = () => setTimeout(() => { if (i.isConnected && document.activeElement !== i) diaDraw(); }, 0);
  $('#dia').append(i); i.focus({ preventScroll: true });
}
const spotOn = e => { const r = $('#dia img').getBoundingClientRect(); return [clamp((e.clientX - r.left) / r.width * 100, 0, 100), clamp((e.clientY - r.top) / r.height * 100, 0, 100)].map(x => Math.round(x * 10) / 10); };
let pinDrag = null;
document.addEventListener('pointerdown', e => { const b = e.target.closest?.('#dia [data-p]'); if (b) { pinDrag = { b, c: card(b.dataset.p), x: e.clientX, y: e.clientY, mv: false }; b.setPointerCapture?.(e.pointerId); } });
document.addEventListener('pointermove', e => { if (!pinDrag) return; if (!pinDrag.mv && Math.hypot(e.clientX - pinDrag.x, e.clientY - pinDrag.y) < 5) return; pinDrag.mv = true; pinDrag.c.pt = spotOn(e); pinDrag.b.style.cssText = pinAt(pinDrag.c.pt); });
document.addEventListener('pointerup', () => { if (pinDrag?.mv) { save(); const d = pinDrag; setTimeout(() => { if (pinDrag === d) pinDrag = null; }, 0); } else pinDrag = null; });
document.addEventListener('click', e => {
  const box = e.target.closest?.('#dia'); if (!box || e.target.id === 'pin-in') return; if (pinDrag?.mv) { pinDrag = null; return; }
  const b = e.target.closest('[data-p]'); if (b) return pinName(card(b.dataset.p)); const pt = spotOn(e), l = rawOf(edId), n = Math.max(0, ...l.map(c => +c.pn || 0)) + 1;
  for (const x of l) if (!x.f.trim() && !x.b.trim() && !x.img && !x.pt) { S.cards.splice(S.cards.indexOf(x), 1); $(`#edl [data-c="${x.id}"]`)?.remove(); }
  const c = { ...blankCard(edId), pt, pn: n, b: `Vị trí ${n} trên sơ đồ` }; S.cards.push(c); save(); $('#edl').insertAdjacentHTML('beforeend', edRow(c, 0)); renum(); diaDraw(); pinName(c);
});
document.addEventListener('change', async e => { if (e.target.id !== 'diaf' || !e.target.files[0] || !edId) return; try { deckOf(edId).dia = await shrink(e.target.files[0], 1100); save(); diaDraw(); } catch { toast('Không đọc được hình này.', null, true); } });
A.diaDel = () => ask('Bỏ sơ đồ?', 'Hình và các điểm trên hình sẽ mất. Thẻ thường trong bộ vẫn giữ.', 'Bỏ sơ đồ', () => { S.cards = S.cards.filter(c => c.did !== edId || !c.pt); delete deckOf(edId).dia; save(); stay(); });

/* ---- Học bằng sơ đồ: bấm đúng chỗ ---- */
START.so = id => { const l = diaURL(deckOf(id)) ? cardsOf(id).filter(ptOf) : []; return l.length < 2 ? null : { m: 'so', id, l: shuffle(l).map(c => c.id), i: 0, res: null, done: {} }; };
VIEW.so = () => {
  ss.l = ss.l.filter(card); const n = ss.l.length, c = card(ss.l[ss.i]), ok = Object.values(ss.done).filter(Boolean).length, r = ss.res, all = !c;
  const pins = ss.l.map(card).map(x => { const d = ss.done[x.id], show = all || d != null; return `<button class="pin ${d ? 'ok' : d === false ? 'no' : ''} ${r && x.id === ss.l[ss.i] ? 'cur' : ''}" style="${pinAt(ptOf(x))}" data-act="soPick" data-id="${x.id}" ${r || all ? 'disabled' : ''} aria-label="${show ? h(bare(x.f)) : 'Một điểm trên sơ đồ'}">${show ? `<span>${md(brief(x.f), true)}</span>` : ''}</button>`; }).join('');
  return `<div class="rv game"><div class="row">${back()}<b>${Math.min(ss.i + 1, n)}/${n}</b></div>${all ? `<h1>Đúng ${ok} trên ${n} chỗ</h1><div class="row"><button class="btn pri" data-act="cmode" data-m="so" data-id="${ss.id}">Làm lại</button><button class="btn" data-act="testForm" data-id="${ss.id}">Làm bài kiểm tra</button></div>`
    : `<div class="soq ${r ? (r.ok ? 'ok' : 'no') : ''}" role="status"><span>${r ? (r.ok ? 'Đúng rồi:' : 'Chưa đúng, chỗ này mới là') : 'Bấm vào'}</span> <b>${md(brief(c.f), true)}</b>${r ? '<button class="btn sm pri" data-act="soNext" id="ln">Tiếp <kbd>Enter</kbd></button>' : ''}</div>`}<div class="diabox"><div class="dia big"><img src="${diaURL(deckOf(ss.id))}" alt="Sơ đồ" draggable="false">${pins}</div></div></div>`;
};
A.soPick = el => { if (ss.res) return; const c = card(ss.l[ss.i]), ok = el.dataset.id === c.id; ss.res = { ok }; ss.done[c.id] = ok; hit(c, ok); save(); stay(); $('#ln')?.focus({ preventScroll: true }); };
A.soNext = () => { ss.i++; ss.res = null; stay(); };

/* ---- Ghi âm ---- */
let rec = null, aud = null;
const sndOf = (c, k) => c?.snd && (c.snk || 'f') === k && /^data:audio\//.test(c.snd) ? c.snd : '';
const hush = () => { aud?.pause(); aud = null; if (canSay) speechSynthesis.cancel(); };
const playSnd = s => { hush(); aud = new Audio(s); aud.play().catch(() => toast('Không phát được bản ghi âm này.', null, true)); };
const recUI = (c, k) => sndOf(c, k) ? `<button type="button" class="link" data-act="recPlay">${icon('sound')}Nghe bản ghi âm</button><button type="button" class="link" data-act="recDel">Bỏ</button>` : '';
const recStop = () => { if (rec) { clearTimeout(rec.t); if (rec.m.state !== 'inactive') rec.m.stop(); } };
A.edRec = async el => {
  if (rec) return recStop(); const c = rowCard(el), li = el.closest('li'); let st;
  try { st = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { return toast('Chưa dùng được micro. Cho phép micro khi trình duyệt hỏi, rồi bấm lại.', null, true); }
  if (!el.isConnected || rec) return st.getTracks().forEach(t => t.stop());
  const m = new MediaRecorder(st, { audioBitsPerSecond: 24000 }), buf = []; rec = { m, t: setTimeout(recStop, 10000) }; el.classList.add('rec'); el.setAttribute('aria-label', 'Dừng ghi âm'); toast('Đang ghi âm, tối đa 10 giây. Bấm micro lần nữa để dừng.');
  m.ondataavailable = e => e.data.size && buf.push(e.data);
  m.onstop = () => { rec = null; for (const x of $$('.toast')) if (x.textContent.includes('Đang ghi âm')) x.hidden = true; st.getTracks().forEach(t => t.stop()); el.classList.remove('rec'); el.setAttribute('aria-label', 'Ghi âm mặt trước'); const f = new FileReader(); f.onload = () => { c.snd = String(f.result); c.snk = 'f'; save(); const x = $('.esnd', li); if (x) x.innerHTML = recUI(c, 'f'); }; if (buf.length) f.readAsDataURL(new Blob(buf, { type: (m.mimeType || 'audio/webm').split(';')[0] })); };
  m.start();
};
A.recPlay = el => { const c = rowCard(el); playSnd(c.snd); }; A.recDel = el => { const c = rowCard(el); delete c.snd; delete c.snk; save(); el.parentElement.innerHTML = ''; };
