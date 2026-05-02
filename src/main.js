const { app, BrowserWindow, shell, session } = require('electron');
const path = require('path');
const { createServer } = require('./server');

// Reduce throttling to keep results consistent in background.
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('disable-background-timer-throttling');
app.commandLine.appendSwitch('disable-backgrounding-occluded-windows');
app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');

if (!app.requestSingleInstanceLock()) {
  app.quit();
}

let mainWindow = null;
let serverCtx = null;

async function createMainWindow() {
  serverCtx = await createServer();

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    backgroundColor: '#111111',
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      backgroundThrottling: false,
      sandbox: true,
    }
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    // Open external links in default browser
    if (/^https?:\/\//.test(url)) {
      shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  // Block external network requests to ensure offline purity
  const filter = { urls: ['*://*/*'] };
  session.defaultSession.webRequest.onBeforeRequest(filter, (details, callback) => {
    const url = details.url;
    if (url.startsWith('http://127.0.0.1:') || url.startsWith('http://localhost:')) {
      return callback({ cancel: false });
    }
    return callback({ cancel: true });
  });
  await mainWindow.loadURL(serverCtx.url);
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.on('second-instance', () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  }
});

app.whenReady().then(createMainWindow);

app.on('window-all-closed', () => {
  // Quit the app and close the internal server
  if (serverCtx && serverCtx.server) {
    try { serverCtx.server.close(); } catch {}
  }
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
});
