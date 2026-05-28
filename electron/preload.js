import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  // Save game
  saveGame: (data) => ipcRenderer.invoke('save-game', data),
  loadGame: ()     => ipcRenderer.invoke('load-game'),

  // Window controls
  minimize:   () => ipcRenderer.send('window-minimize'),
  maximize:   () => ipcRenderer.send('window-maximize'),
  close:      () => ipcRenderer.send('window-close'),
  toggleFullscreen: () => ipcRenderer.send('window-fullscreen'),

  // App info
  getVersion: () => ipcRenderer.invoke('get-version'),

  // Update events
  onUpdateAvailable:    (cb) => ipcRenderer.on('update-available',    (_, info) => cb(info)),
  onUpdateDownloaded:   (cb) => ipcRenderer.on('update-downloaded',   (_, info) => cb(info)),
  onDownloadProgress:   (cb) => ipcRenderer.on('download-progress',   (_, p)    => cb(p)),
  installUpdate: () => ipcRenderer.send('install-update'),
});
