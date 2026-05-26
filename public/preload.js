const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electron', {
  // Configuración
  saveConfig: (config) => ipcRenderer.invoke('save-config', config),
  getConfig: () => ipcRenderer.invoke('get-config'),

  // Procesamiento de archivos
  sendPdfToMake: (filePath) => ipcRenderer.invoke('send-pdf-to-make', filePath),
  sendToPowerAutomate: (validatedData) =>
    ipcRenderer.invoke('send-to-power-automate', validatedData),
  readFile: (filePath) => ipcRenderer.invoke('read-file', filePath),
});
