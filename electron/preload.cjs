// electron/preload.cjs
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  isElectron: true,

  // Model path
  selectModelFile: () => ipcRenderer.invoke('select-model-file'),
  getModelPath: () => ipcRenderer.invoke('get-model-path'),
  setModelPath: (modelPath) => ipcRenderer.invoke('set-model-path', modelPath),

  // llama-server lifecycle
  startLlamaServer: () => ipcRenderer.invoke('start-llama-server'),
  stopLlamaServer: () => ipcRenderer.invoke('stop-llama-server'),
  getLlamaStatus: () => ipcRenderer.invoke('get-llama-status'),
});