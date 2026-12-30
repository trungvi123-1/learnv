// Vỏ máy tính của LearnV: mở index.html trong cửa sổ riêng, dữ liệu nằm ở thư mục người dùng (%APPDATA%\LearnV)
const { app, BrowserWindow, Menu, protocol, session, shell, net } = require('electron'), path = require('path'), fs = require('fs'), { pathToFileURL } = require('url');
const HOME = 'app://learnv/', MAX = 1.8;
app.setName('LearnV'); app.setAppUserModelId('com.learnv.desktop');
/* Địa chỉ cố định để cập nhật bản mới không làm mất dữ liệu */
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
let win; const file = () => path.join(app.getPath('userData'), 'cua-so.json');
const ours = u => String(u || '').startsWith(HOME), out = u => { if (/^https:\/\//i.test(u)) shell.openExternal(u); };
const MENU = { vi: ['Cắt', 'Chép', 'Dán', 'Chọn hết'], en: ['Cut', 'Copy', 'Paste', 'Select all'], zh: ['剪切', '复制', '粘贴', '全选'], ja: ['切り取り', 'コピー', '貼り付け', 'すべて選択'], ko: ['잘라내기', '복사', '붙여넣기', '모두 선택'] };
function open() {
  let b = {}; try { b = JSON.parse(fs.readFileSync(file(), 'utf8')); } catch { }
  const { screen } = require('electron'), seen = b.width && screen.getAllDisplays().some(({ workArea: a }) => b.x < a.x + a.width - 80 && b.x + b.width > a.x + 80 && b.y >= a.y - 10 && b.y < a.y + a.height - 80);
  win = new BrowserWindow({ width: 1320, height: 860, ...(seen ? { x: b.x, y: b.y, width: b.width, height: b.height } : {}), minWidth: 420, minHeight: 520, show: false, title: 'LearnV', backgroundColor: '#4b259f', icon: path.join(__dirname, 'icon.png'), webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false, backgroundThrottling: false } });
  if (seen && b.max) win.maximize(); const w = win, show = () => { if (!w.isDestroyed() && !w.isVisible()) w.show(); }; w.once('ready-to-show', show); setTimeout(show, 4000);
  const wc = win.webContents;
  wc.setWindowOpenHandler(({ url }) => { out(url); return { action: 'deny' }; });
  wc.on('will-navigate', (e, url) => { if (!ours(url)) { e.preventDefault(); out(url); } });
  wc.on('before-input-event', (e, k) => {
    if (k.type !== 'keyDown') return; const zoom = z => { wc.setZoomFactor(Math.min(MAX, Math.max(.6, z))); e.preventDefault(); };
    if (k.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); } if (k.key === 'F5') { wc.reload(); e.preventDefault(); }
    if ((k.control || k.meta) && !k.alt) { if (k.key === '+' || k.key === '=') zoom(wc.getZoomFactor() + .1); else if (k.key === '-') zoom(wc.getZoomFactor() - .1); else if (k.key === '0') zoom(1); }
  });
  wc.on('context-menu', async (e, p) => {
    if (!p.isEditable && !p.selectionText.trim()) return; const l = await wc.executeJavaScript('document.documentElement.lang').catch(() => 'vi'), m = MENU[String(l).slice(0, 2)] || MENU.en;
    Menu.buildFromTemplate([...(p.isEditable ? [{ role: 'cut', label: m[0], enabled: p.editFlags.canCut }] : []), { role: 'copy', label: m[1], enabled: p.editFlags.canCopy }, ...(p.isEditable ? [{ role: 'paste', label: m[2], enabled: p.editFlags.canPaste }, { type: 'separator' }, { role: 'selectAll', label: m[3] }] : [])]).popup({ window: win });
  });
  win.on('close', () => { try { fs.writeFileSync(file(), JSON.stringify({ ...win.getNormalBounds(), max: win.isMaximized() })); } catch { } });
  win.loadURL(HOME);
}
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    protocol.handle('app', r => { const u = new URL(r.url); return u.host === 'learnv' && u.pathname === '/' ? net.fetch(pathToFileURL(path.join(__dirname, 'index.html')).href) : new Response('', { status: 404 }); });
    session.defaultSession.setSpellCheckerLanguages([]); session.defaultSession.setSpellCheckerEnabled(false); // không tải từ điển, app chỉ ra mạng khi gọi AI
    const s = session.defaultSession, yes = (p, d) => ['notifications', 'fullscreen', 'clipboard-sanitized-write'].includes(p) || (p === 'media' && !(d?.mediaTypes || [d?.mediaType]).includes('video'));
    s.setPermissionRequestHandler((wc, p, cb, d) => cb(ours(d?.requestingUrl || wc?.getURL()) && yes(p, d))); s.setPermissionCheckHandler((wc, p, origin, d) => (origin + '/').startsWith(HOME) && yes(p, d));
    open();
  });
  app.on('window-all-closed', () => app.quit()); app.on('before-quit', () => { if (app.isReady()) session.defaultSession.flushStorageData(); });
}
