// data5e.js — подробный справочник для мастера создания персонажа (SRD 5e).
// Бонусы, скорость и черты рас; кость хитов, спасброски и навыки классов;
// предыстории. Всё на двух языках.

// ---------- РАСЫ ----------
// bonuses — прибавки к характеристикам; choose — свободные прибавки на выбор;
// speed — скорость; skills — навыки, которыми раса владеет автоматически;
// traits — краткие черты для показа в мастере.
export const RACE_DETAILS = {
  dwarf: {
    bonuses: { con: 2 }, speed: 25,
    traits: [
      { ru: 'Тёмное зрение 60 фт', en: 'Darkvision 60 ft' },
      { ru: 'Преимущество на спасброски от яда', en: 'Advantage on saves vs poison' },
      { ru: 'Знание камня', en: 'Stonecunning' },
    ],
  },
  elf: {
    bonuses: { dex: 2 }, speed: 30, skills: ['perception'],
    traits: [
      { ru: 'Тёмное зрение 60 фт', en: 'Darkvision 60 ft' },
      { ru: 'Владение Внимательностью', en: 'Proficiency in Perception' },
      { ru: 'Наследие фей: иммунитет к усыплению', en: 'Fey Ancestry: immune to magical sleep' },
      { ru: 'Транс вместо сна (4 часа)', en: 'Trance instead of sleep (4 h)' },
    ],
  },
  halfling: {
    bonuses: { dex: 2 }, speed: 25,
    traits: [
      { ru: 'Везучий: перебрасывает «1» на к20', en: 'Lucky: reroll 1s on d20' },
      { ru: 'Храбрый: преимущество против испуга', en: 'Brave: advantage vs frightened' },
      { ru: 'Проворство полуросликов', en: 'Halfling Nimbleness' },
    ],
  },
  human: {
    bonuses: { str: 1, dex: 1, con: 1, int: 1, wis: 1, cha: 1 }, speed: 30,
    traits: [{ ru: '+1 ко всем характеристикам', en: '+1 to all abilities' }],
  },
  dragonborn: {
    bonuses: { str: 2, cha: 1 }, speed: 30,
    traits: [
      { ru: 'Оружие дыхания (по наследию дракона)', en: 'Breath weapon (by draconic ancestry)' },
      { ru: 'Сопротивление стихии предка', en: 'Resistance to ancestral damage type' },
    ],
  },
  gnome: {
    bonuses: { int: 2 }, speed: 25,
    traits: [
      { ru: 'Тёмное зрение 60 фт', en: 'Darkvision 60 ft' },
      { ru: 'Гномья хитрость: преимущество на спасброски ИНТ/МДР/ХАР против магии', en: 'Gnome Cunning: advantage on INT/WIS/CHA saves vs magic' },
    ],
  },
  'half-elf': {
    bonuses: { cha: 2 }, choose: { count: 2, amount: 1 }, speed: 30,
    skillChoose: { count: 2, from: 'any' },
    traits: [
      { ru: 'Тёмное зрение 60 фт', en: 'Darkvision 60 ft' },
      { ru: 'Наследие фей: иммунитет к усыплению', en: 'Fey Ancestry: immune to magical sleep' },
      { ru: '+1 к двум характеристикам на выбор', en: '+1 to two abilities of your choice' },
      { ru: 'Владение двумя любыми навыками', en: 'Proficiency in two skills of your choice' },
    ],
  },
  'half-orc': {
    bonuses: { str: 2, con: 1 }, speed: 30, skills: ['intimidation'],
    traits: [
      { ru: 'Тёмное зрение 60 фт', en: 'Darkvision 60 ft' },
      { ru: 'Владение Запугиванием', en: 'Proficiency in Intimidation' },
      { ru: 'Непоколебимая стойкость: 1 хит вместо 0 (1/отдых)', en: 'Relentless Endurance: drop to 1 HP instead of 0 (1/rest)' },
      { ru: 'Свирепые атаки: лишняя кость при крите', en: 'Savage Attacks: extra die on crits' },
    ],
  },
  tiefling: {
    bonuses: { cha: 2, int: 1 }, speed: 30,
    traits: [
      { ru: 'Тёмное зрение 60 фт', en: 'Darkvision 60 ft' },
      { ru: 'Сопротивление огню', en: 'Resistance to fire damage' },
      { ru: 'Адское наследие: заклинания', en: 'Infernal Legacy: innate spells' },
    ],
  },
};

// Дополнения подрас: что подраса прибавляет сверх расы
export const SUBRACE_DETAILS = {
  'hill-dwarf': { bonuses: { wis: 1 }, traits: [{ ru: '+1 хит за каждый уровень', en: '+1 HP per level' }], hpPerLevel: 1 },
  'mountain-dwarf': { bonuses: { str: 2 }, traits: [{ ru: 'Владение лёгкими и средними доспехами', en: 'Light & medium armor proficiency' }] },
  'high-elf': { bonuses: { int: 1 }, traits: [{ ru: 'Один заговор волшебника', en: 'One wizard cantrip' }] },
  'wood-elf': { bonuses: { wis: 1 }, speed: 35, traits: [{ ru: 'Скорость 35 фт, маскировка в природе', en: 'Speed 35 ft, Mask of the Wild' }] },
  drow: { bonuses: { cha: 1 }, traits: [{ ru: 'Тёмное зрение 120 фт, магия дроу', en: 'Darkvision 120 ft, Drow Magic' }] },
  lightfoot: { bonuses: { cha: 1 }, traits: [{ ru: 'Скрытность за существами крупнее', en: 'Naturally Stealthy' }] },
  stout: { bonuses: { con: 1 }, traits: [{ ru: 'Стойкость к яду', en: 'Stout Resilience' }] },
  'forest-gnome': { bonuses: { dex: 1 }, traits: [{ ru: 'Заговор «Малая иллюзия»', en: 'Minor Illusion cantrip' }] },
  'rock-gnome': { bonuses: { con: 1 }, traits: [{ ru: 'Знаток ремёсел', en: "Artificer's Lore & Tinker" }] },
};

// ---------- КЛАССЫ ----------
// hitDie — кость хитов; saves — владение спасбросками;
// skillChoose — сколько навыков выбрать и из какого списка ('any' = любой).
export const CLASS_DETAILS = {
  artificer: { hitDie: 8,  saves: ['con', 'int'], skillChoose: { count: 2, from: ['arcana', 'history', 'investigation', 'medicine', 'nature', 'perception', 'sleight-of-hand'] } },
  barbarian: { hitDie: 12, saves: ['str', 'con'], skillChoose: { count: 2, from: ['animal-handling', 'athletics', 'intimidation', 'nature', 'perception', 'survival'] } },
  bard:      { hitDie: 8,  saves: ['dex', 'cha'], skillChoose: { count: 3, from: 'any' } },
  cleric:    { hitDie: 8,  saves: ['wis', 'cha'], skillChoose: { count: 2, from: ['history', 'insight', 'medicine', 'persuasion', 'religion'] } },
  druid:     { hitDie: 8,  saves: ['int', 'wis'], skillChoose: { count: 2, from: ['arcana', 'animal-handling', 'insight', 'medicine', 'nature', 'perception', 'religion', 'survival'] } },
  fighter:   { hitDie: 10, saves: ['str', 'con'], skillChoose: { count: 2, from: ['acrobatics', 'animal-handling', 'athletics', 'history', 'insight', 'intimidation', 'perception', 'survival'] } },
  monk:      { hitDie: 8,  saves: ['str', 'dex'], skillChoose: { count: 2, from: ['acrobatics', 'athletics', 'history', 'insight', 'religion', 'stealth'] } },
  paladin:   { hitDie: 10, saves: ['wis', 'cha'], skillChoose: { count: 2, from: ['athletics', 'insight', 'intimidation', 'medicine', 'persuasion', 'religion'] } },
  ranger:    { hitDie: 10, saves: ['str', 'dex'], skillChoose: { count: 3, from: ['animal-handling', 'athletics', 'insight', 'investigation', 'nature', 'perception', 'stealth', 'survival'] } },
  rogue:     { hitDie: 8,  saves: ['dex', 'int'], skillChoose: { count: 4, from: ['acrobatics', 'athletics', 'deception', 'insight', 'intimidation', 'investigation', 'perception', 'performance', 'persuasion', 'sleight-of-hand', 'stealth'] } },
  sorcerer:  { hitDie: 6,  saves: ['con', 'cha'], skillChoose: { count: 2, from: ['arcana', 'deception', 'insight', 'intimidation', 'persuasion', 'religion'] } },
  warlock:   { hitDie: 8,  saves: ['wis', 'cha'], skillChoose: { count: 2, from: ['arcana', 'deception', 'history', 'intimidation', 'investigation', 'nature', 'religion'] } },
  wizard:    { hitDie: 6,  saves: ['int', 'wis'], skillChoose: { count: 2, from: ['arcana', 'history', 'insight', 'investigation', 'medicine', 'religion'] } },
};

// ---------- ПРЕДЫСТОРИИ ----------
// Имя + два навыка (механика). Описания — наши собственные краткие формулировки.
export const BACKGROUNDS = [
  { id: 'acolyte',    ru: 'Прислужник',            en: 'Acolyte',          skills: ['insight', 'religion'],            ruDesc: 'Служитель храма или культа', enDesc: 'Servant of a temple or faith' },
  { id: 'criminal',   ru: 'Преступник',            en: 'Criminal',         skills: ['deception', 'stealth'],           ruDesc: 'Жизнь вне закона', enDesc: 'A life outside the law' },
  { id: 'folk-hero',  ru: 'Народный герой',        en: 'Folk Hero',        skills: ['animal-handling', 'survival'],    ruDesc: 'Заступник простого люда', enDesc: 'Champion of the common folk' },
  { id: 'noble',      ru: 'Благородный',           en: 'Noble',            skills: ['history', 'persuasion'],          ruDesc: 'Знатное происхождение', enDesc: 'Born to privilege' },
  { id: 'sage',       ru: 'Мудрец',                en: 'Sage',             skills: ['arcana', 'history'],              ruDesc: 'Учёный и исследователь', enDesc: 'Scholar and researcher' },
  { id: 'soldier',    ru: 'Солдат',                en: 'Soldier',          skills: ['athletics', 'intimidation'],      ruDesc: 'Ветеран войн и сражений', enDesc: 'Veteran of battles' },
  { id: 'charlatan',  ru: 'Шарлатан',              en: 'Charlatan',        skills: ['deception', 'sleight-of-hand'],   ruDesc: 'Мастер обмана и афер', enDesc: 'Master of cons and schemes' },
  { id: 'entertainer',ru: 'Артист',                en: 'Entertainer',      skills: ['acrobatics', 'performance'],      ruDesc: 'Живёт ради публики', enDesc: 'Lives for the crowd' },
  { id: 'guild-artisan', ru: 'Гильдейский ремесленник', en: 'Guild Artisan', skills: ['insight', 'persuasion'],       ruDesc: 'Мастер своего ремесла', enDesc: 'Master of a trade' },
  { id: 'hermit',     ru: 'Отшельник',             en: 'Hermit',           skills: ['medicine', 'religion'],           ruDesc: 'Годы уединения и поисков', enDesc: 'Years of seclusion and insight' },
  { id: 'outlander',  ru: 'Чужеземец',             en: 'Outlander',        skills: ['athletics', 'survival'],          ruDesc: 'Дитя диких земель', enDesc: 'Child of the wilds' },
  { id: 'sailor',     ru: 'Моряк',                 en: 'Sailor',           skills: ['athletics', 'perception'],        ruDesc: 'Годы в море', enDesc: 'Years at sea' },
  { id: 'urchin',     ru: 'Беспризорник',          en: 'Urchin',           skills: ['sleight-of-hand', 'stealth'],     ruDesc: 'Вырос на улицах', enDesc: 'Raised on the streets' },
  { id: 'city-watch', ru: 'Городской стражник',    en: 'City Watch',       skills: ['athletics', 'insight'],           ruDesc: 'Страж порядка', enDesc: 'Keeper of the peace' },
  { id: 'clan-crafter', ru: 'Клановый ремесленник', en: 'Clan Crafter',    skills: ['history', 'insight'],             ruDesc: 'Обучен мастерами клана', enDesc: 'Trained by clan masters' },
  { id: 'cloistered-scholar', ru: 'Затворник-книжник', en: 'Cloistered Scholar', skills: ['history', 'religion'],      ruDesc: 'Жизнь среди архивов', enDesc: 'A life among archives' },
  { id: 'courtier',   ru: 'Придворный',            en: 'Courtier',         skills: ['insight', 'persuasion'],          ruDesc: 'Интриги дворцов', enDesc: 'Palace intrigues' },
  { id: 'faction-agent', ru: 'Агент фракции',      en: 'Faction Agent',    skills: ['insight', 'investigation'],       ruDesc: 'Служит тайной организации', enDesc: 'Serves a secret organization' },
  { id: 'far-traveler', ru: 'Дальний странник',    en: 'Far Traveler',     skills: ['insight', 'perception'],          ruDesc: 'Пришёл из далёких земель', enDesc: 'Came from distant lands' },
  { id: 'inheritor',  ru: 'Наследник',             en: 'Inheritor',        skills: ['survival', 'history'],            ruDesc: 'Хранит фамильную реликвию', enDesc: 'Keeper of a family relic' },
  { id: 'knight',     ru: 'Рыцарь ордена',         en: 'Knight of the Order', skills: ['persuasion', 'history'],       ruDesc: 'Верен ордену и клятве', enDesc: 'Sworn to an order' },
  { id: 'mercenary',  ru: 'Наёмник-ветеран',       en: 'Mercenary Veteran', skills: ['athletics', 'persuasion'],       ruDesc: 'Меч за звонкую монету', enDesc: 'A sword for coin' },
  { id: 'bounty-hunter', ru: 'Охотник за головами', en: 'Urban Bounty Hunter', skills: ['deception', 'stealth'],       ruDesc: 'Выслеживает беглецов', enDesc: 'Tracks down fugitives' },
  { id: 'tribe-member', ru: 'Член племени',        en: 'Tribe Member',     skills: ['athletics', 'survival'],          ruDesc: 'Дитя племенных земель', enDesc: 'Child of tribal lands' },
  { id: 'haunted-one', ru: 'Одержимый прошлым',    en: 'Haunted One',      skills: ['arcana', 'investigation'],        ruDesc: 'Преследуем тёмной тайной', enDesc: 'Haunted by a dark secret' },
  { id: 'anthropologist', ru: 'Антрополог',        en: 'Anthropologist',   skills: ['insight', 'religion'],            ruDesc: 'Изучает чужие культуры', enDesc: 'Studies foreign cultures' },
  { id: 'archaeologist', ru: 'Археолог',           en: 'Archaeologist',    skills: ['history', 'survival'],            ruDesc: 'Ищет тайны древних руин', enDesc: 'Seeks secrets of ancient ruins' },
  { id: 'gladiator',  ru: 'Гладиатор',             en: 'Gladiator',        skills: ['acrobatics', 'performance'],      ruDesc: 'Боец арены', enDesc: 'Fighter of the arena' },
  { id: 'pirate',     ru: 'Пират',                 en: 'Pirate',           skills: ['athletics', 'perception'],        ruDesc: 'Гроза морей', enDesc: 'Terror of the seas' },
  { id: 'investigator', ru: 'Сыщик',               en: 'Investigator',     skills: ['insight', 'investigation'],       ruDesc: 'Распутывает преступления', enDesc: 'Unravels crimes' },
];

// ---------- РАСПРЕДЕЛЕНИЕ ХАРАКТЕРИСТИК ----------

export const STANDARD_ARRAY = [15, 14, 13, 12, 10, 8];

// Покупка очков: 27 очков, стоимость значений 8–15
export const POINT_BUY_BUDGET = 27;
export const POINT_BUY_COST = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 };

// Бросок 4к6, минимальный кубик отбрасывается
export function roll4d6DropLowest() {
  const rolls = Array.from({ length: 4 }, () => 1 + Math.floor(Math.random() * 6));
  rolls.sort((a, b) => b - a);
  return rolls[0] + rolls[1] + rolls[2];
}

// Хиты: 1-й уровень = кость + ТЕЛ; дальше — среднее значение кости + ТЕЛ за уровень
export function computeMaxHp(hitDie, conMod, level, hpPerLevel = 0) {
  const perLevelAvg = hitDie / 2 + 1;
  let hp = hitDie + conMod;
  for (let i = 2; i <= level; i++) hp += Math.max(1, perLevelAvg + conMod);
  return Math.max(1, Math.floor(hp + hpPerLevel * level));
}
