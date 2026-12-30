/* ===== Ngôn ngữ giao diện ===== */
/* Bước đóng gói (i18n.mjs) đổi mỗi câu tiếng Việt trong mã thành $L(số, biến…). Bản dịch nằm ở src/lang/*.json */
const LANGS = { vi: ['Tiếng Việt', 'vi-VN', 'tiếng Việt'], en: ['English', 'en-GB', 'tiếng Anh'], zh: ['中文', 'zh-CN', 'tiếng Trung giản thể'], ja: ['日本語', 'ja-JP', 'tiếng Nhật'], ko: ['한국어', 'ko-KR', 'tiếng Hàn'] };
const canStore = (() => { try { localStorage.setItem('banhoc.thu', '1'); localStorage.removeItem('banhoc.thu'); return true; } catch { return false; } })();
/* Không lưu được thì gửi tạm qua window.name cho lần tải lại kế tiếp, đọc xong xoá ngay */
const carry = (() => { try { const j = JSON.parse(window.name); if (j?.banhoc) { window.name = ''; return j; } } catch { } return {}; })();
const lang = (() => { let l = carry.lang; try { l = l || localStorage.getItem('banhoc.lang'); } catch { } return Object.hasOwn(LANGS, l || '') ? l : 'vi'; })(), LOC = LANGS[lang][1];
document.documentElement.lang = LOC;
const $L = (i, ...a) => TX[lang][i].replace(/\{(\d)(?:\|([^|}]*)\|([^|}]*))?\}/g, (m, k, one, many) => k >= a.length ? m : one === undefined ? String(a[k]) : +a[k] === 1 ? one : many);
const langSel = id => `<select id="${id}" data-in="lang" aria-label="Ngôn ngữ">${Object.entries(LANGS).map(([k, v]) => `<option value="${k}" lang="${v[1]}" ${k === lang ? 'selected' : ''}>${v[0]}</option>`).join('')}</select>`;
