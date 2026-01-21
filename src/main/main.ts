import { app, BrowserWindow, ipcMain } from 'electron';
import { join } from 'path';
import { promises as fs } from 'fs';

function getNotesFilePath() {
  const userDataPath = app.getPath('userData');
  return join(userDataPath, 'notes.json');
}

function createWindow() {
  const mainWindow = new BrowserWindow({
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
}

ipcMain.handle('notes:load', async () => {
  const filePath = getNotesFilePath();

  try {
    const data = await fs.readFile(filePath, 'utf-8');
    const notes = JSON.parse(data);
    return Array.isArray(notes) ? notes : [];
  } catch (err: any) {
    // Если файла нет — возвращаем пустой массив
    if (err.code === 'ENOENT') {
      return [];
    }

    console.error('Failed to load notes:', err);
    return [];
  }
});

ipcMain.handle('notes:save', async (_event, note: any) => {
  const filePath = getNotesFilePath();

  try {
    // Загружаем существующие заметки
    let notes: any[] = [];
    try {
      const data = await fs.readFile(filePath, 'utf-8');
      notes = JSON.parse(data);
      if (!Array.isArray(notes)) notes = [];
    } catch (err: any) {
      if (err.code !== 'ENOENT') {
        throw err;
      }
    }

    // Проверяем, существует ли заметка (редактирование) или создаём новую
    const existingIndex = notes.findIndex((n: any) => n.id === note.id);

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
  } catch (err: any) {
    console.error('Failed to save note:', err);
    return { success: false, error: err.message };
  }
});

ipcMain.handle('notes:delete', async (_event, noteId: string) => {
  const filePath = getNotesFilePath();

  try {
    // Загружаем существующие заметки
    let notes: any[] = [];
    try {
      const data = await fs.readFile(filePath, 'utf-8');
      notes = JSON.parse(data);
      if (!Array.isArray(notes)) notes = [];
    } catch (err: any) {
      if (err.code !== 'ENOENT') {
        throw err;
      }
    }

    // Удаляем заметку по ID
    const filteredNotes = notes.filter((n: any) => n.id !== noteId);

    // Сохраняем обратно в файл
    await fs.writeFile(filePath, JSON.stringify(filteredNotes, null, 2), 'utf-8');
    return { success: true };
  } catch (err: any) {
    console.error('Failed to delete note:', err);
    return { success: false, error: err.message };
  }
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
