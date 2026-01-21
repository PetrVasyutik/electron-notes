<template>
  <div class="note-editor">
    <div class="note-editor__header">
      <h2>{{ note ? 'Редактировать заметку' : 'Создать заметку' }}</h2>
      <button class="note-editor__close" @click="$emit('close')">✕</button>
    </div>

    <form @submit.prevent="handleSubmit" class="note-editor__form">
      <div class="note-editor__field">
        <label for="title">Заголовок *</label>
        <input
          id="title"
          v-model="formData.title"
          type="text"
          required
          placeholder="Введите заголовок заметки"
          class="note-editor__input"
        />
        <span v-if="errors.title" class="note-editor__error">{{ errors.title }}</span>
      </div>

      <div class="note-editor__field">
        <label for="content">Содержимое</label>
        <textarea
          id="content"
          v-model="formData.content"
          rows="10"
          placeholder="Введите содержимое заметки"
          class="note-editor__textarea"
        ></textarea>
      </div>

      <div class="note-editor__actions">
        <div class="note-editor__actions-left">
          <button
            v-if="note"
            type="button"
            @click="handleDelete"
            :disabled="isDeleting || isSaving"
            class="note-editor__button note-editor__button--delete"
          >
            {{ isDeleting ? 'Удаление...' : '🗑️ Удалить' }}
          </button>
        </div>
        <div class="note-editor__actions-right">
          <button type="button" @click="$emit('close')" class="note-editor__button note-editor__button--cancel">
            Отмена
          </button>
          <button type="submit" :disabled="isSaving || isDeleting" class="note-editor__button note-editor__button--save">
            {{ isSaving ? 'Сохранение...' : 'Сохранить' }}
          </button>
        </div>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useNotesStore } from '@/stores/noteStores';
import type { Note } from '@/types/note';

const props = defineProps<{
  note?: Note | null;
}>();

const emit = defineEmits<{
  close: [];
  saved: [];
  deleted: [];
}>();

const formData = ref({
  id: '',
  title: '',
  content: '',
  createdAt: '',
  updatedAt: ''
});

const errors = ref<{ title?: string }>({});
const isSaving = ref(false);
const isDeleting = ref(false);
const notesStore = useNotesStore();

onMounted(() => {
  if (props.note) {
    // Редактирование существующей заметки
    formData.value = {
      id: props.note.id,
      title: props.note.title,
      content: props.note.content,
      createdAt: props.note.createdAt,
      updatedAt: props.note.updatedAt
    };
  } else {
    // Создание новой заметки
    formData.value = {
      id: '',
      title: '',
      content: '',
      createdAt: '',
      updatedAt: ''
    };
  }
});

function validate() {
  errors.value = {};

  if (!formData.value.title.trim()) {
    errors.value.title = 'Заголовок обязателен';
    return false;
  }

  return true;
}

async function handleSubmit() {
  if (!validate()) {
    return;
  }

  isSaving.value = true;

  try {
    const noteToSave: Note = {
      id: formData.value.id || Date.now().toString(),
      title: formData.value.title.trim(),
      content: formData.value.content.trim(),
      createdAt: formData.value.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const result = await notesStore.saveNote(noteToSave);

    if (result && result.success) {
      emit('saved');
      emit('close');
    } else {
      const errorMsg = result?.error || 'Неизвестная ошибка';
      console.error('Save failed:', errorMsg, result);
      alert('Ошибка при сохранении: ' + errorMsg);
    }
  } catch (err: any) {
    console.error('Failed to save note', err);
    alert('Ошибка при сохранении заметки: ' + (err.message || String(err)));
  } finally {
    isSaving.value = false;
  }
}

async function handleDelete() {
  if (!props.note || !props.note.id) {
    return;
  }

  // Подтверждение удаления
  if (!confirm('Вы уверены, что хотите удалить эту заметку? Это действие нельзя отменить.')) {
    return;
  }

  isDeleting.value = true;

  try {
    const result = await notesStore.deleteNote(props.note.id);

    if (result && result.success) {
      emit('deleted');
      emit('close');
    } else {
      const errorMsg = result?.error || 'Неизвестная ошибка';
      console.error('Delete failed:', errorMsg, result);
      alert('Ошибка при удалении: ' + errorMsg);
    }
  } catch (err: any) {
    console.error('Failed to delete note', err);
    alert('Ошибка при удалении заметки: ' + (err.message || String(err)));
  } finally {
    isDeleting.value = false;
  }
}
</script>

<style scoped>
.note-editor {
  background: white;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.note-editor__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.note-editor__header h2 {
  margin: 0;
  font-size: 20px;
}

.note-editor__close {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #666;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
}

.note-editor__close:hover {
  background: #f0f0f0;
}

.note-editor__form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.note-editor__field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.note-editor__field label {
  font-weight: 500;
  color: #333;
}

.note-editor__input,
.note-editor__textarea {
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
  font-family: inherit;
}

.note-editor__input:focus,
.note-editor__textarea:focus {
  outline: none;
  border-color: #3b82f6;
}

.note-editor__textarea {
  resize: vertical;
  min-height: 200px;
}

.note-editor__error {
  color: #dc2626;
  font-size: 12px;
}

.note-editor__actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-top: 8px;
}

.note-editor__actions-left {
  display: flex;
  gap: 12px;
}

.note-editor__actions-right {
  display: flex;
  gap: 12px;
}

.note-editor__button {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: background 0.15s ease;
}

.note-editor__button--cancel {
  background: #f3f4f6;
  color: #374151;
}

.note-editor__button--cancel:hover {
  background: #e5e7eb;
}

.note-editor__button--save {
  background: #3b82f6;
  color: white;
}

.note-editor__button--save:hover:not(:disabled) {
  background: #2563eb;
}

.note-editor__button--save:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.note-editor__button--delete {
  background: #dc2626;
  color: white;
}

.note-editor__button--delete:hover:not(:disabled) {
  background: #b91c1c;
}

.note-editor__button--delete:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
