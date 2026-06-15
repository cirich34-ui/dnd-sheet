// index.js — главный файл сервера.
// Запускает API и (в боевом режиме) раздаёт собранный сайт из client/dist.
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { authRouter } from './auth.js';
import { charactersRouter } from './characters.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

// Доверяем заголовкам обратного прокси (nginx) — нужно при развёртывании за доменом
app.set('trust proxy', 1);

app.use(express.json({ limit: '5mb' }));

// Все маршруты API
app.use('/api/auth', authRouter);
app.use('/api/characters', charactersRouter);

// Проверка, что сервер жив: http://localhost:3001/api/health
app.get('/api/health', (_req, res) => res.json({ ok: true }));

// Если клиент собран (npm run build), сервер сам раздаёт сайт —
// так это будет работать на сервере друга без отдельного веб-сервера.
const distDir = path.join(__dirname, '..', '..', 'client', 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get(/^(?!\/api\/).*/, (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

// 0.0.0.0 — чтобы сервер был доступен по сети (не только с самой машины)
app.listen(PORT, '0.0.0.0', () => {
  console.log(`⚔  Сервер запущен на порту ${PORT}`);
  console.log(`   Локально: http://localhost:${PORT}`);
});
