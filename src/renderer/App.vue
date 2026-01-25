<template>
  <div class="app">
    <header class="app__header">
      <div>
        <h1>Electron Notes Manager</h1>
        <p class="app__subtitle">Простое приложение для заметок на Electron + Vue 3</p>
      </div>
      <button class="app__create-button" @click="onCreateNote">
        Создать заметку
      </button>
    </header>

    <main class="app__content">
      <NoteEditor
        v-if="showEditor"
        :key="editingNote?.id || 'new'"
        :note="editingNote"
        @close="onCloseEditor"
        @saved="onNoteSaved"
        @deleted="onNoteDeleted"
      />

      <section v-else class="app__section">
        <h2 class="app__section-title">Заметки</h2>

        <div v-if="notesStore.isLoading" class="app__status">
          Загрузка заметок...
        </div>

        <div v-else-if="notesStore.error" class="app__status app__status--error">
          {{ notesStore.error }}
        </div>

        <NotesList v-else :notes="notesStore.notes" @edit="onEditNote" />
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, nextTick } from 'vue';
import { useNotesStore } from '@/stores/noteStores';
import NotesList from '@/components/NoteList.vue';
import NoteEditor from '@/components/NoteEditor.vue';
import type { Note } from '@/types/note';

const notesStore = useNotesStore();
const showEditor = ref(false);
const editingNote = ref<Note | null>(null);

onMounted(() => {
  notesStore.loadNotes();
});

// Отслеживаем открытие редактора и активируем окно
watch(showEditor, async (newValue) => {
  if (newValue) {
    // Активируем окно сразу (не ждём завершения)
    if (window.electronAPI && window.electronAPI.focusWindow) {
      window.electronAPI.focusWindow().catch(() => {});
    }
    
    // Устанавливаем фокус сразу после рендера
    await nextTick();
    
    const setFocus = () => {
      const titleInput = document.getElementById('title') as HTMLInputElement;
      if (titleInput) {
        titleInput.focus();
        if (document.activeElement !== titleInput) {
          setTimeout(() => {
            if (titleInput && document.activeElement !== titleInput) {
              titleInput.click();
              titleInput.focus();
            }
          }, 10);
        }
      }
    };
    
    // Множественные попытки через requestAnimationFrame
    setFocus();
    requestAnimationFrame(setFocus);
    requestAnimationFrame(() => requestAnimationFrame(setFocus));
    
    // Также пробуем через короткие setTimeout
    setTimeout(setFocus, 0);
    setTimeout(setFocus, 10);
    setTimeout(setFocus, 20);
    setTimeout(setFocus, 50);
    setTimeout(setFocus, 100);
    setTimeout(setFocus, 200);
    setTimeout(setFocus, 300);
  }
});

async function onCreateNote() {
  editingNote.value = null;
  showEditor.value = true;
  
  // Активируем окно перед открытием редактора
  if (window.electronAPI && window.electronAPI.focusWindow) {
    try {
      // Активируем окно с задержкой, чтобы оно успело отрендериться
      setTimeout(async () => {
        if (window.electronAPI && window.electronAPI.focusWindow) {
          await window.electronAPI.focusWindow();
          // Даём время окну активироваться
          await new Promise(resolve => setTimeout(resolve, 200));
          // Активируем ещё раз для гарантии
          await window.electronAPI.focusWindow();
        }
      }, 50);
    } catch (err) {
      console.warn('Failed to focus window:', err);
    }
  }
};

function onEditNote(note: Note) {
  editingNote.value = note;
  showEditor.value = true;
};

function onCloseEditor() {
  showEditor.value = false;
  editingNote.value = null;
};

function onNoteSaved() {
  // Заметка уже сохранена через store в компоненте редактора
  // Перезагружаем список заметок после сохранения
  notesStore.loadNotes();
  showEditor.value = false;
  editingNote.value = null;
};

async function onNoteDeleted() {
  // Заметка уже удалена через store в компоненте редактора
  // Закрываем редактор сначала
  showEditor.value = false;
  editingNote.value = null;
  
  // Активируем окно сразу после закрытия редактора с задержкой
  // Задержка нужна, чтобы окно успело закрыть диалог
  setTimeout(async () => {
    if (window.electronAPI && window.electronAPI.focusWindow) {
      try {
        await window.electronAPI.focusWindow();
        // Даём больше времени окну активироваться
        await new Promise(resolve => setTimeout(resolve, 300));
        // Активируем ещё раз для гарантии
        await window.electronAPI.focusWindow();
      } catch (err) {
        console.warn('Failed to focus window after delete:', err);
      }
    }
  }, 100);
  
  // Затем перезагружаем список заметок после удаления
  // Это делаем асинхронно, чтобы не блокировать UI
  notesStore.loadNotes().then(() => {
    // После завершения загрузки снова активируем окно
    setTimeout(() => {
      if (window.electronAPI && window.electronAPI.focusWindow) {
        window.electronAPI.focusWindow().catch(() => {});
      }
    }, 200);
  });
};
</script>

<style scoped>
.app {
  min-height: 100vh;
  padding: 16px 24px;
  background: #f0f2f5;
  color: #222;
  box-sizing: border-box;
}

.app__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.app__subtitle {
  margin: 4px 0 0;
  color: #666;
  font-size: 14px;
}

.app__create-button {
  padding: 8px 16px;
  border-radius: 6px;
  border: none;
  background: #3b82f6;
  color: #fff;
  font-size: 14px;
  cursor: pointer;
  transition: background 0.15s ease;
}

.app__create-button:hover {
  background: #2563eb;
}

.app__content {
  max-width: 960px;
  margin: 0 auto;
}

.app__section-title {
  margin: 0 0 12px;
  font-size: 18px;
}

.app__status {
  padding: 12px 16px;
  border-radius: 8px;
  background: #f5f5f5;
  color: #555;
}

.app__status--error {
  background: #fee2e2;
  color: #b91c1c;
}
</style>
