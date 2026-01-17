/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue';
  const component: DefineComponent<{}, {}, any>;
  export default component;
}

// Глобальные типы для Vue Language Server (Volar)
// Эта переменная используется Volar для типизации компонентов в шаблонах
declare var __VLS_GlobalComponents: Record<string, any>;
