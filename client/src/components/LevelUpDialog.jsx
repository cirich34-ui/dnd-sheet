// LevelUpDialog.jsx — мастер повышения уровня.
// Показывает прибавку хитов (бросок или среднее), новый бонус мастерства,
// новые ячейки заклинаний — и применяет всё одним нажатием.
import { useState } from 'react';
import { useLang } from '../i18n.jsx';
import { mod, profBonus } from '../dnd.js';
import { CLASS_DETAILS } from '../data5e.js';
import { spellSlots, isCaster } from '../magic5e.js';

export default function LevelUpDialog({ char, onClose, onApply }) {
  const { t } = useLang();
  const newLevel = Math.min(20, char.level + 1);
  const hitDie = CLASS_DETAILS[char.class]?.hitDie || 8;
  const conMod = mod(char.data.abilities.con);
  const avg = Math.max(1, Math.floor(hitDie / 2 + 1 + conMod));
  const [hpGain, setHpGain] = useState(avg);
  const [rolled, setRolled] = useState(false);

  const oldPb = profBonus(char.level);
  const newPb = profBonus(newLevel);
  const pbChanged = newPb !== oldPb;

  const oldSlots = spellSlots(char.class, char.level);
  const newSlots = spellSlots(char.class, newLevel);
  const slotsChanged = JSON.stringify(oldSlots) !== JSON.stringify(newSlots);

  function rollHp() {
    const r = Math.max(1, 1 + Math.floor(Math.random() * hitDie) + conMod);
    setHpGain(r);
    setRolled(true);
  }

  function apply() {
    onApply({
      level: newLevel,
      hpGain: Math.max(1, hpGain),
    });
  }

  return (
    <div className="overlay" onClick={onClose}>
      <div className="parchment dialog" onClick={(e) => e.stopPropagation()}>
        <h3 className="display">{t('levelUpTitle')} — {t('levelUpTo', { n: newLevel })}</h3>

        {/* Хиты */}
        <div className="levelup-block">
          <span className="mini-label">{t('newHp')} (к{hitDie}{conMod >= 0 ? '+' : ''}{conMod})</span>
          <div className="levelup-hp">
            <button className="btn ghost small" onClick={() => { setHpGain(avg); setRolled(false); }}>
              {t('averageHp')}: {avg}
            </button>
            <button className="btn heal small" onClick={rollHp}>{t('rollHp')}</button>
            <span className="levelup-hp-val display">+{hpGain}</span>
          </div>
          <p className="mini-label">{t('hpGained', { n: hpGain })} → {char.data.hp.max} + {hpGain} = {char.data.hp.max + hpGain}</p>
        </div>

        {/* Бонус мастерства */}
        {pbChanged && (
          <p className="levelup-note">★ {t('newProfBonus', { n: newPb })}</p>
        )}

        {/* Новые ячейки */}
        {slotsChanged && isCaster(char.class) && (
          <div className="levelup-block">
            <span className="mini-label">{t('newSlots')}:</span>
            <div className="levelup-slots">
              {newSlots.map((s) => (
                <span key={s.level} className="levelup-slot">{s.level}: {s.max}</span>
              ))}
            </div>
          </div>
        )}

        <div className="dialog-actions">
          <button className="btn ghost" onClick={onClose}>{t('cancel')}</button>
          <button className="btn primary" onClick={apply}>⬆ {t('confirmLevelUp', { n: newLevel })}</button>
        </div>
      </div>
    </div>
  );
}
