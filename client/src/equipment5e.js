// equipment5e.js — каталог снаряжения SRD 5e: оружие, доспехи, припасы.
// Вес в фунтах, цена в монетах. dmg — кость урона, type — тип урона.

export const DMG_TYPES = {
  slashing: { ru: 'рубящий', en: 'slashing' },
  piercing: { ru: 'колющий', en: 'piercing' },
  bludgeoning: { ru: 'дробящий', en: 'bludgeoning' },
};

// Свойства оружия (кратко)
const PROPS = {
  light: { ru: 'лёгкое', en: 'light' },
  finesse: { ru: 'фехтовальное', en: 'finesse' },
  thrown: { ru: 'метательное', en: 'thrown' },
  twoHanded: { ru: 'двуручное', en: 'two-handed' },
  versatile: { ru: 'универсальное', en: 'versatile' },
  heavy: { ru: 'тяжёлое', en: 'heavy' },
  reach: { ru: 'досягаемость', en: 'reach' },
  loading: { ru: 'перезарядка', en: 'loading' },
  ammo: { ru: 'боеприпас', en: 'ammunition' },
  special: { ru: 'особое', en: 'special' },
};
export function propLabel(p, lang) { return PROPS[p]?.[lang] || p; }

// ---------- ОРУЖИЕ ----------
// cost: [число, 'gp'|'sp'|'cp']; finesse => атака может идти от ЛОВ
export const WEAPONS = [
  // Простое рукопашное
  { id: 'club',          ru: 'Дубинка',        en: 'Club',          dmg: '1к4', type: 'bludgeoning', weight: 2,  cost: [1, 'sp'], props: ['light'] },
  { id: 'dagger',        ru: 'Кинжал',         en: 'Dagger',        dmg: '1к4', type: 'piercing',    weight: 1,  cost: [2, 'gp'], props: ['finesse', 'light', 'thrown'] },
  { id: 'greatclub',     ru: 'Палица',         en: 'Greatclub',     dmg: '1к8', type: 'bludgeoning', weight: 10, cost: [2, 'sp'], props: ['twoHanded'] },
  { id: 'handaxe',       ru: 'Ручной топор',   en: 'Handaxe',       dmg: '1к6', type: 'slashing',    weight: 2,  cost: [5, 'gp'], props: ['light', 'thrown'] },
  { id: 'javelin',       ru: 'Метательное копьё', en: 'Javelin',    dmg: '1к6', type: 'piercing',    weight: 2,  cost: [5, 'sp'], props: ['thrown'] },
  { id: 'light-hammer',  ru: 'Лёгкий молот',   en: 'Light Hammer',  dmg: '1к4', type: 'bludgeoning', weight: 2,  cost: [2, 'gp'], props: ['light', 'thrown'] },
  { id: 'mace',          ru: 'Булава',         en: 'Mace',          dmg: '1к6', type: 'bludgeoning', weight: 4,  cost: [5, 'gp'], props: [] },
  { id: 'quarterstaff',  ru: 'Боевой посох',   en: 'Quarterstaff',  dmg: '1к6', type: 'bludgeoning', weight: 4,  cost: [2, 'sp'], props: ['versatile'] },
  { id: 'sickle',        ru: 'Серп',           en: 'Sickle',        dmg: '1к4', type: 'slashing',    weight: 2,  cost: [1, 'gp'], props: ['light'] },
  { id: 'spear',         ru: 'Копьё',          en: 'Spear',         dmg: '1к6', type: 'piercing',    weight: 3,  cost: [1, 'gp'], props: ['thrown', 'versatile'] },
  // Простое дальнобойное
  { id: 'light-crossbow',ru: 'Лёгкий арбалет', en: 'Light Crossbow',dmg: '1к8', type: 'piercing',    weight: 5,  cost: [25, 'gp'], props: ['ammo', 'loading', 'twoHanded'], ranged: true },
  { id: 'dart',          ru: 'Дротик',         en: 'Dart',          dmg: '1к4', type: 'piercing',    weight: 0.25, cost: [5, 'cp'], props: ['finesse', 'thrown'], ranged: true },
  { id: 'shortbow',      ru: 'Короткий лук',   en: 'Shortbow',      dmg: '1к6', type: 'piercing',    weight: 2,  cost: [25, 'gp'], props: ['ammo', 'twoHanded'], ranged: true },
  { id: 'sling',         ru: 'Праща',          en: 'Sling',         dmg: '1к4', type: 'bludgeoning', weight: 0,  cost: [1, 'sp'], props: ['ammo'], ranged: true },
  // Воинское рукопашное
  { id: 'battleaxe',     ru: 'Боевой топор',   en: 'Battleaxe',     dmg: '1к8', type: 'slashing',    weight: 4,  cost: [10, 'gp'], props: ['versatile'] },
  { id: 'flail',         ru: 'Цеп',            en: 'Flail',         dmg: '1к8', type: 'bludgeoning', weight: 2,  cost: [10, 'gp'], props: [] },
  { id: 'glaive',        ru: 'Глефа',          en: 'Glaive',        dmg: '1к10', type: 'slashing',   weight: 6,  cost: [20, 'gp'], props: ['heavy', 'reach', 'twoHanded'] },
  { id: 'greataxe',      ru: 'Секира',         en: 'Greataxe',      dmg: '1к12', type: 'slashing',   weight: 7,  cost: [30, 'gp'], props: ['heavy', 'twoHanded'] },
  { id: 'greatsword',    ru: 'Двуручный меч',  en: 'Greatsword',    dmg: '2к6', type: 'slashing',    weight: 6,  cost: [50, 'gp'], props: ['heavy', 'twoHanded'] },
  { id: 'halberd',       ru: 'Алебарда',       en: 'Halberd',       dmg: '1к10', type: 'slashing',   weight: 6,  cost: [20, 'gp'], props: ['heavy', 'reach', 'twoHanded'] },
  { id: 'lance',         ru: 'Длинное копьё',  en: 'Lance',         dmg: '1к12', type: 'piercing',   weight: 6,  cost: [10, 'gp'], props: ['reach', 'special'] },
  { id: 'longsword',     ru: 'Длинный меч',    en: 'Longsword',     dmg: '1к8', type: 'slashing',    weight: 3,  cost: [15, 'gp'], props: ['versatile'] },
  { id: 'maul',          ru: 'Молот',          en: 'Maul',          dmg: '2к6', type: 'bludgeoning', weight: 10, cost: [10, 'gp'], props: ['heavy', 'twoHanded'] },
  { id: 'morningstar',   ru: 'Моргенштерн',    en: 'Morningstar',   dmg: '1к8', type: 'piercing',    weight: 4,  cost: [15, 'gp'], props: [] },
  { id: 'pike',          ru: 'Пика',           en: 'Pike',          dmg: '1к10', type: 'piercing',   weight: 18, cost: [5, 'gp'], props: ['heavy', 'reach', 'twoHanded'] },
  { id: 'rapier',        ru: 'Рапира',         en: 'Rapier',        dmg: '1к8', type: 'piercing',    weight: 2,  cost: [25, 'gp'], props: ['finesse'] },
  { id: 'scimitar',      ru: 'Скимитар',       en: 'Scimitar',      dmg: '1к6', type: 'slashing',    weight: 3,  cost: [25, 'gp'], props: ['finesse', 'light'] },
  { id: 'shortsword',    ru: 'Короткий меч',   en: 'Shortsword',    dmg: '1к6', type: 'piercing',    weight: 2,  cost: [10, 'gp'], props: ['finesse', 'light'] },
  { id: 'trident',       ru: 'Трезубец',       en: 'Trident',       dmg: '1к6', type: 'piercing',    weight: 4,  cost: [5, 'gp'], props: ['thrown', 'versatile'] },
  { id: 'war-pick',      ru: 'Боевая кирка',   en: 'War Pick',      dmg: '1к8', type: 'piercing',    weight: 2,  cost: [5, 'gp'], props: [] },
  { id: 'warhammer',     ru: 'Боевой молот',   en: 'Warhammer',     dmg: '1к8', type: 'bludgeoning', weight: 2,  cost: [15, 'gp'], props: ['versatile'] },
  { id: 'whip',          ru: 'Кнут',           en: 'Whip',          dmg: '1к4', type: 'slashing',    weight: 3,  cost: [2, 'gp'], props: ['finesse', 'reach'] },
  // Воинское дальнобойное
  { id: 'blowgun',       ru: 'Духовая трубка', en: 'Blowgun',       dmg: '1',   type: 'piercing',    weight: 1,  cost: [10, 'gp'], props: ['ammo', 'loading'], ranged: true },
  { id: 'hand-crossbow', ru: 'Ручной арбалет', en: 'Hand Crossbow', dmg: '1к6', type: 'piercing',    weight: 3,  cost: [75, 'gp'], props: ['ammo', 'light', 'loading'], ranged: true },
  { id: 'heavy-crossbow',ru: 'Тяжёлый арбалет',en: 'Heavy Crossbow',dmg: '1к10', type: 'piercing',   weight: 18, cost: [50, 'gp'], props: ['ammo', 'heavy', 'loading', 'twoHanded'], ranged: true },
  { id: 'longbow',       ru: 'Длинный лук',    en: 'Longbow',       dmg: '1к8', type: 'piercing',    weight: 2,  cost: [50, 'gp'], props: ['ammo', 'heavy', 'twoHanded'], ranged: true },
  { id: 'net',           ru: 'Сеть',           en: 'Net',           dmg: '—',   type: 'bludgeoning', weight: 3,  cost: [1, 'gp'], props: ['thrown', 'special'], ranged: true },
];

// ---------- ДОСПЕХИ ----------
// base — базовый КД; dexMax — потолок бонуса ЛОВ (null = без потолка, 0 = не добавляется)
export const ARMORS = [
  { id: 'padded',      ru: 'Стёганый',        en: 'Padded',        base: 11, dexMax: null, weight: 8,  cost: [5, 'gp'],   kind: 'light' },
  { id: 'leather',     ru: 'Кожаный',         en: 'Leather',       base: 11, dexMax: null, weight: 10, cost: [10, 'gp'],  kind: 'light' },
  { id: 'studded',     ru: 'Клёпаный кожаный',en: 'Studded Leather', base: 12, dexMax: null, weight: 13, cost: [45, 'gp'], kind: 'light' },
  { id: 'hide',        ru: 'Шкурный',         en: 'Hide',          base: 12, dexMax: 2, weight: 12, cost: [10, 'gp'],  kind: 'medium' },
  { id: 'chain-shirt', ru: 'Кольчужная рубаха', en: 'Chain Shirt', base: 13, dexMax: 2, weight: 20, cost: [50, 'gp'],  kind: 'medium' },
  { id: 'scale-mail',  ru: 'Чешуйчатый',      en: 'Scale Mail',    base: 14, dexMax: 2, weight: 45, cost: [50, 'gp'],  kind: 'medium' },
  { id: 'breastplate', ru: 'Кираса',          en: 'Breastplate',   base: 14, dexMax: 2, weight: 20, cost: [400, 'gp'], kind: 'medium' },
  { id: 'half-plate',  ru: 'Полулаты',        en: 'Half Plate',    base: 15, dexMax: 2, weight: 40, cost: [750, 'gp'], kind: 'medium' },
  { id: 'ring-mail',   ru: 'Колечный',        en: 'Ring Mail',     base: 14, dexMax: 0, weight: 40, cost: [30, 'gp'],  kind: 'heavy' },
  { id: 'chain-mail',  ru: 'Кольчуга',        en: 'Chain Mail',    base: 16, dexMax: 0, weight: 55, cost: [75, 'gp'],  kind: 'heavy' },
  { id: 'splint',      ru: 'Наборный',        en: 'Splint',        base: 17, dexMax: 0, weight: 60, cost: [200, 'gp'], kind: 'heavy' },
  { id: 'plate',       ru: 'Латы',            en: 'Plate',         base: 18, dexMax: 0, weight: 65, cost: [1500, 'gp'], kind: 'heavy' },
  { id: 'shield',      ru: 'Щит',             en: 'Shield',        base: 2,  dexMax: 0, weight: 6,  cost: [10, 'gp'],  kind: 'shield' },
];

// ---------- СНАРЯЖЕНИЕ И БОЕПРИПАСЫ ----------
// kind: 'ammo' — боеприпасы (быстрые −1/+1 при стрельбе)
export const GEAR = [
  { id: 'arrows',        ru: 'Стрелы (20)',         en: 'Arrows (20)',        weight: 1,    cost: [1, 'gp'],  kind: 'ammo', qty: 20 },
  { id: 'bolts',         ru: 'Арбалетные болты (20)', en: 'Crossbow Bolts (20)', weight: 1.5, cost: [1, 'gp'], kind: 'ammo', qty: 20 },
  { id: 'bullets',       ru: 'Снаряды для пращи (20)', en: 'Sling Bullets (20)', weight: 1.5, cost: [4, 'cp'], kind: 'ammo', qty: 20 },
  { id: 'needles',       ru: 'Иглы для трубки (50)', en: 'Blowgun Needles (50)', weight: 1,  cost: [1, 'gp'], kind: 'ammo', qty: 50 },
  { id: 'backpack',      ru: 'Рюкзак',              en: 'Backpack',           weight: 5,    cost: [2, 'gp'] },
  { id: 'bedroll',       ru: 'Спальник',            en: 'Bedroll',            weight: 7,    cost: [1, 'gp'] },
  { id: 'rope-hemp',     ru: 'Верёвка пеньковая (50 фт)', en: 'Hempen Rope (50 ft)', weight: 10, cost: [1, 'gp'] },
  { id: 'torch',         ru: 'Факел',               en: 'Torch',              weight: 1,    cost: [1, 'cp'] },
  { id: 'rations',       ru: 'Рацион (1 день)',     en: 'Rations (1 day)',    weight: 2,    cost: [5, 'sp'] },
  { id: 'waterskin',     ru: 'Бурдюк',              en: 'Waterskin',          weight: 5,    cost: [2, 'sp'] },
  { id: 'tinderbox',     ru: 'Огниво',              en: 'Tinderbox',          weight: 1,    cost: [5, 'sp'] },
  { id: 'lantern-hooded',ru: 'Фонарь с заслонкой',  en: 'Hooded Lantern',     weight: 2,    cost: [5, 'gp'] },
  { id: 'oil-flask',     ru: 'Масло (фляга)',       en: 'Oil (flask)',        weight: 1,    cost: [1, 'sp'] },
  { id: 'crowbar',       ru: 'Лом',                 en: 'Crowbar',            weight: 5,    cost: [2, 'gp'] },
  { id: 'hammer',        ru: 'Молоток',             en: 'Hammer',             weight: 3,    cost: [1, 'gp'] },
  { id: 'pitons',        ru: 'Скальные крюки (10)', en: 'Pitons (10)',        weight: 2.5,  cost: [5, 'sp'] },
  { id: 'grappling-hook',ru: 'Кошка (крюк)',        en: 'Grappling Hook',     weight: 4,    cost: [2, 'gp'] },
  { id: 'healers-kit',   ru: 'Набор лекаря',        en: "Healer's Kit",       weight: 3,    cost: [5, 'gp'] },
  { id: 'potion-healing',ru: 'Зелье лечения',       en: 'Potion of Healing',  weight: 0.5,  cost: [50, 'gp'] },
  { id: 'thieves-tools', ru: 'Воровские инструменты', en: "Thieves' Tools",   weight: 1,    cost: [25, 'gp'] },
  { id: 'holy-symbol',   ru: 'Священный символ',    en: 'Holy Symbol',        weight: 1,    cost: [5, 'gp'] },
  { id: 'component-pouch', ru: 'Мешочек с компонентами', en: 'Component Pouch', weight: 2,  cost: [25, 'gp'] },
  { id: 'spellbook',     ru: 'Книга заклинаний',    en: 'Spellbook',          weight: 3,    cost: [50, 'gp'] },
  { id: 'mirror-steel',  ru: 'Стальное зеркальце',  en: 'Steel Mirror',       weight: 0.5,  cost: [5, 'gp'] },
  { id: 'manacles',      ru: 'Кандалы',             en: 'Manacles',           weight: 6,    cost: [2, 'gp'] },
  { id: 'chalk',         ru: 'Мел (кусок)',         en: 'Chalk (1 piece)',    weight: 0,    cost: [1, 'cp'] },
  { id: 'candle',        ru: 'Свеча',               en: 'Candle',             weight: 0,    cost: [1, 'cp'] },
  { id: 'caltrops',      ru: 'Калтропы (мешочек)',  en: 'Caltrops (bag of 20)', weight: 2,  cost: [1, 'gp'] },
];

// ---------- СОСТОЯНИЯ ----------
export const CONDITIONS = [
  { id: 'blinded',       ru: 'Ослеплён',     en: 'Blinded',       clearOn: 'long' },
  { id: 'charmed',       ru: 'Очарован',     en: 'Charmed',       clearOn: 'long' },
  { id: 'deafened',      ru: 'Оглушён (слух)', en: 'Deafened',    clearOn: 'long' },
  { id: 'frightened',    ru: 'Испуган',      en: 'Frightened',    clearOn: 'long' },
  { id: 'grappled',      ru: 'Схвачен',      en: 'Grappled' },
  { id: 'incapacitated', ru: 'Недееспособен', en: 'Incapacitated' },
  { id: 'invisible',     ru: 'Невидим',      en: 'Invisible' },
  { id: 'paralyzed',     ru: 'Парализован',  en: 'Paralyzed' },
  { id: 'petrified',     ru: 'Окаменел',     en: 'Petrified' },
  { id: 'poisoned',      ru: 'Отравлен',     en: 'Poisoned',      clearOn: 'long' },
  { id: 'prone',         ru: 'Сбит с ног',   en: 'Prone' },
  { id: 'restrained',    ru: 'Опутан',       en: 'Restrained' },
  { id: 'stunned',       ru: 'Ошеломлён',    en: 'Stunned' },
  { id: 'unconscious',   ru: 'Без сознания', en: 'Unconscious' },
];

export const COINS = ['pp', 'gp', 'sp', 'cp']; // платина, золото, серебро, медь

export function costLabel(cost, lang) {
  if (!cost) return '';
  const units = { gp: { ru: 'зм', en: 'gp' }, sp: { ru: 'см', en: 'sp' }, cp: { ru: 'мм', en: 'cp' } };
  return cost[0] + ' ' + (units[cost[1]]?.[lang] || cost[1]);
}
