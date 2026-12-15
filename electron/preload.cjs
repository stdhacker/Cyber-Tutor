const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('stdhackerAPI', {
  getAppInfo: () => ipcRenderer.invoke('stdhacker:getAppInfo'),
  saveStateFile: (jsonString) => ipcRenderer.invoke('stdhacker:saveStateFile', jsonString),
  loadStateFile: () => ipcRenderer.invoke('stdhacker:loadStateFile'),
  saveVaultFile: (jsonString) => ipcRenderer.invoke('stdhacker:saveVaultFile', jsonString),
  loadVaultFile: () => ipcRenderer.invoke('stdhacker:loadVaultFile'),
  aiChat: (payload) => ipcRenderer.invoke('stdhacker:aiChat', payload),
  listModels: (payload) => ipcRenderer.invoke('stdhacker:listModels', payload),
  ttsAudio: (payload) => ipcRenderer.invoke('stdhacker:ttsAudio', payload),
  translateToHindi: (payload) => ipcRenderer.invoke('stdhacker:translateToHindi', payload),
  verifyAppPin: (pin) => ipcRenderer.invoke('stdhacker:verifyAppPin', pin),
  openExternal: (url) => ipcRenderer.invoke('stdhacker:openExternal', url),
});
