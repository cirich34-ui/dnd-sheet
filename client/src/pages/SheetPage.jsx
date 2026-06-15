// SheetPage.jsx — лист персонажа (Этап 2).
// Шапка с редактированием, боевые показатели, хиты с уроном и лечением,
// характеристики, спасброски и 18 навыков. Вся математика 5e считается сама.
import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useLang } from '../i18n.jsx';
import ClassIcon from '../components/ClassIcon.jsx';
import CombatTab from '../components/CombatTab.jsx';
import InventoryTab from '../components/InventoryTab.jsx';
import SpellsTab from '../components/SpellsTab.jsx';
import { isCaster } from '../magic5e.js';
import { useDice } from '../context/DiceContext.jsx';
import LevelUpDialog from '../components/LevelUpDialog.jsx';
import { fileToCompressedDataURL } from '../imageUtil.js';
import {
  RACES, SUBRACES, CLASSES, SKILLS, ABILITY_KEYS,
  mod, fmtMod, profBonus, normalizeData,
} from '../dnd.js';

export default function SheetPage() {
  const { id } = useParams();
  const { t, terr, lang } = useLang();
  const [char, setChar] = useState(null);
  const [error, setError] = useState('');
  const [saveState, setSaveState] = useState(''); // '' | 'saving' | 'saved'
  const [dmgAmount, setDmgAmount] = useState('');
  const [customSub, setCustomSub] = useState(false); // режим «своя подраса»
  const [tab, setTab] = useState('main'); // main | combat | inventory
  const { rollCheck } = useDice();
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [imgErr, setImgErr] = useState('');

  // Загрузка картинки (аватар или фон)
  async function pickImage(e, field) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setImgErr('');
    try {
      const isAvatar = field === 'avatar';
      const url = await fileToCompressedDataURL(file, isAvatar ? 512 : 1280, isAvatar ? 0.82 : 0.78);
      setData({ [field]: url });
    } catch (err) {
      setImgErr(err.message === 'TOO_BIG' ? t('imageTooBig') : t('notAnImage'));
      setTimeout(() => setImgErr(''), 3000);
    }
  }

  // Применить повышение уровня
  function applyLevelUp({ level, hpGain }) {
    queueSave({
      ...char,
      level,
      data: {
        ...char.data,
        hp: {
          ...char.data.hp,
          max: char.data.hp.max + hpGain,
          current: char.data.hp.current + hpGain,
        },
      },
    });
    setShowLevelUp(false);
  }
  const saveTimer = useRef(null);

  useEffect(() => {
    api('/characters/' + id)
      .then((r) =>
        setChar({ ...r.character, data: normalizeData(r.character.data) })
      )
      .catch((e) => setError(terr(e.code)));
  }, [id]);

  // Автосохранение: ждём полсекунды после последнего изменения и шлём всё на сервер
  function queueSave(next) {
    setChar(next);
    setSaveState('saving');
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      try {
        await api('/characters/' + id, {
          method: 'PUT',
          body: {
            name: next.name,
            race: next.race,
            class: next.class,
            level: next.level,
            data: next.data,
          },
        });
        setSaveState('saved');
        setTimeout(() => setSaveState(''), 1500);
      } catch (e) {
        setError(terr(e.code));
        setSaveState('');
      }
    }, 500);
  }

  // Удобные помощники для изменения полей
  const setField = (key, value) => queueSave({ ...char, [key]: value });
  const setData = (patch) => queueSave({ ...char, data: { ...char.data, ...patch } });

  function setAbility(key, value) {
    let v = parseInt(value, 10);
    if (!Number.isFinite(v)) v = 10;
    v = Math.min(30, Math.max(1, v));
    setData({ abilities: { ...char.data.abilities, [key]: v } });
  }

  function setLevel(value) {
    let v = parseInt(value, 10);
    if (!Number.isFinite(v)) v = 1;
    setField('level', Math.min(20, Math.max(1, v)));
  }

  function setNum(key, value, min, max, fallback) {
    let v = parseInt(value, 10);
    if (!Number.isFinite(v)) v = fallback;
    setData({ [key]: Math.min(max, Math.max(min, v)) });
  }

  function setHp(patch) {
    setData({ hp: { ...char.data.hp, ...patch } });
  }

  // Урон по правилам 5e: сначала сгорают временные хиты, потом обычные
  function applyDamage() {
    const x = Math.max(0, parseInt(dmgAmount, 10) || 0);
    if (!x) return;
    const { current, temp } = char.data.hp;
    const fromTemp = Math.min(temp, x);
    const rest = x - fromTemp;
    setHp({ temp: temp - fromTemp, current: Math.max(0, current - rest) });
    setDmgAmount('');
  }

  // Лечение: не выше максимума
  function applyHeal() {
    const x = Math.max(0, parseInt(dmgAmount, 10) || 0);
    if (!x) return;
    const { current, max } = char.data.hp;
    const patch = { hp: { ...char.data.hp, current: Math.min(max, current + x) } };
    if (current === 0) patch.deathSaves = { s: 0, f: 0 }; // очнулся — счётчик смерти обнуляется
    setData(patch);
    setDmgAmount('');
  }

  // Переключение владения навыком: нет → владение → компетентность → нет
  function cycleSkill(skillId) {
    const cur = char.data.skillProfs[skillId] || 0;
    setData({ skillProfs: { ...char.data.skillProfs, [skillId]: (cur + 1) % 3 } });
  }

  function toggleSave(ab) {
    setData({ saveProfs: { ...char.data.saveProfs, [ab]: !char.data.saveProfs[ab] } });
  }

  if (error) {
    return (
      <div className="page">
        <div className="error-box">{error}</div>
        <Link className="btn ghost" to="/">← {t('back')}</Link>
      </div>
    );
  }
  if (!char) return <div className="page"><p className="muted">{t('loading')}</p></div>;

  const d = char.data;
  const pb = profBonus(char.level);
  const dexMod = mod(d.abilities.dex);
  const initiative = dexMod;
  const percSkill = d.skillProfs['perception'] || 0;
  const passivePerception = 10 + mod(d.abilities.wis) + percSkill * pb;

  const profTitles = [t('profNone'), t('profYes'), t('profExpert')];

  // Навыки сортируем по алфавиту выбранного языка
  const sortedSkills = [...SKILLS].sort((a, b) => a[lang].localeCompare(b[lang], lang));

  return (
    <div
      className={'page sheet-page' + (d.bgImage ? ' has-bg' : '')}
      style={d.bgImage ? { '--sheet-bg': `url(${d.bgImage})` } : undefined}
    >
      <Link className="back-link" to="/">← {t('back')}</Link>

      <div className="parchment sheet">
        {/* ---------- Шапка: портрет, имя, раса, класс, уровень ---------- */}
        <header className="sheet-head with-avatar">
          <div className="avatar-wrap">
            <label className="avatar-slot" title={t('uploadAvatar')}>
              {char.data.avatar ? (
                <img src={char.data.avatar} alt={t('portrait')} className="avatar-img" />
              ) : (
                <span className="avatar-placeholder">
                  {char.class ? <ClassIcon id={char.class} size={44} /> : '👤'}
                </span>
              )}
              <input type="file" accept="image/*" hidden onChange={(e) => pickImage(e, 'avatar')} />
            </label>
            {char.data.avatar && (
              <button className="avatar-remove" onClick={() => setData({ avatar: '' })}
                title={t('removeAvatar')}>✕</button>
            )}
          </div>
          <div className="sheet-head-main">
          <input
            className="sheet-name-input display"
            value={char.name}
            onChange={(e) => setField('name', e.target.value)}
            maxLength={60}
            aria-label={t('name')}
          />
          <div className="sheet-head-row">
            <label className="head-field">
              <span>{t('race')}</span>
              <select
                value={char.race}
                onChange={(e) => {
                  setCustomSub(false);
                  queueSave({
                    ...char,
                    race: e.target.value,
                    data: { ...char.data, subrace: '' },
                  });
                }}
              >
                <option value="">{t('notChosen')}</option>
                {RACES.map((r) => (
                  <option key={r.id} value={r.id}>{r[lang]}</option>
                ))}
              </select>
            </label>
            <SubraceField
              race={char.race}
              value={char.data.subrace}
              custom={customSub}
              setCustom={setCustomSub}
              onChange={(v) => setData({ subrace: v })}
            />
            <label className="head-field">
              <span>{t('class')}</span>
              <select value={char.class} onChange={(e) => setField('class', e.target.value)}>
                <option value="">{t('notChosen')}</option>
                {CLASSES.map((c) => (
                  <option key={c.id} value={c.id}>{c[lang]}</option>
                ))}
              </select>
            </label>
            <label className="head-field narrow">
              <span>{t('level')}</span>
              <input
                type="number" min={1} max={20}
                value={char.level}
                onChange={(e) => setLevel(e.target.value)}
              />
            </label>
            {char.level < 20 && (
              <button className="btn ghost small levelup-btn" onClick={() => setShowLevelUp(true)}>
                ⬆ {t('levelUp')}
              </button>
            )}
            <div className="save-indicator" aria-live="polite">
              {saveState === 'saving' && t('saving')}
              {saveState === 'saved' && '✓ ' + t('saved')}
            </div>
          </div>
          {imgErr && <div className="error-box">{imgErr}</div>}
          </div>
        </header>

        {/* ---------- Боевые показатели ---------- */}
        <div className="stat-strip">
          <div className="stat-box">
            <span className="stat-label">{t('ac')}</span>
            <input
              type="number" min={1} max={40} value={d.ac}
              onChange={(e) => setNum('ac', e.target.value, 1, 40, 10)}
              aria-label={t('acFull')}
            />
          </div>
          <button className="stat-box clickable" onClick={() => rollCheck(initiative, t('initiativeRoll'))}>
            <span className="stat-label">{t('initiative')}</span>
            <span className="stat-value display">{fmtMod(initiative)}</span>
          </button>
          <div className="stat-box">
            <span className="stat-label">{t('speed')}</span>
            <input
              type="number" min={0} max={120} step={5} value={d.speed}
              onChange={(e) => setNum('speed', e.target.value, 0, 120, 30)}
              aria-label={t('speed')}
            />
          </div>
          <div className="stat-box">
            <span className="stat-label">{t('profBonus')}</span>
            <span className="stat-value display">+{pb}</span>
          </div>
          <div className="stat-box wide-box">
            <span className="stat-label">{t('passivePerception')}</span>
            <span className="stat-value display">{passivePerception}</span>
          </div>
        </div>

        {/* ---------- Хиты ---------- */}
        <section className="hp-block">
          <h3 className="section-title">{t('hp')}</h3>
          <div className="hp-row">
            <div className="hp-numbers">
              <label className="hp-field">
                <span>{t('hpCurrent')}</span>
                <input
                  type="number" min={0} max={999} value={d.hp.current}
                  onChange={(e) => setHp({ current: Math.max(0, parseInt(e.target.value, 10) || 0) })}
                  className="hp-current"
                />
              </label>
              <span className="hp-divider display">/</span>
              <label className="hp-field">
                <span>{t('hpMax')}</span>
                <input
                  type="number" min={1} max={999} value={d.hp.max}
                  onChange={(e) => setHp({ max: Math.max(1, parseInt(e.target.value, 10) || 1) })}
                />
              </label>
              <label className="hp-field temp">
                <span>{t('hpTemp')}</span>
                <input
                  type="number" min={0} max={999} value={d.hp.temp}
                  onChange={(e) => setHp({ temp: Math.max(0, parseInt(e.target.value, 10) || 0) })}
                />
              </label>
            </div>
            <div className="hp-actions">
              <input
                type="number" min={1} placeholder="0"
                value={dmgAmount}
                onChange={(e) => setDmgAmount(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') applyDamage(); }}
                aria-label={t('damage') + ' / ' + t('heal')}
              />
              <button className="btn danger" onClick={applyDamage}>{t('damage')}</button>
              <button className="btn heal" onClick={applyHeal}>{t('heal')}</button>
            </div>
          </div>
          <div className="hp-bar" aria-hidden="true">
            {(() => {
              const pct = Math.min(100, (d.hp.current / d.hp.max) * 100);
              const cls = pct > 50 ? 'good' : pct > 25 ? 'warn' : 'bad';
              return <div className={'hp-bar-fill ' + cls} style={{ width: pct + '%' }} />;
            })()}
          </div>

          {/* Спасброски от смерти — появляются на нуле хитов */}
          {d.hp.current === 0 && (
            <div className="death-saves">
              <span className="mini-label">☠ {t('deathSaves')}</span>
              <div className="death-row">
                <span>{t('successes')}:</span>
                {[1, 2, 3].map((n) => (
                  <button key={n}
                    className={'prof-dot death-s' + (d.deathSaves.s >= n ? ' p1' : '')}
                    onClick={() => setData({ deathSaves: { ...d.deathSaves, s: d.deathSaves.s >= n ? n - 1 : n } })}
                    aria-label={t('successes') + ' ' + n} />
                ))}
              </div>
              <div className="death-row">
                <span>{t('failures')}:</span>
                {[1, 2, 3].map((n) => (
                  <button key={n}
                    className={'prof-dot death-f' + (d.deathSaves.f >= n ? ' p1' : '')}
                    onClick={() => setData({ deathSaves: { ...d.deathSaves, f: d.deathSaves.f >= n ? n - 1 : n } })}
                    aria-label={t('failures') + ' ' + n} />
                ))}
              </div>
              {d.deathSaves.s >= 3 && <span className="death-note good-note">{t('stabilized')}</span>}
              {d.deathSaves.f >= 3 && <span className="death-note bad-note">{t('died')}</span>}
            </div>
          )}
        </section>

        {/* ---------- Вкладки ---------- */}
        <div className="tabs sheet-tabs">
          {[
            ['main', 'tabMain'],
            ['combat', 'tabCombat'],
            ...((isCaster(char.class) || d.spells.length > 0) ? [['spells', 'tabSpells']] : []),
            ['inventory', 'tabInventory'],
          ].map(([id, key]) => (
            <button key={id} className={'tab' + (tab === id ? ' active' : '')} onClick={() => setTab(id)}>
              {t(key)}
            </button>
          ))}
        </div>

        {tab === 'combat' && <CombatTab char={char} setData={setData} setHp={setHp} />}
        {tab === 'spells' && <SpellsTab char={char} setData={setData} />}
        {tab === 'inventory' && (
          <InventoryTab char={char} setData={setData}
            setAc={(ac, inventory) => setData({ ac, inventory })} />
        )}

        {tab === 'main' && (<>
        {/* ---------- Характеристики ---------- */}
        <h3 className="section-title">{t('abilities')}</h3>
        <div className="abilities">
          {ABILITY_KEYS.map((key) => {
            const score = d.abilities[key];
            return (
              <div key={key} className="ability">
                <div className="ability-name">{t(key)}</div>
                <button className="ability-mod display clickable-mod"
                  onClick={() => rollCheck(mod(score), t('abilityCheck') + ': ' + t(key))}>
                  {fmtMod(mod(score))}
                </button>
                <div className="ability-score">
                  <button className="step-btn" onClick={() => setAbility(key, score - 1)} aria-label={t(key) + ' −1'}>−</button>
                  <input
                    type="number" min={1} max={30} value={score}
                    onChange={(e) => setAbility(key, e.target.value)}
                    aria-label={t(key)}
                  />
                  <button className="step-btn" onClick={() => setAbility(key, score + 1)} aria-label={t(key) + ' +1'}>+</button>
                </div>
              </div>
            );
          })}
        </div>

        {/* ---------- Спасброски и навыки ---------- */}
        <div className="lists-row">
          <section className="list-block">
            <h3 className="section-title">{t('savingThrows')}</h3>
            <ul className="prof-list">
              {ABILITY_KEYS.map((ab) => {
                const has = !!d.saveProfs[ab];
                const bonus = mod(d.abilities[ab]) + (has ? pb : 0);
                return (
                  <li key={ab}>
                    <button
                      className={'prof-dot p' + (has ? 1 : 0)}
                      onClick={() => toggleSave(ab)}
                      title={has ? t('profYes') : t('profNone')}
                      aria-label={t(ab) + ': ' + (has ? t('profYes') : t('profNone'))}
                    />
                    <button className="prof-roll" onClick={() => rollCheck(bonus, t('savingThrow') + ': ' + t(ab))}>
                      <span className="prof-bonus display">{fmtMod(bonus)}</span>
                      <span className="prof-name">{t(ab)}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="list-block">
            <h3 className="section-title">{t('skills')}</h3>
            <ul className="prof-list">
              {sortedSkills.map((s) => {
                const lvl = d.skillProfs[s.id] || 0; // 0/1/2
                const bonus = mod(d.abilities[s.ability]) + lvl * pb;
                return (
                  <li key={s.id}>
                    <button
                      className={'prof-dot p' + lvl}
                      onClick={() => cycleSkill(s.id)}
                      title={profTitles[lvl]}
                      aria-label={s[lang] + ': ' + profTitles[lvl]}
                    />
                    <button className="prof-roll" onClick={() => rollCheck(bonus, t('skillCheck') + ': ' + s[lang])}>
                      <span className="prof-bonus display">{fmtMod(bonus)}</span>
                      <span className="prof-name">
                        {s[lang]} <em className="prof-ab">{t(s.ability + 'Short')}</em>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
        </>)}

        <div className="bg-controls">
          <label className="btn ghost small">
            🖼 {t('changeBg')}
            <input type="file" accept="image/*" hidden onChange={(e) => pickImage(e, 'bgImage')} />
          </label>
          {char.data.bgImage && (
            <button className="btn ghost small" onClick={() => setData({ bgImage: '' })}>
              {t('removeBg')}
            </button>
          )}
        </div>
      </div>

      {showLevelUp && (
        <LevelUpDialog char={char} onClose={() => setShowLevelUp(false)} onApply={applyLevelUp} />
      )}
    </div>
  );
}


// Выбор подрасы: стандартные для выбранной расы + «своя» текстом.
// Используется и в шапке листа, и в окне создания персонажа.
export function SubraceField({ race, value, custom, setCustom, onChange }) {
  const { t, lang } = useLang();
  const known = SUBRACES[race] || [];
  const isKnown = known.some((k) => k.id === value);
  const selectValue = custom || (value && !isKnown) ? '__custom' : value;

  return (
    <label className="head-field">
      <span>{t('subrace')}</span>
      <div className="subrace-wrap">
        <select
          value={selectValue}
          onChange={(e) => {
            const v = e.target.value;
            if (v === '__custom') {
              setCustom(true);
              if (isKnown) onChange('');
            } else {
              setCustom(false);
              onChange(v);
            }
          }}
        >
          <option value="">{t('notChosen')}</option>
          {known.map((sr) => (
            <option key={sr.id} value={sr.id}>{sr[lang]}</option>
          ))}
          <option value="__custom">{t('customOption')}</option>
        </select>
        {selectValue === '__custom' && (
          <input
            value={isKnown ? '' : value}
            placeholder={t('subracePlaceholder')}
            maxLength={60}
            onChange={(e) => onChange(e.target.value)}
          />
        )}
      </div>
    </label>
  );
}
