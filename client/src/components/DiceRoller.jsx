// DiceRoller.jsx — плавающая панель кубиков: кнопка-d20 в углу,
// раскрывающаяся панель с быстрыми кубиками, своей формулой, режимами и журналом.
import { useState } from 'react';
import { useLang } from '../i18n.jsx';
import { useDice } from '../context/DiceContext.jsx';
import { DICE_TYPES, parseFormula } from '../dice.js';

export default function DiceRoller() {
  const { t } = useLang();
  const { open, setOpen, history, lastRoll, rolling, doRoll, rollText, clearHistory } = useDice();
  const [mode, setMode] = useState('normal');
  const [custom, setCustom] = useState('');
  const [customErr, setCustomErr] = useState(false);
  // Накопитель кубиков: { 6: 2, 20: 1 } — нажал на к6 дважды и к20 раз
  const [pool, setPool] = useState({});
  const [bonus, setBonus] = useState(0);

  function addDie(sides) {
    setPool((p) => ({ ...p, [sides]: (p[sides] || 0) + 1 }));
  }
  function clearPool() {
    setPool({});
    setBonus(0);
  }

  // Бросок накопленных кубиков (если разные грани — бросаем по очереди и суммируем
  // через одну формулу, когда грань одна; для смеси — самый частый случай один тип)
  function rollPool() {
    const entries = Object.entries(pool).filter(([, n]) => n > 0);
    if (entries.length === 0) return;
    if (entries.length === 1) {
      const [sides, count] = entries[0];
      doRoll({ count, sides: +sides, modifier: bonus }, { label: '' });
    } else {
      // смесь типов: бросаем как несколько формул, показываем суммарно
      // (упрощённо — складываем; журнал покажет общий итог)
      let total = 0; const parts = [];
      for (const [sides, count] of entries) {
        for (let i = 0; i < count; i++) {
          const r = 1 + Math.floor(Math.random() * +sides);
          total += r; parts.push(`к${sides}:${r}`);
        }
      }
      total += bonus;
      doRoll({ count: 1, sides: 1, modifier: total - 1 }, { label: parts.join(' ') });
    }
    clearPool();
  }

  function rollCustom() {
    const ok = rollText(custom, {});
    setCustomErr(!ok);
    if (ok) setCustom('');
  }

  const poolText = Object.entries(pool)
    .filter(([, n]) => n > 0)
    .map(([s, n]) => `${n}к${s}`)
    .join(' + ') + (bonus ? (bonus > 0 ? ` +${bonus}` : ` ${bonus}`) : '');

  return (
    <>
      {/* Кнопка-кубик в углу */}
      <button
        className={'dice-fab' + (open ? ' open' : '')}
        onClick={() => setOpen(!open)}
        aria-label={t('diceRoller')}
        title={t('diceRoller')}
      >
        <D20Icon />
      </button>

      {open && (
        <div className="dice-panel parchment">
          <div className="dice-panel-head">
            <h3 className="display">{t('diceRoller')}</h3>
            <button className="btn ghost small" onClick={() => setOpen(false)}>✕</button>
          </div>

          {/* Результат последнего броска */}
          <div className={'dice-result' + (rolling ? ' rolling' : '') +
            (lastRoll?.crit === 'max' ? ' crit-max' : lastRoll?.crit === 'min' ? ' crit-min' : '')}>
            {rolling ? (
              <div className="dice-spin"><D20Icon /></div>
            ) : lastRoll ? (
              <>
                <div className="dice-total display">{lastRoll.total}</div>
                <div className="dice-detail">
                  {lastRoll.label && <span className="dice-label">{lastRoll.label}</span>}
                  <span className="dice-rolls">
                    [{lastRoll.chosen.join(', ')}]
                    {lastRoll.dropped.length > 0 && (
                      <s className="dice-dropped"> {lastRoll.dropped.join(', ')}</s>
                    )}
                    {lastRoll.modifier !== 0 && (lastRoll.modifier > 0 ? ` +${lastRoll.modifier}` : ` ${lastRoll.modifier}`)}
                  </span>
                </div>
                {lastRoll.crit === 'max' && <div className="crit-note good-note">{t('critHit')}</div>}
                {lastRoll.crit === 'min' && <div className="crit-note bad-note">{t('critMiss')}</div>}
              </>
            ) : (
              <div className="dice-placeholder muted-ink">🎲</div>
            )}
          </div>

          {/* Режим: обычный / преимущество / помеха (только для к20) */}
          <div className="dice-modes">
            {[['normal', 'normal'], ['adv', 'advantage'], ['dis', 'disadvantage']].map(([m, key]) => (
              <button key={m} className={'chip' + (mode === m ? ' on' : '')}
                onClick={() => setMode(m)}>{t(key)}</button>
            ))}
          </div>
          {mode !== 'normal' && <div className="dice-mode-hint">{t('advOnlyD20')}</div>}

          {/* Быстрые кубики */}
          <div className="dice-grid">
            {DICE_TYPES.map((sides) => (
              <button key={sides} className="dice-btn"
                onClick={() => {
                  // одиночный кубик с учётом режима (преим/помеха только для к20)
                  if (Object.keys(pool).length === 0) {
                    doRoll({ count: 1, sides, modifier: 0 },
                      { mode: sides === 20 ? mode : 'normal' });
                  } else {
                    addDie(sides);
                  }
                }}
                onContextMenu={(e) => { e.preventDefault(); addDie(sides); }}
                title={`к${sides}`}>
                к{sides}
              </button>
            ))}
          </div>

          {/* Накопитель */}
          {Object.values(pool).some((n) => n > 0) && (
            <div className="dice-pool">
              <span className="pool-text">{poolText}</span>
              <div className="pool-actions">
                <button className="btn ghost small" onClick={() => setBonus(bonus - 1)}>−</button>
                <span className="pool-bonus">{bonus >= 0 ? '+' : ''}{bonus}</span>
                <button className="btn ghost small" onClick={() => setBonus(bonus + 1)}>+</button>
                <button className="btn primary small" onClick={rollPool}>{t('rollBtn')}</button>
                <button className="btn ghost small" onClick={clearPool}>✕</button>
              </div>
            </div>
          )}

          {/* Своя формула */}
          <div className="dice-custom">
            <input
              value={custom}
              placeholder={t('formulaHint')}
              onChange={(e) => { setCustom(e.target.value); setCustomErr(false); }}
              onKeyDown={(e) => { if (e.key === 'Enter') rollCustom(); }}
              className={customErr ? 'err' : ''}
            />
            <button className="btn primary small" onClick={rollCustom}>{t('rollBtn')}</button>
          </div>
          {customErr && <div className="dice-err">{t('badFormula')}</div>}

          {/* Журнал */}
          <div className="dice-history">
            <div className="block-head">
              <span className="mini-label">{t('history')}</span>
              {history.length > 0 && (
                <button className="btn ghost small" onClick={clearHistory}>{t('clear')}</button>
              )}
            </div>
            {history.length === 0 && <p className="muted-ink small-note">{t('emptyHistory')}</p>}
            <ul className="history-list">
              {history.map((h) => (
                <li key={h.id}>
                  <span className="history-total">{h.total}</span>
                  <span className="history-label">
                    {h.label || `к${h.sides}`}
                    {h.mode === 'adv' && ` (${t('advShort')})`}
                    {h.mode === 'dis' && ` (${t('disShort')})`}
                  </span>
                  <span className="history-rolls">[{h.chosen.join(', ')}]</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}

function D20Icon() {
  return (
    <svg viewBox="0 0 64 64" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round">
      <polygon points="32,3 58,18 58,46 32,61 6,46 6,18" />
      <polygon points="32,14 49,42 15,42" />
      <line x1="32" y1="3" x2="32" y2="14" />
      <line x1="6" y1="18" x2="15" y2="42" />
      <line x1="58" y1="18" x2="49" y2="42" />
      <line x1="32" y1="61" x2="15" y2="42" />
      <line x1="32" y1="61" x2="49" y2="42" />
    </svg>
  );
}
