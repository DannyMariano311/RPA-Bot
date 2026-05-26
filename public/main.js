const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const isDev = require('electron-is-dev');
//const isDev = await import('electron-is-dev').then(module => module.default || module);
const fs = require('fs');
const axios = require('axios');
const Store = require('electron-store');
const { exec, spawn } = require('child_process');

// Inicializar electron-store
const store = new Store();

let mainWindow;

function createWindow() {
  const preloadPath = path.join(__dirname, 'preload.js');
  
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      preload: preloadPath,
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      sandbox: true,
    },
  });

  const startUrl = isDev
    ? 'http://localhost:3000'
    : `file://${path.join(__dirname, '../build/index.html')}`;

  mainWindow.loadURL(startUrl);

  if (isDev) {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.on('ready', createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});

// IPC: Guardar configuración
ipcMain.handle('save-config', async (event, config) => {
  try {
    store.set('makeWebhookUrl', config.makeWebhookUrl);
    store.set('makeApiKey', config.makeApiKey || '');
    store.set('powerAutomateUrl', config.powerAutomateUrl);
    return { success: true, message: 'Configuración guardada correctamente' };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// IPC: Obtener configuración
ipcMain.handle('get-config', async (event) => {
  try {
    return {
      makeWebhookUrl: store.get('makeWebhookUrl', ''),
      makeApiKey: store.get('makeApiKey', ''),
      powerAutomateUrl: store.get('powerAutomateUrl', ''),
    };
  } catch (error) {
    return { error: error.message };
  }
});

// IPC: Enviar PDF a Make.com
ipcMain.handle('send-pdf-to-make', async (event, filePath) => {
  try {
    const makeWebhookUrl = store.get('makeWebhookUrl');

    if (!makeWebhookUrl) {
      return { success: false, error: 'URL de Make.com no configurada' };
    }

    if (!fs.existsSync(filePath)) {
      return { success: false, error: 'Archivo no encontrado' };
    }

    const fileStream = fs.createReadStream(filePath);
    const FormData = require('form-data');
    const formData = new FormData();
    formData.append('file', fileStream);

    const makeApiKey = store.get('makeApiKey', '');
    const headers = {
      ...formData.getHeaders(),
      ...(makeApiKey ? { 'x-make-apikey': makeApiKey } : {}),
    };

    const response = await axios.post(makeWebhookUrl, formData, {
      headers,
    });

    // Make.com devuelve los datos extraídos en response.data
    return {
      success: true,
      extractedData: response.data,
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.message || error.message,
      statusCode: error.response?.status,
    };
  }
});

// IPC: Enviar JSON validado a Power Automate
ipcMain.handle('send-to-power-automate', async (event, validatedData) => {
  try {
    const powerAutomateUrl = store.get('powerAutomateUrl');

    if (!powerAutomateUrl) {
      return { success: false, error: 'URL de Power Automate no configurada' };
    }

    // 1. Convertir a string
    const jsonString = JSON.stringify(validatedData);

    // 2. CODIFICAR PARA URL (Esto es lo que PAD espera según la documentación oficial)
    const encodedArgs = encodeURIComponent(jsonString);

    console.log('JSON a enviar a Power Automate:', jsonString);
    console.log('JSON codificado para URL:', encodedArgs);

    const comando = `start "" "${powerAutomateUrl}&inputArguments=${encodedArgs}"`;

    console.log('Lanzando la automatización...');
    exec(comando, (error, stdout, stderr) => {
        if (error) {
            console.error(`Error al ejecutar el flujo: ${error.message}`);
            return;
        }
        if (stderr) {
            console.error(`Error de sistema: ${stderr}`);
            return;
        }
        console.log('El flujo se ha enviado a ejecución.');
    });

    return {
      success: true,
      message: 'Datos enviados a Power Automate exitosamente',
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.message || error.message,
      statusCode: error.response?.status,
    };
  }
});

// IPC: Leer archivo PDF (validación)
ipcMain.handle('read-file', async (event, filePath) => {
  try {
    if (!fs.existsSync(filePath)) {
      return { success: false, error: 'Archivo no encontrado' };
    }

    const fileStats = fs.statSync(filePath);
    return {
      success: true,
      fileName: path.basename(filePath),
      fileSize: fileStats.size,
      filePath: filePath,
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
});
