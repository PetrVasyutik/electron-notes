import { contextBridge } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  // Здесь будут методы для IPC коммуникации
});
