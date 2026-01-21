export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: string; // ISO-строка
  updatedAt: string; // ISO-строка
  tags?: string[];
}
