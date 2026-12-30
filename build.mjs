// Ghép mọi thứ thành một file learnv.html chạy không cần mạng (trừ lúc gọi AI). Dùng: node build.mjs <thư mục node_modules>
import { translate } from './i18n.mjs'; import fs from 'node:fs'; import path from 'node:path';
const nm = process.argv[2] || 'node_modules', R = p => fs.readFileSync(path.join(nm, p), 'utf8'), B = p => fs.readFileSync(path.join(nm, p)).toString('base64'), here = path.dirname(new URL(import.meta.url).pathname), src = f => fs.readFileSync(path.join(here, 'src', f), 'utf8');
const icons = { house: 'house', chat: 'messages-square', pen: 'pen-line', 'x-square': 'book-x', calendar: 'calendar-days', check: 'list-checks', timer: 'timer', cards: 'gallery-vertical-end', note: 'notebook-pen', book: 'library', award: 'award', chart: 'chart-column', user: 'user-round-search', settings: 'settings', search: 'search', x: 'x', plus: 'plus', trash: 'trash-2', clip: 'paperclip', left: 'chevron-left', right: 'chevron-right', edit: 'pencil', tick: 'check', star: 'star', sound: 'volume-2', play: 'play', pause: 'pause', full: 'maximize', undo: 'undo-2', brain: 'brain', test: 'clipboard-check', grid: 'layout-grid', target: 'target', repeat: 'repeat', folder: 'folder', folderplus: 'folder-plus', move: 'folder-input', tag: 'tag', more: 'ellipsis', copy: 'copy', print: 'printer', grip: 'grip-vertical', img: 'image', mic: 'mic', pin: 'map-pin', globe: 'globe' };
const I = {}; for (const k in icons) I[k] = R(`lucide-static/icons/${icons[k]}.svg`).replace(/<!--[\s\S]*?-->/g, '').replace(/^[\s\S]*?<svg[^>]*>/, '').replace('</svg>', '').replace(/\s+/g, ' ').trim();
const LAT = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215', VI = 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB';
const face = (fam, pkg, w) => [['latin', LAT], ['vietnamese', VI]].map(([s, u]) => `@font-face{font-family:"${fam}";font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${B(`@fontsource/${pkg}/files/${pkg}-${s}-${w}-normal.woff2`)}) format("woff2");unicode-range:${u}}`).join('');
const fonts = [400, 500, 600, 700, 800].map(w => face('Be Vietnam Pro', 'be-vietnam-pro', w)).join('') + face('Patrick Hand', 'patrick-hand', 400);
const kcss = R('katex/dist/katex.min.css').replace(/@font-face\{[^}]*\}/g, f => /Fraktur|SansSerif/.test(f) ? '' : f.replace(/src:[^}]*/, () => `src:url(data:font/woff2;base64,${B('katex/dist/' + f.match(/url\((fonts\/[^)]*woff2)\)/)[1])}) format("woff2")`));
const safe = s => s.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--'), raw = ['0-lang.js', '1-core.js', '2-ai.js', '3-views-a.js', '4-cards.js', '4-folders.js', '4-edit.js', '4-media.js', '4-views-b.js', '5-main.js'].map(src).join('\n');
const LOGO = JSON.parse(src('logo.json')), ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><rect width="160" height="160" rx="36" fill="#4b259f"/><g transform="translate(18.6 20.6) scale(1.17)"><path fill="#fff" d="${LOGO.l}"/><path fill="#ffd23f" d="${LOGO.r}"/></g></svg>`;
fs.mkdirSync(path.join(here, 'logo'), { recursive: true }); fs.writeFileSync(path.join(here, 'logo/learnv-icon.svg'), ICON);
const { code: js, TX } = await translate(raw, nm, path.join(here, 'src/lang'));
const page = web => `<!DOCTYPE html>
<html lang="vi"><head><meta charset="utf-8"><title>LearnV</title>${web ? '<meta name="claude:search" content="A study app in Vietnamese, English, Chinese, Japanese and Korean. People make flashcard decks with folders and subject labels, study them in several modes and games, take timed tests, track mistakes, grades and focus time, and ask an AI tutor for explanations and homework. Deep purple notebook look with a pen-nib V logo.">' : ''}
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer">
${web ? '' : `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data: blob:; media-src data: blob:; connect-src https: http://localhost:* http://127.0.0.1:*; form-action 'none'; base-uri 'none'">`}
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(ICON)}">
<style>${kcss}${fonts}
${src('app.css')}</style></head>
<body><aside id="side"></aside><main id="main"></main><dialog id="dlg"></dialog><div id="toasts"></div><div id="tip" role="tooltip" hidden></div>
<script>${safe(R('katex/dist/katex.min.js'))}</script><script>${safe(R('katex/dist/contrib/mhchem.min.js'))}</script><script>${safe(R('marked/marked.min.js'))}</script><script>${safe(R('dompurify/dist/purify.min.js'))}</script>
<script>'use strict';{
const TX = ${safe(JSON.stringify(TX))};
const WEB = ${web}, VERSION = 9, LOGO = ${JSON.stringify(LOGO)}, ICONS = ${JSON.stringify(I)};
${safe(js)}
}</script></body></html>`;
for (const [f, web] of [['learnv.html', false], ['web/index.html', true]]) { const html = page(web); fs.mkdirSync(path.join(here, 'web'), { recursive: true }); fs.writeFileSync(path.join(here, f), html); console.log(f, (html.length / 1024 | 0) + ' KB'); }
