/* ===== Thẻ ghi nhớ: lật thẻ, học, kiểm tra, ghép thẻ, bắn mực, ôn giãn cách ===== */
const LV = ['Chưa học', 'Đang học', 'Đã biết', 'Thành thạo'];
const LANG = { auto: 'Tự nhận', 'en-US': 'Tiếng Anh', 'vi-VN': 'Tiếng Việt', 'ja-JP': 'Tiếng Nhật', 'ko-KR': 'Tiếng Hàn', 'zh-CN': 'Tiếng Trung', 'fr-FR': 'Tiếng Pháp', 'de-DE': 'Tiếng Đức' };
const lvOf = c => c.lv ?? (c.iv >= 21 ? 3 : c.reps > 0 ? 2 : 0);
const deckOf = id => id === 'all' ? { id: 'all', name: 'Tất cả thẻ' } : String(id).startsWith('f-') ? (f => f && { id, name: f.name, sid: f.sid, fold: true })(fold(id.slice(2))) : S.decks.find(d => d.id === id);
const cardsOf = id => { const s = new Set(scopeDecks(id).map(d => d.id)); return S.cards.filter(c => s.has(c.did) && whole(c)); }; // chỉ thẻ đủ hai mặt mới đem ra học
const dueOf = id => cardsOf(id).filter(c => c.due <= iso());
const card = id => S.cards.find(c => c.id === id);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const brief = s => String(s).trim().split(/\n\s*\n/)[0]; // câu hỏi chỉ dùng đoạn đầu để câu ví dụ không làm lộ đáp án
const bare = s => brief(s).replace(/<\/?(?:u|mark)>/g, '').replace(/[*_`#~]/g, '').replace(/^\s*\((?:[a-z]{1,5}\.?\s?){1,3}\)\s*/i, '').replace(/\s\/[^/]+\/(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim();
const typeable = s => { const b = brief(s), t = bare(s); return !!t && !/[$\\]/.test(b) && t.length <= 60; };
const cardImg = c => diaPic(c) || (/^data:image\//.test(c?.img || '') ? `<img src="${h(c.img)}" alt="">` : '');
const sideHTML = (c, k, full) => `<div class="md">${md(full ? c[k] : brief(c[k]))}</div>${k === 'b' ? cardImg(c) : ''}`;

/* Kết quả của mọi kiểu học đổ về đây */
function hit(c, ok) {
  const l = lvOf(c); if (ok) { c.r = (c.r || 0) + 1; c.lv = Math.min(3, Math.max(l, 1) + 1); } else { c.w = (c.w || 0) + 1; c.lv = 1; c.due = iso(); }
  c.last = iso(); mark('c');
}
const counts = l => LV.map((_, i) => l.filter(c => lvOf(c) === i).length);
function progBar(l, did, f) {
  const n = counts(l), t = l.length || 1;
  return `<div class="prog"><div class="pbar" role="img" aria-label="${LV.map((x, i) => `${x}: ${n[i]}`).join(', ')}">${[3, 2, 1, 0].map(i => n[i] ? `<i class="l${i}" style="flex:${n[i]}" data-tip="${LV[i]}: ${n[i]} thẻ, ${Math.round(n[i] / t * 100)}%"></i>` : '').join('')}</div><div class="pleg">${[3, 2, 1, 0].map(i => { const s = `<i class="l${i}"></i><b>${n[i]}</b> ${LV[i]}`; return did ? `<button data-act="cfil" data-f="${i}" aria-pressed="${f === String(i)}">${s}</button>` : `<span>${s}</span>`; }).join('')}</div></div>`;
}
/* So đáp án gõ tay */
const tidy = s => bare(s).normalize('NFC').toLowerCase().replace(/[.!?"'“”‘’()]/g, '').replace(/^(to|a|an|the)\s+/, '').replace(/\s+/g, ' ').trim();
function lev(a, b) { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = q; } return p[b.length]; }
function same(typed, ans, strict) {
  const t = tidy(typed), full = tidy(ans); if (!t) return false; if (t === full) return true; if (strict) return false;
  return [full, ...bare(ans).split(/[;,/]|\s+hoặc\s+/).map(tidy)].filter(Boolean).some(x => x === t || (!/\d/.test(x) && (plain(x) === plain(t) || lev(x, t) <= (x.length >= 10 ? 2 : x.length >= 5 ? 1 : 0))));
}
/* Đọc thành tiếng */
const canSay = 'speechSynthesis' in window;
function say(text, lang) {
  if (!canSay) return; const t = bare(text).replace(/\$[^$]*\$/g, ' ').trim(); if (!t) return; speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t); u.lang = lang && lang !== 'auto' ? lang : /[\u3040-\u30ff]/.test(t) ? 'ja-JP' : /[\uac00-\ud7af]/.test(t) ? 'ko-KR' : /[\u4e00-\u9fff]/.test(t) ? 'zh-CN' : /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(t) ? 'vi-VN' : 'en-US'; u.rate = .92;
  const v = speechSynthesis.getVoices().find(x => x.lang.replace('_', '-').startsWith(u.lang.slice(0, 2))); if (v) u.voice = v; speechSynthesis.speak(u);
}
const sayCard = (c, k) => sndOf(c, k) ? playSnd(c.snd) : say(c[k], deckOf(c.did)?.[k === 'f' ? 'lf' : 'lb']);
const sayBtn = (c, k) => sndOf(c, k) || canSay && bare(c[k]).replace(/\$[^$]*\$/g, '').trim() ? `<button class="icon" type="button" data-act="say" data-id="${c.id}" data-k="${k}" aria-label="Đọc to">${icon('sound')}</button>` : '';
A.say = el => sayCard(card(el.dataset.id), el.dataset.k);
const starBtn = c => `<button class="icon star" type="button" data-act="star" data-id="${c.id}" aria-pressed="${!!c.star}" aria-label="Gắn sao">${icon('star')}</button>`;
A.star = el => { const c = card(el.dataset.id); c.star = !c.star; save(); $$(`.star[data-id="${c.id}"]`).forEach(b => b.setAttribute('aria-pressed', c.star)); };

/* ---- Màn hình chính ---- */
const CMODES = [['lat', 'cards', 'Lật thẻ', 'Phân loại đã biết, đang học'], ['hoc', 'brain', 'Học', 'Hỏi dần từ dễ tới gõ đáp án'], ['kt', 'test', 'Kiểm tra', 'Chọn số câu, thời gian, dạng câu'], ['ghep', 'grid', 'Ghép thẻ', 'Đua với đồng hồ'], ['ban', 'target', 'Bắn mực', '60 giây chọn đúng đáp án'], ['on', 'repeat', 'Ôn giãn cách', 'Đúng lúc sắp quên']];
let rv = null, ss = null; // ss: phiên học đang mở
const modeRow = id => `<div class="cmodes ${deckOf(id)?.dia ? 'c7' : ''}">${[...(deckOf(id)?.dia ? [['so', 'pin', 'Sơ đồ', 'Bấm đúng chỗ trên hình']] : []), ...CMODES].map(([m, ic, t, d]) => `<button ${m === 'kt' ? `data-act="testForm"` : m === 'on' ? `data-act="review"` : `data-act="cmode" data-m="${m}"`} data-id="${id}">${icon(ic)}<b>${t}</b><small>${m === 'on' ? `${dueOf(id).length} thẻ đến hạn` : d}</small></button>`).join('')}</div>`;
const pending = () => S.test ? `<div class="sample">Bài kiểm tra "${h(S.test.name)}" đang làm dở. <a class="link" href="#/the/kiemtra">Làm tiếp</a></div>` : '';
V.the = (id, m) => {
  if (id === 'kiemtra') return testView(); if (id === 'ketqua') return resultView(m);
  if (m === 'sua' && S.decks.some(d => d.id === id)) return editView(id);
  if (id && !deckOf(id)) return empty('Không tìm thấy bộ thẻ này', 'Có thể bộ thẻ đã bị xoá.', '<a class="btn" href="#/the">Về danh sách</a>');
  const fd = deckOf(id)?.fold; if (m === 'on' && rv) return review();
  if (START[m]) { const key = id + '/' + m; if (ss?.key !== key) { ss = START[m](id); if (ss) ss.key = key; } return ss ? VIEW[m]() : tooFew(id, m); }
  return id && !fd ? deckView(id) : deckList();
};
const tooFew = (id, m) => empty('Chưa đủ thẻ', m === 'lat' ? 'Không có thẻ nào khớp lựa chọn này.' : 'Cần ít nhất 2 thẻ có đáp án khác nhau.', `<a class="btn" href="#/the/${id}">Về bộ thẻ</a>`);
A.cmode = el => { ss = null; go(`the/${el.dataset.id}/${el.dataset.m}`); };
const back = () => `<a class="link" href="#/the/${ss.id}">${icon('left')}${h(deckOf(ss.id)?.name || 'Bộ thẻ')}</a>`;

const testsOf = id => S.tests.filter(t => t.dids.includes(id)), lastTest = id => testsOf(id).at(-1);

/* ---- Trang một bộ thẻ ---- */
function deckView(id) {
  const d = deckOf(id), all = cardsOf(id), ts = testsOf(id).slice(-10), b = S.best[id] || {}; if (ui.cfd !== id) { ui.cfd = id; ui.cf = ''; ui.cq = ''; } ui.pick = null;
  return pending() + (id === 'all' ? '' : crumbs(d.fid)) + head(id === 'all' ? h(d.name) : titleOf(id, d.name), id === 'all' ? '<a class="btn" href="#/the">Tất cả bộ thẻ</a>' : `<a class="btn" href="#/the/${id}/sua">${icon('edit')}Sửa bộ thẻ</a><button class="btn pri" data-act="cardNew" data-id="${id}">${icon('plus')}Thêm thẻ</button><button class="icon out" data-act="menu" data-id="${id}" aria-label="Thêm lựa chọn: đổi tên, chuyển, nhân bản, in, xuất, xoá">${icon('more')}</button>`, `${id === 'all' ? '' : tagBtn(d) + ' '}${all.length} thẻ${b.match ? `. Ghép nhanh nhất ${vn(b.match)} giây` : ''}${b.blast ? `. Bắn mực cao nhất ${b.blast} điểm` : ''}`) +
    (d.desc ? `<p class="dsc">${h(d.desc)}</p>` : '') + (id !== 'all' && rawOf(id).length > all.length ? `<div class="sample">${rawOf(id).length - all.length} thẻ đang thiếu một mặt nên chưa đưa vào học. <a class="link" href="#/the/${id}/sua">Điền nốt</a></div>` : '') +
    (all.length ? modeRow(id) + `<div class="cols even deckc">${peek(id)}<div class="sec2"><section><h2>Tiến độ</h2>${planLine(d, all)}${progBar(all, id, ui.cf)}<div class="row"><button class="btn sm" data-act="oral" data-id="${id}">Gia sư hỏi miệng</button><button class="btn sm" data-act="deckQuiz" data-id="${id}">AI ra đề vận dụng</button><button class="btn sm" data-act="resetLv" data-id="${id}">Học lại từ đầu</button></div></section>
    <section><h2>Kết quả kiểm tra</h2>${ts.length ? `<div class="tbars">${ts.map(t => `<a href="#/the/ketqua/${t.id}" data-tip="${dmy(iso(new Date(t.at)))}: đúng ${t.right}/${t.n}, ${mmss(t.spent)}" aria-label="Bài ngày ${dmy(iso(new Date(t.at)))}, ${t.pct}%"><small>${t.pct}%</small><i style="height:${Math.max(3, t.pct)}%"></i></a>`).join('')}</div>` : '<p class="muted">Chưa làm bài nào. Mỗi lần kiểm tra sẽ thành một cột ở đây để thấy mình tiến bộ.</p>'}</section></div></div>
    <div class="row"><h2 class="grow">Các thẻ</h2><input type="search" id="cq" data-in="cq" value="${h(ui.cq)}" aria-label="Tìm thẻ" placeholder="Tìm trong bộ thẻ" style="width:220px"><select data-in="csort" id="csort" aria-label="Sắp xếp">${[['', 'Thứ tự gốc'], ['az', 'Theo chữ cái'], ['lv', 'Yếu nhất trước']].map(([k, x]) => `<option value="${k}" ${k === (ui.cs || '') ? 'selected' : ''}>${x}</option>`).join('')}</select></div><div class="tabs wrap" role="group">${[['', 'Tất cả'], ['star', 'Gắn sao'], ['miss', 'Hay sai'], ...LV.map((x, i) => [String(i), x])].map(([k, x]) => `<button data-act="cfil" data-f="${k}" aria-pressed="${ui.cf === k}">${x}</button>`).join('')}</div><ul class="clist2" id="cl">${cardRows(id)}</ul>` : empty('Bộ thẻ trống', 'Thêm thẻ để bắt đầu học.', `<div class="row"><a class="btn pri" href="#/the/${id}/sua">Soạn thẻ</a><button class="btn" data-act="deckAdd" data-id="${id}">Nhập hàng loạt</button></div>`));
}
function cardRows(id) {
  const q = plain(ui.cq); let l = cardsOf(id).filter(c => (!q || plain(c.f + ' ' + c.b).includes(q)) && (ui.cf === '' || (ui.cf === 'star' ? c.star : ui.cf === 'miss' ? c.w > 0 : lvOf(c) === +ui.cf))); if (ui.cf === 'miss') l = l.sort((a, b) => b.w - a.w);
  if (ui.cs === 'az') l = l.sort((a, b) => bare(a.f).localeCompare(bare(b.f), LOC, { numeric: true })); if (ui.cs === 'lv') l = l.sort((a, b) => lvOf(a) - lvOf(b) || (b.w || 0) - (a.w || 0));
  return l.slice(0, 200).map(c => `<li><div>${sideHTML(c, 'f', 1)}</div><div>${sideHTML(c, 'b', 1)}</div><p class="cst"><span><i class="l${lvOf(c)}"></i>${LV[lvOf(c)]}</span><small>${c.r || c.w ? `Đúng ${c.r || 0}, sai ${c.w || 0}. ` : ''}${c.due <= iso() ? 'Đến hạn ôn' : 'Ôn lại ' + when(c.due).toLowerCase()}</small></p><div class="cb">${starBtn(c)}${sayBtn(c, 'f')}<button class="icon" data-act="cardEdit" data-id="${c.id}" aria-label="Sửa thẻ">${icon('edit')}</button><button class="icon" data-act="cardDel" data-id="${c.id}" aria-label="Xoá thẻ">${icon('trash')}</button></div></li>`).join('') + (l.length > 200 ? `<li><p class="muted">Đang hiện 200 trên ${l.length} thẻ. Dùng ô tìm để thu hẹp.</p></li>` : '') || '<li><p class="muted">Không có thẻ nào khớp.</p></li>';
}
I.cq = v => { ui.cq = v; $('#cl').innerHTML = cardRows(route[1]); };
A.cfil = el => { ui.cf = ui.cf === el.dataset.f ? '' : el.dataset.f; const y = scrollY; render(); scrollTo(0, y); };
A.cardDel = el => removeWithUndo('cards', el.dataset.id, 'Đã xoá thẻ.');
A.resetLv = el => ask('Học lại từ đầu?', 'Tất cả thẻ trong bộ về "Chưa học", số lần đúng sai về 0. Kết quả kiểm tra cũ và lịch ôn giãn cách vẫn giữ.', 'Đặt lại tiến độ', () => { cardsOf(el.dataset.id).forEach(c => { c.lv = 0; c.r = c.w = 0; }); ss = null; save(); render(); });
const deckText = id => cardsOf(id).slice(0, 200).map(c => `- ${brief(c.f)}: ${brief(c.b)}`).join('\n');
A.oral = el => { if (needAI()) askTutor(`Kiểm tra miệng tôi bộ thẻ "${deckOf(el.dataset.id).name}", hỏi từng câu một, ưu tiên thẻ khó:\n${deckText(el.dataset.id)}`, 'hoi'); };
A.deckQuiz = el => needAI() && A.genForm({ dataset: { sid: deckOf(el.dataset.id).sid || '', src: deckText(el.dataset.id) } });

/* ---- Thêm, sửa, nhập, xuất, gộp ---- */
const deckIn = v => `<label>Bộ thẻ<input name="deck" id="c-d" list="c-dl" data-in="cdn" value="${h(v || '')}" required placeholder="Từ vựng Unit 5"></label><datalist id="c-dl">${S.decks.map(d => `<option value="${h(d.name)}">`).join('')}</datalist>`;
const homeSel = d => { const fid = d ? d.fid : curFold(), sid = d ? d.sid : fold(fid)?.sid || (ui.dsub === '0' ? '' : ui.dsub); return `<div class="two"><label>Nhãn môn<select name="sid" id="c-s">${subOpts(sid, 'Không nhãn')}</select></label><label>Thư mục<select name="fid" id="c-f">${foldOpts(fid)}</select></label></div>`; };
I.cdn = v => { const d = S.decks.find(x => plain(x.name) === plain(v)); if (d) { $('#c-s').value = sub(d.sid)?.id || ''; $('#c-f').value = fold(d.fid)?.id || ''; } }; // gõ tên bộ có sẵn thì hiện đúng nhãn và thư mục của nó
const place = (did, d) => Object.assign(deckOf(did), { sid: d.get('sid') || null, fid: d.get('fid') || null });
A.deckAdd = el => { const d = S.decks.find(x => x.id === el.dataset.id); modal('Thêm thẻ', `<form data-form="cards">${deckIn(d?.name)}${homeSel(d)}<label>Mỗi dòng một thẻ. Dán thẳng từ Excel, Google Sheets hoặc nơi khác cũng được<textarea name="t" id="c-t" rows="9" required placeholder="resilient | kiên cường, mau hồi phục&#10;$(\\sin x)'$ | $\\cos x$"></textarea></label><label>Hai mặt cách nhau bằng<select name="sep" id="c-sep"><option value="auto">Dấu | hoặc Tab</option><option value=" - ">Dấu gạch ( - )</option><option value=":">Dấu hai chấm</option><option value=",">Dấu phẩy</option></select></label><div class="row end"><button class="btn pri">Thêm thẻ</button></div></form>`, true); };
F.cards = d => { const s = d.get('sep'), c = addCards(d.get('deck'), d.get('sid') || null, d.get('t').split('\n').map(l => { const m = s === 'auto' ? l.match(/\s*\|\s*|\t/) : l.includes(s) ? { index: l.indexOf(s), 0: s } : null; return m ? [l.slice(0, m.index), l.slice(m.index + m[0].length)] : []; })); if (!c.length) return toast('Chưa có dòng nào đúng dạng. Kiểm tra dấu ngăn cách hai mặt.', null, true); place(c[0].did, d); save(); closeModal(); go('the/' + c[0].did); toast(`Đã thêm ${c.length} thẻ.`); };
let cimg = null;
A.cardEdit = el => { const c = card(el.dataset.id); cimg = c.img || ''; modal('Sửa thẻ', `<form data-form="card1"><input type="hidden" name="id" value="${c.id}"><label>Mặt trước<textarea name="f" id="c1-f" rows="3" required>${h(c.f)}</textarea></label><label>Mặt sau<textarea name="b" id="c1-b" rows="5" required>${h(c.b)}</textarea></label><div class="row"><span id="cimg">${cardImg({ img: cimg })}</span><label class="btn sm file">${icon('clip')}Ảnh mặt sau<input type="file" id="cimgf" accept="image/*"></label><button type="button" class="link" data-act="imgDel">Bỏ ảnh</button></div><div class="row end"><button class="btn pri">Lưu</button></div></form>`, true); };
A.imgDel = () => { cimg = ''; $('#cimg').innerHTML = ''; };
async function shrink(f, max = 420) { const bm = await createImageBitmap(f), k = Math.min(1, max / Math.max(bm.width, bm.height)), c = document.createElement('canvas'); c.width = Math.max(1, bm.width * k); c.height = Math.max(1, bm.height * k); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(bm, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .8); }
async function cardImage(f) { try { cimg = await shrink(f); $('#cimg').innerHTML = cardImg({ img: cimg }); } catch { toast('Không đọc được ảnh này.', null, true); } }
F.card1 = d => { const c = card(d.get('id')); c.f = d.get('f').trim() || c.f; c.b = d.get('b').trim() || c.b; if (cimg) c.img = cimg; else delete c.img; save(); closeModal(); const y = scrollY; render(); scrollTo(0, y); };
A.deckDel = el => { const d = deckOf(el.dataset.id); ask('Xoá bộ thẻ?', `"${d.name}" và ${cardsOf(d.id).length} thẻ trong đó sẽ mất, không khôi phục được.`, 'Xoá bộ thẻ', () => { S.cards = S.cards.filter(c => c.did !== d.id); S.decks = S.decks.filter(x => x !== d); save(); go('the'); }); };
A.deckExp = el => { const one = s => s.replace(/\s*\n+\s*/g, ' ').replace(/\t/g, ' '), t = cardsOf(el.dataset.id).map(c => one(c.f) + '\t' + one(c.b)).join('\n'); modal('Xuất bộ thẻ', `<p>Mỗi dòng một thẻ, hai mặt cách nhau bằng Tab. Dán được vào Excel hoặc gửi cho bạn bè nhập lại.</p><textarea id="exp" rows="10" readonly aria-label="Nội dung xuất">${h(t)}</textarea><div class="row end"><button class="btn pri" data-act="expCopy">Chép</button></div>`, true); };
A.expCopy = async () => { const t = $('#exp'); t.select(); try { await navigator.clipboard.writeText(t.value); toast('Đã chép.'); } catch { toast('Nhấn Ctrl+C để chép phần đang chọn.'); } };
const freeName = n => { let x = n, i = 2; while (S.decks.some(d => plain(d.name) === plain(x))) x = `${n} (${i++})`; return x; };
function copyDecks(ids, name) { const d = { ...(ids.length === 1 ? deckOf(ids[0]) : { sid: deckOf(ids[0]).sid, fid: curFold() || deckOf(ids[0]).fid }), id: uid(), name: freeName(name) }; const src = ids.map(deckOf).find(x => x.dia); if (src) d.dia = src.dia; S.decks.push(d); S.cards.push(...ids.flatMap(cardsOf).map(c => ({ id: uid(), did: d.id, f: c.f, b: c.b, ...(c.img ? { img: c.img } : {}), ...(c.snd ? { snd: c.snd, snk: c.snk } : {}), ...(c.pt && c.did === src?.id ? { pt: c.pt, pn: c.pn } : {}), ef: 2.5, iv: 0, reps: 0, due: iso() }))); save(); closeModal(); go('the/' + d.id); toast(`Đã tạo "${d.name}".`); }
A.deckDup = el => copyDecks([el.dataset.id], deckOf(el.dataset.id).name + ' bản sao');
A.deckFlip = el => { if (deckOf(el.dataset.id).dia) return toast('Bộ thẻ sơ đồ không đổi mặt được. Khi học, chọn "Trả lời bằng mặt sau" để hỏi ngược lại.'); rawOf(el.dataset.id).forEach(c => { [c.f, c.b] = [c.b, c.f]; if (c.snd) c.snk = other(c.snk || 'f'); }); const d = deckOf(el.dataset.id);[d.lf, d.lb] = [d.lb, d.lf]; save(); closeModal(); stay(); toast('Đã đổi hai mặt của cả bộ.'); };
const deckPick = sel => { // chia theo thư mục, bấm tên thư mục để chọn cả nhóm
  const g = new Map(); [...S.decks].sort((a, b) => pathText(a.fid).localeCompare(pathText(b.fid), LOC, { numeric: true }) || byName(a, b)).forEach(d => { const k = pathText(d.fid); g.set(k, [...(g.get(k) || []), d]); });
  return `<div class="pgs">${[...g].map(([k, l]) => `<div class="pg">${k ? `<button type="button" class="link" data-act="pickGroup">${icon('folder')}${h(k)}</button>` : ''}<div class="picks">${l.map(d => `<label class="pick"><input type="checkbox" name="d" value="${d.id}" ${sel(d) ? 'checked' : ''}><span><i class="dot" style="${hue(d.sid)}"></i>${h(d.name)} (${cardsOf(d.id).length})</span></label>`).join('')}</div></div>`).join('')}</div>`;
};
A.pickGroup = el => { const l = $$('input', el.parentElement), on = !l.every(x => x.checked); l.forEach(x => { x.checked = on; }); l[0].dispatchEvent(new Event('change', { bubbles: true })); };
A.merge = () => modal('Gộp bộ thẻ', `<form data-form="merge"><p>Tạo một bộ mới chứa thẻ của các bộ được chọn. Bộ cũ giữ nguyên.</p>${deckPick(() => false)}<label>Tên bộ mới<input name="name" id="mg-n" required maxlength="80"></label><div class="row end"><button class="btn pri">Gộp</button></div></form>`, true);
F.merge = d => { const l = d.getAll('d'); if (l.length < 2) return toast('Chọn ít nhất 2 bộ thẻ.', null, true); copyDecks(l, d.get('name').trim()); };
A.cardAI = () => { ui.af = []; needAI() && modal('AI tạo thẻ', `<form data-form="cardAI">${deckIn()}${homeSel()}<label>Chủ đề, hoặc dán nội dung bài học<textarea name="t" id="c-t" rows="6"></textarea></label><div class="row"><label class="btn file">${icon('clip')}Ảnh, PDF, văn bản<input type="file" id="afile" multiple accept="image/*,.pdf,.txt,.md"></label><span id="afn" class="muted">Chụp trang vở, đề cương hay slide đều được</span></div><label>Số thẻ<input type="number" name="n" id="c-n" value="15" min="3" max="60"></label><fieldset><legend>Làm thêm từ tài liệu này</legend>${ck('tom', 'Bản tóm tắt, lưu vào Ghi chú')}${ck('de', 'Đề luyện tập 10 câu, đưa vào Bài tập')}</fieldset><div class="row end"><button class="btn pri">Tạo thẻ</button></div></form>`, true); };
F.cardAI = async d => {
  const t = d.get('t').trim(), files = ui.af || [], name = d.get('deck').trim(), sid = d.get('sid') || null; if (!t && !files.length) return toast('Gõ chủ đề, dán nội dung hoặc chọn tệp trước.', null, true);
  if (d.get('de')) newWork({ sid, title: 'Luyện tập: ' + name, files, req: { auto: false, count: 10, types: ['mcq', 'short'], note: 'Chỉ hỏi nội dung có trong tài liệu hoặc chủ đề này.', src: t, timed: false } });
  if (d.get('tom')) callAI({ system: persona() + '\n\nViết bản tóm tắt để ôn tập từ tài liệu người học đưa: tiêu đề nhỏ, gạch đầu dòng, công thức LaTeX trong $...$, cuối cùng là mục "Dễ nhầm". Chỉ dùng nội dung trong tài liệu. Trả về Markdown, không chào hỏi.', messages: [{ role: 'user', text: `Tóm tắt "${name}":\n${t}`, files }] }).then(x => { S.notes.push({ id: uid(), title: 'Tóm tắt: ' + name, sid, at: Date.now(), body: x.trim() }); save(); toast(`Đã lưu "Tóm tắt: ${name}" vào Ghi chú.`, { label: 'Mở', fn: () => { ui.note = S.notes.at(-1).id; go('ghichu'); } }); }).catch(e => toast('Chưa tóm tắt được: ' + e.message, null, true));
  return makeCards(t, name, sid, +d.get('n') || 15, d, files);
};
const cardsFrom = (text, name, sid) => needAI() && makeCards(text, name, sid || null, 12);
async function makeCards(text, deck, sid, n, at, files = []) {
  wait('AI đang tạo thẻ');
  try {
    const j = await askJSON({ system: persona() + `\n\nNhiệm vụ: soạn thẻ ghi nhớ. Mỗi thẻ một ý duy nhất; "truoc" là câu hỏi hoặc từ, "sau" là đáp án ngắn (từ vựng thì kèm từ loại, phiên âm và một câu ví dụ). Không hỏi có/không. Không trùng ý.` + ctxBlock(), messages: [{ role: 'user', text: `Soạn tối đa ${n} thẻ cho nội dung ${files.length ? 'trong tệp đính kèm' : 'sau'} (môn ${sname(sid)}):\n"""\n${text}\n"""`, files }], schema: obj({ the: arr(obj({ truoc: str, sau: str })) }) }, x => { if (!x?.the?.length) throw new AIError('AI không soạn được thẻ.', { retry: true }); return x; });
    const c = addCards(deck, sid, j.the.map(x => [x.truoc, x.sau])), ids = c.map(x => x.id); if (at && c.length) place(c[0].did, at); save(); closeModal(); if (route[0] === 'the') render(); side();
    toast(`Đã tạo ${c.length} thẻ trong "${deck}".`, { label: 'Hoàn tác', fn: () => { S.cards = S.cards.filter(x => !ids.includes(x.id)); save(); render(); } });
  } catch (e) { closeModal(); toast(e.message, null, true); }
}

/* ---- Tạo câu hỏi, dùng chung cho Học, Kiểm tra, Bắn mực ---- */
/* side: mặt dùng làm ĐÁP ÁN ('f' hoặc 'b') */
const other = k => k === 'f' ? 'b' : 'f', pickSide = s => s === 'x' ? (Math.random() < .5 ? 'f' : 'b') : s;
function wrongs(c, side, pool, n) { // không lấy thẻ trùng đáp án hoặc trùng câu hỏi, ưu tiên cùng bộ
  const seen = new Set([plain(brief(c[side]))]), qn = plain(brief(c[other(side)]));
  return shuffle(pool).sort((a, b) => (a.did !== c.did) - (b.did !== c.did)).filter(x => { const k = plain(brief(x[side])); return plain(brief(x[other(side)])) !== qn && !seen.has(k) && seen.add(k); }).slice(0, n).map(x => x.id);
}
const mkMcq = (c, side, pool, n = 3) => { const w = wrongs(c, side, pool, n); return w.length ? { k: 'mcq', c: c.id, side, o: shuffle([c.id, ...w]) } : null; };
const START = {}, VIEW = {};

/* ---- Lật thẻ ---- */
START.lat = id => { const o = S.settings.flash, l = cardsOf(id).filter(c => !o.star || c.star); return l.length || o.star ? { m: 'lat', id, l: (o.shuf ? shuffle(l) : l).map(c => c.id), i: 0, turn: false, yes: [], no: [], hist: [], hint: false } : null; };
VIEW.lat = () => {
  const o = S.settings.flash; ss.l = ss.l.filter(card); const n = ss.l.length, c = card(ss.l[ss.i]), T = (k, t) => `<button class="btn sm" data-act="fopt" data-k="${k}" aria-pressed="${!!o[k]}">${t}</button>`;
  const bar1 = `<div class="row fopts">${T('track', 'Theo dõi tiến độ')}${T('shuf', 'Trộn thẻ')}${T('star', 'Chỉ thẻ gắn sao')}${T('flip', 'Hiện mặt sau trước')}${canSay ? T('say', 'Tự đọc') : ''}<button class="btn sm" data-act="auto" aria-pressed="${!!ss.auto}">${icon(ss.auto ? 'pause' : 'play')}Tự chạy</button><button class="btn sm" data-act="full">${icon('full')}Toàn màn hình</button></div>`;
  if (!n) return `<div class="rv wide"><div class="row">${back()}</div>${empty('Chưa có thẻ nào gắn sao', 'Bấm ngôi sao trên thẻ để đánh dấu thẻ cần chú ý.', '')}${bar1}</div>`;
  if (!c) return `<div class="rv wide"><div class="row">${back()}</div><h1>${o.track ? (ss.no.length ? `Đã biết ${ss.yes.length} trên ${n} thẻ` : 'Biết hết cả bộ rồi') : 'Hết bộ thẻ'}</h1>${o.track ? `<div class="pbar big">${ss.yes.length ? `<i class="ok" style="flex:${ss.yes.length}"></i>` : ''}${ss.no.length ? `<i class="no" style="flex:${ss.no.length}"></i>` : ''}</div><p>${ss.yes.length} đã biết, ${ss.no.length} đang học</p>` : ''}<div class="row">${ss.no.length ? `<button class="btn pri" data-act="fNo">Ôn tiếp ${ss.no.length} thẻ đang học</button>` : ''}<button class="btn ${ss.no.length ? '' : 'pri'}" data-act="testForm" data-id="${ss.id}">Làm bài kiểm tra</button><button class="btn" data-act="cmode" data-m="lat" data-id="${ss.id}">Lật lại từ đầu</button></div></div>`;
  const k = (o.flip ? !ss.turn : ss.turn) ? 'b' : 'f', a = bare(c[ss.turn ? k : other(k)]);
  return `<div class="rv wide"><div class="row">${back()}${o.track ? `<span class="tally"><span class="err">${icon('x')}${ss.no.length} đang học</span><b>${ss.i + 1}/${n}</b><span class="okk">${ss.yes.length} đã biết${icon('tick')}</span></span>` : `<b>${ss.i + 1}/${n}</b>`}</div>${bar(ss.i / n * 100)}
  <div class="fcw"><button class="card fc ${ss.anim || ''}" data-act="fturn" aria-label="Lật thẻ">${sideHTML(c, k, 1)}</button><div class="fct">${ss.turn || !typeable(c[other(k)]) ? '' : ss.hint ? `<span>Gợi ý: ${h(a.split(' ').map(w => w[0] + '·'.repeat(Math.max(0, w.length - 1))).join(' '))}</span>` : '<button class="link" data-act="fhint">Gợi ý</button>'}<span class="grow"></span>${sayBtn(c, k)}${starBtn(c)}<button class="icon" data-act="cardEdit" data-id="${c.id}" aria-label="Sửa thẻ">${icon('edit')}</button></div></div>
  <div class="fbtn">${o.track ? `<button class="btn no" data-act="fmark" data-v="0">${icon('x')}Đang học <kbd>←</kbd></button><button class="btn" data-act="fback" ${ss.i ? '' : 'disabled'}>${icon('undo')}Lùi lại</button><button class="btn yes" data-act="fmark" data-v="1">${icon('tick')}Đã biết <kbd>→</kbd></button>` : `<button class="btn" data-act="fback" ${ss.i ? '' : 'disabled'}>${icon('left')}Trước</button><button class="btn" data-act="fturn">Lật <kbd>Space</kbd></button><button class="btn" data-act="fnext">Sau${icon('right')}</button>`}</div>${bar1}<div class="row"><button class="link" data-act="cardAsk" data-id="${c.id}">Nhờ gia sư giải thích thẻ này</button></div></div>`;
};
const fdraw = (anim = '') => { ss.anim = anim; render(); ss.anim = ''; if (ss.m === 'lat' && S.settings.flash.say) { const c = card(ss.l[ss.i]), k = (S.settings.flash.flip ? !ss.turn : ss.turn) ? 'b' : 'f'; if (c) sayCard(c, k); } };
A.fturn = () => { ss.turn = !ss.turn; fdraw('turn'); }; A.fhint = () => { ss.hint = true; render(); };
A.fnext = () => { ss.i++; ss.turn = ss.hint = false; if (ss.i >= ss.l.length) stopAuto(); fdraw('nx'); };
A.fmark = el => { const c = card(ss.l[ss.i]), ok = !!+el.dataset.v; ss.hist.push([c.id, lvOf(c), c.r || 0, c.w || 0, c.due]); if (ok) { c.r = (c.r || 0) + 1; c.lv = Math.max(2, lvOf(c)); c.last = iso(); mark('c'); } else hit(c, false); (ok ? ss.yes : ss.no).push(c.id); save(); A.fnext(); };
A.fback = () => { if (!ss.i) return; ss.i--; ss.turn = ss.hint = false; const p = ss.hist.at(-1); if (S.settings.flash.track && p?.[0] === ss.l[ss.i]) { ss.hist.pop(); const c = card(p[0]); Object.assign(c, { lv: p[1], r: p[2], w: p[3], due: p[4] }); ss.yes = ss.yes.filter(x => x !== c.id); ss.no = ss.no.filter(x => x !== c.id); save(); } fdraw('nx'); };
A.fNo = () => { ss = { ...START.lat(ss.id), l: shuffle(ss.no), key: ss.key }; render(); };
A.fopt = el => { const o = S.settings.flash, k = el.dataset.k; o[k] = !o[k]; save(); if (['shuf', 'star', 'track'].includes(k)) { stopAuto(); const key = ss.key; ss = START.lat(ss.id); ss.key = key; } fdraw(); };
let autoT = 0; const stopAuto = () => { clearInterval(autoT); autoT = 0; if (ss) ss.auto = false; };
A.auto = () => { if (ss.auto) { stopAuto(); return render(); } ss.auto = true; autoT = setInterval(() => { if (!ss?.auto || route[2] !== 'lat') return stopAuto(); if ($('#dlg').open) return; ss.turn ? A.fnext() : A.fturn(); }, 3200); render(); };
A.full = () => document.fullscreenElement ? document.exitFullscreen() : $('#main').requestFullscreen?.().catch(() => toast('Trình duyệt không cho phóng toàn màn hình.'));
A.cardAsk = el => { const c = card(el.dataset.id); askTutor(`Giải thích giúp tôi thẻ này, cho ví dụ và mẹo nhớ:\n\n${c.f}\n\n${c.b}`); };

/* ---- Học: trắc nghiệm trước, gõ đáp án sau ---- */
START.hoc = id => { const s = { m: 'hoc', id, q: [], i: 0, round: 0, right: 0, seen: 0, res: null }; return newRound(s) === false ? null : s; };
function newRound(s) {
  const o = S.settings.learn, pool = cardsOf(s.id), l = pool.filter(c => (!o.star || c.star) && lvOf(c) < 3); s.i = 0; s.res = null; s.sum = false; s.round++; s.right = 0; s.q = [];
  if (new Set(pool.map(c => plain(brief(c.f)))).size < 2) return false;
  for (const c of [1, 2, 0].flatMap(v => shuffle(l.filter(c => lvOf(c) === v))).slice(0, 7)) { const side = pickSide(o.side), w = typeable(c[side]) && o.write && (lvOf(c) === 2 || !o.mcq), q = w ? { k: 'write', c: c.id, side } : mkMcq(c, side, pool) || (typeable(c[side]) ? { k: 'write', c: c.id, side } : null); if (q) s.q.push(q); }
}
VIEW.hoc = () => {
  const o = S.settings.learn, all = cardsOf(ss.id), n = counts(all), q = ss.q[ss.i], c = q && card(q.c), top = `<div class="row">${back()}<button class="btn sm" data-act="lset">Tuỳ chọn</button></div>${progBar(all)}`;
  if (!ss.q.length) return `<div class="rv wide">${top}<h1>${o.star ? 'Các thẻ gắn sao đã thành thạo' : 'Thành thạo cả bộ thẻ'}</h1><p>Làm bài kiểm tra để chắc chắn, hoặc để ôn giãn cách nhắc lại đúng lúc.</p><div class="row"><button class="btn pri" data-act="testForm" data-id="${ss.id}">Làm bài kiểm tra</button><button class="btn" data-act="resetLv" data-id="${ss.id}">Học lại từ đầu</button></div></div>`;
  if (!q) return `<div class="rv wide">${top}<h1>Xong lượt ${ss.round}: đúng ${ss.right}/${ss.q.length}</h1><p>Còn ${n[0] + n[1] + n[2]} thẻ chưa thành thạo.</p><ul class="rows">${ss.q.map(x => card(x.c) && `<li>${icon(x.ok ? 'tick' : 'x').replace('ic"', `ic ${x.ok ? 'okk' : 'err'}"`)}<span class="grow">${md(brief(card(x.c).f), true)}</span><small>${LV[lvOf(card(x.c))]}</small></li>`).join('')}</ul><button class="btn pri" data-act="lround">Học tiếp <kbd>Enter</kbd></button></div>`;
  if (!c) { ss.i++; return VIEW.hoc(); }
  const r = ss.res, ask1 = `<div class="lq">${q.k === 'write' ? '<small>Gõ đáp án</small>' : '<small>Chọn đáp án đúng</small>'}${sideHTML(c, other(q.side))}<div class="fct">${sayBtn(c, other(q.side))}<span class="grow"></span>${starBtn(c)}</div></div>`;
  return `<div class="rv wide">${top}<p class="muted">Lượt ${ss.round}, câu ${ss.i + 1}/${ss.q.length}</p>${ask1}
  ${q.k === 'mcq' ? `<div class="opts">${q.o.map((id, i) => card(id) ? `<button class="opt ${r ? (id === q.c ? 'right' : r.a === id ? 'wrong' : '') : ''}" data-act="lpick" data-c="${id}" ${r ? 'disabled' : ''}><b>${i + 1}</b><span>${md(brief(card(id)[q.side]), true)}${q.side === 'b' ? cardImg(card(id)) : ''}</span></button>` : '').join('')}</div>` : r ? `<p>Bạn gõ: <b>${h(r.a || '(bỏ qua)')}</b></p>` : `<form class="quick" data-form="lwrite"><input name="a" id="l-a" aria-label="Đáp án" placeholder="Gõ ${q.side === 'f' ? 'mặt trước' : 'mặt sau'} của thẻ" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn pri">Trả lời</button></form>`}
  ${r ? `<div class="fb ${r.ok ? 'ok' : 'no'}" role="status"><b>${r.ok ? 'Đúng rồi' : 'Chưa đúng'}</b>${r.ok && q.k === 'mcq' ? '' : `<div>Đáp án: ${sideHTML(c, q.side, 1)}</div>`}${r.vi ? `<p>AI: ${h(r.vi)}</p>` : ''}<div class="row">${!r.ok && q.k === 'write' && r.a ? '<button class="btn sm" data-act="lfix">Tính là đúng</button>' + (r.vi ? '' : '<button class="btn sm" data-act="lsmart">AI chấm theo nghĩa</button>') : ''}${r.ok ? '' : `<button class="btn sm" data-act="cardAsk" data-id="${c.id}">Nhờ gia sư giải thích</button>`}<button class="btn sm pri" data-act="lnext" id="ln">Tiếp <kbd>Enter</kbd></button></div></div>` : '<button class="link" data-act="lpick" data-c="">Tôi không biết</button>'}</div>`;
};
function lans(a, ok) { const q = ss.q[ss.i], c = card(q.c); ss.prev = { lv: lvOf(c), r: c.r || 0, w: c.w || 0, due: c.due }; hit(c, ok); q.ok = ok; if (ok) ss.right++; ss.res = { a, ok }; save(); if (S.settings.learn.say) sayCard(c, q.side); render(); $('#ln')?.focus(); }
A.lpick = el => { if (!ss.res) lans(el.dataset.c, el.dataset.c === ss.q[ss.i].c); };
F.lwrite = d => { const q = ss.q[ss.i], a = d.get('a').trim(); if (a) lans(a, same(a, card(q.c)[q.side], S.settings.learn.strict)); };
A.lfix = () => { const q = ss.q[ss.i], c = card(q.c); Object.assign(c, ss.prev); lans(ss.res.a, true); };
A.lnext = () => { ss.i++; ss.res = null; render(); scrollTo(0, 0); $('#l-a')?.focus(); }; A.lround = () => { newRound(ss); render(); $('#l-a')?.focus(); };
const sideSel = (v, id) => `<label>Trả lời bằng<select name="side" id="${id}">${[['f', 'Mặt trước (từ, thuật ngữ)'], ['b', 'Mặt sau (nghĩa, định nghĩa)'], ['x', 'Lẫn cả hai']].map(([k, t]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`, ck = (n, t, v) => `<label class="ckl"><input type="checkbox" name="${n}" ${v ? 'checked' : ''}> ${t}</label>`;
A.lset = () => { const o = S.settings.learn; modal('Tuỳ chọn khi học', `<form data-form="lset">${sideSel(o.side, 'ls-s')}<div>${ck('mcq', 'Câu trắc nghiệm', o.mcq)}${ck('write', 'Câu gõ đáp án', o.write)}${ck('star', 'Chỉ thẻ gắn sao', o.star)}${ck('strict', 'Phải gõ đúng hoàn toàn', o.strict)}${canSay ? ck('say', 'Đọc đáp án sau mỗi câu', o.say) : ''}</div><div class="row end"><button class="btn pri">Áp dụng</button></div></form>`); };
F.lset = d => { const o = S.settings.learn; o.side = d.get('side'); for (const k of ['mcq', 'write', 'star', 'strict', 'say']) o[k] = !!d.get(k); if (!o.mcq && !o.write) o.mcq = true; save(); closeModal(); ss.round--; newRound(ss); render(); };

/* ---- Kiểm tra ---- */
const TK = { mcq: 'Trắc nghiệm', tf: 'Đúng/Sai', match: 'Ghép cặp', write: 'Gõ đáp án' };
const poolOf = (ids, w) => S.cards.filter(c => ids.includes(c.did) && whole(c) && (w === 'star' ? c.star : w === 'weak' ? lvOf(c) < 2 : w === 'miss' ? c.w > 0 : true));
A.testForm = (el = { dataset: {} }) => {
  if (S.test) { modal('Đang có bài làm dở', `<p>"${h(S.test.name)}", ${S.test.n} câu. Bỏ bài đó thì không tính điểm.</p><div class="row end"><button class="btn red" data-act="testDrop" data-id="${el.dataset.id || ''}">Bỏ, tạo bài mới</button><a class="btn pri" href="#/the/kiemtra">Làm tiếp</a></div>`); return; }
  if (!S.cards.length) return toast('Chưa có thẻ nào để kiểm tra.'); const o = S.settings.test, id = el.dataset.id;
  modal('Tạo bài kiểm tra', `<form data-form="test"><fieldset><legend>Lấy thẻ từ</legend>${deckPick(d => scopeDecks(id).includes(d))}</fieldset><div class="two"><label>Loại thẻ<select name="which" id="t-w">${[['all', 'Tất cả thẻ'], ['weak', 'Chưa học và đang học'], ['miss', 'Từng trả lời sai'], ['star', 'Thẻ gắn sao']].map(([k, t]) => `<option value="${k}" ${k === o.which ? 'selected' : ''}>${t}</option>`).join('')}</select></label>${sideSel(o.side, 't-s')}</div>
  <div class="two"><label>Số câu <small id="t-max"></small><input type="number" name="n" id="t-n" min="1" value="${o.n}" required></label><label>Thời gian (phút, để trống: không giới hạn)<input type="number" name="limit" id="t-l" min="0.5" max="600" step="0.5" value="${o.limit || ''}" placeholder="Không giới hạn"></label></div><div class="row pre"><span class="muted">Chọn nhanh</span>${[5, 10, 15, 30, 45].map(x => `<button type="button" class="btn sm" data-act="tpre" data-v="${x}">${x} phút</button>`).join('')}</div>
  <fieldset><legend>Dạng câu hỏi</legend><div class="picks">${Object.entries(TK).map(([k, t]) => `<label class="pick"><input type="checkbox" name="types" value="${k}" ${o.types.includes(k) ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>${ck('strict', 'Câu gõ phải đúng hoàn toàn (không bỏ qua lỗi gõ nhỏ)', o.strict)}${ck('smart', 'Nhờ AI chấm lại câu gõ theo nghĩa sau khi nộp', o.smart)}<div class="row end"><button class="btn pri">Bắt đầu làm bài</button></div></form>`, true); $('#t-n').value = clamp(o.n, 1, tmax() || 1);
};
const tmax = () => { const f = $('[data-form=test]'); if (!f) return; const d = new FormData(f), n = poolOf(d.getAll('d'), d.get('which')).length; $('#t-max').textContent = `(tối đa ${n})`; return n; };
A.tpre = el => { $('#t-l').value = el.dataset.v; }; A.testDrop = el => { S.test = null; save(); A.testForm({ dataset: { id: el.dataset.id } }); };
F.test = d => { const types = d.getAll('types'), o = { which: d.get('which'), side: d.get('side'), n: Math.max(1, Math.round(+d.get('n')) || 20), limit: +d.get('limit') || 0, types, strict: !!d.get('strict'), smart: !!d.get('smart') }; if (!types.length) return toast('Chọn ít nhất một dạng câu hỏi.', null, true); const dids = d.getAll('d'), l = poolOf(dids, o.which); if (!l.length) return toast('Không có thẻ nào khớp lựa chọn này.', null, true); S.settings.test = o; startTest(shuffle(l).slice(0, o.n), dids, o); };
function startTest(l, dids, o) {
  const pool = S.cards.filter(c => dids.includes(c.did)), qs = [], T = o.types, take = T.map((_, i) => Math.floor(l.length / T.length) + (i < l.length % T.length ? 1 : 0)), rest = [];
  const one = c => { const s = pickSide(o.side); return mkMcq(c, s, pool) || (typeable(c[s]) ? { k: 'write', c: c.id, side: s } : { k: 'tf', c: c.id, side: s, sh: c.id }); }; let p = 0;
  T.forEach((k, i) => { let part = l.slice(p, p += take[i]);
    if (k === 'match') while (part.length) { const g = part.splice(0, part.length === 6 ? 3 : 5); if (g.length < 2) { rest.push(...g); break; } const s = pickSide(o.side); qs.push({ k, side: s, c: g.map(c => c.id), o: shuffle(g.map(c => c.id)), a: {} }); }
    else for (const c of part) { const s = pickSide(o.side), ow = other(s); let q = null; if (k === 'write') q = typeable(c[s]) ? { k, c: c.id, side: s } : o.side === 'x' && typeable(c[ow]) ? { k, c: c.id, side: ow } : null; if (k === 'mcq') q = mkMcq(c, s, pool); if (k === 'tf') { const w = Math.random() < .5 ? wrongs(c, s, pool, 3) : []; q = { k, c: c.id, side: s, sh: w.length ? shuffle(w)[0] : c.id }; } q ? qs.push(q) : rest.push(c); } });
  rest.forEach(c => qs.push(one(c))); const ord = Object.keys(TK); qs.sort((a, b) => ord.indexOf(a.k) - ord.indexOf(b.k));
  const names = dids.map(x => deckOf(x)?.name).filter(Boolean);
  // chép nội dung thẻ vào bài để sửa hay xoá thẻ sau này không làm hỏng bài
  const snap = {}; qs.forEach(q => [q.c, q.o, q.sh].flat().filter(Boolean).forEach(i => { const c = card(i); snap[i] = { f: brief(c.f), b: brief(c.b) }; }));
  S.test = { id: uid(), name: names.length === S.decks.length && names.length > 1 ? 'Tất cả bộ thẻ' : names.slice(0, 2).join(', ') + (names.length > 2 ? ` và ${names.length - 2} bộ khác` : ''), dids, qs, snap, n: l.length, start: Date.now(), limit: o.limit * 60, strict: o.strict, smart: o.smart }; save(); closeModal(); go('the/kiemtra');
}
const tside = (t, i, k) => `<div class="md">${md(t.snap[i][k])}</div>${k === 'b' ? cardImg(card(i)) : ''}`, tdone = t => sum(t.qs.map(q => q.k === 'match' ? Object.values(q.a).filter(Boolean).length : q.a != null && q.a !== '' ? 1 : 0));
const tclock = t => { const e = (Date.now() - t.start) / 1000; return mmss(t.limit ? Math.max(0, t.limit - e) : Math.floor(e)); };
function tq(t, q, i, g) {
  const n = `t${i}`, ok = q.ok; let b = '';
  if (q.k === 'mcq') b = `<div class="opts">${q.o.map((x, k) => `<label class="opt ${g ? (x === q.c ? 'right' : q.a === x ? 'wrong' : '') : ''}"><input type="radio" name="${n}" value="${x}" data-tq="${i}" ${q.a === x ? 'checked' : ''} ${g ? 'disabled' : ''}><b>${L8[k]}</b><span>${md(t.snap[x][q.side], true)}${q.side === 'b' ? cardImg(card(x)) : ''}</span></label>`).join('')}</div>`;
  if (q.k === 'tf') b = `<div class="tfq"><span>Đáp án đưa ra:</span>${tside(t, q.sh, q.side)}<span class="seg">${[['1', 'Đúng'], ['0', 'Sai']].map(([v, x]) => `<label><input type="radio" name="${n}" value="${v}" data-tq="${i}" ${q.a === v ? 'checked' : ''} ${g ? 'disabled' : ''}><span>${x}</span></label>`).join('')}</span></div>${g && q.sh !== q.c ? `<div>Đáp án đúng là: ${tside(t, q.c, q.side)}</div>` : ''}`;
  if (q.k === 'write') b = g ? `<p>Bạn gõ: <b>${h(q.a || '(bỏ trống)')}</b></p>${ok ? '' : `<div>Đáp án: ${tside(t, q.c, q.side)}</div>${q.a ? `<button class="btn sm" data-act="tfix" data-id="${t.id}" data-i="${i}">Tính là đúng</button>` : ''}`}${q.vi ? `<p class="muted">AI: ${h(q.vi)}</p>` : ''}` : `<input class="ans" id="tw${i}" data-tq="${i}" value="${h(q.a || '')}" aria-label="Đáp án câu ${i + 1}" placeholder="Gõ ${q.side === 'f' ? 'mặt trước' : 'mặt sau'}" autocomplete="off" autocapitalize="off" spellcheck="false">`;
  if (q.k === 'match') b = `<div class="mt"><ol>${q.o.map((x, k) => `<li><b>${L8[k]}</b>${tside(t, x, q.side)}</li>`).join('')}</ol><div>${q.c.map((x, k) => { const a = q.a[x], right = L8[q.o.indexOf(x)]; return `<label class="${g ? (q.oks[k] ? 'right' : 'wrong') : ''}">${tside(t, x, other(q.side))}<select id="tm${i}-${k}" data-tm-q="${i}" data-c="${x}" ${g ? 'disabled' : ''}><option value="">Chọn</option>${q.o.map((y, j) => `<option value="${y}" ${a === y ? 'selected' : ''}>${L8[j]}</option>`).join('')}</select>${g && !q.oks[k] ? `<small>Đúng: ${right}</small>` : ''}</label>`; }).join('')}</div></div>`;
  const pts = q.k === 'match' ? [q.oks?.filter(Boolean).length, q.c.length] : [ok ? 1 : 0, 1];
  return `<li class="q ${g ? (pts[0] === pts[1] ? 'ok' : 'no') : ''}"><div class="qh"><b>Câu ${i + 1}</b><small>${TK[q.k]}</small>${g ? `<span class="tick">${icon(pts[0] === pts[1] ? 'tick' : 'x')}${pts[1] > 1 ? pts.join('/') : ''}</span>` : ''}</div>${q.k === 'match' ? '<p>Ghép mỗi mục với đáp án A, B, C… phù hợp.</p>' : tside(t, q.c, other(q.side))}${b}</li>`;
}
function testView() {
  const t = S.test; if (!t) return empty('Không có bài kiểm tra nào đang làm', 'Tạo bài mới từ bộ thẻ của bạn.', '<button class="btn pri" data-act="testForm">Tạo bài kiểm tra</button>');
  return `<div class="sheettop"><a class="link" href="#/the">${icon('left')}Thẻ ghi nhớ</a><span id="tclock" role="timer">${tclock(t)}</span><span id="tcnt">${tdone(t)}/${t.n} câu</span><button class="btn pri" data-act="testEnd">Nộp bài</button></div><article class="sheet"><h1>${h(t.name)}</h1><p class="muted">${t.n} câu${t.limit ? `, ${vn(t.limit / 60)} phút, hết giờ tự nộp` : ', không giới hạn thời gian'}</p><ol>${t.qs.map((q, i) => tq(t, q, i)).join('')}</ol><div class="row end"><button class="btn pri" data-act="testEnd">Nộp bài</button></div></article>`;
}
function tset(i, v, c) { const t = S.test; if (!t) return; if (c) { t.qs[i].a[c] = v; } else t.qs[i].a = v; save(); const e = $('#tcnt'); if (e) e.textContent = `${tdone(t)}/${t.n} câu`; }
A.testEnd = () => { const m = S.test.n - tdone(S.test); m ? ask('Nộp bài?', `Còn ${m} câu chưa trả lời, sẽ tính là sai.`, 'Vẫn nộp', () => endTest()) : endTest(); };
function endTest(late) {
  const t = S.test; if (!t) return; S.test = null; let right = 0;
  t.qs.forEach(q => {
    const go1 = (id, ok) => { if (ok) right++; const c = card(id); if (c) hit(c, ok); return ok; };
    if (q.k === 'match') q.oks = q.c.map(x => go1(x, !!q.a[x] && plain(t.snap[q.a[x]][q.side]) === plain(t.snap[x][q.side])));
    else { const c = card(q.c); q.prev = c && { lv: lvOf(c), r: c.r || 0, w: c.w || 0, due: c.due }; q.ok = go1(q.c, q.k === 'mcq' ? q.a === q.c : q.k === 'tf' ? q.a != null && (q.a === '1') === (plain(t.snap[q.sh][q.side]) === plain(t.snap[q.c][q.side])) : same(q.a || '', t.snap[q.c][q.side], t.strict)); }
  });
  Object.assign(t, { at: Date.now(), right, pct: Math.round(right / t.n * 100), spent: Math.round(Math.min((Date.now() - t.start) / 1000, t.limit || 1e9)) }); S.tests.push(t); S.tests = S.tests.slice(-200); S.tests.slice(0, -12).forEach(x => { delete x.qs; delete x.snap; });
  save(); if (late) toast(`Hết giờ, bài kiểm tra đã nộp: ${t.pct}%.`, { label: 'Xem kết quả', fn: () => go('the/ketqua/' + t.id) }); if (!late || route[1] === 'kiemtra') { closeModal(); go('the/ketqua/' + t.id); } else side();
  if (t.smart && hasAI() && typedWrong(t).length) { toast('AI đang chấm lại câu gõ theo nghĩa.'); A.tsmart({ dataset: { id: t.id } }); }
}
const missed = t => [...new Set((t.qs || []).flatMap(q => q.k === 'match' ? q.c.filter((_, k) => !q.oks[k]) : q.ok ? [] : [q.c]))].filter(card);
function resultView(id) {
  const t = S.tests.find(x => x.id === id); if (!t) return empty('Không tìm thấy kết quả này', 'Chỉ giữ 200 bài gần nhất.', '<a class="btn" href="#/the">Về thẻ ghi nhớ</a>');
  const ms = missed(t), pv = S.tests.filter(x => x.at < t.at && x.dids.join() === t.dids.join()).at(-1), dl = pv ? t.pct - pv.pct : 0;
  return `<div class="row"><a class="link" href="#/the/${t.dids.length === 1 && deckOf(t.dids[0]) ? t.dids[0] : ''}">${icon('left')}${h(t.name)}</a></div><article class="sheet graded"><header><div class="diem"><small>Điểm</small><b>${vn(t.pct / 10)}</b></div><div class="loiphe"><small>Kết quả</small><div class="phe">${t.pct === 100 ? 'Đúng hết, giỏi lắm!' : t.pct >= 80 ? 'Khá chắc rồi, ôn nốt mấy thẻ sai.' : t.pct >= 50 ? 'Được hơn nửa. Học lại các thẻ sai rồi thử lại.' : 'Chưa thuộc. Vào mục Học trước đã.'}</div></div></header>
  <div class="kpi"><p><b>${t.pct}%</b><span>${pv ? (dl > 0 ? `Tăng ${dl} so với lần trước` : dl < 0 ? `Giảm ${-dl} so với lần trước` : 'Bằng lần trước') : 'Lần đầu làm'}</span></p><p><b>${t.right}</b><span>câu đúng</span></p><p><b>${t.n - t.right}</b><span>câu sai</span></p><p><b>${mmss(t.spent)}</b><span>${t.limit ? `trên ${mmss(t.limit)}` : 'thời gian làm'}</span></p></div>
  <div class="row">${ms.length ? `<button class="btn pri" data-act="tmiss" data-id="${t.id}">Kiểm tra lại ${ms.length} thẻ sai</button><button class="btn" data-act="tstar" data-id="${t.id}">Gắn sao thẻ sai</button>` : ''}${typedWrong(t).length ? `<button class="btn" data-act="tsmart" data-id="${t.id}">AI chấm lại câu gõ theo nghĩa</button>` : ''}<button class="btn" data-act="testForm" data-id="${t.dids.length === 1 ? t.dids[0] : 'all'}">Tạo bài mới</button></div>${t.qs ? `<ol>${t.qs.map((q, i) => tq(t, q, i, 1)).join('')}</ol>` : '<p class="muted">Chi tiết từng câu chỉ giữ cho 12 bài gần nhất.</p>'}</article>`;
}
function tright(t, q) { const c = card(q.c); if (c && q.prev) { Object.assign(c, q.prev); hit(c, true); } q.ok = true; t.right++; t.pct = Math.round(t.right / t.n * 100); }
A.tfix = el => { const t = S.tests.find(x => x.id === el.dataset.id); tright(t, t.qs[+el.dataset.i]); save(); const y = scrollY; render(); scrollTo(0, y); };
A.tmiss = el => { if (S.test) return A.testForm(); const t = S.tests.find(x => x.id === el.dataset.id), l = missed(t).map(card); startTest(shuffle(l), t.dids, { ...S.settings.test, limit: S.settings.test.limit ? Math.max(1, Math.round(S.settings.test.limit * l.length / t.n)) : 0 }); };
A.tstar = el => { const l = missed(S.tests.find(x => x.id === el.dataset.id)); l.forEach(i => card(i).star = true); save(); toast(`Đã gắn sao ${l.length} thẻ.`); };

/* ---- Ghép thẻ ---- */
START.ghep = id => { const f = new Set(), b = new Set(), l = shuffle(cardsOf(id)).filter(c => { const x = plain(brief(c.f)), y = plain(brief(c.b)); return !f.has(x) && !b.has(y) && f.add(x) && b.add(y); }).slice(0, 6); return l.length < 2 ? null : { m: 'ghep', id, tiles: shuffle(l.flatMap(c => [[c.id, 'f'], [c.id, 'b']])), left: l.length, sel: null, t0: 0, pen: 0 }; };
const gtime = () => ss.end ?? (ss.t0 ? (Date.now() - ss.t0) / 1000 + ss.pen : 0), best = (id, k, v, less) => { const b = S.best[id] ||= {}; if (b[k] == null || (less ? v < b[k] : v > b[k])) { const had = b[k] != null; b[k] = v; save(); return had ? 'Kỉ lục mới!' : ''; } return ''; };
VIEW.ghep = () => !ss.t0 ? `<div class="rv wide"><div class="row">${back()}</div><h1>Ghép thẻ</h1><p>Bấm hai ô khớp nhau để xoá chúng. Ghép sai cộng thêm 1 giây.</p>${S.best[ss.id]?.match ? `<p>Kỉ lục của bạn: <b>${vn(S.best[ss.id].match)} giây</b></p>` : ''}<button class="btn pri" data-act="gstart">Bắt đầu</button></div>`
  : ss.end != null ? `<div class="rv wide"><div class="row">${back()}</div><h1>${vn(ss.end)} giây</h1><p>${ss.rec || `Kỉ lục: ${vn(S.best[ss.id].match)} giây`}</p><button class="btn pri" data-act="cmode" data-m="ghep" data-id="${ss.id}">Chơi lại</button></div>`
    : `<div class="rv game"><div class="row">${back()}<b id="gt" class="gt">${gtime().toFixed(1).replace('.', ',')}</b></div><div class="tiles">${ss.tiles.map(([id, k], i) => `<button data-act="gtile" data-i="${i}" ${ss.tiles[i][2] ? 'class="gone" disabled' : ''}>${sideHTML(card(id), k)}</button>`).join('')}</div></div>`;
A.gstart = () => { ss.t0 = Date.now(); render(); };
A.gtile = el => {
  const i = +el.dataset.i, B = $$('.tiles button'); if (ss.sel === i) { ss.sel = null; el.classList.remove('on'); return; } if (ss.sel == null) { ss.sel = i; el.classList.add('on'); return; }
  const a = ss.tiles[ss.sel], b = ss.tiles[i], p = B[ss.sel]; ss.sel = null; p.classList.remove('on');
  if (a[0] === b[0]) { a[2] = b[2] = 1; [p, el].forEach(x => { x.classList.add('gone'); x.disabled = true; }); if (!--ss.left) { ss.end = Math.round(gtime() * 10) / 10; ss.rec = best(ss.id, 'match', ss.end, true); mark('c', ss.tiles.length / 2); save(); render(); } }
  else { ss.pen++; [p, el].forEach(x => { x.classList.add('bad'); setTimeout(() => x.classList.remove('bad'), 450); }); }
};
/* ---- Bắn mực ---- */
START.ban = id => { const l = cardsOf(id); return new Set(l.map(c => plain(brief(c.b)))).size < 2 || new Set(l.map(c => plain(brief(c.f)))).size < 2 ? null : { m: 'ban', id, pts: 0, run: 0, ok: 0, no: 0, t0: 0, bag: [] }; };
function shot() { if (!ss.bag.length) ss.bag = shuffle(cardsOf(ss.id)); const c = ss.bag.pop(); ss.q = mkMcq(c, 'f', cardsOf(ss.id), 5) || mkMcq(c, 'b', cardsOf(ss.id), 5); if (!ss.q) return shot(); ss.pos = shuffle([0, 1, 2, 3, 4, 5]); }
VIEW.ban = () => !ss.t0 ? `<div class="rv wide"><div class="row">${back()}</div><h1>Bắn mực</h1><p>Đọc câu hỏi, bấm vào giọt mực có đáp án đúng. Đúng liên tiếp được nhân điểm, sai trừ 5 điểm. Bạn có 60 giây.</p>${S.best[ss.id]?.blast ? `<p>Kỉ lục của bạn: <b>${S.best[ss.id].blast} điểm</b></p>` : ''}<button class="btn pri" data-act="bstart">Bắt đầu</button></div>`
  : ss.over ? `<div class="rv wide"><div class="row">${back()}</div><h1>${ss.pts} điểm</h1><p>${ss.rec ? ss.rec + ' ' : ''}Trúng ${ss.ok}, trượt ${ss.no}.</p><button class="btn pri" data-act="cmode" data-m="ban" data-id="${ss.id}">Chơi lại</button></div>`
    : `<div class="rv game"><div class="row">${back()}<span><b id="bp">${ss.pts}</b> điểm${ss.run > 2 ? `, chuỗi ${ss.run}` : ''}</span><b id="gt" class="gt">${Math.ceil(60 - (Date.now() - ss.t0) / 1000)}</b></div><div class="bq">${sideHTML(card(ss.q.c), other(ss.q.side))}</div><div class="sky">${ss.q.o.map((id, i) => `<button data-act="bhit" data-c="${id}" style="left:${ss.pos[i] % 3 * 33 + 2}%;top:${Math.floor(ss.pos[i] / 3) * 48 + 4}%;animation-delay:-${(i * 1.3).toFixed(1)}s">${md(brief(card(id)[ss.q.side]), true)}</button>`).join('')}</div></div>`;
A.bstart = () => { ss.t0 = Date.now(); shot(); render(); };
A.bhit = el => { if (el.dataset.c === ss.q.c) { ss.run++; ss.ok++; ss.pts += 10 * Math.min(4, 1 + Math.floor(ss.run / 3)); shot(); render(); } else { ss.run = 0; ss.no++; ss.pts = Math.max(0, ss.pts - 5); $('#bp').textContent = ss.pts; el.classList.add('miss'); el.disabled = true; } };
setInterval(() => {
  const t = S.test; if (t) { const e = $('#tclock'); if (e) { e.textContent = tclock(t); e.classList.toggle('late', !!t.limit && t.limit - (Date.now() - t.start) / 1000 < 60); } if (t.limit && Date.now() - t.start >= t.limit * 1000) endTest(true); }
  if (!ss?.t0 || route[0] !== 'the' || route[2] !== ss.m) return; const g = $('#gt');
  if (ss.m === 'ghep' && ss.end == null && g) g.textContent = gtime().toFixed(1).replace('.', ',');
  if (ss.m === 'ban' && !ss.over) { const l = 60 - (Date.now() - ss.t0) / 1000; if (g) g.textContent = Math.max(0, Math.ceil(l)); if (l <= 0) { ss.over = true; ss.rec = ss.pts ? best(ss.id, 'blast', ss.pts) : ''; mark('c', ss.ok); save(); render(); } }
}, 200);

/* ---- Ôn giãn cách (SM-2) ---- */
A.review = el => { const id = el.dataset.id || 'all', q = shuffle(dueOf(id)).slice(0, 100).map(c => c.id); if (!q.length) return toast('Chưa có thẻ nào đến hạn. Muốn học ngay thì chọn Học hoặc Lật thẻ.'); rv = { id, q, i: 0, n: q.length, show: false, ok: 0, done: 0 }; go(`the/${id}/on`); };
const SM = [['Quên', 0], ['Khó', 1], ['Nhớ', 2], ['Dễ', 3]];
const nextIv = (c, g) => g === 0 ? 0 : c.reps === 0 ? [0, 1, 1, 3][g] : c.reps === 1 ? [0, 2, 4, 7][g] : Math.max(c.iv + 1, Math.round(c.iv * [0, 1.2, c.ef, c.ef * 1.3][g]));
function review() {
  while (rv.i < rv.q.length && !card(rv.q[rv.i])) rv.i++; const c = card(rv.q[rv.i]);
  if (!c) { const r = rv; return `<div class="rv"><h1>Ôn xong ${r.done} lượt thẻ</h1><p>Nhớ ngay lần đầu ${r.ok}/${r.n} thẻ.</p><button class="btn pri" data-act="rvEnd">Về bộ thẻ</button></div>`; }
  return `<div class="rv"><div class="row"><button class="link" data-act="rvEnd">${icon('left')}Dừng ôn</button><span class="muted">Còn ${rv.q.length - rv.i} thẻ</span></div>${bar(rv.i / rv.q.length * 100)}<div class="card">${sideHTML(c, 'f', 1)}${rv.show ? `<hr>${sideHTML(c, 'b', 1)}` : ''}</div>${rv.show ? `<div class="grade">${SM.map(([t, g]) => `<button class="btn" data-act="rate" data-g="${g}"><b>${t}</b><small>${nextIv(c, g) ? nextIv(c, g) + ' ngày' : 'ôn lại ngay'}</small><kbd>${g + 1}</kbd></button>`).join('')}</div>` : `<button class="btn pri" data-act="flip">Lật thẻ <kbd>Space</kbd></button>`}</div>`;
}
A.flip = () => { rv.show = true; render(); }; A.rvEnd = () => { const id = rv.id; rv = null; go(id === 'all' ? 'the' : 'the/' + id); };
A.rate = el => { const g = +el.dataset.g, c = card(rv.q[rv.i]), first = !rv.q.slice(0, rv.i).includes(c.id), l = lvOf(c); c.iv = nextIv(c, g); c.ef = clamp(c.ef + [-.2, -.15, 0, .15][g], 1.3, 3); if (g === 0) { c.reps = 0; c.due = iso(); c.lv = 1; c.w = (c.w || 0) + 1; rv.q.push(c.id); } else { c.reps++; c.due = addDays(iso(), c.iv); c.lv = c.iv >= 21 ? 3 : Math.max(l, 2); c.r = (c.r || 0) + 1; if (first) rv.ok++; } rv.done++; mark('c'); rv.i++; rv.show = false; save(); render(); };

/* Phím tắt của mọi kiểu học thẻ */
function cardKey(e) {
  if (route[0] !== 'the' || $('#dlg').open || e.ctrlKey || e.metaKey || e.altKey) return; const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName), m = route[2], k = e.key; if (typing) return;
  const stop = f => { e.preventDefault(); f(); };
  if (!m && $('#pv')) { if (k === 'ArrowRight' || k === 'ArrowLeft') { const b = $(`#pv [data-d="${k === 'ArrowRight' ? 1 : -1}"]`); if (!b.disabled) stop(() => A.pvGo(b)); } else if (k === ' ' && !/^(BUTTON|A)$/.test(e.target.tagName)) stop(A.pvTurn); }
  if (m === 'on' && rv) { if (!rv.show && k === ' ' && rv.i < rv.q.length) stop(A.flip); else if (rv.show && /^[1-4]$/.test(k)) A.rate({ dataset: { g: +k - 1 } }); }
  if (m === 'lat' && ss?.m === 'lat' && card(ss.l[ss.i])) { const tr = S.settings.flash.track; if (k === ' ' || k === 'ArrowUp' || k === 'ArrowDown') stop(A.fturn); else if (k === 'ArrowRight') stop(() => tr ? A.fmark({ dataset: { v: 1 } }) : A.fnext()); else if (k === 'ArrowLeft') stop(() => tr ? A.fmark({ dataset: { v: 0 } }) : A.fback()); else if (k.toLowerCase() === 's') A.star({ dataset: { id: ss.l[ss.i] } }); }
  if (m === 'so' && ss?.res && k === 'Enter' && e.target.tagName !== 'BUTTON') stop(A.soNext);
  if (m === 'hoc' && ss?.m === 'hoc') { const q = ss.q[ss.i]; if (k === 'Enter' && e.target.tagName !== 'BUTTON' && e.target.tagName !== 'A') { if (ss.res) stop(A.lnext); else if (!q && ss.q.length) stop(A.lround); } else if (q?.k === 'mcq' && !ss.res && /^[1-4]$/.test(k) && q.o[+k - 1]) A.lpick({ dataset: { c: q.o[+k - 1] } }); }
}

