import { app, BrowserWindow, ipcMain, dialog } from 'electron';
import { join } from 'path';
import { promises as fs } from 'fs';
import type { Note } from '../renderer/types/note';

let mainWindow: BrowserWindow | null = null;

function getNotesFilePath() {
  const userDataPath = app.getPath('userData');
  return join(userDataPath, 'notes.json');
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  // В режиме разработки всегда используем Vite dev server
  if (!app.isPackaged) {
    mainWindow.loadURL('http://localhost:5178');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'));
  }
  
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

ipcMain.handle('notes:load', async () => {
  const filePath = getNotesFilePath();

  try {
    const data = await fs.readFile(filePath, 'utf-8');
    const notes = JSON.parse(data);
    return Array.isArray(notes) ? notes : [];
  } catch (err) {
    // Если файла нет — возвращаем пустой массив
    if (err && typeof err === 'object' && 'code' in err && err.code === 'ENOENT') {
      return [];
    }

    console.error('Failed to load notes:', err);
    return [];
  }
});

ipcMain.handle('notes:save', async (_event, note: Note) => {
  const filePath = getNotesFilePath();

  try {
    // Загружаем существующие заметки
    let notes: Note[] = [];
    try {
      const data = await fs.readFile(filePath, 'utf-8');
      const parsed = JSON.parse(data);
      notes = Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      if (err && typeof err === 'object' && 'code' in err && err.code !== 'ENOENT') {
        throw err;
      }
    }

    // Проверяем, существует ли заметка (редактирование) или создаём новую
    const existingIndex = notes.findIndex((n) => n.id === note.id);

    if (existingIndex >= 0) {
      // Обновляем существующую заметку
      notes[existingIndex] = {
        ...note,
        updatedAt: new Date().toISOString()
      };
    } else {
      // Создаём новую заметку
      const newNote = {
        ...note,
        id: note.id || Date.now().toString(),
        createdAt: note.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      notes.push(newNote);
    }

    // Сохраняем обратно в файл
    await fs.writeFile(filePath, JSON.stringify(notes, null, 2), 'utf-8');
    return { success: true };
  } catch (err) {
    console.error('Failed to save note:', err);
    const errorMessage = err instanceof Error ? err.message : 'Unknown error';
    return { success: false, error: errorMessage };
  }
});

ipcMain.handle('notes:delete', async (_event, noteId: string) => {
  const filePath = getNotesFilePath();

  try {
    // Загружаем существующие заметки
    let notes: Note[] = [];
    try {
      const data = await fs.readFile(filePath, 'utf-8');
      const parsed = JSON.parse(data);
      notes = Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      if (err && typeof err === 'object' && 'code' in err && err.code !== 'ENOENT') {
        throw err;
      }
    }

    // Удаляем заметку по ID
    const filteredNotes = notes.filter((n) => n.id !== noteId);

    // Сохраняем обратно в файл
    await fs.writeFile(filePath, JSON.stringify(filteredNotes, null, 2), 'utf-8');
    return { success: true };
  } catch (err) {
    console.error('Failed to delete note:', err);
    const errorMessage = err instanceof Error ? err.message : 'Unknown error';
    return { success: false, error: errorMessage };
  }
});

ipcMain.handle('window:focus', async () => {
  if (mainWindow) {
    // Используем несколько методов для гарантии активации окна
    if (mainWindow.isMinimized()) {
      mainWindow.restore();
    }
    
    // Показываем окно перед фокусом
    mainWindow.show();
    
    // На Windows используем более агрессивный метод активации
    if (process.platform === 'win32') {
      // Используем setAlwaysOnTop для принудительной активации
      // Это заставляет Windows дать фокус окну
      mainWindow.setAlwaysOnTop(true);
      mainWindow.focus();
      mainWindow.show();
      
      // Ждём немного и убираем AlwaysOnTop
      await new Promise(resolve => setTimeout(resolve, 150));
      
      if (mainWindow) {
        mainWindow.setAlwaysOnTop(false);
        mainWindow.focus();
        mainWindow.show();
      }
    } else {
      // На других платформах просто фокусируем
      mainWindow.focus();
      mainWindow.show();
    }
    
    // Дополнительно фокусируем webContents
    mainWindow.webContents.focus();
    
    return { success: true };
  }
  return { success: false };
});

ipcMain.handle('window:focusInput', async () => {
  if (mainWindow) {
    try {
      // Активируем окно
      if (mainWindow.isMinimized()) {
        mainWindow.restore();
      }
      mainWindow.show();
      
      // На Windows используем более агрессивный метод
      if (process.platform === 'win32') {
        // Используем setAlwaysOnTop для принудительной активации
        mainWindow.setAlwaysOnTop(true);
        mainWindow.focus();
        mainWindow.show();
        
        // Ждём, чтобы Windows дал фокус окну
        await new Promise(resolve => setTimeout(resolve, 200));
        
        if (mainWindow) {
          mainWindow.setAlwaysOnTop(false);
          mainWindow.focus();
          mainWindow.show();
        }
      } else {
        mainWindow.focus();
      }
      
      mainWindow.webContents.focus();
      
      // Отправляем событие в renderer процесс
      mainWindow.webContents.send('focus-input-field');
      
      // Получаем позицию поля ввода и симулируем клик мыши
      const result = await mainWindow.webContents.executeJavaScript(`
        (function() {
          const titleInput = document.getElementById('title');
          if (titleInput) {
            const rect = titleInput.getBoundingClientRect();
            return {
              x: rect.left + rect.width / 2,
              y: rect.top + rect.height / 2,
              found: true
            };
          }
          return { found: false };
        })();
      `);
      
      if (result && result.found) {
        // Симулируем клик мыши в центре поля ввода
        mainWindow.webContents.sendInputEvent({
          type: 'mouseDown',
          x: result.x,
          y: result.y,
          button: 'left',
          clickCount: 1
        });
        
        await new Promise(resolve => setTimeout(resolve, 10));
        
        mainWindow.webContents.sendInputEvent({
          type: 'mouseUp',
          x: result.x,
          y: result.y,
          button: 'left',
          clickCount: 1
        });
      }
      
      // Также пробуем через executeJavaScript
      await mainWindow.webContents.executeJavaScript(`
        (function() {
          const titleInput = document.getElementById('title');
          if (titleInput) {
            titleInput.focus();
            if (titleInput.select) {
              titleInput.select();
            }
            return document.activeElement === titleInput;
          }
          return false;
        })();
      `);
      
      return { success: true };
    } catch (err) {
      console.error('Failed to focus input:', err);
      return { success: false };
    }
  }
  return { success: false };
});

ipcMain.handle('dialog:confirm', async (_event, options: { message: string; title?: string }) => {
  if (!mainWindow) {
    return { confirmed: false };
  }
  
  const result = await dialog.showMessageBox(mainWindow, {
    type: 'question',
    buttons: ['Отмена', 'Удалить'],
    defaultId: 0,
    cancelId: 0,
    title: options.title || 'Подтверждение',
    message: options.message,
  });
  
  return { confirmed: result.response === 1 };
});

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
