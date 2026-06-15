// magic5e.js — правила магии 5e: ячейки заклинаний, заклинательная характеристика,
// подготовка. Данные заклинаний — в spells5e.json.
import SPELLS_RAW from './spells5e.json';
import { mod, profBonus } from './dnd.js';

export const SPELLS = SPELLS_RAW;

// Быстрый поиск заклинания по английскому имени
export const SPELL_BY_NAME = Object.fromEntries(SPELLS.map((s) => [s.name, s]));

export const SCHOOLS = {
  abjuration: { ru: 'Ограждение', en: 'Abjuration' },
  conjuration: { ru: 'Вызов', en: 'Conjuration' },
  divination: { ru: 'Прорицание', en: 'Divination' },
  enchantment: { ru: 'Очарование', en: 'Enchantment' },
  evocation: { ru: 'Воплощение', en: 'Evocation' },
  illusion: { ru: 'Иллюзия', en: 'Illusion' },
  necromancy: { ru: 'Некромантия', en: 'Necromancy' },
  transmutation: { ru: 'Преобразование', en: 'Transmutation' },
};

// Заклинательная характеристика по классу
export const SPELL_ABILITY = {
  artificer: 'int', bard: 'cha', cleric: 'wis', druid: 'wis', paladin: 'cha',
  ranger: 'wis', sorcerer: 'cha', warlock: 'cha', wizard: 'int',
};

// Классы, которые ГОТОВЯТ заклинания (Вариант А). Остальные знают список.
export const PREPARES = {
  cleric: 'full', druid: 'full', wizard: 'full', // готовят = мод. хар-ки + уровень
  paladin: 'half', artificer: 'half', // мод. + половина уровня
};

// Полные заклинатели — таблица ячеек по уровню персонажа [1..9 кругов]
const FULL_SLOTS = {
  1: [2], 2: [3], 3: [4, 2], 4: [4, 3], 5: [4, 3, 2], 6: [4, 3, 3],
  7: [4, 3, 3, 1], 8: [4, 3, 3, 2], 9: [4, 3, 3, 3, 1], 10: [4, 3, 3, 3, 2],
  11: [4, 3, 3, 3, 2, 1], 12: [4, 3, 3, 3, 2, 1], 13: [4, 3, 3, 3, 2, 1, 1],
  14: [4, 3, 3, 3, 2, 1, 1], 15: [4, 3, 3, 3, 2, 1, 1, 1], 16: [4, 3, 3, 3, 2, 1, 1, 1],
  17: [4, 3, 3, 3, 2, 1, 1, 1, 1], 18: [4, 3, 3, 3, 3, 1, 1, 1, 1],
  19: [4, 3, 3, 3, 3, 2, 1, 1, 1], 20: [4, 3, 3, 3, 3, 2, 2, 1, 1],
};
// Полузаклинатели (паладин, следопыт): половина уровня
function halfSlots(level, roundUp = false) {
  // Изобретатель округляет уровень заклинателя вверх (ячейки с 1 уровня),
  // паладин/следопыт — вниз (ячейки со 2 уровня).
  const eff = roundUp ? Math.ceil(level / 2) : Math.floor(level / 2);
  return eff >= 1 ? FULL_SLOTS[Math.min(20, eff * 2)] || [] : [];
}

const FULL_CASTERS = ['bard', 'cleric', 'druid', 'sorcerer', 'wizard'];
const HALF_CASTERS = ['paladin', 'ranger', 'artificer'];

// Колдун — особый (Pact Magic): мало ячеек, но всегда максимального круга
const WARLOCK_SLOTS = {
  1: { count: 1, level: 1 }, 2: { count: 2, level: 1 }, 3: { count: 2, level: 2 },
  4: { count: 2, level: 2 }, 5: { count: 2, level: 3 }, 6: { count: 2, level: 3 },
  7: { count: 2, level: 4 }, 8: { count: 2, level: 4 }, 9: { count: 2, level: 5 },
  10: { count: 2, level: 5 }, 11: { count: 3, level: 5 }, 16: { count: 3, level: 5 },
  17: { count: 4, level: 5 }, 20: { count: 4, level: 5 },
};

// Возвращает массив ячеек по кругам: [{level:1, max:4}, ...]
export function spellSlots(klass, level) {
  if (klass === 'warlock') {
    let w = WARLOCK_SLOTS[level];
    if (!w) { // ближайший меньший
      for (let l = level; l >= 1; l--) if (WARLOCK_SLOTS[l]) { w = WARLOCK_SLOTS[l]; break; }
    }
    if (!w) return [];
    return [{ level: w.level, max: w.count, pact: true }];
  }
  let table = null;
  if (FULL_CASTERS.includes(klass)) table = FULL_SLOTS[level];
  else if (HALF_CASTERS.includes(klass)) table = halfSlots(level, klass === 'artificer');
  if (!table) return [];
  return table.map((max, i) => ({ level: i + 1, max }));
}

// Заклинатель ли класс вообще
export function isCaster(klass) {
  return FULL_CASTERS.includes(klass) || HALF_CASTERS.includes(klass) || klass === 'warlock';
}

// ДЦ спасброска и бонус атаки заклинанием
export function spellStats(klass, level, abilities) {
  const ab = SPELL_ABILITY[klass];
  if (!ab) return null;
  const m = mod(abilities[ab] ?? 10);
  const pb = profBonus(level);
  return { ability: ab, dc: 8 + pb + m, attack: pb + m };
}

// Сколько заклинаний можно подготовить
export function preparedLimit(klass, level, abilities) {
  const mode = PREPARES[klass];
  if (!mode) return null; // класс не готовит — знает список
  const ab = SPELL_ABILITY[klass];
  const m = mod(abilities[ab] ?? 10);
  const lvlPart = mode === 'half' ? Math.floor(level / 2) : level;
  return Math.max(1, m + lvlPart);
}

// Заклинания, доступные классу (для каталога)
export function spellsForClass(klass) {
  if (!klass) return SPELLS;
  // Изобретателя нет в SRD-базе — показываем все заклинания,
  // чтобы игрок мог выбрать нужные из своей книги вручную.
  if (klass === 'artificer') return SPELLS;
  return SPELLS.filter((s) => s.classes.includes(klass));
}

// Название в формате «Русское (English)». Если перевода нет — только английское.
export function spellName(s, lang) {
  if (lang === 'ru' && s.ru && s.ru !== s.name) return s.ru + ' (' + s.name + ')';
  return s.name;
}
