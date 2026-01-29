import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
    minimize: () => ipcRenderer.send('window-minimize'),
    maximize: () => ipcRenderer.send('window-maximize'),
    close: () => ipcRenderer.send('window-close'),
    chatSend: (data: { apiKey: string; message: string; history?: any[] }) =>
        ipcRenderer.invoke('chat-send', data),
});
