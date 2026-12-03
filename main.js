const { app, BrowserWindow, nativeTheme, clipboard } = require('electron');
const path = require('path');

nativeTheme.themeSource = 'dark';

// Lets other apps (Raycast, Shortcuts, a shell script) hand Pocketknife a
// tool + input to run, e.g. pocketknife://tool/uuid?count=50 or
// pocketknife://tool/json?action=validate with the JSON on the clipboard.
const PROTOCOL = 'pocketknife';
app.setAsDefaultProtocolClient(PROTOCOL);

function parseDeepLink(rawUrl) {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return null;
  }
  if (parsed.protocol !== `${PROTOCOL}:`) return null;

  const parts = (parsed.hostname + parsed.pathname).split('/').filter(Boolean);
  if (parts[0] !== 'tool' || !parts[1]) return null;

  const params = Object.fromEntries(parsed.searchParams.entries());
  if (params.input == null) {
    const clip = clipboard.readText();
    if (clip) params.input = clip;
  }
  return { toolId: parts[1], params };
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  let mainWindow = null;
  let pendingDeepLink = null;

  function dispatchDeepLink(link) {
    if (!link) return;
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('deeplink', link);
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    } else {
      pendingDeepLink = link;
      app.whenReady().then(() => {
        if (!mainWindow) createWindow();
      });
    }
  }

  function createWindow() {
    mainWindow = new BrowserWindow({
      width: 1100,
      height: 760,
      minWidth: 760,
      minHeight: 480,
      title: 'Pocketknife',
      icon: path.join(__dirname, 'build/icon.png'),
      webPreferences: {
        preload: path.join(__dirname, 'preload.js'),
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true
      }
    });

    mainWindow.loadFile('index.html');
    mainWindow.webContents.once('did-finish-load', () => {
      if (pendingDeepLink) {
        mainWindow.webContents.send('deeplink', pendingDeepLink);
        pendingDeepLink = null;
      }
    });
    mainWindow.on('closed', () => { mainWindow = null; });
  }

  // macOS delivers the URL via this event, cold start included.
  app.on('open-url', (event, rawUrl) => {
    event.preventDefault();
    dispatchDeepLink(parseDeepLink(rawUrl));
  });

  // A second launch (e.g. another "open url" while already running) lands here instead.
  app.on('second-instance', (event, argv) => {
    const urlArg = argv.find((a) => a.startsWith(`${PROTOCOL}://`));
    if (urlArg) dispatchDeepLink(parseDeepLink(urlArg));
    else if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });

  app.whenReady().then(createWindow);

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
}
