const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const { autoUpdater } = require('electron-updater');

let mainWindow;

// --- Config for custom data path ---
const getConfigFile = () => path.join(app.getPath('userData'), 'config.json');

function loadConfig() {
  const configFile = getConfigFile();
  if (fs.existsSync(configFile)) {
    try {
      return JSON.parse(fs.readFileSync(configFile, 'utf-8'));
    } catch (e) {
      console.error('Failed to load config', e);
    }
  }
  return {};
}

function saveConfig(config) {
  fs.writeFileSync(getConfigFile(), JSON.stringify(config, null, 2));
}

// Data directories
function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return dir;
}

const getDataDir = () => {
  const config = loadConfig();
  if (config.customDataPath && fs.existsSync(config.customDataPath)) {
    return ensureDir(config.customDataPath);
  }
  return ensureDir(path.join(app.getPath('userData'), 'cute-diary-data'));
};

const getDiaryDir = () => ensureDir(path.join(getDataDir(), 'diary'));
const getScrapbookDir = () => ensureDir(path.join(getDataDir(), 'scrapbook'));

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    },
    titleBarStyle: 'hiddenInset',
    backgroundColor: '#FFF5F5',
    show: false
  });

  mainWindow.loadFile('index.html');
  mainWindow.once('ready-to-show', () => mainWindow.show());

  // --- Auto-update ---
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;

  autoUpdater.on('update-available', (info) => {
    mainWindow.webContents.send('update-status', {
      status: 'available',
      version: info.version
    });
  });

  autoUpdater.on('download-progress', (progress) => {
    mainWindow.webContents.send('update-status', {
      status: 'downloading',
      percent: Math.round(progress.percent)
    });
  });

  autoUpdater.on('update-downloaded', (info) => {
    mainWindow.webContents.send('update-status', {
      status: 'downloaded',
      version: info.version
    });
  });

  autoUpdater.on('error', (err) => {
    console.error('Auto-update error:', err);
  });

  // Check for updates after a short delay
  setTimeout(() => {
    autoUpdater.checkForUpdates().catch(err => {
      console.error('Update check failed:', err);
    });
  }, 3000);
}

// === Diary IPC ===
ipcMain.handle('diary:save', async (_, date, data) => {
  fs.writeFileSync(path.join(getDiaryDir(), `${date}.json`), JSON.stringify(data, null, 2));
  return true;
});

ipcMain.handle('diary:load', async (_, date) => {
  const p = path.join(getDiaryDir(), `${date}.json`);
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf-8')) : null;
});

ipcMain.handle('diary:list', async () => {
  return fs.readdirSync(getDiaryDir()).filter(f => f.endsWith('.json')).map(f => f.replace('.json', ''));
});

// === Scrapbook IPC ===
ipcMain.handle('scrapbook:save', async (_, pageId, data) => {
  fs.writeFileSync(path.join(getScrapbookDir(), `${pageId}.json`), JSON.stringify(data, null, 2));
  return true;
});

ipcMain.handle('scrapbook:load', async (_, pageId) => {
  const p = path.join(getScrapbookDir(), `${pageId}.json`);
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf-8')) : null;
});

ipcMain.handle('scrapbook:list', async () => {
  const dir = getScrapbookDir();
  return fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => {
    const data = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf-8'));
    return { id: f.replace('.json', ''), title: data.title || '未命名' };
  });
});

ipcMain.handle('scrapbook:delete', async (_, pageId) => {
  const p = path.join(getScrapbookDir(), `${pageId}.json`);
  if (fs.existsSync(p)) { fs.unlinkSync(p); return true; }
  return false;
});

// === Settings IPC ===
ipcMain.handle('settings:getDataPath', async () => getDataDir());
ipcMain.handle('settings:openDataDir', async () => {
  const { shell } = require('electron');
  shell.openPath(getDataDir());
});

ipcMain.handle('settings:changeDataDir', async () => {
  const { dialog } = require('electron');
  const result = await dialog.showOpenDialog(mainWindow, {
    title: '选择新的数据存储目录',
    properties: ['openDirectory', 'createDirectory']
  });

  if (result.canceled || !result.filePaths.length) return null;

  const newDir = result.filePaths[0];
  const oldDir = getDataDir();

  if (newDir === oldDir) return null;

  try {
    // Copy all contents from oldDir to newDir
    const { copyDirSync } = require('./copy_dir.js');
    copyDirSync(oldDir, newDir);

    // Save new path to config
    const config = loadConfig();
    config.customDataPath = newDir;
    saveConfig(config);

    // Relaunch app to apply changes safely
    app.relaunch();
    app.exit();

    return newDir;
  } catch (error) {
    console.error('Failed to change data dir:', error);
    dialog.showErrorBox('移动数据失败', error.message);
    return null;
  }
});

// === Custom Stickers IPC ===
const getStickersDir = () => ensureDir(path.join(getDataDir(), 'stickers'));

ipcMain.handle('stickers:import', async () => {
  const { dialog } = require('electron');
  const result = await dialog.showOpenDialog(mainWindow, {
    title: '选择贴纸图片',
    filters: [{ name: '图片', extensions: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'] }],
    properties: ['openFile', 'multiSelections']
  });
  if (result.canceled || !result.filePaths.length) return [];
  const imported = [];
  for (const src of result.filePaths) {
    const ext = path.extname(src);
    const name = `sticker-${Date.now()}-${Math.random().toString(36).slice(2, 6)}${ext}`;
    const dest = path.join(getStickersDir(), name);
    fs.copyFileSync(src, dest);
    imported.push({ name, path: dest });
  }
  return imported;
});

ipcMain.handle('stickers:list', async () => {
  const dir = getStickersDir();
  const exts = ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg'];
  return fs.readdirSync(dir)
    .filter(f => exts.includes(path.extname(f).toLowerCase()))
    .map(f => ({ name: f, path: path.join(dir, f) }));
});

ipcMain.handle('stickers:delete', async (_, filename) => {
  const p = path.join(getStickersDir(), filename);
  if (fs.existsSync(p)) { fs.unlinkSync(p); return true; }
  return false;
});

// === Auto-update IPC ===
ipcMain.handle('updater:install', async () => {
  autoUpdater.quitAndInstall();
});

app.whenReady().then(createWindow);
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
