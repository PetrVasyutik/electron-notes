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
import { ref, onMounted } from 'vue';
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

function onCreateNote() {
  editingNote.value = null;
  showEditor.value = true;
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
  showEditor.value = false;
  editingNote.value = null;
};

function onNoteDeleted() {
  // Заметка уже удалена через store в компоненте редактора
  showEditor.value = false;
  editingNote.value = null;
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
