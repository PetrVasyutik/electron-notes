<template>
  <Teleport to="body">
    <div v-if="visible" class="confirm-dialog-overlay" @click.self="handleCancel">
      <div class="confirm-dialog">
        <h3 class="confirm-dialog__title">{{ title }}</h3>
        <p class="confirm-dialog__message">{{ message }}</p>
        <div class="confirm-dialog__actions">
          <button
            type="button"
            @click="handleCancel"
            class="confirm-dialog__button confirm-dialog__button--cancel"
          >
            Отмена
          </button>
          <button
            type="button"
            @click="handleConfirm"
            class="confirm-dialog__button confirm-dialog__button--confirm"
          >
            Удалить
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue';

const props = defineProps<{
  visible: boolean;
  title?: string;
  message: string;
}>();

const emit = defineEmits<{
  confirm: [];
  cancel: [];
}>();

function handleConfirm() {
  emit('confirm');
}

function handleCancel() {
  emit('cancel');
}

// Закрытие по Escape
watch(() => props.visible, (newValue) => {
  if (newValue) {
    nextTick(() => {
      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          handleCancel();
          document.removeEventListener('keydown', handleEscape);
        }
      };
      document.addEventListener('keydown', handleEscape);
    });
  }
});
</script>

<style scoped>
.confirm-dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.confirm-dialog {
  background: white;
  border-radius: 8px;
  padding: 24px;
  min-width: 400px;
  max-width: 500px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
}

.confirm-dialog__title {
  margin: 0 0 16px;
  font-size: 20px;
  font-weight: 600;
  color: #333;
}

.confirm-dialog__message {
  margin: 0 0 24px;
  font-size: 14px;
  color: #666;
  line-height: 1.5;
}

.confirm-dialog__actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.confirm-dialog__button {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: background 0.15s ease;
}

.confirm-dialog__button--cancel {
  background: #f3f4f6;
  color: #374151;
}

.confirm-dialog__button--cancel:hover {
  background: #e5e7eb;
}

.confirm-dialog__button--confirm {
  background: #dc2626;
  color: white;
}

.confirm-dialog__button--confirm:hover {
  background: #b91c1c;
}
</style>
