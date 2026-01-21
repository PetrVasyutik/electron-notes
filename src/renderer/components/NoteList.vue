<template>
  <div class="notes-list">
    <div
      v-if="notes.length === 0"
      class="notes-list__empty"
    >
      Заметок пока нет
    </div>

    <div
      v-else
      class="notes-list__items"
    >
      <article
        v-for="note in notes"
        :key="note.id"
        class="notes-list__item"
      >
        <div class="notes-list__header">
          <h2 class="notes-list__title" @click="handleNoteClick(note)">{{ note.title }}</h2>
          <button
            class="notes-list__edit-button"
            @click="handleNoteClick(note)"
            title="Редактировать заметку"
          >
            ✏️
          </button>
        </div>
        <p class="notes-list__preview" @click="handleNoteClick(note)">
          {{ note.content.slice(0, 120) }}<span v-if="note.content.length > 120">…</span>
        </p>
        <div class="notes-list__meta">
          <span>Создано: {{ formatDate(note.createdAt) }}</span>
          <span>Обновлено: {{ formatDate(note.updatedAt) }}</span>
        </div>
      </article>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Note } from '@/types/note';

defineProps<{
  notes: Note[];
}>();

function formatDate(value: string) {
  const date = new Date(value);
  return date.toLocaleString();
};

const emit = defineEmits<{
  edit: [note: Note];
}>();

function handleNoteClick(note: Note) {
  emit('edit', note);
};
</script>

<style scoped>
.notes-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.notes-list__empty {
  padding: 16px;
  border-radius: 8px;
  background: #f5f5f5;
  color: #666;
  text-align: center;
}

.notes-list__items {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.notes-list__item {
  padding: 12px 16px;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  transition: box-shadow 0.2s ease;
}

.notes-list__item:hover {
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.12);
}

.notes-list__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 4px;
}

.notes-list__title {
  margin: 0;
  font-size: 18px;
  flex: 1;
  cursor: pointer;
}

.notes-list__edit-button {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  transition: background 0.2s ease;
  flex-shrink: 0;
}

.notes-list__edit-button:hover {
  background: #f0f0f0;
}

.notes-list__preview {
  margin: 0 0 8px;
  color: #555;
  font-size: 14px;
  cursor: pointer;
}

.notes-list__meta {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #888;
}
</style>
