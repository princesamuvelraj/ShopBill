const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('desktop', {
  refocus: () => ipcRenderer.send('refocus'),
  saveBackup: (text) => ipcRenderer.send('auto-backup', text),
});
