// CombatTab.jsx — вкладка «Бой»: атаки, состояния, истощение, отдых.
import { useState } from 'react';
import { useLang } from '../i18n.jsx';
import { ABILITY_KEYS, mod, fmtMod, profBonus } from '../dnd.js';
import { WEAPONS, DMG_TYPES, CONDITIONS } from '../equipment5e.js';
import { CLASS_DETAILS } from '../data5e.js';
import { useDice } from '../context/DiceContext.jsx';

const uid = () => Math.random().toString(36).slice(2, 9);

export default function CombatTab({ char, setData, setHp }) {
  const { t, lang } = useLang();
  const d = char.data;
  const pb = profBonus(char.level);
  const [showAdd, setShowAdd] = useState(false);
  const [editAttack, setEditAttack] = useState(null);
  const [restMsg, setRestMsg] = useState('');
  const [diceToSpend, setDiceToSpend] = useState(1);
  const { rollCheck, rollText } = useDice();

  const hitDie = CLASS_DETAILS[char.class]?.hitDie || 8;
  const dicePool = char.level;
  const diceLeft = Math.max(0, dicePool - d.hitDiceSpent);

  // ---------- Отдых ----------
  function shortRest() {
    const n = Math.min(diceLeft, Math.max(1, diceToSpend));
    if (!n) return;
    const conMod = mod(d.abilities.con);
    let healed = 0;
    for (let i = 0; i < n; i++) {
      healed += Math.max(0, 1 + Math.floor(Math.random() * hitDie) + conMod);
    }
    const update = {
      hp: { ...d.hp, current: Math.min(d.hp.max, d.hp.current + healed) },
      hitDiceSpent: d.hitDiceSpent + n,
    };
    // Колдун (Магия Договора) восстанавливает ячейки заклинаний на коротком отдыхе
    if (char.class === 'warlock') {
      update.slotsUsed = {};
    }
    setData(update);
    setRestMsg(t('healedFor', { n: healed }));
    setTimeout(() => setRestMsg(''), 3000);
  }

  function longRest() {
    const restore = Math.max(1, Math.floor(dicePool / 2));
    // Снимаем состояния, которые проходят после длинного отдыха
    const clearedConditions = { ...d.conditions };
    CONDITIONS.forEach((c) => {
      if (c.clearOn === 'long') delete clearedConditions[c.id];
    });
    setData({
      hp: { max: d.hp.max, current: d.hp.max, temp: 0 },
      hitDiceSpent: Math.max(0, d.hitDiceSpent - restore),
      deathSaves: { s: 0, f: 0 },
      exhaustion: Math.max(0, d.exhaustion - 1), // длинный отдых снимает 1 уровень истощения
      slotsUsed: {}, // восстанавливаем все ячейки заклинаний
      conditions: clearedConditions, // снимаем долгие состояния
    });
    setRestMsg(t('longRestDone'));
    setTimeout(() => setRestMsg(''), 3000);
  }

  // ---------- Атаки ----------
  function saveAttack(a) {
    const list = a.id
      ? d.attacks.map((x) => (x.id === a.id ? a : x))
      : [...d.attacks, { ...a, id: uid() }];
    setData({ attacks: list });
    setShowAdd(false);
    setEditAttack(null);
  }
  function removeAttack(id) {
    setData({ attacks: d.attacks.filter((x) => x.id !== id) });
  }

  return (
    <div>
      {/* ---------- Атаки ---------- */}
      <section className="list-block block-gap">
        <div className="block-head">
          <h3 className="section-title">{t('attacks')}</h3>
          <button className="btn ghost small" onClick={() => { setEditAttack(null); setShowAdd(true); }}>
            + {t('addAttack')}
          </button>
        </div>
        {d.attacks.length === 0 && <p className="muted-ink">{t('emptyAttacks')}</p>}
        {d.attacks.map((a) => {
          const abMod = mod(d.abilities[a.ability] ?? 10);
          const atkBonus = abMod + (a.proficient ? pb : 0);
          return (
            <div key={a.id} className="attack-row">
              <span className="attack-name" onClick={() => { setEditAttack(a); setShowAdd(true); }}>{a.name}</span>
              <button className="attack-bonus display roll-btn"
                onClick={() => rollCheck(atkBonus, t('attackRoll') + ': ' + a.name)}
                title={t('attackRoll')}>
                {fmtMod(atkBonus)}
              </button>
              <button className="attack-dmg roll-btn"
                onClick={() => rollText((a.dice + (abMod ? fmtMod(abMod) : '')).replace('−','-'), { label: t('damageRoll') + ': ' + a.name })}
                title={t('damageRoll')}>
                {a.dice}{abMod ? fmtMod(abMod) : ''} {DMG_TYPES[a.type]?.[lang] || a.type}
              </button>
              {a.notes && <span className="attack-notes">{a.notes}</span>}
              <button className="btn ghost danger small" onClick={() => removeAttack(a.id)}>✕</button>
            </div>
          );
        })}
      </section>

      {/* ---------- Состояния ---------- */}
      <section className="list-block block-gap">
        <h3 className="section-title">{t('conditions')}</h3>
        <div className="cond-chips">
          {CONDITIONS.map((c) => {
            const on = !!d.conditions[c.id];
            return (
              <button key={c.id}
                className={'chip' + (on ? ' on' : '') + (c.clearOn === 'long' ? ' clears-long' : '')}
                title={c.clearOn === 'long' ? t('clearsOnLong') : undefined}
                onClick={() => setData({ conditions: { ...d.conditions, [c.id]: !on } })}>
                {c[lang]}{c.clearOn === 'long' ? ' 🌙' : ''}
              </button>
            );
          })}
        </div>
        <p className="mini-label cond-hint">🌙 {t('clearsOnLong')}</p>
        <div className="exhaustion-row">
          <span className="mini-label">{t('exhaustion')}:</span>
          {[0, 1, 2, 3, 4, 5, 6].map((n) => (
            <button key={n} className={'chip num' + (d.exhaustion === n ? ' on' : '')}
              onClick={() => setData({ exhaustion: n })}>{n}</button>
          ))}
        </div>
      </section>

      {/* ---------- Отдых ---------- */}
      <section className="list-block block-gap">
        <h3 className="section-title">{t('rest')}</h3>
        <p className="mini-label">
          {t('hitDiceLabel')}: <strong>{diceLeft}/{dicePool}</strong> (к{hitDie})
        </p>
        <div className="rest-row">
          <label className="hp-field">
            <span>{t('diceToSpend')}</span>
            <input type="number" min={1} max={diceLeft || 1} value={diceToSpend}
              onChange={(e) => setDiceToSpend(Math.max(1, parseInt(e.target.value, 10) || 1))} />
          </label>
          <button className="btn heal" disabled={!diceLeft} onClick={shortRest}>
            {t('shortRest')}: {t('rollAndHeal')}
          </button>
          <button className="btn primary" onClick={longRest}>🌙 {t('longRest')}</button>
        </div>
        {restMsg && <p className="rest-msg">{restMsg}</p>}
      </section>

      {(showAdd || editAttack) && (
        <AttackDialog attack={editAttack} onClose={() => { setShowAdd(false); setEditAttack(null); }} onSave={saveAttack} />
      )}
    </div>
  );
}

// ---------- Диалог атаки: из каталога оружия или своя ----------
function AttackDialog({ attack, onClose, onSave }) {
  const { t, lang } = useLang();
  const [form, setForm] = useState(
    attack || { name: '', ability: 'str', proficient: true, dice: '1к6', type: 'slashing', notes: '' }
  );

  function pickWeapon(id) {
    const w = WEAPONS.find((x) => x.id === id);
    if (!w) return;
    setForm({
      ...form,
      name: w[lang],
      dice: w.dmg,
      type: w.type,
      // дальнобойное и фехтовальное оружие бьёт от Ловкости
      ability: w.ranged || w.props.includes('finesse') ? 'dex' : 'str',
      notes: w.props.map((p) => p).length ? '' : form.notes,
    });
  }

  return (
    <div className="overlay" onClick={onClose}>
      <div className="parchment dialog" onClick={(e) => e.stopPropagation()}>
        <h3 className="display">{attack ? t('attackName') : t('addAttack')}</h3>

        <label className="field">
          <span>{t('fromCatalog')}</span>
          <select defaultValue="" onChange={(e) => pickWeapon(e.target.value)}>
            <option value="">{t('notChosen')}</option>
            {WEAPONS.map((w) => (
              <option key={w.id} value={w.id}>{w[lang]} — {w.dmg}</option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>{t('attackName')} *</span>
          <input value={form.name} maxLength={60} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </label>

        <div className="field-row">
          <label className="field">
            <span>{t('ability')}</span>
            <select value={form.ability} onChange={(e) => setForm({ ...form, ability: e.target.value })}>
              {ABILITY_KEYS.map((k) => <option key={k} value={k}>{t(k)}</option>)}
            </select>
          </label>
          <label className="field">
            <span>{t('dmgDice')}</span>
            <input value={form.dice} maxLength={12} onChange={(e) => setForm({ ...form, dice: e.target.value })} />
          </label>
          <label className="field">
            <span>{t('dmgType')}</span>
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              {Object.entries(DMG_TYPES).map(([id, names]) => (
                <option key={id} value={id}>{names[lang]}</option>
              ))}
            </select>
          </label>
        </div>

        <label className="field check-field">
          <input type="checkbox" checked={form.proficient}
            onChange={(e) => setForm({ ...form, proficient: e.target.checked })} />
          <span>{t('proficient')} (+{t('profBonus').toLowerCase()})</span>
        </label>

        <label className="field">
          <span>{t('notes')}</span>
          <input value={form.notes} maxLength={120} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
        </label>

        <div className="dialog-actions">
          <button className="btn ghost" onClick={onClose}>{t('cancel')}</button>
          <button className="btn primary" disabled={!form.name.trim()} onClick={() => onSave(form)}>
            {t('save')}
          </button>
        </div>
      </div>
    </div>
  );
}
