import { defineStore } from 'pinia';
import type { Note } from '@/types/note';

export const useNotesStore = defineStore('notes', {
  state: (): {
    notes: Note[];
    isLoading: boolean;
    error: string | null;
  } => ({
    notes: [],
    isLoading: false,
    error: null,
  }),

  actions: {
    async loadNotes() {
      this.isLoading = true;
      this.error = null;

      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const electronAPI = (window as any).electronAPI;

        if (!electronAPI || !electronAPI.loadNotes) {
          throw new Error('Это приложение работает только в Electron. Откройте его через Electron, а не в браузере.');
        }

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const notes = await electronAPI.loadNotes();
        this.notes = notes;
      } catch (err: any) {
        console.error('Failed to load notes', err);
        this.error = 'Не удалось загрузить заметки';
      } finally {
        this.isLoading = false;
      }
    },
    async saveNote(note: Note) {
      this.isLoading = true;
      this.error = null;

      try {
        console.log('Saving note:', note);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const electronAPI = (window as any).electronAPI;

        if (!electronAPI || !electronAPI.saveNote) {
          throw new Error('Это приложение работает только в Electron. Откройте его через Electron, а не в браузере.');
        }

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const result = await electronAPI.saveNote(note);
        console.log('Save result:', result);

        if (result && result.success) {
          // Перезагружаем список заметок после сохранения
          await this.loadNotes();
          return { success: true };
        } else {
          const errorMsg = result?.error || 'Не удалось сохранить заметку';
          this.error = errorMsg;
          return { success: false, error: errorMsg };
        }
      } catch (err: any) {
        console.error('Failed to save note', err);
        const errorMsg = err.message || 'Не удалось сохранить заметку';
        this.error = errorMsg;
        return { success: false, error: errorMsg };
      } finally {
        this.isLoading = false;
      }
    },
    async deleteNote(noteId: string) {
      this.isLoading = true;
      this.error = null;

      try {
        console.log('Deleting note:', noteId);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const electronAPI = (window as any).electronAPI;

        if (!electronAPI || !electronAPI.deleteNote) {
          throw new Error('Это приложение работает только в Electron. Откройте его через Electron, а не в браузере.');
        }

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const result = await electronAPI.deleteNote(noteId);
        console.log('Delete result:', result);

        if (result && result.success) {
          // Перезагружаем список заметок после удаления
          await this.loadNotes();
          return { success: true };
        } else {
          const errorMsg = result?.error || 'Не удалось удалить заметку';
          this.error = errorMsg;
          return { success: false, error: errorMsg };
        }
      } catch (err: any) {
        console.error('Failed to delete note', err);
        const errorMsg = err.message || 'Не удалось удалить заметку';
        this.error = errorMsg;
        return { success: false, error: errorMsg };
      } finally {
        this.isLoading = false;
      }
    },
  },
});
