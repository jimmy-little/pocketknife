const { contextBridge, ipcRenderer } = require('electron');

// Bridges the pocketknife:// deep links (Raycast, Shortcuts, a shell script)
// that main.js parses into a { toolId, params } payload for the renderer.
contextBridge.exposeInMainWorld('pocketknife', {
  onDeepLink(callback) {
    ipcRenderer.on('deeplink', (_evt, link) => callback(link));
  }
});
