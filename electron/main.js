import { app, BrowserWindow, shell, ipcMain, Tray, Menu, nativeImage } from 'electron';
import updaterPkg from 'electron-updater';
const { autoUpdater } = updaterPkg;
import windowStateKeeperPkg from 'electron-window-state';
const windowStateKeeper = windowStateKeeperPkg.default ?? windowStateKeeperPkg;
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isDev = process.env.NODE_ENV === 'development';

// ── Single instance lock ──────────────────────────────────────────────────────
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
  process.exit(0);
}

let win;
let tray;

// ── Save file path ────────────────────────────────────────────────────────────
const SAVE_PATH = path.join(app.getPath('userData'), 'save.json');

ipcMain.handle('save-game', (_e, data) => {
  if (data === null) {
    if (fs.existsSync(SAVE_PATH)) fs.unlinkSync(SAVE_PATH);
    return;
  }
  fs.writeFileSync(SAVE_PATH, JSON.stringify(data), 'utf8');
});

ipcMain.handle('load-game', () => {
  try {
    if (fs.existsSync(SAVE_PATH)) return JSON.parse(fs.readFileSync(SAVE_PATH, 'utf8'));
  } catch { /* corrupt save */ }
  return null;
});

ipcMain.handle('get-version', () => app.getVersion());

// ── Window controls ───────────────────────────────────────────────────────────
ipcMain.on('window-minimize',   () => win?.minimize());
ipcMain.on('window-maximize',   () => win?.isMaximized() ? win.unmaximize() : win.maximize());
ipcMain.on('window-close',      () => win?.close());
ipcMain.on('window-fullscreen', () => win?.setFullScreen(!win.isFullScreen()));
ipcMain.on('install-update',    () => autoUpdater.quitAndInstall());

// ── Splash screen ─────────────────────────────────────────────────────────────
function createSplash() {
  const splash = new BrowserWindow({
    width: 400, height: 300,
    frame: false, transparent: true,
    alwaysOnTop: true, skipTaskbar: true,
    resizable: false,
    icon: path.join(__dirname, '../public/icon.ico'),
    webPreferences: { nodeIntegration: false },
  });

  // Inline HTML splash — no external file needed
  splash.loadURL(`data:text/html,
    <html><body style="margin:0;background:#0d0d1a;display:flex;flex-direction:column;
    align-items:center;justify-content:center;height:100vh;font-family:sans-serif;color:#c8c8e8;
    border:2px solid #2a2a4a;border-radius:12px;box-sizing:border-box">
    <div style="font-size:64px;margin-bottom:12px">🏰</div>
    <div style="font-size:22px;font-weight:700;letter-spacing:2px;color:#c9a227">INFINITY CLICKER</div>
    <div style="font-size:12px;color:#7070a0;margin-top:8px">Loading…</div>
    </body></html>
  `);

  return splash;
}

// ── Create window ─────────────────────────────────────────────────────────────
function createWindow() {
  const winState = windowStateKeeper({ defaultWidth: 1400, defaultHeight: 860 });
  const splash = createSplash();

  win = new BrowserWindow({
    x: winState.x,
    y: winState.y,
    width:    winState.width,
    height:   winState.height,
    minWidth:  1100,
    minHeight: 700,
    title: 'Infinity Clicker',
    icon: path.join(__dirname, '../public/icon.ico'),
    backgroundColor: '#0d0d1a',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
    show: false,
    frame: true,
  });

  winState.manage(win);

  if (isDev) {
    win.loadURL('http://localhost:5173');
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  win.once('ready-to-show', () => {
    splash.close();
    if (winState.isFullScreen) {
      win.setFullScreen(true);
    } else {
      win.maximize(); // start maximized (windowed fullscreen feel)
    }
    win.show();
  });

  // Minimize to tray instead of closing
  win.on('close', (e) => {
    if (!app.isQuitting) {
      e.preventDefault();
      win.hide();
      tray?.displayBalloon({
        title: 'Infinity Clicker',
        content: 'Läuft im Hintergrund. Doppelklick auf das Tray-Icon zum Öffnen.',
        iconType: 'none',
      });
    }
  });

  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  win.webContents.on('before-input-event', (_e, input) => {
    if (input.key === 'F11' && input.type === 'keyDown') {
      win.setFullScreen(!win.isFullScreen());
    }
  });
}

// ── Tray ──────────────────────────────────────────────────────────────────────
function createTray() {
  const iconPath = path.join(__dirname, '../public/icon.ico');
  const icon = nativeImage.createFromPath(iconPath).resize({ width: 16, height: 16 });
  tray = new Tray(icon);
  tray.setToolTip('Infinity Clicker');

  const menu = Menu.buildFromTemplate([
    { label: 'Arcane Realm öffnen', click: () => { win?.show(); win?.focus(); } },
    { type: 'separator' },
    { label: 'Beenden', click: () => { app.isQuitting = true; app.quit(); } },
  ]);

  tray.setContextMenu(menu);
  tray.on('double-click', () => { win?.show(); win?.focus(); });
}

// ── Auto updater ──────────────────────────────────────────────────────────────
function setupUpdater() {
  if (isDev) return;

  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;

  autoUpdater.on('update-available',     (info) => { win?.webContents.send('update-available',  info); });
  autoUpdater.on('update-downloaded',    (info) => { win?.webContents.send('update-downloaded', info); });
  autoUpdater.on('download-progress',    (p)    => win?.webContents.send('download-progress', p));
  autoUpdater.on('error',                (err)  => console.error('Updater error:', err));

  setTimeout(() => autoUpdater.checkForUpdates().catch(e => console.error('checkForUpdates failed:', e)), 5000);
  setInterval(() => autoUpdater.checkForUpdates().catch(() => {}), 60 * 60 * 1000);
}

// ── App lifecycle ─────────────────────────────────────────────────────────────
app.whenReady().then(() => {
  createWindow();
  createTray();
  setupUpdater();
});

// Second instance → focus existing window
app.on('second-instance', () => {
  if (win) {
    if (win.isMinimized() || !win.isVisible()) win.show();
    win.focus();
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
  else win?.show();
});

app.on('before-quit', () => { app.isQuitting = true; });
