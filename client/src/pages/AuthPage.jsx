// AuthPage.jsx — экран входа и регистрации.
import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useLang } from '../i18n.jsx';

export default function AuthPage() {
  const { login, register } = useAuth();
  const { t, terr } = useLang();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit() {
    setError('');
    setBusy(true);
    try {
      if (mode === 'login') await login(username, password);
      else await register(username, password);
    } catch (e) {
      setError(terr(e.code));
    } finally {
      setBusy(false);
    }
  }

  function onKeyDown(e) {
    if (e.key === 'Enter') submit();
  }

  return (
    <div className="auth-wrap">
      <div className="parchment auth-card">
        <div className="auth-emblem" aria-hidden="true">
          <D20 />
        </div>
        <h1 className="display auth-title">{t('appName')}</h1>
        <p className="auth-tagline">{t('tagline')}</p>

        <div className="tabs" role="tablist">
          <button
            role="tab"
            aria-selected={mode === 'login'}
            className={'tab' + (mode === 'login' ? ' active' : '')}
            onClick={() => { setMode('login'); setError(''); }}
          >
            {t('login')}
          </button>
          <button
            role="tab"
            aria-selected={mode === 'register'}
            className={'tab' + (mode === 'register' ? ' active' : '')}
            onClick={() => { setMode('register'); setError(''); }}
          >
            {t('register')}
          </button>
        </div>

        <label className="field">
          <span>{t('username')}</span>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            onKeyDown={onKeyDown}
            autoComplete="username"
            maxLength={30}
          />
        </label>

        <label className="field">
          <span>{t('password')}</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={onKeyDown}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          />
          {mode === 'register' && <small>{t('passwordHint')}</small>}
        </label>

        {error && <div className="error-box" role="alert">{error}</div>}

        <button className="btn primary wide" onClick={submit} disabled={busy}>
          {mode === 'login' ? t('enter') : t('createAccount')}
        </button>
      </div>
    </div>
  );
}

// Иконка двадцатигранника
function D20() {
  return (
    <svg viewBox="0 0 64 64" width="56" height="56">
      <polygon
        points="32,3 58,18 58,46 32,61 6,46 6,18"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
      />
      <polygon points="32,14 49,42 15,42" fill="none" stroke="currentColor" strokeWidth="2" />
      <line x1="32" y1="3" x2="32" y2="14" stroke="currentColor" strokeWidth="2" />
      <line x1="6" y1="18" x2="15" y2="42" stroke="currentColor" strokeWidth="2" />
      <line x1="58" y1="18" x2="49" y2="42" stroke="currentColor" strokeWidth="2" />
      <line x1="32" y1="61" x2="15" y2="42" stroke="currentColor" strokeWidth="2" />
      <line x1="32" y1="61" x2="49" y2="42" stroke="currentColor" strokeWidth="2" />
      <text x="32" y="37" textAnchor="middle" fontSize="13" fill="currentColor" fontFamily="serif">
        20
      </text>
    </svg>
  );
}
