// CharactersPage.jsx — список персонажей: карточки, создание, удаление.
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useLang } from '../i18n.jsx';
import { raceLabel, classLabel, subraceLabel } from '../dnd.js';

export default function CharactersPage() {
  const { t, terr, lang } = useLang();
  const navigate = useNavigate();
  const [list, setList] = useState(null); // null = ещё грузится
  const [toDelete, setToDelete] = useState(null);
  const [error, setError] = useState('');

  function load() {
    api('/characters')
      .then((r) => setList(r.characters))
      .catch((e) => setError(terr(e.code)));
  }
  useEffect(load, []);

  async function remove() {
    try {
      await api('/characters/' + toDelete.id, { method: 'DELETE' });
      setToDelete(null);
      load();
    } catch (e) {
      setError(terr(e.code));
    }
  }

  return (
    <div className="page">
      <div className="page-head">
        <h2 className="display">{t('myCharacters')}</h2>
        <button className="btn primary" onClick={() => navigate('/create')}>
          + {t('newCharacter')}
        </button>
      </div>

      {error && <div className="error-box">{error}</div>}

      {list === null && !error && <p className="muted">{t('loading')}</p>}

      {list !== null && list.length === 0 && (
        <div className="parchment empty-state">{t('emptyList')}</div>
      )}

      <div className="char-grid">
        {list?.map((c) => (
          <div key={c.id} className="parchment char-card">
            <button className="char-open" onClick={() => navigate('/characters/' + c.id)}>
              <span className="char-name display">{c.name}</span>
              <span className="char-sub">
                {[
                  raceLabel(c.race, lang) +
                    (c.subrace ? ` (${subraceLabel(c.race, c.subrace, lang)})` : ''),
                  classLabel(c.class, lang),
                ]
                  .filter((x) => x && x !== ' ')
                  .join(' · ') || '—'}
              </span>
              <span className="char-level">
                {t('level')} {c.level}
              </span>
            </button>
            <button
              className="btn ghost danger small"
              onClick={() => setToDelete(c)}
              aria-label={t('delete') + ' ' + c.name}
            >
              {t('delete')}
            </button>
          </div>
        ))}
      </div>

      {toDelete && (
        <div className="overlay" onClick={() => setToDelete(null)}>
          <div className="parchment dialog" onClick={(e) => e.stopPropagation()}>
            <p>{t('confirmDelete', { name: toDelete.name })}</p>
            <div className="dialog-actions">
              <button className="btn ghost" onClick={() => setToDelete(null)}>
                {t('cancel')}
              </button>
              <button className="btn danger" onClick={remove}>
                {t('yesDelete')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
