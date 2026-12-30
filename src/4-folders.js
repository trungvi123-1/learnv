/* ===== Thư viện thẻ: cây thư mục, nhãn môn, kéo thả, chọn nhiều ===== */
/* Thư mục: { id, name, pid: thư mục cha, sid: nhãn mặc định, shut }. Bộ thẻ: d.fid là thư mục, d.sid là nhãn môn. */
const byName = (a, b) => a.name.localeCompare(b.name, LOC, { numeric: true });
const fold = id => id ? S.folders.find(f => f.id === id) : undefined;
const foldPath = id => { const p = []; for (let f = fold(id); f && !p.includes(f); f = fold(f.pid)) p.unshift(f); return p; };
const pathText = id => foldPath(id).map(f => f.name).join(' › ');
const kidsOf = id => S.folders.filter(f => id ? f.pid === id : !fold(f.pid)).sort(byName);
const leavesOf = id => S.decks.filter(d => id ? d.fid === id : !fold(d.fid)).sort(byName);
const inFold = (fid, top) => !top || foldPath(fid).some(f => f.id === top);
const decksIn = id => S.decks.filter(d => inFold(d.fid, id)); // kể cả thư mục con
const scopeDecks = id => !id || id === 'all' ? S.decks : String(id).startsWith('f-') ? decksIn(id.slice(2)) : S.decks.filter(d => d.id === id);
const curFold = () => route[0] === 'the' && String(route[1]).startsWith('f-') ? route[1].slice(2) : null;
const foldOpts = (sel, skip) => { const out = ['<option value="">Ngoài cùng</option>'], walk = (id, n) => kidsOf(id).forEach(f => { if (f.id === skip) return; out.push(`<option value="${f.id}" ${f.id === sel ? 'selected' : ''}>${'\u2003'.repeat(n)}${h(f.name)}</option>`); if (n < 20) walk(f.id, n + 1); }); walk(null, 0); return out.join(''); };
const hue = sid => `--c:var(--s${sub(sid)?.color ?? 'x'})`;
const tagBtn = d => `<button class="tag ${sub(d.sid) ? '' : 'none'}" data-act="label" data-id="${d.id}" style="${hue(d.sid)}" aria-label="Đổi nhãn môn của ${h(d.name)}">${icon(sub(d.sid) ? 'tag' : 'plus')}${sub(d.sid) ? h(sname(d.sid)) : 'Dán nhãn'}</button>`;
const stay = () => { const y = scrollY; render(); scrollTo(0, y); };

/* ---- Cây ---- */
function treeHTML() {
  const cur = curFold(), open = new Set(foldPath(cur).map(f => f.id));
  const leaf = d => `<li><div class="tn leaf" draggable="true" data-dg="${d.id}"><a href="#/the/${d.id}"><i class="dot" style="${hue(d.sid)}"></i><span>${h(d.name)}</span></a><button class="icon" data-act="menu" data-id="${d.id}" aria-label="Lựa chọn cho ${h(d.name)}">${icon('more')}</button></div></li>`;
  const node = (f, n) => {
    const kids = n < 20 ? kidsOf(f.id) : [], dk = leavesOf(f.id), has = kids.length + dk.length, shut = f.shut && !(open.has(f.id) && f.id !== cur);
    return `<li><div class="tn ${f.id === cur ? 'on' : ''}" draggable="true" data-dg="f-${f.id}" data-drop="${f.id}">${has ? `<button class="tw" data-act="foldTog" data-id="${f.id}" aria-expanded="${!shut}" aria-label="Mở hoặc thu gọn ${h(f.name)}">${icon('right')}</button>` : '<span class="tw"></span>'}<a href="#/the/f-${f.id}" ${f.id === cur ? 'aria-current="page"' : ''} style="${hue(f.sid)}" class="${sub(f.sid) ? 'hued' : ''}">${icon('folder')}<span>${h(f.name)}</span><small>${decksIn(f.id).length}</small></a><button class="icon" data-act="menu" data-id="f-${f.id}" aria-label="Lựa chọn cho thư mục ${h(f.name)}">${icon('more')}</button></div>${has ? `<ul ${shut ? 'hidden' : ''}>${kids.map(k => node(k, n + 1)).join('')}${dk.map(leaf).join('')}</ul>` : ''}</li>`;
  };
  const no = S.decks.filter(d => !sub(d.sid)).length, lab = (k, c, t, n) => `<div class="lrow"><button data-act="dsub" data-k="${k}" data-lab="${k}" aria-pressed="${ui.dsub === k}"><i class="dot" style="${c}"></i><span>${t}</span><small>${n}</small></button>${k === '0' ? '' : `<button class="icon" data-act="subEdit" data-id="${k}" aria-label="Sửa nhãn ${t}" data-tip="Đổi tên, màu, xoá">${icon('edit')}</button>`}</div>`;
  return `<aside class="tree" id="tree"><header><h2>Thư mục</h2><button class="btn sm" data-act="foldAdd" aria-label="Thêm thư mục">${icon('plus')}Thêm</button></header>
  <ul><li><div class="tn ${cur ? '' : 'on'}" data-drop=""><a href="#/the" ${cur ? '' : 'aria-current="page"'}>${icon('cards')}<span>Tất cả bộ thẻ</span><small>${S.decks.length}</small></a></div></li>${kidsOf(null).map(f => node(f, 0)).join('')}${leavesOf(null).map(leaf).join('')}</ul>
  ${S.folders.length ? '' : '<p class="muted">Tạo thư mục rồi kéo bộ thẻ vào.</p>'}${leavesOf(null).some(d => sub(d.sid)) ? '<button class="btn sm" data-act="foldAuto">Tự xếp theo môn</button>' : ''}
  <header><h2>Nhãn môn</h2><button class="btn sm" data-act="labAdd" aria-label="Thêm nhãn">${icon('plus')}Thêm</button></header><div class="labs" role="group" aria-label="Lọc theo nhãn môn">${S.subjects.map(s => lab(s.id, hue(s.id), h(s.name), S.decks.filter(d => d.sid === s.id).length)).join('')}${no ? lab('0', hue(), 'Chưa có nhãn', no) : ''}</div></aside>`;
}
A.foldTog = el => { const f = fold(el.dataset.id), o = el.getAttribute('aria-expanded') === 'true'; f.shut = o; el.setAttribute('aria-expanded', !o); el.closest('li').querySelector(':scope>ul').hidden = o; save(); };
A.dsub = el => { ui.dsub = ui.dsub === el.dataset.k ? '' : el.dataset.k; stay(); $(`.labs [data-k="${el.dataset.k}"]`)?.focus(); };
after.the = () => { const t = $('#tree'); if (t) t.scrollTop = ui.treeY || 0; };

/* ---- Danh sách bộ thẻ bên phải ---- */
const libDecks = () => { const q = plain(ui.dq || ''); return decksIn(curFold()).filter(d => (!ui.dsub || (ui.dsub === '0' ? !sub(d.sid) : d.sid === ui.dsub)) && plain(d.name).includes(q)); };
const crumbs = fid => `<nav class="crumbs" aria-label="Đường dẫn thư mục"><a href="#/the">Tất cả bộ thẻ</a>${foldPath(fid).map(f => `${icon('right')}<a href="#/the/f-${f.id}">${h(f.name)}</a>`).join('')}</nav>`;
function deckList() {
  if (ui.dsub && ui.dsub !== '0' && !sub(ui.dsub)) ui.dsub = ''; ui.treeY = $('#tree')?.scrollTop ?? ui.treeY;
  const fid = curFold(), f = fold(fid), id = f ? 'f-' + fid : 'all', cs = cardsOf(id), top = head(f ? titleOf(id, f.name) : 'Thẻ ghi nhớ', `<button class="btn" data-act="cardAI">AI tạo thẻ</button><button class="btn" data-act="deckAdd">Nhập thẻ có sẵn</button><button class="btn" data-act="deckNew">${icon('plus')}Tạo bộ thẻ</button><button class="btn pri" data-act="testForm" data-id="${id}">Tạo bài kiểm tra</button>`);
  if (!S.decks.length && !S.folders.length) return pending() + top + `<div class="lib">${treeHTML()}<div class="libm">` + empty('Chưa có thẻ nào', 'Tự nhập, dán từ nơi khác, tạo từ ghi chú và câu làm sai, hoặc nhờ AI soạn theo chủ đề.', '<div class="row"><button class="btn pri" data-act="deckNew">Tạo bộ thẻ</button><button class="btn" data-act="deckAdd">Nhập thẻ có sẵn</button><button class="btn" data-act="cardAI">AI tạo thẻ</button></div>') + '</div></div>';
  return pending() + (f && f.pid ? crumbs(f.pid) : f ? crumbs() : '') + top + `<div class="lib">${treeHTML()}<div class="libm">${cs.length ? `<section class="sec"><h2>Tiến độ ${cs.length} thẻ${f ? ' trong thư mục' : ''}</h2>${progBar(cs)}</section>${modeRow(id)}` : ''}
  <div class="row"><h2 class="grow">Bộ thẻ${ui.dsub ? `: ${ui.dsub === '0' ? 'chưa có nhãn' : h(sname(ui.dsub))}` : ''}</h2><input type="search" id="dq" data-in="dq" value="${h(ui.dq || '')}" aria-label="Tìm bộ thẻ" placeholder="Tìm bộ thẻ" style="width:180px">${S.decks.length ? `<button class="btn" data-act="pickMode" aria-pressed="${!!ui.pick}">Chọn nhiều</button>` : ''}${S.decks.length > 1 ? '<button class="btn" data-act="merge">Gộp bộ thẻ</button>' : ''}</div>
  ${ui.pick ? `<div class="pickbar" id="pb">${pickBar()}</div>` : ''}<ul class="decks" id="dl">${deckItems(libDecks())}</ul></div></div>`;
}
function deckItems(l) {
  const cur = curFold(); if (!l.length && !ui.dq && sub(ui.dsub)) return `<li class="none"><p>Chưa có bộ thẻ nào mang nhãn này.</p><div class="row"><button class="btn sm pri" data-act="labPick" data-id="${ui.dsub}">${icon('tag')}Chọn bộ thẻ để dán</button></div></li>`;
  if (!l.length) return `<li class="none"><p>${ui.dq || ui.dsub ? 'Không có bộ thẻ nào khớp.' : 'Thư mục này chưa có bộ thẻ. Kéo bộ thẻ vào đây từ cây bên cạnh, hoặc bấm Tạo bộ thẻ.'}</p></li>`;
  return l.map(d => {
    const c = cardsOf(d.id), n = counts(c), k = lastTest(d.id), on = ui.pick?.has(d.id), at = (d.fid || null) !== cur && fold(d.fid) ? `<p class="at">${icon('folder')}${h(pathText(d.fid))}</p>` : '';
    const body = `<h3>${h(d.name)}</h3><p>${c.length} thẻ, ${n[3]} thành thạo${k ? `. Kiểm tra gần nhất ${k.pct}%` : ''}</p>${at}<div class="pbar">${[3, 2, 1, 0].map(i => n[i] ? `<i class="l${i}" style="flex:${n[i]}"></i>` : '').join('')}</div>`;
    return ui.pick ? `<li class="${on ? 'on' : ''}" draggable="true" data-dg="${d.id}"><button data-act="pickDeck" data-id="${d.id}" aria-pressed="${!!on}"><span class="tick">${on ? icon('tick') : ''}</span>${body}</button><div><span class="tag" style="${hue(d.sid)}">${sub(d.sid) ? h(sname(d.sid)) : 'Chưa có nhãn'}</span></div></li>`
      : `<li draggable="true" data-dg="${d.id}"><div class="dtop">${tagBtn(d)}<span class="cb"><button class="icon" data-act="rename" data-id="${d.id}" aria-label="Đổi tên ${h(d.name)}" data-tip="Đổi tên">${icon('edit')}</button><button class="icon" data-act="menu" data-id="${d.id}" aria-label="Lựa chọn khác cho ${h(d.name)}">${icon('more')}</button></span></div><a href="#/the/${d.id}" draggable="false">${body}</a><div class="row"><button class="btn sm pri" data-act="cmode" data-m="hoc" data-id="${d.id}">Học</button><button class="btn sm" data-act="cmode" data-m="lat" data-id="${d.id}">Lật thẻ</button><button class="btn sm" data-act="testForm" data-id="${d.id}">Kiểm tra</button></div></li>`;
  }).join('');
}
I.dq = v => { ui.dq = v; $('#dl').innerHTML = deckItems(libDecks()); };

/* ---- Chọn nhiều ---- */
const pickBar = () => { const n = ui.pick.size, x = n ? '' : 'disabled'; return `<b class="grow">Đã chọn ${n} bộ thẻ</b><button class="btn sm" data-act="pickEvery">Chọn hết</button><button class="btn sm" data-act="label" ${x}>${icon('tag')}Dán nhãn</button><button class="btn sm" data-act="move" ${x}>${icon('move')}Chuyển thư mục</button><button class="btn sm pri" data-act="pickMode">Xong</button>`; };
A.pickMode = () => { ui.pick = ui.pick ? null : new Set(); stay(); };
A.pickDeck = el => { const id = el.dataset.id; ui.pick.has(id) ? ui.pick.delete(id) : ui.pick.add(id); stay(); $(`[data-act=pickDeck][data-id="${id}"]`)?.focus(); };
A.pickEvery = () => { const l = libDecks(), all = l.every(d => ui.pick.has(d.id)); l.forEach(d => all ? ui.pick.delete(d.id) : ui.pick.add(d.id)); stay(); };
const chosen = el => el.dataset.id ? [el.dataset.id] : [...(ui.pick || [])];
const ended = () => { if (ui.pick) ui.pick = new Set(); };
/* Mọi thay đổi nhãn, thư mục đều hoàn tác được */
const snapLib = () => { const f = S.folders.map(x => ({ ...x })), d = S.decks.map(x => [x.id, x.sid, x.fid]); return { label: 'Hoàn tác', fn: () => { S.folders = f; d.forEach(([id, sid, fid]) => { const x = S.decks.find(y => y.id === id); if (x) Object.assign(x, { sid, fid }); }); save(); render(); } }; };

/* ---- Dán nhãn ---- */
A.label = el => {
  const ids = chosen(el), l = S.decks.filter(d => ids.includes(d.id)); if (!l.length) return; const same1 = l.every(d => d.sid === l[0].sid) ? sub(l[0].sid)?.id ?? null : null;
  modal('Dán nhãn môn', `<form data-form="label"><input type="hidden" name="ids" value="${ids.join()}"><p>${l.length === 1 ? h(l[0].name) : `${l.length} bộ thẻ`}</p><div class="picks">${[...S.subjects.map(s => [s.id, s.name]), ['', 'Không nhãn']].map(([k, t]) => `<label class="pick"><input type="radio" name="sid" value="${k}" ${same1 === k ? 'checked' : ''}><span><i class="dot" style="${hue(k)}"></i>${h(t)}</span></label>`).join('')}</div><label>Hoặc tạo môn mới<input name="nw" id="lb-n" maxlength="60" placeholder="Ví dụ: Tiếng Nhật" autocomplete="off"></label><div class="row end"><button class="btn pri">Dán nhãn</button></div></form>`);
};
function setLabel(ids, sid) { const un = snapLib(), l = S.decks.filter(d => ids.includes(d.id)); l.forEach(d => { d.sid = sid || null; }); ended(); save(); stay(); toast(sid ? `Đã dán nhãn ${sname(sid)} cho ${l.length === 1 ? `"${l[0].name}"` : `${l.length} bộ thẻ`}.` : 'Đã bỏ nhãn.', un); }
const newSub = n => { n = n.trim(); if (!n) return null; let s = S.subjects.find(x => plain(x.name) === plain(n)); if (!s) { s = { id: uid(), name: n.slice(0, 60), color: nextColor(), target: 8, topics: [] }; S.subjects.push(s); } return s.id; };
F.label = d => { const nw = newSub(d.get('nw')); if (!nw && d.get('sid') == null) return toast('Chọn một môn hoặc gõ tên môn mới.', null, true); closeModal(); setLabel(d.get('ids').split(','), nw || d.get('sid')); };

/* Thêm nhãn mới từ cột bên, hoặc dán một nhãn có sẵn cho nhiều bộ cùng lúc */
const labForm = s => modal(s ? `Dán nhãn ${h(s.name)}` : 'Thêm nhãn', `<form data-form="lab"><input type="hidden" name="id" value="${s?.id || ''}">${s ? '' : `<label>Tên nhãn<input name="name" id="lb-m" required maxlength="60" placeholder="Ví dụ: Tiếng Nhật" autocomplete="off"></label><fieldset><legend>Màu</legend>${swatch(nextColor())}</fieldset>`}${S.decks.length ? `<fieldset><legend>${s ? 'Chọn bộ thẻ' : 'Dán cho bộ thẻ nào? (chọn sau cũng được)'}</legend><div class="lpick">${[...S.decks].sort((a, b) => !!sub(a.sid) - !!sub(b.sid) || byName(a, b)).map(d => `<label class="ckl"><input type="checkbox" name="d" value="${d.id}" ${(s && d.sid === s.id) || ui.pick?.has(d.id) ? 'checked' : ''}><span class="grow">${h(d.name)}</span><small>${sub(d.sid) ? h(sname(d.sid)) : 'Chưa có nhãn'}</small></label>`).join('')}</div></fieldset>` : ''}<div class="row end"><button class="btn pri">Lưu</button></div></form>`);
A.labAdd = () => labForm(); A.labPick = el => labForm(sub(el.dataset.id));
F.lab = d => {
  const name = d.get('name')?.trim(), ids = d.getAll('d'), had = d.get('id'); if (!had && !name) return;
  if (!had && S.subjects.some(x => plain(x.name) === plain(name))) return toast('Đã có nhãn này rồi.', null, true);
  const id = had || newSub(name), un = snapLib(); if (!had) sub(id).color = +d.get('color'); closeModal();
  if (had) S.decks.forEach(x => { if (x.sid === id && !ids.includes(x.id)) x.sid = null; }); S.decks.forEach(x => { if (ids.includes(x.id)) x.sid = id; });
  ended(); save(); stay(); toast(had ? `Đã dán nhãn ${sname(id)} cho ${`${ids.length} bộ thẻ`}.` : `Đã thêm nhãn "${sname(id)}".`, ids.length ? un : null);
};

/* ---- Chuyển thư mục ---- */
A.move = el => {
  const ids = chosen(el), l = S.decks.filter(d => ids.includes(d.id)); if (!l.length) return;
  modal('Chuyển vào thư mục', `<form data-form="move"><input type="hidden" name="ids" value="${ids.join()}"><p>${l.length === 1 ? h(l[0].name) : `${l.length} bộ thẻ`}</p><label>Thư mục<select name="fid" id="mv-f">${foldOpts(l[0].fid)}</select></label><label>Tạo thư mục mới bên trong nó (không bắt buộc)<input name="nw" id="mv-n" maxlength="60" placeholder="Ví dụ: Unit 6" autocomplete="off"></label><div class="row end"><button class="btn pri">Chuyển</button></div></form>`);
};
function moveTo(ids, fid, un = snapLib()) {
  const to = fold(fid), done = [];
  for (const id of ids) {
    if (id.startsWith('f-')) { const f = fold(id.slice(2)); if (!f || (to && foldPath(to.id).includes(f)) || (fold(f.pid) || null) === (to || null)) continue; f.pid = to?.id || null; done.push(f.name); }
    else { const d = S.decks.find(x => x.id === id); if (!d || (fold(d.fid) || null) === (to || null)) continue; d.fid = to?.id || null; if (to && !sub(d.sid) && sub(to.sid)) d.sid = to.sid; done.push(d.name); }
  }
  if (!done.length) return; foldPath(to?.id).forEach(f => { f.shut = false; }); ended(); save(); stay(); toast(`Đã chuyển ${done.length === 1 ? `"${done[0]}"` : `${done.length} mục`} ${to ? `vào "${to.name}"` : 'ra ngoài cùng'}.`, un);
}
F.move = d => { const un = snapLib(); let fid = d.get('fid') || null; const n = d.get('nw').trim(); if (n) { const old = kidsOf(fid).find(f => plain(f.name) === plain(n)), f = old || { id: uid(), name: n, pid: fid, sid: fold(fid)?.sid || null }; if (!old) S.folders.push(f); fid = f.id; } closeModal(); moveTo(d.get('ids').split(','), fid, un); };

/* ---- Thêm, sửa, xoá thư mục ---- */
const foldForm = (f, pid) => modal(f ? 'Sửa thư mục' : 'Thêm thư mục', `<form data-form="fold"><input type="hidden" name="id" value="${f?.id || ''}"><label>Tên thư mục<input name="name" id="fd-n" value="${h(f?.name || '')}" required maxlength="60" placeholder="Ví dụ: Học kì 1" autocomplete="off"></label><div class="two"><label>Nằm trong<select name="pid" id="fd-p">${foldOpts(f ? f.pid : pid, f?.id)}</select></label><label>Nhãn môn<select name="sid" id="fd-s">${subOpts(f ? f.sid : fold(pid)?.sid, 'Không nhãn')}</select></label></div><p class="muted">Bộ thẻ chưa có nhãn khi cho vào đây sẽ tự nhận nhãn này.</p>${f && decksIn(f.id).length ? `<label class="ckl"><input type="checkbox" name="all" id="fd-a">Dán nhãn này cho cả ${decksIn(f.id).length} bộ thẻ bên trong</label>` : ''}<div class="row end">${f ? `<button type="button" class="btn red" data-act="foldDel" data-id="${f.id}">Xoá</button><button type="button" class="btn" data-act="foldAdd" data-pid="${f.id}">Thêm thư mục con</button>` : ''}<button class="btn pri">${f ? 'Lưu' : 'Thêm'}</button></div></form>`);
A.foldAdd = el => foldForm(null, el.dataset.pid || curFold()); A.foldEdit = el => foldForm(fold(el.dataset.id));
F.fold = d => {
  const f = fold(d.get('id')), name = d.get('name').trim(), pid = d.get('pid') || null, sid = d.get('sid') || null; if (!name) return;
  if (kidsOf(pid).some(x => x !== f && plain(x.name) === plain(name))) return toast('Chỗ này đã có thư mục cùng tên.', null, true);
  if (f && pid && foldPath(pid).includes(f)) return toast('Không thể đặt thư mục vào trong chính nó.', null, true);
  const un = snapLib(), x = f || { id: uid() }; Object.assign(x, { name, pid, sid }); if (!f) S.folders.push(x); foldPath(pid).forEach(y => { y.shut = false; });
  if (d.get('all')) decksIn(x.id).forEach(y => { y.sid = sid; }); save(); closeModal(); stay(); toast(f ? 'Đã lưu thư mục.' : `Đã thêm thư mục "${name}".`, un);
};
A.foldDel = el => {
  const f = fold(el.dataset.id), un = snapLib(), up = fold(f.pid)?.id || null, was = curFold(); closeModal();
  S.folders.forEach(x => { if (x.pid === f.id) x.pid = up; }); S.decks.forEach(x => { if (x.fid === f.id) x.fid = up; }); S.folders = S.folders.filter(x => x !== f); save();
  if (was === f.id) go(up ? 'the/f-' + up : 'the'); else stay(); toast(`Đã xoá thư mục "${f.name}". Bộ thẻ bên trong được đưa ra ngoài, không mất.`, un);
};
A.foldAuto = () => {
  const un = snapLib(); let n = 0; leavesOf(null).forEach(d => { const s = sub(d.sid); if (!s) return; let f = kidsOf(null).find(x => x.sid === s.id || plain(x.name) === plain(s.name)); if (!f) { f = { id: uid(), name: s.name, pid: null, sid: s.id }; S.folders.push(f); } d.fid = f.id; n++; });
  save(); stay(); toast(`Đã xếp ${n} bộ thẻ vào thư mục theo môn.`, un);
};

/* ---- Kéo thả ---- */
let dg = null; const spot = e => dg && e.target.closest?.('[data-drop],[data-lab]');
const unmark = () => $$('.over').forEach(x => x.classList.remove('over'));
const fits = t => t.dataset.lab != null ? dg.some(x => !x.startsWith('f-')) : !dg.some(x => x.startsWith('f-') && t.dataset.drop && foldPath(t.dataset.drop).some(f => 'f-' + f.id === x));
document.addEventListener('dragstart', e => { const x = e.target.closest?.('[data-dg]'); if (!x) return; const id = x.dataset.dg; dg = ui.pick?.has(id) ? [...ui.pick] : [id]; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', deckOf(id)?.name || ''); document.body.classList.add('dragging'); });
document.addEventListener('dragover', e => { const t = spot(e); unmark(); if (t && fits(t)) { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; t.classList.add('over'); } });
document.addEventListener('drop', e => { const t = spot(e), ids = dg; if (!t || !fits(t)) return; e.preventDefault(); unmark(); if (t.dataset.lab != null) setLabel(ids.filter(x => !x.startsWith('f-')), t.dataset.lab === '0' ? null : t.dataset.lab); else moveTo(ids, t.dataset.drop || null); });
document.addEventListener('dragend', () => { dg = null; unmark(); document.body.classList.remove('dragging'); });
