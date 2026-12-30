// Tách chữ giao diện khỏi mã: mỗi câu tiếng Việt trong chuỗi/mẫu thành L(số, biến…). Chữ người dùng nhập không đi qua đây nên không bị dịch.
import { createRequire } from 'node:module'; import path from 'node:path'; import fs from 'node:fs';
const VI = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđÀÁẢÃẠĂẰẮẲẴẶÂẦẤẨẪẬÈÉẺẼẸÊỀẾỂỄỆÌÍỈĨỊÒÓỎÕỌÔỒỐỔỖỘƠỜỚỞỠỢÙÚỦŨỤƯỪỨỬỮỰỲÝỶỸỴĐ]/;
const ATTR = /(?:aria-label|title|placeholder|data-tip|alt|label|aria-roledescription)$/;
/* parts: mảng chuỗi, xen giữa là biểu thức số i. Trả về các đoạn chữ {a:[phần,vị trí], b:[phần,vị trí]} */
/* Chữ không dấu vẫn là tiếng Việt */
const PLAIN = new Set(['Chung', 'thi', 'Sai', 'Hay sai', 'Sau', 'Xong', 'Thi {0}', 'TB', ', AI giao', 'thang 10', 'AI ghi', 'CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']);
export function runs(parts) {
  const out = []; let st = 'text', q = '', attr = '', name = '', start = [0, 0]; const cut = (i, j) => out.push({ a: start, b: [i, j], k: st === 'val' ? 'attr:' + attr : 'text' });
  for (let i = 0; i < parts.length; i++) {
    const s = parts[i];
    for (let j = 0; j < s.length; j++) {
      const c = s[j];
      if (st === 'text') { if (c === '<' && /[a-z\/!]/i.test(s[j + 1] || (i + 1 < parts.length ? 'a' : ''))) { cut(i, j); st = 'tag'; name = ''; } }
      else if (st === 'tag') { if (c === '>') { st = 'text'; start = [i, j + 1]; } else if (c === '"' || c === "'") { attr = (name.match(ATTR) || [''])[0]; q = c; st = 'val'; start = [i, j + 1]; } else if (c === '=') { } else if (/\s/.test(c)) name = ''; else name += c; }
      else if (st === 'val' && c === q) { if (attr) cut(i, j); st = 'tag'; name = ''; }
    }
  }
  if (st === 'text' || (st === 'val' && attr)) cut(parts.length - 1, parts.at(-1).length);
  return out;
}
export async function scan(code, nm, { skip = () => false } = {}) {
  const req = createRequire(path.resolve(nm, 'x.js')), acorn = req('acorn'), walk = req('acorn-walk'), ast = acorn.parse(code, { ecmaVersion: 'latest', sourceType: 'script', allowReturnOutsideFunction: true }), found = [];
  walk.fullAncestor(ast, (n, _s, anc) => {
    let parts, pos, exprs = [];
    if (n.type === 'Literal' && typeof n.value === 'string') {
      const p = anc.at(-2); if (p && ((p.type === 'Property' && p.key === n && !p.computed) || (p.type === 'MemberExpression') || (p.type === 'BinaryExpression' && /^[!=]=/.test(p.operator)) || p.type === 'SwitchCase')) return;
      parts = [n.value];
    } else if (n.type === 'TemplateLiteral') { if (anc.at(-2)?.type === 'TaggedTemplateExpression') return; parts = n.quasis.map(x => x.value.cooked); exprs = n.expressions; } else return;
    if (skip(n, anc, code)) return;
    for (const r of runs(parts)) {
      let [ai, aj] = r.a, [bi, bj] = r.b;
      const trimL = () => { for (;;) { const s = parts[ai], e = ai === bi ? bj : s.length; while (aj < e && /\s/.test(s[aj])) aj++; if (aj < e || ai === bi) return; /* biểu thức đứng đầu */ const nx = parts[ai + 1], lim = ai + 1 === bi ? bj : nx.length; if (/^[\p{L}(“"]/u.test(nx.slice(0, lim)) || !nx.slice(0, lim).trim()) { ai++; aj = 0; } else return; } };
      const trimR = () => { for (;;) { const s = parts[bi], e0 = ai === bi ? aj : 0; while (bj > e0 && /\s/.test(s[bj - 1])) bj--; if (bj > e0 || ai === bi) return; const pv = parts[bi - 1], lo = bi - 1 === ai ? aj : 0; if (/[\p{L}.)]$/u.test(pv.slice(lo)) || !pv.slice(lo).trim()) { bi--; bj = pv.length; } else return; } };
      trimL(); trimR(); let key = '', lit = ''; for (let i = ai; i <= bi; i++) { const s = parts[i].slice(i === ai ? aj : 0, i === bi ? bj : undefined); key += s; lit += s; if (i < bi) key += `{${i - ai}}`; }
      if (!/\p{L}{2}/u.test(lit) && !/^T[2-7]$/.test(key)) continue;
      found.push({ n, key: key.replace(/\s+/g, ' '), raw: key, a: [ai, aj], b: [bi, bj], k: r.k, vi: VI.test(lit) || PLAIN.has(key), parts, exprs, tpl: n.type === 'TemplateLiteral' });
    }
  });
  return found;
}
/* Lời nhắc gửi AI giữ nguyên tiếng Việt; AI được dặn riêng phải trả lời bằng thứ tiếng nào */
const PV = new Set(['LANGS', 'persona', 'ctxBlock', 'ACTDOC', 'FILE_NOTE', 'add', 'rule']), PP = new Set(['system', 'messages', 'by']);
export function prompt(n, anc, code) {
  for (let i = 0; i < anc.length - 1; i++) {
    const a = anc[i], c = anc[i + 1];
    if (a.type === 'VariableDeclarator') { if (PV.has(a.id.name)) return true; if ((a.id.name === 'system' || a.id.name === 'text') && anc.some(x => /^(genWork|gradeWork)$/.test(x.id?.name))) return true; }
    if (a.type === 'Property' && PP.has(a.key.name) && c === a.value) return true;
    if (a.type === 'Property' && a.key.name === 'note' && c === a.value && (code.slice(n.start, n.end).length > 24)) return true;
    if (a.type === 'CallExpression' && a.callee.name && /^(\$|\$\$)$/.test(a.callee.name)) return true;
    if (a.type === 'CallExpression' && a.callee.type === 'MemberExpression' && /^(closest|matches|querySelector|querySelectorAll|addEventListener|setAttribute)$/.test(a.callee.property.name) && a.arguments[0] === c) return true;
  }
  /* phần tử thứ 2 của mỗi TONES / MODES là lời nhắc */
  const top = anc.find(x => x.type === 'VariableDeclarator' && /^(TONES|MODES)$/.test(x.id.name)); if (top) { const arr = anc.at(-2); if (arr?.type === 'ArrayExpression' && arr.elements[1] === n && anc.at(-3)?.type === 'Property') return true; }
  return false;
}

/* Đổi mã: mỗi đoạn chữ thành $L(i, biến…). Thiếu bản dịch hoặc lệch biến thì dừng, không đóng gói. */
export async function translate(code, nm, dir) {
  const found = (await scan(code, nm, { skip: prompt })).filter(x => x.vi), by = new Map(), id = new Map(), vi = [];
  for (const x of found) { if (!by.has(x.n)) by.set(x.n, []); by.get(x.n).push(x); if (!id.has(x.key)) { id.set(x.key, vi.length); vi.push(x.raw); } }
  const nodes = [...by.keys()].sort((a, b) => a.start - b.start || b.end - a.end), esc = s => s.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${').replace(/\r/g, '\\r');
  const gen = (s, e) => { let out = '', p = s; for (const n of nodes) { if (n.start < p || n.end > e) continue; if (n.start === s && n.end === e && gen.cur === n) continue; out += code.slice(p, n.start) + node(n); p = n.end; } return out + code.slice(p, e); };
  const node = n => {
    const rs = by.get(n).sort((a, b) => a.a[0] - b.a[0] || a.a[1] - b.a[1]), { parts, exprs } = rs[0]; let out = '', i = 0, j = 0;
    const upto = (I, J) => { while (i < I) { out += esc(parts[i].slice(j)) + '${' + gen(exprs[i].start, exprs[i].end) + '}'; i++; j = 0; } out += esc(parts[i].slice(j, J)); j = J; };
    for (const r of rs) { upto(...r.a); out += '${$L(' + [id.get(r.key), ...exprs.slice(r.a[0], r.b[0]).map(x => '(' + gen(x.start, x.end) + ')')].join(', ') + ')}'; [i, j] = r.b; }
    upto(parts.length - 1, parts.at(-1).length); const one = out.match(/^\$\{(\$L\(\d+\))\}$/); return one ? one[1] : '`' + out + '`';
  };
  const TX = { vi }, vars = s => [...new Set([...s.matchAll(/\{(\d)[|}]/g)].map(m => m[1]))].sort().join(), bad = [];
  for (const f of fs.readdirSync(dir).sort()) { const D = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')), l = f.replace('.json', ''); TX[l] = [...id.keys()].map(k => { const v = D[k]; if (!v) bad.push(l + ' thiếu: ' + k); else if (vars(v) !== vars(k)) bad.push(l + ' lệch biến: ' + k); return v; }); const dead = Object.keys(D).filter(k => !id.has(k)); if (dead.length) console.log(l, 'thừa', dead.length, dead.slice(0, 5)); }
  if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
  return { code: gen(0, code.length), TX };
}
