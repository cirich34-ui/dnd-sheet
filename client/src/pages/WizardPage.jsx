// WizardPage.jsx — пошаговый мастер создания персонажа (Этап 3).
// Шаги: имя → раса → класс → характеристики → предыстория → обзор.
// На выходе — готовый персонаж со всеми бонусами, хитами и владениями.
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useLang } from '../i18n.jsx';
import {
  RACES, SUBRACES, CLASSES, SKILLS, ABILITY_KEYS,
  mod, fmtMod, normalizeData, subraceLabel,
} from '../dnd.js';
import ClassIcon from '../components/ClassIcon.jsx';
import {
  RACE_DETAILS, SUBRACE_DETAILS, CLASS_DETAILS, BACKGROUNDS,
  STANDARD_ARRAY, POINT_BUY_BUDGET, POINT_BUY_COST,
  roll4d6DropLowest, computeMaxHp,
} from '../data5e.js';

const STEPS = ['stepName', 'stepRace', 'stepClass', 'stepAbilities', 'stepBackground', 'stepReview'];

export default function WizardPage() {
  const { t, terr, lang } = useLang();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // ---- Все выборы игрока в одном состоянии ----
  const [name, setName] = useState('');
  const [level, setLevel] = useState(1);
  const [race, setRace] = useState('');
  const [subrace, setSubrace] = useState('');
  const [customSub, setCustomSub] = useState(false);
  const [bonusPicks, setBonusPicks] = useState([]); // полуэльф: +1 к двум на выбор
  const [klass, setKlass] = useState('');
  const [classSkills, setClassSkills] = useState([]);
  const [raceSkills, setRaceSkills] = useState([]); // полуэльф: 2 любых навыка
  const [method, setMethod] = useState('array');
  const [base, setBase] = useState({ str: 8, dex: 8, con: 8, int: 8, wis: 8, cha: 8 });
  const [arrayAssign, setArrayAssign] = useState({}); // { str: 15, ... }
  const [bg, setBg] = useState('');
  const [bgName, setBgName] = useState('');
  const [bgSkills, setBgSkills] = useState([]);

  const rd = RACE_DETAILS[race];
  const sd = SUBRACE_DETAILS[subrace];
  const cd = CLASS_DETAILS[klass];

  // ---- Итоговые характеристики: база + раса + подраса + свободные «+1» ----
  const finalAbilities = useMemo(() => {
    const src = method === 'array'
      ? Object.fromEntries(ABILITY_KEYS.map((k) => [k, arrayAssign[k] ?? 8]))
      : base;
    const out = {};
    for (const k of ABILITY_KEYS) {
      out[k] = (src[k] ?? 8)
        + (rd?.bonuses?.[k] || 0)
        + (sd?.bonuses?.[k] || 0)
        + (bonusPicks.includes(k) ? 1 : 0);
    }
    return out;
  }, [method, base, arrayAssign, rd, sd, bonusPicks]);

  // Навыки, которые уже даёт раса автоматически (например, эльф — Внимательность)
  const autoRaceSkills = rd?.skills || [];

  // ---- Проверка готовности каждого шага ----
  function stepReady(i) {
    switch (i) {
      case 0: return name.trim().length > 0;
      case 1: {
        if (!race) return true; // расу можно пропустить
        const needPicks = rd?.choose ? rd.choose.count : 0;
        return bonusPicks.length === needPicks || !rd?.choose;
      }
      case 2: {
        if (!klass) return true; // класс тоже можно пропустить
        const okClass = classSkills.length === cd.skillChoose.count;
        const needRace = rd?.skillChoose ? rd.skillChoose.count : 0;
        return okClass && raceSkills.length === needRace;
      }
      case 3: {
        if (method === 'array') {
          const vals = ABILITY_KEYS.map((k) => arrayAssign[k]).filter((v) => v != null);
          return vals.length === 6;
        }
        if (method === 'pointbuy') return pointsLeft >= 0;
        return true;
      }
      case 4: {
        if (!bg) return true;
        if (bg === '__custom') return bgSkills.length === 2;
        return true;
      }
      default: return true;
    }
  }

  // ---- Покупка очков ----
  const pointsLeft = useMemo(() => {
    if (method !== 'pointbuy') return POINT_BUY_BUDGET;
    const spent = ABILITY_KEYS.reduce((sum, k) => sum + (POINT_BUY_COST[base[k]] ?? 0), 0);
    return POINT_BUY_BUDGET - spent;
  }, [method, base]);

  function pointBuySet(k, v) {
    if (v < 8 || v > 15) return;
    setBase({ ...base, [k]: v });
  }

  // ---- Стандартный набор: каждое значение можно выдать только одной характеристике ----
  function assignArray(k, value) {
    const next = { ...arrayAssign };
    if (value === '') { delete next[k]; setArrayAssign(next); return; }
    const v = parseInt(value, 10);
    for (const key of Object.keys(next)) if (next[key] === v) delete next[key];
    next[k] = v;
    setArrayAssign(next);
  }

  // ---- Сборка и отправка персонажа ----
  async function create() {
    setBusy(true);
    setError('');
    try {
      const skillProfs = {};
      for (const sk of autoRaceSkills) skillProfs[sk] = 1;
      for (const sk of raceSkills) skillProfs[sk] = 1;
      for (const sk of classSkills) skillProfs[sk] = 1;
      const bgObj = BACKGROUNDS.find((b) => b.id === bg);
      for (const sk of bg === '__custom' ? bgSkills : bgObj?.skills || []) skillProfs[sk] = 1;

      const saveProfs = {};
      for (const ab of cd?.saves || []) saveProfs[ab] = true;

      const conMod = mod(finalAbilities.con);
      const maxHp = cd
        ? computeMaxHp(cd.hitDie, conMod, level, sd?.hpPerLevel || 0)
        : 10 + conMod * level;

      const speed = sd?.speed ?? rd?.speed ?? 30;

      const data = {
        ...normalizeData({}),
        abilities: finalAbilities,
        hp: { max: maxHp, current: maxHp, temp: 0 },
        ac: 10 + mod(finalAbilities.dex), // без доспехов; доспехи — в этапе снаряжения
        speed,
        saveProfs,
        skillProfs,
        background: bg === '__custom' ? bgName.trim() : bg,
      };

      const r = await api('/characters', {
        method: 'POST',
        body: { name: name.trim(), race, subrace, class: klass, level, data },
      });
      navigate('/characters/' + r.character.id);
    } catch (e) {
      setError(terr(e.code));
      setBusy(false);
    }
  }

  // ---- Помощник: карточка-вариант ----
  function OptionCard({ active, onClick, title, children }) {
    return (
      <button className={'opt-card' + (active ? ' active' : '')} onClick={onClick}>
        <span className="opt-title display">{title}</span>
        {children}
      </button>
    );
  }

  const skillName = (id) => SKILLS.find((s) => s.id === id)?.[lang] || id;
  const sortedSkills = [...SKILLS].sort((a, b) => a[lang].localeCompare(b[lang], lang));

  // Чекбокс навыка с лимитом выбора
  function SkillPicker({ pool, picked, setPicked, count, taken = [] }) {
    const list = pool === 'any' ? sortedSkills.map((s) => s.id) : pool;
    return (
      <div className="skill-picker">
        {list.map((id) => {
          const isTaken = taken.includes(id) && !picked.includes(id);
          const checked = picked.includes(id);
          const full = picked.length >= count && !checked;
          return (
            <label key={id} className={'skill-check' + (checked ? ' on' : '') + (isTaken || full ? ' off' : '')}>
              <input
                type="checkbox"
                checked={checked}
                disabled={isTaken || full}
                onChange={() =>
                  setPicked(checked ? picked.filter((x) => x !== id) : [...picked, id])
                }
              />
              <span>{skillName(id)}</span>
              {isTaken && <em title={t('duplicateSkillNote')}>✓</em>}
            </label>
          );
        })}
      </div>
    );
  }

  return (
    <div className="page wizard-page">
      <Link className="back-link" to="/">← {t('back')}</Link>
      <div className="parchment sheet wizard">
        <h2 className="display wizard-title">{t('wizardTitle')}</h2>

        {/* Полоса шагов */}
        <ol className="steps">
          {STEPS.map((key, i) => (
            <li key={key} className={i === step ? 'cur' : i < step ? 'done' : ''}>
              <button type="button" className="step-jump" onClick={() => setStep(i)}>
                <span className="step-num">{i + 1}</span> {t(key)}
              </button>
            </li>
          ))}
        </ol>

        {/* ---------- ШАГ 1: имя и уровень ---------- */}
        {step === 0 && (
          <div className="wstep">
            <label className="field big-name">
              <span>{t('namePrompt')}</span>
              <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} autoFocus />
            </label>
            <label className="field level-field">
              <span>{t('levelPrompt')}</span>
              <input type="number" min={1} max={20} value={level}
                onChange={(e) => setLevel(Math.min(20, Math.max(1, parseInt(e.target.value, 10) || 1)))} />
            </label>
          </div>
        )}

        {/* ---------- ШАГ 2: раса ---------- */}
        {step === 1 && (
          <div className="wstep">
            <div className="opt-grid">
              {RACES.map((r) => {
                const det = RACE_DETAILS[r.id];
                return (
                  <OptionCard key={r.id} active={race === r.id} title={r[lang]}
                    onClick={() => { setRace(r.id); setSubrace(''); setCustomSub(false); setBonusPicks([]); setRaceSkills([]); }}>
                    <span className="opt-sub">
                      {Object.entries(det.bonuses).map(([k, v]) => `+${v} ${t(k + 'Short')}`).join(', ')}
                      {det.choose && `, ${t('plusOneTo')} ×${det.choose.count}`}
                    </span>
                  </OptionCard>
                );
              })}
            </div>

            {race && (
              <div className="race-info">
                {/* Подраса */}
                {(SUBRACES[race]?.length || true) && (
                  <div className="field-row">
                    <label className="field">
                      <span>{t('subrace')}</span>
                      <select
                        value={customSub || (subrace && !(SUBRACES[race] || []).some((x) => x.id === subrace)) ? '__custom' : subrace}
                        onChange={(e) => {
                          const v = e.target.value;
                          if (v === '__custom') { setCustomSub(true); setSubrace(''); }
                          else { setCustomSub(false); setSubrace(v); }
                        }}>
                        <option value="">{t('notChosen')}</option>
                        {(SUBRACES[race] || []).map((sr) => (
                          <option key={sr.id} value={sr.id}>{sr[lang]}</option>
                        ))}
                        <option value="__custom">{t('customOption')}</option>
                      </select>
                    </label>
                    {customSub && (
                      <label className="field">
                        <span>&nbsp;</span>
                        <input value={subrace} placeholder={t('subracePlaceholder')} maxLength={60}
                          onChange={(e) => setSubrace(e.target.value)} />
                      </label>
                    )}
                  </div>
                )}

                {/* +1 на выбор (полуэльф) */}
                {rd?.choose && (
                  <div className="bonus-picks">
                    <span className="mini-label">{t('plusOneTo')} ×{rd.choose.count}:</span>
                    {ABILITY_KEYS.filter((k) => !rd.bonuses[k]).map((k) => {
                      const on = bonusPicks.includes(k);
                      const full = bonusPicks.length >= rd.choose.count && !on;
                      return (
                        <button key={k} className={'chip' + (on ? ' on' : '')} disabled={full}
                          onClick={() => setBonusPicks(on ? bonusPicks.filter((x) => x !== k) : [...bonusPicks, k])}>
                          {t(k + 'Short')}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Черты */}
                <div className="traits">
                  <span className="mini-label">{t('raceSpeed')}: {sd?.speed ?? rd.speed} фт · {t('raceTraits')}:</span>
                  <ul>
                    {rd.traits.map((tr, i) => <li key={i}>{tr[lang]}</li>)}
                    {sd?.traits.map((tr, i) => <li key={'s' + i}>{tr[lang]}</li>)}
                  </ul>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ---------- ШАГ 3: класс ---------- */}
        {step === 2 && (
          <div className="wstep">
            <div className="opt-grid">
              {CLASSES.map((c) => {
                const det = CLASS_DETAILS[c.id];
                return (
                  <OptionCard key={c.id} active={klass === c.id} title={c[lang]}
                    onClick={() => { setKlass(c.id); setClassSkills([]); }}>
                    <ClassIcon id={c.id} />
                    <span className="opt-sub">
                      к{det.hitDie} · {det.saves.map((s) => t(s + 'Short')).join(', ')}
                    </span>
                  </OptionCard>
                );
              })}
            </div>

            {klass && (
              <div className="race-info">
                <p className="mini-label">
                  {t('hitDie')}: к{cd.hitDie} · {t('classSaves')}: {cd.saves.map((s) => t(s)).join(', ')}
                </p>
                <p className="mini-label">
                  {t('classSkills')} ({classSkills.length}/{cd.skillChoose.count} {t('skillsChosen')}):
                </p>
                <SkillPicker pool={cd.skillChoose.from} picked={classSkills} setPicked={setClassSkills}
                  count={cd.skillChoose.count} taken={autoRaceSkills} />

                {rd?.skillChoose && (
                  <>
                    <p className="mini-label">
                      {subraceLabel(race, '', lang) || RACES.find((r) => r.id === race)?.[lang]} — {t('classSkills').toLowerCase()} ({raceSkills.length}/{rd.skillChoose.count}):
                    </p>
                    <SkillPicker pool={rd.skillChoose.from} picked={raceSkills} setPicked={setRaceSkills}
                      count={rd.skillChoose.count} taken={[...autoRaceSkills, ...classSkills]} />
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {/* ---------- ШАГ 4: характеристики ---------- */}
        {step === 3 && (
          <div className="wstep">
            <div className="method-tabs">
              {[['array', 'methodArray'], ['pointbuy', 'methodPointBuy'], ['manual', 'methodManual']].map(([m, key]) => (
                <button key={m} className={'tab' + (method === m ? ' active' : '')} onClick={() => setMethod(m)}>
                  {t(key)}
                </button>
              ))}
            </div>

            {method === 'array' && <p className="mini-label">{t('methodArrayHint')}</p>}
            {method === 'pointbuy' && (
              <p className={'mini-label points' + (pointsLeft < 0 ? ' over' : '')}>
                {t('pointsLeft')}: <strong>{pointsLeft}</strong> / {POINT_BUY_BUDGET}
              </p>
            )}
            {method === 'manual' && (
              <p className="mini-label">
                {t('rollHint')} — <button className="btn ghost small" onClick={() =>
                  setBase(Object.fromEntries(ABILITY_KEYS.map((k) => [k, roll4d6DropLowest()])))
                }>{t('rollDice')}</button>
              </p>
            )}

            <div className="abilities">
              {ABILITY_KEYS.map((k) => {
                const racial = (rd?.bonuses?.[k] || 0) + (sd?.bonuses?.[k] || 0) + (bonusPicks.includes(k) ? 1 : 0);
                return (
                  <div key={k} className="ability">
                    <div className="ability-name">{t(k)}</div>
                    <div className="ability-mod display">{fmtMod(mod(finalAbilities[k]))}</div>

                    {method === 'array' && (
                      <select value={arrayAssign[k] ?? ''} onChange={(e) => assignArray(k, e.target.value)}>
                        <option value="">—</option>
                        {STANDARD_ARRAY.map((v) => <option key={v} value={v}>{v}</option>)}
                      </select>
                    )}
                    {method === 'pointbuy' && (
                      <div className="ability-score">
                        <button className="step-btn" onClick={() => pointBuySet(k, base[k] - 1)}>−</button>
                        <input readOnly value={base[k]} />
                        <button className="step-btn" onClick={() => pointBuySet(k, base[k] + 1)}>+</button>
                      </div>
                    )}
                    {method === 'manual' && (
                      <div className="ability-score">
                        <button className="step-btn" onClick={() => setBase({ ...base, [k]: Math.max(3, base[k] - 1) })}>−</button>
                        <input type="number" min={3} max={18} value={base[k]}
                          onChange={(e) => setBase({ ...base, [k]: Math.min(18, Math.max(3, parseInt(e.target.value, 10) || 3)) })} />
                        <button className="step-btn" onClick={() => setBase({ ...base, [k]: Math.min(18, base[k] + 1) })}>+</button>
                      </div>
                    )}

                    {racial > 0 && <span className="racial-note">+{racial} {t('race').toLowerCase()}</span>}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ---------- ШАГ 5: предыстория ---------- */}
        {step === 4 && (
          <div className="wstep">
            <div className="opt-grid">
              {BACKGROUNDS.map((b) => (
                <OptionCard key={b.id} active={bg === b.id} title={b[lang]}
                  onClick={() => { setBg(b.id); setBgSkills([]); }}>
                  <span className="opt-sub">{lang === 'ru' ? b.ruDesc : b.enDesc}</span>
                  <span className="opt-sub skills">{b.skills.map(skillName).join(', ')}</span>
                </OptionCard>
              ))}
              <OptionCard active={bg === '__custom'} title={t('bgCustom')}
                onClick={() => { setBg('__custom'); setBgSkills([]); }}>
                <span className="opt-sub">{t('bgPickSkills')}</span>
              </OptionCard>
            </div>

            {bg === '__custom' && (
              <div className="race-info">
                <label className="field">
                  <span>{t('bgCustomName')}</span>
                  <input value={bgName} onChange={(e) => setBgName(e.target.value)} maxLength={60} />
                </label>
                <p className="mini-label">{t('bgPickSkills')} ({bgSkills.length}/2):</p>
                <SkillPicker pool="any" picked={bgSkills} setPicked={setBgSkills} count={2}
                  taken={[...autoRaceSkills, ...raceSkills, ...classSkills]} />
              </div>
            )}
          </div>
        )}

        {/* ---------- ШАГ 6: обзор ---------- */}
        {step === 5 && (
          <div className="wstep review">
            <h3 className="section-title">{t('summary')}</h3>
            <dl className="review-list">
              <div><dt>{t('name')}</dt><dd>{name || '—'}</dd></div>
              <div><dt>{t('level')}</dt><dd>{level}</dd></div>
              <div><dt>{t('race')}</dt><dd>
                {race ? RACES.find((r) => r.id === race)?.[lang] : t('notSet')}
                {subrace && ` (${subraceLabel(race, subrace, lang)})`}
              </dd></div>
              <div><dt>{t('class')}</dt><dd>{klass ? CLASSES.find((c) => c.id === klass)?.[lang] : t('notSet')}</dd></div>
              <div><dt>{t('stepBackground')}</dt><dd>
                {bg === '__custom' ? bgName || t('bgCustom') : bg ? BACKGROUNDS.find((b) => b.id === bg)?.[lang] : t('notSet')}
              </dd></div>
              <div><dt>{t('hp')}</dt><dd>
                {cd ? computeMaxHp(cd.hitDie, mod(finalAbilities.con), level, sd?.hpPerLevel || 0) : 10 + mod(finalAbilities.con) * level}
              </dd></div>
              <div><dt>{t('skills')}</dt><dd>
                {[...new Set([
                  ...autoRaceSkills, ...raceSkills, ...classSkills,
                  ...(bg === '__custom' ? bgSkills : BACKGROUNDS.find((b) => b.id === bg)?.skills || []),
                ])].map(skillName).join(', ') || '—'}
              </dd></div>
            </dl>

            <h3 className="section-title">{t('finalAbilities')}</h3>
            <div className="abilities review-abilities">
              {ABILITY_KEYS.map((k) => (
                <div key={k} className="ability">
                  <div className="ability-name">{t(k)}</div>
                  <div className="ability-mod display">{fmtMod(mod(finalAbilities[k]))}</div>
                  <div className="review-score">{finalAbilities[k]}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {error && <div className="error-box">{error}</div>}

        {/* ---------- Навигация ---------- */}
        <div className="wizard-nav">
          {step > 0 && (
            <button className="btn ghost" onClick={() => setStep(step - 1)}>← {t('prev')}</button>
          )}
          <div className="spacer" />
          {step < STEPS.length - 1 ? (
            <button className="btn primary" disabled={!stepReady(step)} onClick={() => setStep(step + 1)}>
              {t('next')} →
            </button>
          ) : (
            <button className="btn primary" disabled={busy || !name.trim()} onClick={create}>
              ⚔ {t('finish')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
