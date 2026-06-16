// RaceIcon.jsx — цветные портреты рас (голова/плечи) в тёплой палитре пергамента.
// Каждый портрет — слои заливки с тенями и характерными чертами.
const C = {
  skin: '#d9a877', skinSh: '#b5824f',
  hair: '#7a4a28', hairSh: '#5c3519',
  cloth: '#7d2a23', clothSh: '#5d1d18',
  dark: '#2c2114', brass: '#b98c2f',
  green: '#5b6b3a', greenSh: '#43512a',
  red: '#9a3b2e', purple: '#6b4a6b',
  grey: '#9aa0a6', greySh: '#6f757b',
};

const P = {
  // Человек — открытое лицо, короткая стрижка
  human: (
    <>
      <path d="M16 56 q16 -14 32 0 v6 h-32 z" fill={C.cloth}/>
      <path d="M16 56 q16 -14 32 0 v3 q-16 -8 -32 0 z" fill={C.clothSh}/>
      <path d="M24 44 h16 v8 q-8 6 -16 0 z" fill={C.skin}/>
      <ellipse cx="32" cy="33" rx="12" ry="14" fill={C.skin}/>
      <path d="M32 19 q-12 0 -12 14 q0 3 1 6 q1 -7 4 -10 q7 3 14 0 q3 3 4 10 q1 -3 1 -6 q0 -14 -12 -14 z" fill={C.hair}/>
      <path d="M20 33 q0 -14 12 -14 q12 0 12 14 q0 -10 -12 -10 q-12 0 -12 10 z" fill={C.hairSh}/>
      <ellipse cx="27" cy="34" rx="1.7" ry="2" fill={C.dark}/>
      <ellipse cx="37" cy="34" rx="1.7" ry="2" fill={C.dark}/>
      <path d="M29 44 q3 2 6 0" stroke={C.skinSh} strokeWidth="1.3" fill="none"/>
    </>
  ),
  // Эльф — острые уши, длинные волосы
  elf: (
    <>
      <path d="M16 56 q16 -13 32 0 v6 h-32 z" fill={C.green}/>
      <path d="M16 56 q16 -13 32 0 v3 q-16 -7 -32 0 z" fill={C.greenSh}/>
      <path d="M25 44 h14 v8 q-7 5 -14 0 z" fill={C.skin}/>
      <path d="M44 32 l9 -10 q-2 9 -7 13 z" fill={C.skin}/>
      <path d="M20 32 l-9 -10 q2 9 7 13 z" fill={C.skin}/>
      <ellipse cx="32" cy="33" rx="11" ry="14" fill={C.skin}/>
      <path d="M21 34 q-2 -18 11 -18 q13 0 11 18 q1 -8 -2 -8 l-2 14 l-2 -12 q-5 2 -10 0 l-2 12 l-2 -14 q-3 0 -2 8 z" fill={C.hair}/>
      <path d="M19 30 l3 16 q-5 -6 -3 -16 z M45 30 l-3 16 q5 -6 3 -16 z" fill={C.hairSh}/>
      <ellipse cx="28" cy="34" rx="1.5" ry="2" fill={C.dark}/>
      <ellipse cx="36" cy="34" rx="1.5" ry="2" fill={C.dark}/>
    </>
  ),
  // Дварф — пышная борода, шлем
  dwarf: (
    <>
      <path d="M30 28 q2 -1 4 0 q9 1 9 9 q1 18 -11 26 q-12 -8 -11 -26 q0 -8 9 -9 z" fill={C.hair}/>
      <path d="M22 40 q10 8 20 0 q-2 16 -10 22 q-8 -6 -10 -22 z" fill={C.hairSh}/>
      <ellipse cx="32" cy="33" rx="10" ry="9" fill={C.skin}/>
      <path d="M24 38 q8 5 16 0 l-1 4 q-7 4 -14 0 z" fill={C.hair}/>
      <path d="M18 28 q14 -11 28 0 q0 4 -2 5 q-12 -9 -24 0 q-2 -1 -2 -5 z" fill={C.cloth}/>
      <path d="M18 28 q14 -11 28 0 l0 3 q-14 -10 -28 0 z" fill={C.brass}/>
      <ellipse cx="28" cy="33" rx="1.6" ry="2" fill={C.dark}/>
      <ellipse cx="36" cy="33" rx="1.6" ry="2" fill={C.dark}/>
    </>
  ),
  // Полурослик — кудрявые волосы, юное лицо, большие глаза
  halfling: (
    <>
      <path d="M18 56 q14 -12 28 0 v6 h-28 z" fill={C.green}/>
      <path d="M18 56 q14 -12 28 0 v3 q-14 -7 -28 0 z" fill={C.greenSh}/>
      <path d="M25 45 h14 v7 q-7 5 -14 0 z" fill={C.skin}/>
      <ellipse cx="32" cy="34" rx="12" ry="13" fill={C.skin}/>
      <path d="M20 34 q-2 -16 12 -16 q14 0 12 16 q2 -4 -1 -6 q-1 4 -3 5 q-1 -4 -3 -5 q-1 4 -3 4 q-1 -4 -3 -4 q-1 4 -3 5 q-2 -1 -3 -5 q-3 2 -2 6 z" fill={C.hair}/>
      <circle cx="22" cy="32" r="3" fill={C.hair}/><circle cx="42" cy="32" r="3" fill={C.hair}/>
      <circle cx="24" cy="27" r="3" fill={C.hairSh}/><circle cx="40" cy="27" r="3" fill={C.hairSh}/>
      <ellipse cx="27" cy="35" rx="2" ry="2.4" fill={C.dark}/>
      <ellipse cx="37" cy="35" rx="2" ry="2.4" fill={C.dark}/>
      <path d="M29 45 q3 2 6 0" stroke={C.skinSh} strokeWidth="1.2" fill="none"/>
    </>
  ),
  // Драконорождённый — чешуйчатая морда, рога, гребень
  dragonborn: (
    <>
      <path d="M16 56 q16 -12 32 0 v6 h-32 z" fill={C.green}/>
      <path d="M16 56 q16 -12 32 0 v3 q-16 -7 -32 0 z" fill={C.greenSh}/>
      <path d="M22 24 q10 -8 20 0 q4 6 3 16 q-1 8 -13 14 q-12 -6 -13 -14 q-1 -10 3 -16 z" fill={C.green}/>
      <path d="M24 44 q8 6 16 0 q-3 8 -8 10 q-5 -2 -8 -10 z" fill={C.greenSh}/>
      <path d="M22 24 q-6 -6 -10 -4 q5 1 7 6 z M42 24 q6 -6 10 -4 q-5 1 -7 6 z" fill={C.brass}/>
      <path d="M32 16 l-2 8 h4 z" fill={C.brass}/>
      <path d="M26 40 q6 4 12 0 l-2 4 q-4 2 -8 0 z" fill={C.greenSh}/>
      <ellipse cx="27" cy="33" rx="2" ry="1.6" fill={C.brass}/>
      <ellipse cx="37" cy="33" rx="2" ry="1.6" fill={C.brass}/>
      <ellipse cx="27" cy="33" rx="0.9" ry="1.4" fill={C.dark}/>
      <ellipse cx="37" cy="33" rx="0.9" ry="1.4" fill={C.dark}/>
      <path d="M30 40 h4 M29 42 h6" stroke={C.dark} strokeWidth="0.8" fill="none" opacity="0.5"/>
    </>
  ),
  // Гном — большой нос, аккуратная борода, колпак
  gnome: (
    <>
      <path d="M18 56 q14 -11 28 0 v6 h-28 z" fill={C.purple}/>
      <path d="M18 56 q14 -11 28 0 v3 q-14 -6 -28 0 z" fill={C.clothSh}/>
      <path d="M26 30 q6 -2 12 0 q3 14 -6 26 q-9 -12 -6 -26 z" fill={C.hairSh}/>
      <ellipse cx="32" cy="33" rx="10" ry="10" fill={C.skin}/>
      <path d="M30 33 q2 6 0 9 q2 1 4 0 q-2 -3 0 -9 z" fill={C.skinSh}/>
      <path d="M22 30 q10 -7 20 0 q0 -16 -10 -16 q-10 0 -10 16 z" fill={C.red}/>
      <path d="M32 8 q-8 4 -10 22 q10 -7 20 0 q-2 -18 -10 -22 z" fill={C.cloth}/>
      <circle cx="32" cy="9" r="3" fill={C.brass}/>
      <ellipse cx="28" cy="33" rx="1.5" ry="1.8" fill={C.dark}/>
      <ellipse cx="36" cy="33" rx="1.5" ry="1.8" fill={C.dark}/>
      <path d="M26 42 q6 4 12 0" stroke={C.hairSh} strokeWidth="1.3" fill="none"/>
    </>
  ),
  // Полуэльф — слегка заострённые уши, человеческое лицо
  'half-elf': (
    <>
      <path d="M16 56 q16 -13 32 0 v6 h-32 z" fill={C.cloth}/>
      <path d="M16 56 q16 -13 32 0 v3 q-16 -7 -32 0 z" fill={C.clothSh}/>
      <path d="M24 44 h16 v8 q-8 6 -16 0 z" fill={C.skin}/>
      <path d="M43 33 l6 -6 q-1 6 -5 8 z" fill={C.skin}/>
      <path d="M21 33 l-6 -6 q1 6 5 8 z" fill={C.skin}/>
      <ellipse cx="32" cy="33" rx="11.5" ry="14" fill={C.skin}/>
      <path d="M32 18 q-12 0 -12 15 q0 3 1 6 q1 -8 4 -11 q7 3 14 0 q3 3 4 11 q1 -3 1 -6 q0 -15 -12 -15 z" fill={C.hair}/>
      <path d="M20 33 q0 -15 12 -15 q12 0 12 15 q0 -11 -12 -11 q-12 0 -12 11 z" fill={C.hairSh}/>
      <ellipse cx="27" cy="34" rx="1.6" ry="2" fill={C.dark}/>
      <ellipse cx="37" cy="34" rx="1.6" ry="2" fill={C.dark}/>
      <path d="M29 44 q3 2 6 0" stroke={C.skinSh} strokeWidth="1.2" fill="none"/>
    </>
  ),
  // Полуорк — зелёная кожа, клыки, мощная челюсть
  'half-orc': (
    <>
      <path d="M16 56 q16 -13 32 0 v6 h-32 z" fill={C.clothSh}/>
      <path d="M24 44 h16 v8 q-8 6 -16 0 z" fill={C.green}/>
      <path d="M22 32 q0 -14 10 -14 q10 0 10 14 q1 10 -10 22 q-11 -12 -10 -22 z" fill={C.green}/>
      <path d="M24 42 q8 5 16 0 q-2 8 -8 12 q-6 -4 -8 -12 z" fill={C.greenSh}/>
      <path d="M20 22 q12 -8 24 0 q-2 -10 -12 -10 q-10 0 -12 10 z" fill={C.hairSh}/>
      <path d="M27 47 l0 5 l2 -1 z M37 47 l0 5 l-2 -1 z" fill="#f3ead2"/>
      <ellipse cx="27" cy="32" rx="1.7" ry="2" fill={C.dark}/>
      <ellipse cx="37" cy="32" rx="1.7" ry="2" fill={C.dark}/>
      <path d="M25 26 q3 -1 5 1 M34 27 q3 -2 5 -1" stroke={C.greenSh} strokeWidth="1.3" fill="none"/>
    </>
  ),
  // Тифлинг — рога, хвостатые брови, экзотическая кожа
  tiefling: (
    <>
      <path d="M16 56 q16 -13 32 0 v6 h-32 z" fill={C.dark}/>
      <path d="M24 44 h16 v8 q-8 6 -16 0 z" fill={C.red}/>
      <ellipse cx="32" cy="33" rx="11.5" ry="14" fill={C.red}/>
      <path d="M32 19 q-12 0 -12 14 q0 3 1 6 q1 -7 4 -10 q7 3 14 0 q3 3 4 10 q1 -3 1 -6 q0 -14 -12 -14 z" fill={C.dark}/>
      <path d="M22 20 q-4 -10 -8 -12 q8 2 11 11 z" fill={C.brass}/>
      <path d="M42 20 q4 -10 8 -12 q-8 2 -11 11 z" fill={C.brass}/>
      <ellipse cx="27" cy="34" rx="1.7" ry="2.1" fill={C.brass}/>
      <ellipse cx="37" cy="34" rx="1.7" ry="2.1" fill={C.brass}/>
      <path d="M24 30 l6 1 M40 30 l-6 1" stroke={C.dark} strokeWidth="1.3" fill="none"/>
      <path d="M29 44 q3 2 6 0" stroke="#7a1f1a" strokeWidth="1.2" fill="none"/>
    </>
  ),
};

export default function RaceIcon({ id, size = 48 }) {
  const content = P[id];
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true" style={{ display: 'block' }}>
      {content || (
        <>
          <ellipse cx="32" cy="30" rx="11" ry="13" fill={C.skin}/>
          <path d="M16 56 q16 -14 32 0 v6 h-32 z" fill={C.cloth}/>
        </>
      )}
    </svg>
  );
}
