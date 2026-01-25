import { contextBridge, ipcRenderer } from 'electron';
import type { Note } from '../renderer/types/note';

contextBridge.exposeInMainWorld('electronAPI', {
  loadNotes: (): Promise<Note[]> => ipcRenderer.invoke('notes:load'),
  saveNote: (note: Note) => ipcRenderer.invoke('notes:save', note),
  deleteNote: (noteId: string) => ipcRenderer.invoke('notes:delete', noteId),
  focusWindow: (): Promise<{ success: boolean }> => ipcRenderer.invoke('window:focus'),
  focusInput: (): Promise<{ success: boolean }> => ipcRenderer.invoke('window:focusInput'),
  showConfirmDialog: (options: { message: string; title?: string }): Promise<{ confirmed: boolean }> => 
    ipcRenderer.invoke('dialog:confirm', options),
  // Добавляем метод для подписки на события от main процесса
  onFocusInput: (callback: () => void) => {
    ipcRenderer.on('focus-input-field', callback);
    // Возвращаем функцию для отписки
    return () => {
      ipcRenderer.removeListener('focus-input-field', callback);
    };
  },
});
