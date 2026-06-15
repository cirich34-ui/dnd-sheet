// dnd.js — справочник правил D&D 5e (SRD): расы, классы, навыки.
// Расы и классы хранятся в базе как id (например, 'dwarf'),
// а на экране показываются на выбранном языке.

export const RACES = [
  { id: 'dwarf', ru: 'Дварф', en: 'Dwarf' },
  { id: 'elf', ru: 'Эльф', en: 'Elf' },
  { id: 'halfling', ru: 'Полурослик', en: 'Halfling' },
  { id: 'human', ru: 'Человек', en: 'Human' },
  { id: 'dragonborn', ru: 'Драконорождённый', en: 'Dragonborn' },
  { id: 'gnome', ru: 'Гном', en: 'Gnome' },
  { id: 'half-elf', ru: 'Полуэльф', en: 'Half-Elf' },
  { id: 'half-orc', ru: 'Полуорк', en: 'Half-Orc' },
  { id: 'tiefling', ru: 'Тифлинг', en: 'Tiefling' },
];

// Подрасы. У каждой расы — свой список, плюс всегда можно вписать свою
// (для домашних сеттингов: Харингтон, Аберации, Павший и т.п.)
export const SUBRACES = {
  dwarf: [
    { id: 'hill-dwarf', ru: 'Холмовой', en: 'Hill' },
    { id: 'mountain-dwarf', ru: 'Горный', en: 'Mountain' },
  ],
  elf: [
    { id: 'high-elf', ru: 'Высший', en: 'High' },
    { id: 'wood-elf', ru: 'Лесной', en: 'Wood' },
    { id: 'drow', ru: 'Дроу (тёмный)', en: 'Drow (dark)' },
  ],
  halfling: [
    { id: 'lightfoot', ru: 'Легконогий', en: 'Lightfoot' },
    { id: 'stout', ru: 'Коренастый', en: 'Stout' },
  ],
  gnome: [
    { id: 'forest-gnome', ru: 'Лесной', en: 'Forest' },
    { id: 'rock-gnome', ru: 'Скальный', en: 'Rock' },
  ],
};

export function subraceLabel(raceId, idOrText, lang) {
  if (!idOrText) return '';
  const s = (SUBRACES[raceId] || []).find((x) => x.id === idOrText);
  return s ? s[lang] : idOrText; // своя подраса хранится как текст — показываем как есть
}

export const CLASSES = [
  { id: 'artificer', ru: 'Изобретатель', en: 'Artificer' },
  { id: 'barbarian', ru: 'Варвар', en: 'Barbarian' },
  { id: 'bard', ru: 'Бард', en: 'Bard' },
  { id: 'cleric', ru: 'Жрец', en: 'Cleric' },
  { id: 'druid', ru: 'Друид', en: 'Druid' },
  { id: 'fighter', ru: 'Воин', en: 'Fighter' },
  { id: 'monk', ru: 'Монах', en: 'Monk' },
  { id: 'paladin', ru: 'Паладин', en: 'Paladin' },
  { id: 'ranger', ru: 'Следопыт', en: 'Ranger' },
  { id: 'rogue', ru: 'Плут', en: 'Rogue' },
  { id: 'sorcerer', ru: 'Чародей', en: 'Sorcerer' },
  { id: 'warlock', ru: 'Колдун', en: 'Warlock' },
  { id: 'wizard', ru: 'Волшебник', en: 'Wizard' },
];

// 18 навыков и от какой характеристики каждый зависит
export const SKILLS = [
  { id: 'acrobatics', ability: 'dex', ru: 'Акробатика', en: 'Acrobatics' },
  { id: 'animal-handling', ability: 'wis', ru: 'Уход за животными', en: 'Animal Handling' },
  { id: 'arcana', ability: 'int', ru: 'Магия', en: 'Arcana' },
  { id: 'athletics', ability: 'str', ru: 'Атлетика', en: 'Athletics' },
  { id: 'deception', ability: 'cha', ru: 'Обман', en: 'Deception' },
  { id: 'history', ability: 'int', ru: 'История', en: 'History' },
  { id: 'insight', ability: 'wis', ru: 'Проницательность', en: 'Insight' },
  { id: 'intimidation', ability: 'cha', ru: 'Запугивание', en: 'Intimidation' },
  { id: 'investigation', ability: 'int', ru: 'Анализ', en: 'Investigation' },
  { id: 'medicine', ability: 'wis', ru: 'Медицина', en: 'Medicine' },
  { id: 'nature', ability: 'int', ru: 'Природа', en: 'Nature' },
  { id: 'perception', ability: 'wis', ru: 'Внимательность', en: 'Perception' },
  { id: 'performance', ability: 'cha', ru: 'Выступление', en: 'Performance' },
  { id: 'persuasion', ability: 'cha', ru: 'Убеждение', en: 'Persuasion' },
  { id: 'religion', ability: 'int', ru: 'Религия', en: 'Religion' },
  { id: 'sleight-of-hand', ability: 'dex', ru: 'Ловкость рук', en: 'Sleight of Hand' },
  { id: 'stealth', ability: 'dex', ru: 'Скрытность', en: 'Stealth' },
  { id: 'survival', ability: 'wis', ru: 'Выживание', en: 'Survival' },
];

export const ABILITY_KEYS = ['str', 'dex', 'con', 'int', 'wis', 'cha'];

// ---------- Математика 5e ----------

// Модификатор характеристики: (значение − 10) / 2, округление вниз
export function mod(score) {
  return Math.floor((score - 10) / 2);
}

// Красивый вывод модификатора: +3 / −1
export function fmtMod(m) {
  return (m >= 0 ? '+' : '−') + Math.abs(m);
}

// Бонус мастерства по уровню: 1–4 → +2, 5–8 → +3, и т.д.
export function profBonus(level) {
  return 2 + Math.floor((level - 1) / 4);
}

// ---------- Подписи рас и классов ----------

export function raceLabel(idOrText, lang) {
  const r = RACES.find((x) => x.id === idOrText);
  return r ? r[lang] : idOrText; // старые персонажи могли хранить текст — показываем как есть
}

export function classLabel(idOrText, lang) {
  const c = CLASSES.find((x) => x.id === idOrText);
  return c ? c[lang] : idOrText;
}

// ---------- Данные листа ----------

// Приводим данные персонажа к полному виду: если каких-то полей нет
// (например, персонаж создан в старой версии) — подставляем значения по умолчанию.
export function normalizeData(d = {}) {
  return {
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10, ...d.abilities },
    subrace: d.subrace ?? '',
    hp: { max: 10, current: 10, temp: 0, ...d.hp },
    ac: d.ac ?? 10,
    speed: d.speed ?? 30,
    saveProfs: { ...d.saveProfs },   // { str: true, ... } — владение спасброском
    skillProfs: { ...d.skillProfs }, // { stealth: 1, perception: 2, ... } 0=нет, 1=владение, 2=компетентность
    background: d.background ?? '',
    attacks: Array.isArray(d.attacks) ? d.attacks : [],       // [{id,name,ability,proficient,dice,type,notes}]
    conditions: { ...d.conditions },                          // { poisoned: true, ... }
    exhaustion: d.exhaustion ?? 0,                            // истощение 0–6
    hitDiceSpent: d.hitDiceSpent ?? 0,                        // потрачено костей хитов
    deathSaves: { s: 0, f: 0, ...d.deathSaves },              // успехи/провалы
    inventory: Array.isArray(d.inventory) ? d.inventory : [], // [{id,name,qty,weight,kind,equipped,armor,notes}]
    money: { pp: 0, gp: 0, sp: 0, cp: 0, ...d.money },        // кошелёк
    spells: Array.isArray(d.spells) ? d.spells : [],          // [{name, ru, level, prepared, custom?}]
    slotsUsed: { ...d.slotsUsed },                            // { 1: 2, 3: 1 } — потрачено ячеек по кругам
    avatar: d.avatar ?? '',                                   // картинка персонажа (data URL)
    background: d.background ?? '',                            // см. ниже — текстовая предыстория
    bgImage: d.bgImage ?? '',                                 // свой фон листа (data URL)
    features: d.features ?? '',                               // способности класса (свободный текст)
  };
}
