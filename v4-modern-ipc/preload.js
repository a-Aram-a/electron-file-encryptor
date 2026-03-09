const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  encryptFile: (inputPath, password) =>
    ipcRenderer.invoke('encrypt-file', inputPath, password),

  decryptFile: (inputPath, password) =>
    ipcRenderer.invoke('decrypt-file', inputPath, password),
});
