// SpellsTab.jsx — вкладка «Магия»: ДЦ/атака, ячейки заклинаний по кругам,
// список заклинаний с подготовкой (Вариант А), каталог SRD.
import { useMemo, useState } from 'react';
import { useLang } from '../i18n.jsx';
import { fmtMod, CLASSES } from '../dnd.js';
import {
  SPELLS, SCHOOLS, SPELL_ABILITY, PREPARES, SPELL_BY_NAME,
  spellSlots, isCaster, spellStats, preparedLimit, spellsForClass, spellName,
} from '../magic5e.js';

export default function SpellsTab({ char, setData }) {
  const { t, lang } = useLang();
  const d = char.data;
  const [showAdd, setShowAdd] = useState(false);
  const [openName, setOpenName] = useState(null); // развёрнутое описание на листе

  const stats = spellStats(char.class, char.level, d.abilities);
  const slots = spellSlots(char.class, char.level);
  const prepLimit = preparedLimit(char.class, char.level, d.abilities);
  const preparesMode = !!PREPARES[char.class];
  const preparedCount = d.spells.filter((s) => s.level > 0 && s.prepared).length;

  // Группируем заклинания по кругу
  const byLevel = useMemo(() => {
    const g = {};
    for (const s of d.spells) (g[s.level] ??= []).push(s);
    for (const k of Object.keys(g)) g[k].sort((a, b) => spellName(a, lang).localeCompare(spellName(b, lang), lang));
    return g;
  }, [d.spells, lang]);

  function addSpell(sp) {
    if (d.spells.some((x) => x.name === sp.name)) return;
    setData({ spells: [...d.spells, { name: sp.name, ru: sp.ru, level: sp.level, prepared: false }] });
  }
  function removeSpell(name) {
    setData({ spells: d.spells.filter((x) => x.name !== name) });
  }
  function togglePrepared(name) {
    setData({ spells: d.spells.map((x) => x.name === name ? { ...x, prepared: !x.prepared } : x) });
  }
  function useSlot(level, delta) {
    const used = d.slotsUsed[level] || 0;
    const slot = slots.find((s) => s.level === level);
    const next = Math.max(0, Math.min(slot.max, used + delta));
    setData({ slotsUsed: { ...d.slotsUsed, [level]: next } });
  }
  function restoreSlots() {
    setData({ slotsUsed: {} });
  }

  return (
    <div>
      {!isCaster(char.class) && (
        <p className="muted-ink block-gap">{t('notCaster')}</p>
      )}

      {/* Заклинательные показатели */}
      {stats && (
        <section className="list-block block-gap spell-stats">
          <div className="stat-box">
            <span className="stat-label">{t('spellAbility')}</span>
            <span className="stat-value display" style={{ fontSize: '1.1rem' }}>{t(stats.ability)}</span>
          </div>
          <div className="stat-box">
            <span className="stat-label">{t('spellDC')}</span>
            <span className="stat-value display">{stats.dc}</span>
          </div>
          <div className="stat-box">
            <span className="stat-label">{t('spellAttack')}</span>
            <span className="stat-value display">{fmtMod(stats.attack)}</span>
          </div>
        </section>
      )}

      {/* Ячейки заклинаний */}
      {slots.length > 0 && (
        <section className="list-block block-gap">
          <div className="block-head">
            <h3 className="section-title">
              {char.class === 'warlock' ? t('pactMagic') : t('spellSlots')}
            </h3>
            <button className="btn ghost small" onClick={restoreSlots}>🌙 {t('restoreSlots')}</button>
          </div>
          <div className="slots-grid">
            {slots.map((slot) => {
              const used = d.slotsUsed[slot.level] || 0;
              return (
                <div key={slot.level} className="slot-circle">
                  <span className="slot-label">{slot.level} {t('circle')}</span>
                  <div className="slot-dots">
                    {Array.from({ length: slot.max }).map((_, i) => (
                      <button key={i}
                        className={'slot-dot' + (i < used ? ' used' : '')}
                        onClick={() => useSlot(slot.level, i < used ? -1 : 1)}
                        aria-label={`${slot.level} ${t('circle')} ${i + 1}`} />
                    ))}
                  </div>
                  <span className="slot-count">{slot.max - used}/{slot.max}</span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Список заклинаний */}
      <section className="list-block block-gap">
        <div className="block-head">
          <h3 className="section-title">{t('spells')}</h3>
          <button className="btn ghost small" onClick={() => setShowAdd(true)}>+ {t('addSpell')}</button>
        </div>

        {preparesMode && prepLimit != null && (
          <p className={'mini-label' + (preparedCount > prepLimit ? ' points over' : '')}>
            {t('preparedOf', { n: preparedCount, max: prepLimit })}
          </p>
        )}

        {d.spells.length === 0 && <p className="muted-ink">{t('noSpellsYet')}</p>}

        {Object.keys(byLevel).map(Number).sort((a, b) => a - b).map((lvl) => (
          <div key={lvl} className="spell-level-group">
            <h4 className="spell-level-title">
              {lvl === 0 ? t('cantrips') : t('levelN', { n: lvl })}
            </h4>
            {byLevel[lvl].map((sp) => {
              const full = SPELL_BY_NAME[sp.name]; // полные данные из каталога
              const isOpen = openName === sp.name;
              return (
                <div key={sp.name} className={'spell-row-wrap' + (isOpen ? ' open' : '')}>
                  <div className="spell-row">
                    {lvl > 0 && preparesMode && (
                      <button
                        className={'prof-dot' + (sp.prepared ? ' p1' : '')}
                        onClick={() => togglePrepared(sp.name)}
                        title={t('prepToggle')}
                        aria-label={t('prepToggle')} />
                    )}
                    <button className="spell-name-btn" onClick={() => setOpenName(isOpen ? null : sp.name)}>
                      {spellName(sp, lang)}
                      {(full?.concentration) && <em className="spell-flag" title={t('concentration')}> К</em>}
                      {(full?.ritual) && <em className="spell-flag" title={t('ritual')}> Р</em>}
                      {sp.custom && <em className="spell-tag"> ★</em>}
                    </button>
                    <button className="btn ghost danger small" onClick={() => removeSpell(sp.name)}>✕</button>
                  </div>
                  {isOpen && full && (
                    <div className="spell-detail on-sheet">
                      <div className="spell-meta">
                        <span>{SCHOOLS[full.school]?.[lang]}</span>
                        <span>{t('castTime')}: {lang === 'ru' ? full.timeRu : full.time}</span>
                        <span>{t('spellRange')}: {lang === 'ru' ? full.rangeRu : full.range}</span>
                        <span>{t('spellDuration')}: {lang === 'ru' ? full.durationRu : full.duration}</span>
                        <span>{t('components')}: {lang === 'ru' ? full.componentsRu : full.components}</span>
                      </div>
                      <p className="spell-desc">{lang === 'ru' && full.descRu ? full.descRu : full.desc}</p>
                    </div>
                  )}
                  {isOpen && !full && (
                    <div className="spell-detail on-sheet">
                      <p className="spell-desc muted-ink">{sp.custom ? '★' : '—'}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </section>

      {showAdd && (
        <SpellCatalog charClass={char.class} owned={d.spells.map((s) => s.name)}
          onAdd={addSpell} onClose={() => setShowAdd(false)} setData={setData} chars={d.spells} />
      )}
    </div>
  );
}

// ---------- Каталог заклинаний ----------
function SpellCatalog({ charClass, owned, onAdd, onClose, setData, chars }) {
  const { t, lang } = useLang();
  const [filterClass, setFilterClass] = useState(charClass || '');
  const [query, setQuery] = useState('');
  const [openSpell, setOpenSpell] = useState(null);
  const [customMode, setCustomMode] = useState(false);

  const list = useMemo(() => {
    let arr = filterClass ? spellsForClass(filterClass) : SPELLS;
    if (query.trim()) {
      const q = query.toLowerCase();
      arr = arr.filter((s) => s.name.toLowerCase().includes(q) || (s.ru && s.ru.toLowerCase().includes(q)));
    }
    return arr;
  }, [filterClass, query]);

  // Классы-заклинатели с русскими названиями
  const CASTER_IDS = ['artificer', 'bard', 'cleric', 'druid', 'paladin', 'ranger', 'sorcerer', 'warlock', 'wizard'];
  const CLASS_OPTS = CASTER_IDS.map((id) => CLASSES.find((c) => c.id === id)).filter(Boolean);

  return (
    <div className="overlay" onClick={onClose}>
      <div className="parchment dialog wide-dialog" onClick={(e) => e.stopPropagation()}>
        <h3 className="display">{t('addSpell')}</h3>

        <div className="catalog-filters">
          <select value={filterClass} onChange={(e) => setFilterClass(e.target.value)}>
            <option value="">{t('allClasses')}</option>
            {CLASS_OPTS.map((c) => <option key={c.id} value={c.id}>{lang === 'ru' ? c.ru : c.en}</option>)}
          </select>
          <input placeholder={t('searchSpell')} value={query} onChange={(e) => setQuery(e.target.value)} />
          <button className={'btn ghost small' + (customMode ? ' active-ghost' : '')}
            onClick={() => setCustomMode(!customMode)}>+ {t('custom')}</button>
        </div>

        {customMode && (
          <CustomSpellForm onAdd={(sp) => { onAdd(sp); setCustomMode(false); }} />
        )}

        <div className="catalog-list spell-catalog">
          {list.map((sp) => {
            const has = owned.includes(sp.name);
            return (
              <div key={sp.name} className="spell-catalog-row">
                <button className="spell-catalog-main" onClick={() => setOpenSpell(openSpell === sp.name ? null : sp.name)}>
                  <span className="spell-cat-lvl">{sp.level === 0 ? '0' : sp.level}</span>
                  <span className="spell-cat-name">
                    {spellName(sp, lang)}
                    {sp.concentration && <em title={t('concentration')}> К</em>}
                    {sp.ritual && <em title={t('ritual')}> Р</em>}
                  </span>
                  <span className="spell-cat-school">{SCHOOLS[sp.school]?.[lang]}</span>
                </button>
                <button className="btn ghost small" disabled={has} onClick={() => onAdd(sp)}>
                  {has ? '✓' : '+'}
                </button>
                {openSpell === sp.name && (
                  <div className="spell-detail">
                    <div className="spell-meta">
                      <span>{t('castTime')}: {lang === 'ru' ? sp.timeRu : sp.time}</span>
                      <span>{t('spellRange')}: {lang === 'ru' ? sp.rangeRu : sp.range}</span>
                      <span>{t('spellDuration')}: {lang === 'ru' ? sp.durationRu : sp.duration}</span>
                      <span>{t('components')}: {lang === 'ru' ? sp.componentsRu : sp.components}</span>
                    </div>
                    <p className="spell-desc">{lang === 'ru' && sp.descRu ? sp.descRu : sp.desc}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="dialog-actions">
          <button className="btn ghost" onClick={onClose}>{t('cancel')}</button>
        </div>
      </div>
    </div>
  );
}

// Своё заклинание
function CustomSpellForm({ onAdd }) {
  const { t } = useLang();
  const [name, setName] = useState('');
  const [level, setLevel] = useState(0);
  return (
    <div className="custom-spell">
      <div className="field-row">
        <label className="field">
          <span>{t('spellName')} *</span>
          <input value={name} maxLength={80} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="field level-field">
          <span>{t('spellLevel')}</span>
          <select value={level} onChange={(e) => setLevel(parseInt(e.target.value, 10))}>
            {[0,1,2,3,4,5,6,7,8,9].map((l) => <option key={l} value={l}>{l === 0 ? t('cantripLevel') : l}</option>)}
          </select>
        </label>
      </div>
      <button className="btn primary small" disabled={!name.trim()}
        onClick={() => onAdd({ name: name.trim(), level, custom: true })}>+ {t('addSpell')}</button>
    </div>
  );
}
