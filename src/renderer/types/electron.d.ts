import type { Note } from '@/types/note';

export interface IpcResponse<T = unknown> {
  success: boolean;
  error?: string;
  data?: T;
}

export interface ElectronAPI {
  loadNotes: () => Promise<Note[]>;
  saveNote: (note: Note) => Promise<IpcResponse>;
  deleteNote: (noteId: string) => Promise<IpcResponse>;
  focusWindow: () => Promise<{ success: boolean }>;
  focusInput: () => Promise<{ success: boolean }>;
  showConfirmDialog: (options: { message: string; title?: string }) => Promise<{ confirmed: boolean }>;
  onFocusInput: (callback: () => void) => () => void;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
