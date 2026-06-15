// auth.js — регистрация, вход и проверка токена.
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db, getJwtSecret } from './db.js';

const SECRET = getJwtSecret();
export const authRouter = Router();

// Превращаем запись из базы в безопасный объект (без хэша пароля)
function publicUser(row) {
  return { id: row.id, username: row.username };
}

function makeToken(user) {
  // Токен живёт 30 дней — потом нужно будет войти заново
  return jwt.sign({ uid: user.id }, SECRET, { expiresIn: '30d' });
}

// Промежуточная проверка: пускает дальше только запросы с действительным токеном
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'AUTH_REQUIRED' });
  try {
    const payload = jwt.verify(token, SECRET);
    req.userId = payload.uid;
    next();
  } catch {
    return res.status(401).json({ error: 'AUTH_INVALID' });
  }
}

// POST /api/auth/register — создание аккаунта
authRouter.post('/register', (req, res) => {
  const username = String(req.body.username || '').trim();
  const password = String(req.body.password || '');

  if (username.length < 3 || username.length > 30) {
    return res.status(400).json({ error: 'USERNAME_LENGTH' });
  }
  if (!/^[\p{L}\p{N}_.-]+$/u.test(username)) {
    return res.status(400).json({ error: 'USERNAME_CHARS' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'PASSWORD_SHORT' });
  }

  const exists = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
  if (exists) return res.status(409).json({ error: 'USERNAME_TAKEN' });

  const hash = bcrypt.hashSync(password, 10);
  const info = db
    .prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)')
    .run(username, hash);
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid);

  res.status(201).json({ token: makeToken(user), user: publicUser(user) });
});

// POST /api/auth/login — вход
authRouter.post('/login', (req, res) => {
  const username = String(req.body.username || '').trim();
  const password = String(req.body.password || '');

  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'BAD_CREDENTIALS' });
  }
  res.json({ token: makeToken(user), user: publicUser(user) });
});

// GET /api/auth/me — кто я (проверка сохранённого токена при загрузке страницы)
authRouter.get('/me', requireAuth, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.userId);
  if (!user) return res.status(401).json({ error: 'AUTH_INVALID' });
  res.json({ user: publicUser(user) });
});
