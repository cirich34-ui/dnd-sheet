// App.jsx — корень приложения: шапка, маршруты, защита входом.
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import { DiceProvider } from './context/DiceContext.jsx';
import DiceRoller from './components/DiceRoller.jsx';
import { useLang } from './i18n.jsx';
import AuthPage from './pages/AuthPage.jsx';
import CharactersPage from './pages/CharactersPage.jsx';
import WizardPage from './pages/WizardPage.jsx';
import SheetPage from './pages/SheetPage.jsx';

export default function App() {
  const { user, checking, logout } = useAuth();
  const { t, lang, toggle } = useLang();

  if (checking) {
    return <div className="splash muted">{t('loading')}</div>;
  }

  return (
    <BrowserRouter>
      <DiceProvider>
      <header className="topbar">
        <Link to="/" className="brand display">
          ⚔ {t('appName')}
        </Link>
        <div className="topbar-right">
          <button className="btn ghost small" onClick={toggle} aria-label="Язык / Language">
            {lang === 'ru' ? 'EN' : 'РУС'}
          </button>
          {user && (
            <>
              <span className="username">{user.username}</span>
              <button className="btn ghost small" onClick={logout}>
                {t('logout')}
              </button>
            </>
          )}
        </div>
      </header>

      <main>
        {!user ? (
          <AuthPage />
        ) : (
          <Routes>
            <Route path="/" element={<CharactersPage />} />
            <Route path="/create" element={<WizardPage />} />
            <Route path="/characters/:id" element={<SheetPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        )}
      </main>
      {user && <DiceRoller />}
      </DiceProvider>
    </BrowserRouter>
  );
}
