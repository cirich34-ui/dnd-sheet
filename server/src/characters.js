// characters.js — создание, чтение, изменение и удаление персонажей.
// Каждый пользователь видит и меняет ТОЛЬКО своих персонажей.
import { Router } from 'express';
import { db } from './db.js';
import { requireAuth } from './auth.js';

export const charactersRouter = Router();
charactersRouter.use(requireAuth);

// Заготовка данных нового персонажа.
// Пока тут только шесть характеристик — в следующих этапах
// сюда добавятся ХП, навыки, инвентарь, заклинания и т.д.
function defaultData() {
  return {
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    hp: { max: 10, current: 10, temp: 0 },
    ac: 10,
    speed: 30,
    saveProfs: {},  // владение спасбросками: { str: true, ... }
    skillProfs: {}, // владение навыками: { stealth: 1, perception: 2, ... }
    attacks: [],
    conditions: {},
    exhaustion: 0,
    hitDiceSpent: 0,
    deathSaves: { s: 0, f: 0 },
    inventory: [],
    money: { pp: 0, gp: 0, sp: 0, cp: 0 },
    spells: [],
    slotsUsed: {},
    avatar: '',
    bgImage: '',
    features: '',
  };
}

function rowToCharacter(row, withData = false) {
  let parsed = {};
  try {
    parsed = JSON.parse(row.data);
  } catch { /* старые данные — не страшно */ }
  const c = {
    id: row.id,
    name: row.name,
    race: row.race,
    subrace: parsed.subrace || '',
    class: row.class,
    level: row.level,
    updatedAt: row.updated_at,
  };
  if (withData) {
    try {
      c.data = JSON.parse(row.data);
    } catch {
      c.data = defaultData();
    }
  }
  return c;
}

// GET /api/characters — список моих персонажей (краткий)
charactersRouter.get('/', (req, res) => {
  const rows = db
    .prepare('SELECT * FROM characters WHERE user_id = ? ORDER BY updated_at DESC')
    .all(req.userId);
  res.json({ characters: rows.map((r) => rowToCharacter(r)) });
});

// POST /api/characters — создать персонажа
charactersRouter.post('/', (req, res) => {
  const name = String(req.body.name || '').trim();
  const race = String(req.body.race || '').trim();
  const subrace = String(req.body.subrace || '').trim().slice(0, 60);
  const klass = String(req.body.class || '').trim();
  let level = parseInt(req.body.level, 10);
  if (!Number.isFinite(level)) level = 1;
  level = Math.min(20, Math.max(1, level));

  if (name.length < 1 || name.length > 60) {
    return res.status(400).json({ error: 'NAME_LENGTH' });
  }

  const info = db
    .prepare(
      'INSERT INTO characters (user_id, name, race, class, level, data) VALUES (?, ?, ?, ?, ?, ?)'
    )
    .run(
      req.userId, name, race, klass, level,
      // Мастер создания может прислать готовые данные листа (характеристики,
      // хиты, владения) — объединяем их с заготовкой по умолчанию.
      JSON.stringify({ ...defaultData(), ...(req.body.data || {}), subrace })
    );

  const row = db.prepare('SELECT * FROM characters WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ character: rowToCharacter(row, true) });
});

// Достаём персонажа и проверяем, что он принадлежит текущему пользователю
function getOwn(req, res) {
  const row = db
    .prepare('SELECT * FROM characters WHERE id = ? AND user_id = ?')
    .get(req.params.id, req.userId);
  if (!row) {
    res.status(404).json({ error: 'NOT_FOUND' });
    return null;
  }
  return row;
}

// GET /api/characters/:id — один персонаж со всеми данными
charactersRouter.get('/:id', (req, res) => {
  const row = getOwn(req, res);
  if (!row) return;
  res.json({ character: rowToCharacter(row, true) });
});

// PUT /api/characters/:id — сохранить изменения
charactersRouter.put('/:id', (req, res) => {
  const row = getOwn(req, res);
  if (!row) return;

  const current = rowToCharacter(row, true);
  const name = req.body.name !== undefined ? String(req.body.name).trim() : current.name;
  const race = req.body.race !== undefined ? String(req.body.race).trim() : current.race;
  const klass = req.body.class !== undefined ? String(req.body.class).trim() : current.class;
  let level = req.body.level !== undefined ? parseInt(req.body.level, 10) : current.level;
  if (!Number.isFinite(level)) level = current.level;
  level = Math.min(20, Math.max(1, level));

  if (name.length < 1 || name.length > 60) {
    return res.status(400).json({ error: 'NAME_LENGTH' });
  }

  // Данные листа объединяем с уже сохранёнными, чтобы частичное
  // обновление (например, только характеристик) ничего не стёрло.
  const data = { ...current.data, ...(req.body.data || {}) };

  db.prepare(
    `UPDATE characters
     SET name = ?, race = ?, class = ?, level = ?, data = ?, updated_at = datetime('now')
     WHERE id = ? AND user_id = ?`
  ).run(name, race, klass, level, JSON.stringify(data), req.params.id, req.userId);

  const updated = db.prepare('SELECT * FROM characters WHERE id = ?').get(req.params.id);
  res.json({ character: rowToCharacter(updated, true) });
});

// DELETE /api/characters/:id — удалить персонажа
charactersRouter.delete('/:id', (req, res) => {
  const row = getOwn(req, res);
  if (!row) return;
  db.prepare('DELETE FROM characters WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});
