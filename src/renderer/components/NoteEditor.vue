<template>
  <div class="note-editor">
    <ConfirmDialog
      :visible="showConfirmDialog"
      title="Подтверждение удаления"
      message="Вы уверены, что хотите удалить эту заметку? Это действие нельзя отменить."
      @confirm="handleConfirmDelete"
      @cancel="showConfirmDialog = false"
    />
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
          autofocus
          tabindex="1"
          placeholder="Введите заголовок заметки"
          class="note-editor__input"
          ref="titleInputRef"
          @mousedown="handleInputMouseDown"
          @click="handleInputMouseDown"
          @focus="handleInputFocus"
          @mouseup="handleInputMouseDown"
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
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue';
import { useNotesStore } from '@/stores/noteStores';
import type { Note } from '@/types/note';
import ConfirmDialog from './ConfirmDialog.vue';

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
const titleInputRef = ref<HTMLInputElement | null>(null);
const showConfirmDialog = ref(false);

// Обработчики событий для поля ввода
async function handleInputMouseDown(event: MouseEvent) {
  // Принудительно устанавливаем фокус при клике
  const target = event.target as HTMLInputElement;
  if (target) {
    // Активируем окно перед установкой фокуса (с задержкой для гарантии активации)
    if (window.electronAPI && window.electronAPI.focusWindow) {
      try {
        await window.electronAPI.focusWindow();
        // Даём время окну активироваться
        await new Promise(resolve => setTimeout(resolve, 100));
      } catch (err) {
        console.warn('Failed to focus window:', err);
      }
    }
    
    // Устанавливаем фокус
    target.focus();
    
    // Выделяем текст для визуального подтверждения фокуса
    if (target.select) {
      target.select();
    }
    
    // Если фокус не установился, пробуем через click
    if (document.activeElement !== target) {
      setTimeout(() => {
        if (target) {
          target.click();
          target.focus();
          if (target.select) {
            target.select();
          }
        }
      }, 50);
    }
  }
}

function handleInputFocus() {
  console.log('[handleInputFocus] Input field received focus');
}

function initializeForm() {
  // Сбрасываем состояния при открытии редактора
  isSaving.value = false;
  isDeleting.value = false;
  errors.value = {};
  
  console.log('[initializeForm] Form initialized, isSaving:', isSaving.value, 'isDeleting:', isDeleting.value);
  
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
}

async function focusFirstField() {
  // Активируем окно Electron
  if (window.electronAPI && window.electronAPI.focusWindow) {
    window.electronAPI.focusWindow().catch(() => {});
  }
  
  await nextTick();
  
  // Пробуем установить фокус через main процесс (более надёжно)
  if (window.electronAPI && window.electronAPI.focusInput) {
    try {
      await window.electronAPI.focusInput();
    } catch (err) {
      console.warn('Failed to focus input via main process:', err);
    }
  }
  
  // Также пробуем установить фокус напрямую
  const setFocus = () => {
    const titleInput = document.getElementById('title') as HTMLInputElement;
    if (titleInput) {
      titleInput.focus();
      // Выделяем текст для визуального подтверждения фокуса
      if (titleInput.select) {
        titleInput.select();
      }
      
      if (document.activeElement !== titleInput) {
        setTimeout(() => {
          if (titleInput) {
            titleInput.click();
            titleInput.focus();
            if (titleInput.select) {
              titleInput.select();
            }
          }
        }, 10);
      }
    }
  };
  
  // Множественные попытки
  setFocus();
  requestAnimationFrame(setFocus);
  requestAnimationFrame(() => requestAnimationFrame(setFocus));
  
  setTimeout(setFocus, 0);
  setTimeout(setFocus, 10);
  setTimeout(setFocus, 20);
  setTimeout(setFocus, 50);
  setTimeout(setFocus, 100);
  setTimeout(setFocus, 200);
  setTimeout(setFocus, 300);
  
  // Дополнительно пробуем через main процесс с задержками
  if (window.electronAPI && window.electronAPI.focusInput) {
    setTimeout(() => window.electronAPI.focusInput().catch(() => {}), 100);
    setTimeout(() => window.electronAPI.focusInput().catch(() => {}), 200);
    setTimeout(() => window.electronAPI.focusInput().catch(() => {}), 300);
  }
}

// Обработчик события focus на window - устанавливает фокус на поле ввода
const handleWindowFocus = () => {
  // Небольшая задержка для гарантии, что DOM готов
  setTimeout(() => {
    const titleInput = document.getElementById('title') as HTMLInputElement;
    if (titleInput && document.activeElement !== titleInput) {
      titleInput.focus();
      // Выделяем текст для визуального подтверждения фокуса
      if (titleInput.select) {
        titleInput.select();
      }
      
      // Дополнительная попытка через click
      setTimeout(() => {
        if (titleInput && document.activeElement !== titleInput) {
          titleInput.click();
          titleInput.focus();
          if (titleInput.select) {
            titleInput.select();
          }
        }
      }, 50);
    }
  }, 100);
};

// Интервал для постоянных попыток установить фокус
let focusInterval: ReturnType<typeof setInterval> | null = null;

const startFocusInterval = () => {
  // Останавливаем предыдущий интервал, если он есть
  if (focusInterval) {
    clearInterval(focusInterval);
  }
  
  let attempts = 0;
  const maxAttempts = 20; // Максимум 2 секунды (20 * 100ms)
  
  focusInterval = setInterval(() => {
    attempts++;
    const titleInput = document.getElementById('title') as HTMLInputElement;
    
    if (titleInput) {
      const isFocused = document.activeElement === titleInput;
      
      if (!isFocused) {
        // Пробуем установить фокус
        titleInput.focus();
        // Выделяем текст для визуального подтверждения фокуса
        if (titleInput.select) {
          titleInput.select();
        }
      } else {
        // Фокус установлен, останавливаем интервал
        if (focusInterval) {
          clearInterval(focusInterval);
          focusInterval = null;
        }
      }
    }
    
    // Останавливаем после максимального количества попыток
    if (attempts >= maxAttempts) {
      if (focusInterval) {
        clearInterval(focusInterval);
        focusInterval = null;
      }
    }
  }, 100);
};

// Обработчик события от main процесса для установки фокуса
const handleFocusInputEvent = () => {
  const titleInput = document.getElementById('title') as HTMLInputElement;
  if (titleInput) {
    titleInput.focus();
    // Выделяем текст для визуального подтверждения фокуса
    if (titleInput.select) {
      titleInput.select();
    }
    
    if (document.activeElement !== titleInput) {
      setTimeout(() => {
        if (titleInput) {
          titleInput.click();
          titleInput.focus();
          if (titleInput.select) {
            titleInput.select();
          }
        }
      }, 10);
    }
  }
};

let unsubscribeFocusInput: (() => void) | null = null;

onMounted(async () => {
  initializeForm();
  
  // Добавляем обработчик события focus на window
  window.addEventListener('focus', handleWindowFocus);
  
  // Добавляем обработчик события от main процесса
  if (window.electronAPI && window.electronAPI.onFocusInput) {
    unsubscribeFocusInput = window.electronAPI.onFocusInput(handleFocusInputEvent);
  }
  
  // Запускаем интервал для постоянных попыток установить фокус
  startFocusInterval();
  
  // Устанавливаем фокус
  await focusFirstField();
  
  // Дополнительная попытка через ref
  await nextTick();
  if (titleInputRef.value) {
    titleInputRef.value.focus();
    requestAnimationFrame(() => {
      if (titleInputRef.value) {
        titleInputRef.value.focus();
      }
    });
    setTimeout(() => {
      if (titleInputRef.value) {
        titleInputRef.value.focus();
      }
    }, 100);
  }
});

onUnmounted(() => {
  // Удаляем обработчик при размонтировании компонента
  window.removeEventListener('focus', handleWindowFocus);
  
  // Отписываемся от события от main процесса
  if (unsubscribeFocusInput) {
    unsubscribeFocusInput();
    unsubscribeFocusInput = null;
  }
  
  // Останавливаем интервал
  if (focusInterval) {
    clearInterval(focusInterval);
    focusInterval = null;
  }
});

// Отслеживаем изменения props.note для обновления формы при переключении между заметками
watch(() => props.note, async () => {
  initializeForm();
  await focusFirstField();
  
  // Дополнительная попытка через ref
  await nextTick();
  if (titleInputRef.value) {
    titleInputRef.value.focus();
    setTimeout(() => {
      if (titleInputRef.value) {
        titleInputRef.value.focus();
      }
    }, 100);
  }
}, { immediate: false });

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
  } catch (err) {
    console.error('Failed to save note', err);
    const errorMsg = err instanceof Error ? err.message : String(err);
    alert('Ошибка при сохранении заметки: ' + errorMsg);
  } finally {
    isSaving.value = false;
  }
}

function handleDelete() {
  if (!props.note || !props.note.id) {
    return;
  }

  // Показываем кастомный диалог
  showConfirmDialog.value = true;
}

async function handleConfirmDelete() {
  if (!props.note || !props.note.id) {
    showConfirmDialog.value = false;
    return;
  }

  // Закрываем диалог
  showConfirmDialog.value = false;
  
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
  } catch (err) {
    console.error('Failed to delete note', err);
    const errorMsg = err instanceof Error ? err.message : String(err);
    alert('Ошибка при удалении заметки: ' + errorMsg);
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

.note-editor__input:disabled,
.note-editor__textarea:disabled {
  background-color: #f5f5f5;
  cursor: not-allowed;
  opacity: 0.6;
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
