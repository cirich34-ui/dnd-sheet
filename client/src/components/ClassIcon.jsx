// ClassIcon.jsx — гербы-эмблемы классов в стиле гравюры.
// Рисуются кодом (SVG), поэтому подстраиваются под цвет текста и не весят ничего.
const P = {
  // Изобретатель — шестерёнка с гаечным ключом
  artificer: (
    <>
      <circle cx="28" cy="28" r="11" />
      <circle cx="28" cy="28" r="4" />
      <path d="M28 11 v-5 M28 50 v-5 M45 28 h5 M6 28 h5 M40 16 l3.5 -3.5 M12.5 43.5 l3.5 -3.5 M40 40 l3.5 3.5 M12.5 12.5 l3.5 3.5" />
      <path d="M42 38 l12 12 a3.5 3.5 0 0 1 -5 5 l-12 -12" />
    </>
  ),
  // Варвар — двулезвийный боевой топор
  barbarian: (
    <>
      <path d="M32 12 V56" />
      <path d="M27 52 h10" />
      <path d="M32 14 C 20 9, 11 15, 9 26 C 17 23, 25 27, 29 35 C 31 27, 32 21, 32 14 Z" />
      <path d="M32 14 C 44 9, 53 15, 55 26 C 47 23, 39 27, 35 35 C 33 27, 32 21, 32 14 Z" />
    </>
  ),
  // Бард — лютня
  bard: (
    <>
      <ellipse cx="26" cy="40" rx="12" ry="14" />
      <path d="M33 29 L48 10" />
      <path d="M46 7 l6 5" />
      <path d="M22 36 l8 8 M27 33 l8 8" />
      <circle cx="26" cy="42" r="3" />
    </>
  ),
  // Жрец — булава в лучах света
  cleric: (
    <>
      <path d="M32 20 V52" />
      <circle cx="32" cy="14" r="7" />
      <path d="M32 2 v4 M44 8 l-3 3 M20 8 l3 3 M48 18 h-4 M16 18 h4" />
      <path d="M26 52 h12" />
    </>
  ),
  // Друид — дубовый лист
  druid: (
    <>
      <path d="M32 6 Q50 18 46 36 Q42 52 32 56 Q22 52 18 36 Q14 18 32 6 Z" />
      <path d="M32 14 V50 M32 24 L22 18 M32 24 L42 18 M32 36 L20 30 M32 36 L44 30" />
    </>
  ),
  // Воин — щит и меч
  fighter: (
    <>
      <path d="M32 8 L50 14 V30 Q50 46 32 56 Q14 46 14 30 V14 Z" />
      <path d="M32 16 V44 M24 24 H40" />
    </>
  ),
  // Монах — круг дзен и кулак-волна
  monk: (
    <>
      <circle cx="32" cy="32" r="22" />
      <path d="M14 36 Q24 22 32 32 Q40 42 50 28" />
      <path d="M26 14 q6 4 12 0" />
    </>
  ),
  // Паладин — щит со звездой
  paladin: (
    <>
      <path d="M32 6 L52 12 V30 Q52 48 32 58 Q12 48 12 30 V12 Z" />
      <path d="M32 18 L36 28 L46 28 L38 34 L41 44 L32 38 L23 44 L26 34 L18 28 L28 28 Z" />
    </>
  ),
  // Следопыт — лук со стрелой
  ranger: (
    <>
      <path d="M18 8 Q44 32 18 56" />
      <path d="M18 8 L18 56" strokeDasharray="2 3" />
      <path d="M12 32 H46" />
      <path d="M46 32 l-7 -4 M46 32 l-7 4" />
      <path d="M12 32 l5 -3 m-5 3 l5 3" />
    </>
  ),
  // Плут — два кинжала
  rogue: (
    <>
      <path d="M22 6 L26 34 L22 40 L18 34 Z" />
      <path d="M42 6 L38 34 L42 40 L46 34 Z" />
      <path d="M14 44 h16 M34 44 h16" />
      <path d="M22 40 V52 M42 40 V52" />
    </>
  ),
  // Чародей — живое пламя
  sorcerer: (
    <>
      <path d="M32 4 Q44 18 38 26 Q48 24 46 38 Q44 52 32 56 Q20 52 18 38 Q16 24 26 26 Q20 18 32 4 Z" />
      <path d="M32 30 Q38 38 32 48 Q26 38 32 30 Z" />
    </>
  ),
  // Колдун — потусторонний глаз
  warlock: (
    <>
      <path d="M8 32 Q32 10 56 32 Q32 54 8 32 Z" />
      <circle cx="32" cy="32" r="8" />
      <circle cx="32" cy="32" r="2.5" />
      <path d="M32 4 v6 M14 10 l4 5 M50 10 l-4 5 M32 60 v-6 M14 54 l4 -5 M50 54 l-4 -5" />
    </>
  ),
  // Волшебник — остроконечная шляпа со звездой
  wizard: (
    <>
      <path d="M36 6 Q46 22 44 40 H20 Q26 22 36 6 Z" />
      <path d="M10 44 Q32 38 54 44 Q32 52 10 44 Z" />
      <path d="M33 24 l1.6 4 4.2 0 -3.4 2.6 1.3 4.1 -3.7 -2.5 -3.7 2.5 1.3 -4.1 -3.4 -2.6 4.2 0 Z" />
    </>
  ),
};

export default function ClassIcon({ id, size = 44 }) {
  const body = P[id];
  if (!body) return null;
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="class-icon"
    >
      {body}
    </svg>
  );
}
