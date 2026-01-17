import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    outDir: 'dist-electron',
    emptyOutDir: true,
    target: 'node18', // Указываем версию Node.js для Electron
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'src/main/main.ts'),
        preload: resolve(__dirname, 'src/preload/preload.ts')
      },
      output: {
        entryFileNames: (chunkInfo) => {
          // main.ts -> main.js, preload.ts -> preload.js
          return chunkInfo.name === 'main' ? 'main.js' : 'preload.js';
        },
        format: 'cjs' // CommonJS для Electron
      },
      external: [
        'electron',
        'path',
        'fs',
        'os',
        'crypto',
        'util',
        'events',
        'stream',
        'buffer',
        'url',
        'http',
        'https',
        'net',
        'tls',
        'child_process',
        'cluster',
        'dgram',
        'dns',
        'readline',
        'repl',
        'string_decoder',
        'querystring',
        'zlib',
        'punycode',
        'module',
        'assert',
        'constants',
        'process'
      ] // Не бандлить Node.js модули
    }
  },
  resolve: {
    // Для работы с Node.js модулями в Electron
    alias: {
      '@': resolve(__dirname, 'src')
    }
  }
});
