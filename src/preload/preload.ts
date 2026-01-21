import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  loadNotes: () => ipcRenderer.invoke('notes:load'),
  saveNote: (note: any) => ipcRenderer.invoke('notes:save', note),
  deleteNote: (noteId: string) => ipcRenderer.invoke('notes:delete', noteId),
});
