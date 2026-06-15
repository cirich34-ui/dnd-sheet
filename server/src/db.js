// db.js — подключение к базе данных SQLite (встроенный модуль Node.js).
// База — это просто файл data/dnd.db, он создаётся автоматически при первом запуске.
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, '..', 'data');

// Создаём папку data, если её ещё нет
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

export const db = new DatabaseSync(path.join(dataDir, 'dnd.db'));
db.exec('PRAGMA journal_mode = WAL;'); // ускоряет работу и защищает от повреждений

// Таблица пользователей
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    username      TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    created_at    TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

// Таблица персонажей. Основные поля вынесены в колонки,
// а всё остальное (характеристики, инвентарь и т.д.) лежит в data в формате JSON —
// так мы сможем расширять лист персонажа, не меняя структуру базы.
db.exec(`
  CREATE TABLE IF NOT EXISTS characters (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name       TEXT NOT NULL,
    race       TEXT NOT NULL DEFAULT '',
    class      TEXT NOT NULL DEFAULT '',
    level      INTEGER NOT NULL DEFAULT 1,
    data       TEXT NOT NULL DEFAULT '{}',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

// Секретный ключ для подписи токенов входа.
// Генерируется один раз и сохраняется в файл — чтобы пользователей
// не «разлогинивало» после перезапуска сервера.
const secretFile = path.join(dataDir, 'secret.key');
export function getJwtSecret() {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  if (fs.existsSync(secretFile)) return fs.readFileSync(secretFile, 'utf8').trim();
  const secret = [...crypto.getRandomValues(new Uint8Array(48))]
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  fs.writeFileSync(secretFile, secret, 'utf8');
  return secret;
}
