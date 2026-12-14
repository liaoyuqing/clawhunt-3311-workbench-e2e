import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Header } from './Header';
import { SideNav } from './SideNav';
import { CommandPalette } from './CommandPalette';
import { MobileNavDrawer } from './MobileNavDrawer';
import { ErrorBoundary } from './ErrorBoundary';
import { useLocale } from '../state/locale';

export function AppShell() {
  const { t } = useLocale();
  const location = useLocation();
  const [commandOpen, setCommandOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const isModifier = event.metaKey || event.ctrlKey;
      if (isModifier && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        {t('skipToContent')}
      </a>
      <Header onOpenCommand={() => setCommandOpen(true)} onOpenNav={() => setNavOpen(true)} />
      <aside className="app-sider">
        <SideNav />
      </aside>
      <main className="app-main" id="main-content" tabIndex={-1}>
        <ErrorBoundary
          resetKey={`${location.pathname}${location.search}`}
          fallback={(retry, error) => (
            <div className="error-fallback" role="alert" data-testid="error-fallback">
              <p className="error-fallback__code">{error.name}</p>
              <h1 className="page-title">{t('errorTitle')}</h1>
              <p className="page-subtitle">{t('errorDesc')}</p>
              <button type="button" className="button button--primary" data-testid="error-retry" onClick={retry}>
                {t('retry')}
              </button>
            </div>
          )}
        >
          <Outlet />
        </ErrorBoundary>
      </main>
      <CommandPalette open={commandOpen} onClose={() => setCommandOpen(false)} />
      <MobileNavDrawer open={navOpen} onClose={() => setNavOpen(false)} />
    </div>
  );
}
