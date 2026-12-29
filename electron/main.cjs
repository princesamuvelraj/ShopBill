const { app, BrowserWindow, Menu, ipcMain } = require('electron');
const fs = require('fs');
const path = require('path');
let win;

// Keep the data folder used by earlier versions, so renaming the app loses nothing
app.setPath('userData', path.join(app.getPath('appData'), 'ShopBill'));

ipcMain.on('refocus', () => { if (win) { win.blur(); win.focus(); } });

// Documents\Shop Billing Backups: one file per day, last 7 days kept
ipcMain.on('auto-backup', (e, text) => {
  if (e.sender !== win?.webContents || typeof text !== 'string') return;
  try {
    const dir = path.join(app.getPath('documents'), 'Shop Billing Backups');
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, `auto-${new Date().toLocaleDateString('en-CA')}.json`);
    // Fewer bills than the saved copy means data was lost or restored: keep the old copy
    if (fs.existsSync(file)) {
      const count = (t) => { try { return JSON.parse(t).data.bills.length; } catch { return 0; } };
      if (count(text) < count(fs.readFileSync(file, 'utf8'))) fs.copyFileSync(file, file.replace('.json', `-before-${Date.now()}.json`));
    }
    fs.writeFileSync(file + '.tmp', text);
    fs.renameSync(file + '.tmp', file);
    fs.readdirSync(dir).filter((f) => /^auto-\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort().slice(0, -7)
      .forEach((f) => fs.unlinkSync(path.join(dir, f)));
  } catch (err) { console.error('Auto backup failed:', err.message); }
});

function open() {
  win = new BrowserWindow({
    width: 430, height: 860, minWidth: 360, minHeight: 600, useContentSize: true,
    backgroundColor: '#0b1020', autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (e) => e.preventDefault());
  win.loadFile(path.join(__dirname, '../dist/index.html'));
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { win.restore(); win.focus(); } });
  app.whenReady().then(() => { Menu.setApplicationMenu(null); open(); });
  app.on('window-all-closed', () => app.quit());
}
