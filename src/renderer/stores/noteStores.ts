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
        if (!window.electronAPI || !window.electronAPI.loadNotes) {
          throw new Error('Это приложение работает только в Electron. Откройте его через Electron, а не в браузере.');
        }

        const notes = await window.electronAPI.loadNotes();
        this.notes = notes;
      } catch (err) {
        console.error('Failed to load notes', err);
        this.error = err instanceof Error ? err.message : 'Не удалось загрузить заметки';
      } finally {
        this.isLoading = false;
      }
    },
    async saveNote(note: Note) {
      this.isLoading = true;
      this.error = null;

      try {
        console.log('Saving note:', note);
        if (!window.electronAPI || !window.electronAPI.saveNote) {
          throw new Error('Это приложение работает только в Electron. Откройте его через Electron, а не в браузере.');
        }

        const result = await window.electronAPI.saveNote(note);
        console.log('Save result:', result);

        if (result && result.success) {
          // Не перезагружаем список сразу - это сделает App.vue после закрытия редактора
          // await this.loadNotes();
          return { success: true };
        } else {
          const errorMsg = result?.error || 'Не удалось сохранить заметку';
          this.error = errorMsg;
          return { success: false, error: errorMsg };
        }
      } catch (err) {
        console.error('Failed to save note', err);
        const errorMsg = err instanceof Error ? err.message : 'Не удалось сохранить заметку';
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
        if (!window.electronAPI || !window.electronAPI.deleteNote) {
          throw new Error('Это приложение работает только в Electron. Откройте его через Electron, а не в браузере.');
        }

        const result = await window.electronAPI.deleteNote(noteId);
        console.log('Delete result:', result);

        if (result && result.success) {
          // Не перезагружаем список сразу - это сделает App.vue после закрытия редактора
          // await this.loadNotes();
          return { success: true };
        } else {
          const errorMsg = result?.error || 'Не удалось удалить заметку';
          this.error = errorMsg;
          return { success: false, error: errorMsg };
        }
      } catch (err) {
        console.error('Failed to delete note', err);
        const errorMsg = err instanceof Error ? err.message : 'Не удалось удалить заметку';
        this.error = errorMsg;
        return { success: false, error: errorMsg };
      } finally {
        this.isLoading = false;
      }
    },
  },
});
