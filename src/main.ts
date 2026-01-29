import { app, BrowserWindow } from 'electron';
import path from 'path';

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (require('electron-squirrel-startup')) {
  app.quit();
}

const createWindow = () => {
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: 1000,
    height: 700,
    minWidth: 400,
    minHeight: 500,
    resizable: true,

    // --- SETTING EFEK KACA (GLASS) ---
    frame: false,            // Hilangkan bingkai default (tombol X/minimize bawaan)
    transparent: false,      // Disable transparency for solid clean theme & better resizing
    backgroundColor: '#ffffff', // Explicit white background

    // Khusus macOS: Efek blur native
    vibrancy: 'under-window',
    visualEffectState: 'active',

    // Windows:
    // backgroundMaterial: 'mica', // Optional
    // ---------------------------------

    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  // Maximize by default for "full width" feel
  mainWindow.maximize();

  // Load the index.html of the app.
  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`));
  }

  // IPC Handlers for Window Controls
  const { ipcMain, net } = require('electron');
  const { GoogleGenerativeAI } = require('@google/generative-ai');

  ipcMain.on('window-minimize', () => {
    mainWindow.minimize();
  });
  ipcMain.on('window-close', () => {
    mainWindow.close();
  });
  ipcMain.on('window-maximize', () => {
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize();
    } else {
      mainWindow.maximize();
    }
  });

  // IPC Handler for Chat
  ipcMain.handle('chat-send', async (event: any, { apiKey, message, history }: { apiKey: string, message: string, history: any[] }) => {
    if (!apiKey) {
      return { error: 'API Key is missing.' };
    }
    try {
      const genAI = new GoogleGenerativeAI(apiKey);

      // List of models to try in order of preference
      const modelsToTry = [
        'gemini-2.5-flash',
        'gemini-2.5-pro',
        'gemini-2.0-flash',
        'gemini-2.0-pro',
        'gemini-1.5-flash',
        'gemini-1.5-pro',
        'gemini-1.0-pro',
        'gemini-pro'
      ];

      let lastError;

      for (const modelName of modelsToTry) {
        try {
          console.log(`Attempting to use model: ${modelName}`);
          const model = genAI.getGenerativeModel({ model: modelName });

          const chat = model.startChat({
            history: history || [],
            generationConfig: {
              maxOutputTokens: 1000,
            },
          });

          const result = await chat.sendMessage(message);
          const response = await result.response;
          const text = response.text();
          return { text }; // Success!

        } catch (error: any) {
          console.error(`Failed with model ${modelName}:`, error.message);
          lastError = error;
          if (error.message.includes('404') || error.message.includes('400 G ada y')) {
            continue
          }
          break;
        }
      }


      throw lastError || new Error('No compatible models found.');

    } catch (error: any) {
      console.error("Critical Error in Chat Handler:", error);

      // DEBUG: Try to list models manually to see what is happening
      try {
        // If global fetch is available (Node 18+ or Electron), use it. If not, this might fail, but it's worth a try.
        // Electron usually has window.fetch but main process might need 'electron-fetch' or just standard native fetch if node version is high enough.
        // Re-using the apiKey to check permissions.

        console.log("--- DEBUGGING AVAILABLE MODELS ---");
        const listUrl = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
        const response = await net.fetch(listUrl); // Electron's net module or global fetch
        const data = await response.json();
        console.log("Available Models:", JSON.stringify(data, null, 2));
        console.log("----------------------------------");
      } catch (debugErr) {
        console.error("Failed to list models manually:", debugErr);
      }

      return { error: `Gemini Error: ${error.message}. Check terminal for available models.` };
    }
  });
};

app.on('ready', createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});