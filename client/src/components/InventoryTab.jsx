// InventoryTab.jsx — вкладка «Инвентарь»: кошелёк, предметы, вес, доспехи.
import { useState } from 'react';
import { useLang } from '../i18n.jsx';
import { mod } from '../dnd.js';
import { WEAPONS, ARMORS, GEAR, COINS, costLabel } from '../equipment5e.js';

const uid = () => Math.random().toString(36).slice(2, 9);

export default function InventoryTab({ char, setData, setAc }) {
  const { t, lang } = useLang();
  const d = char.data;
  const [showAdd, setShowAdd] = useState(false);
  const [acMsg, setAcMsg] = useState('');

  const totalWeight = d.inventory.reduce((sum, it) => sum + (it.weight || 0) * (it.qty || 1), 0);
  const capacity = d.abilities.str * 15;

  function setQty(id, qty) {
    setData({
      inventory: d.inventory.map((it) =>
        it.id === id ? { ...it, qty: Math.max(0, qty) } : it
      ),
    });
  }
  function removeItem(id) {
    setData({ inventory: d.inventory.filter((it) => it.id !== id) });
  }

  // Надеть доспех: пересчитываем КД, остальные доспехи того же слота снимаем
  function toggleEquip(item) {
    const isShield = item.armor?.kind === 'shield';
    let inv = d.inventory.map((it) => {
      if (it.id === item.id) return { ...it, equipped: !item.equipped };
      // снимаем другие доспехи того же типа (щит — отдельный слот)
      if (it.armor && (it.armor.kind === 'shield') === isShield) return { ...it, equipped: false };
      return it;
    });
    // Пересчёт КД по экипированному
    const body = inv.find((it) => it.equipped && it.armor && it.armor.kind !== 'shield');
    const shield = inv.find((it) => it.equipped && it.armor?.kind === 'shield');
    const dexMod = mod(d.abilities.dex);
    let ac;
    if (body) {
      const cap = body.armor.dexMax;
      ac = body.armor.base + (cap === 0 ? 0 : cap == null ? dexMod : Math.min(dexMod, cap));
    } else {
      ac = 10 + dexMod;
    }
    if (shield) ac += 2;
    setAc(ac, inv);
    setAcMsg(t('acFromArmor') + ': ' + ac);
    setTimeout(() => setAcMsg(''), 2500);
  }

  function addItem(item) {
    setData({ inventory: [...d.inventory, item] });
    setShowAdd(false);
  }

  return (
    <div>
      {/* ---------- Кошелёк ---------- */}
      <section className="list-block block-gap">
        <h3 className="section-title">{t('money')}</h3>
        <div className="coin-row">
          {COINS.map((c) => (
            <label key={c} className={'coin coin-' + c}>
              <span>{t(c)}</span>
              <input type="number" min={0} value={d.money[c]}
                onChange={(e) =>
                  setData({ money: { ...d.money, [c]: Math.max(0, parseInt(e.target.value, 10) || 0) } })
                } />
            </label>
          ))}
        </div>
      </section>

      {/* ---------- Предметы ---------- */}
      <section className="list-block block-gap">
        <div className="block-head">
          <h3 className="section-title">{t('inventory')}</h3>
          <button className="btn ghost small" onClick={() => setShowAdd(true)}>+ {t('addItem')}</button>
        </div>

        <p className={'mini-label' + (totalWeight > capacity ? ' points over' : '')}>
          {t('totalWeight')}: <strong>{Math.round(totalWeight * 10) / 10}</strong> {t('lbs')} ·{' '}
          {t('capacity')}: {capacity} {t('lbs')}
          {totalWeight > capacity && <strong> — {t('overloaded')}</strong>}
        </p>
        {acMsg && <p className="rest-msg">{acMsg}</p>}

        {d.inventory.length === 0 && <p className="muted-ink">{t('emptyInventory')}</p>}

        {d.inventory.map((it) => (
          <div key={it.id} className={'item-row' + (it.kind === 'ammo' ? ' ammo' : '')}>
            <div className="item-info">
              <span className="item-name">
                {it.name}
                {it.equipped && <em className="equipped-mark"> ✦ {t('equipped')}</em>}
              </span>
              <span className="item-sub">
                {(it.weight || 0)} {t('lbs')}{it.notes ? ' · ' + it.notes : ''}
              </span>
            </div>
            <div className="item-qty">
              <button className="step-btn" onClick={() => setQty(it.id, (it.qty || 1) - 1)}>−</button>
              <input type="number" min={0} value={it.qty ?? 1}
                onChange={(e) => setQty(it.id, parseInt(e.target.value, 10) || 0)} />
              <button className="step-btn" onClick={() => setQty(it.id, (it.qty || 1) + 1)}>+</button>
            </div>
            {it.armor && (
              <button className="btn ghost small" onClick={() => toggleEquip(it)}>
                {it.equipped ? t('unequip') : t('equip')}
              </button>
            )}
            <button className="btn ghost danger small" onClick={() => removeItem(it.id)}>✕</button>
          </div>
        ))}
      </section>

      {showAdd && <ItemDialog onClose={() => setShowAdd(false)} onAdd={addItem} />}
    </div>
  );
}

// ---------- Диалог добавления предмета ----------
function ItemDialog({ onClose, onAdd }) {
  const { t, lang } = useLang();
  const [tab, setTab] = useState('gear'); // gear | weapons | armors | custom
  const [custom, setCustom] = useState({ name: '', qty: 1, weight: 0, notes: '' });

  function addCatalog(entry, extra = {}) {
    onAdd({
      id: uid(),
      name: entry[lang],
      qty: entry.qty || 1,
      weight: entry.weight || 0,
      kind: entry.kind || '',
      notes: entry.cost ? costLabel(entry.cost, lang) : '',
      ...extra,
    });
  }

  const tabs = [
    ['gear', 'gear'], ['weapons', 'weapons'], ['armors', 'armors'], ['custom', 'custom'],
  ];

  return (
    <div className="overlay" onClick={onClose}>
      <div className="parchment dialog wide-dialog" onClick={(e) => e.stopPropagation()}>
        <h3 className="display">{t('addItem')}</h3>
        <div className="tabs">
          {tabs.map(([id, key]) => (
            <button key={id} className={'tab' + (tab === id ? ' active' : '')} onClick={() => setTab(id)}>
              {t(key)}
            </button>
          ))}
        </div>

        {tab === 'gear' && (
          <div className="catalog-list">
            {GEAR.map((g) => (
              <button key={g.id} className="catalog-row" onClick={() => addCatalog(g)}>
                <span>{g[lang]}</span>
                <span className="item-sub">{g.weight} {t('lbs')} · {costLabel(g.cost, lang)}</span>
              </button>
            ))}
          </div>
        )}

        {tab === 'weapons' && (
          <div className="catalog-list">
            {WEAPONS.map((w) => (
              <button key={w.id} className="catalog-row" onClick={() => addCatalog(w)}>
                <span>{w[lang]}</span>
                <span className="item-sub">{w.dmg} · {w.weight} {t('lbs')} · {costLabel(w.cost, lang)}</span>
              </button>
            ))}
          </div>
        )}

        {tab === 'armors' && (
          <div className="catalog-list">
            {ARMORS.map((a) => (
              <button key={a.id} className="catalog-row"
                onClick={() => addCatalog(a, { armor: { base: a.base, dexMax: a.dexMax, kind: a.kind } })}>
                <span>{a[lang]}</span>
                <span className="item-sub">
                  {a.kind === 'shield' ? '+2' : 'КД ' + a.base} · {a.weight} {t('lbs')} · {costLabel(a.cost, lang)}
                </span>
              </button>
            ))}
          </div>
        )}

        {tab === 'custom' && (
          <div>
            <label className="field">
              <span>{t('itemName')} *</span>
              <input value={custom.name} maxLength={80}
                onChange={(e) => setCustom({ ...custom, name: e.target.value })} />
            </label>
            <div className="field-row">
              <label className="field">
                <span>{t('qty')}</span>
                <input type="number" min={1} value={custom.qty}
                  onChange={(e) => setCustom({ ...custom, qty: Math.max(1, parseInt(e.target.value, 10) || 1) })} />
              </label>
              <label className="field">
                <span>{t('weightLbl')} ({t('lbs')})</span>
                <input type="number" min={0} step={0.1} value={custom.weight}
                  onChange={(e) => setCustom({ ...custom, weight: Math.max(0, parseFloat(e.target.value) || 0) })} />
              </label>
            </div>
            <label className="field">
              <span>{t('notes')}</span>
              <input value={custom.notes} maxLength={120}
                onChange={(e) => setCustom({ ...custom, notes: e.target.value })} />
            </label>
            <button className="btn primary" disabled={!custom.name.trim()}
              onClick={() => onAdd({ id: uid(), ...custom, name: custom.name.trim() })}>
              + {t('addItem')}
            </button>
          </div>
        )}

        <div className="dialog-actions">
          <button className="btn ghost" onClick={onClose}>{t('cancel')}</button>
        </div>
      </div>
    </div>
  );
}
