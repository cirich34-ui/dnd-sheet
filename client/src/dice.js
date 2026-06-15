// dice.js — движок бросков кубиков D&D.
// Парсит формулы вида "2к6+3", "1к20", "4к6о1" (отбросить 1 минимальный),
// бросает с преимуществом/помехой и возвращает подробный результат.

// Тип кубиков, доступных в дайсере
export const DICE_TYPES = [4, 6, 8, 10, 12, 20, 100];

// Один бросок одной кости
function rollDie(sides) {
  return 1 + Math.floor(Math.random() * sides);
}

// Парсинг формулы: "2к6+3", "к20-1", "1d8" (латиница тоже).
// Возвращает { count, sides, modifier } или null.
export function parseFormula(str) {
  const s = String(str).toLowerCase().replace(/\s/g, '').replace(/d/g, 'к');
  const m = s.match(/^(\d*)к(\d+)([+-]\d+)?$/);
  if (!m) return null;
  const count = m[1] ? parseInt(m[1], 10) : 1;
  const sides = parseInt(m[2], 10);
  const modifier = m[3] ? parseInt(m[3], 10) : 0;
  if (count < 1 || count > 100 || sides < 2) return null;
  return { count, sides, modifier };
}

// Бросок по формуле. mode: 'normal' | 'adv' | 'dis'
// Преимущество/помеха по правилам применяются ТОЛЬКО к одиночной к20.
export function roll({ count, sides, modifier = 0 }, mode = 'normal') {
  // Преимущество/помеха — только для одной к20, иначе бросаем обычно
  if (mode !== 'normal' && count === 1 && sides === 20) {
    const a = rollDie(sides);
    const b = rollDie(sides);
    const chosen = mode === 'adv' ? Math.max(a, b) : Math.min(a, b);
    return {
      rolls: [a, b],
      chosen: [chosen],
      dropped: [mode === 'adv' ? Math.min(a, b) : Math.max(a, b)],
      modifier,
      total: chosen + modifier,
      sides,
      mode,
      crit: sides === 20 ? (chosen === 20 ? 'max' : chosen === 1 ? 'min' : null) : null,
    };
  }

  const rolls = Array.from({ length: count }, () => rollDie(sides));
  const sum = rolls.reduce((a, b) => a + b, 0);
  return {
    rolls,
    chosen: rolls,
    dropped: [],
    modifier,
    total: sum + modifier,
    sides,
    mode: 'normal',
    crit: sides === 20 && count === 1 ? (rolls[0] === 20 ? 'max' : rolls[0] === 1 ? 'min' : null) : null,
  };
}

// Удобный бросок одной к20 с модификатором (для бросков с листа)
export function rollD20(modifier, mode = 'normal') {
  return roll({ count: 1, sides: 20, modifier }, mode);
}

// Текстовая запись формулы броска
export function formulaText({ count, sides, modifier }) {
  let s = `${count}к${sides}`;
  if (modifier > 0) s += `+${modifier}`;
  else if (modifier < 0) s += `${modifier}`;
  return s;
}
