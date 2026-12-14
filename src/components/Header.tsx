import { Link, useNavigate } from 'react-router-dom';
import { GlobalSearch } from './GlobalSearch';
import { NotificationBell } from './NotificationBell';
import { Icon } from './Icon';
import { useAuth } from '../state/auth';
import { useLocale } from '../state/locale';
import { useTheme } from '../state/theme';

interface HeaderProps {
  onOpenCommand: () => void;
  onOpenNav: () => void;
}

export function Header({ onOpenCommand, onOpenNav }: HeaderProps) {
  const { t, toggleLocale, locale } = useLocale();
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="app-header">
      <button
        type="button"
        className="icon-button menu-toggle"
        aria-label={t('openNav')}
        data-testid="menu-toggle"
        onClick={onOpenNav}
      >
        <Icon name="menu" />
      </button>
      <Link className="app-brand" to="/" aria-label={t('appName')}>
        <span className="app-brand__mark" aria-hidden="true">
          {t('appShort')}
        </span>
        <span>{t('appName')}</span>
      </Link>
      <GlobalSearch />
      <button
        type="button"
        className="command-trigger"
        data-testid="command-trigger"
        aria-label={t('commandOpen')}
        onClick={onOpenCommand}
      >
        <Icon name="command" size={16} />
        <span>{t('commandTitle')}</span>
        <kbd>Ctrl K</kbd>
      </button>
      <div className="header-actions">
        <button
          type="button"
          className="icon-button"
          aria-label={t('themeToggle')}
          data-testid="theme-toggle"
          onClick={toggleTheme}
        >
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
          <span className="visually-hidden">{theme === 'dark' ? t('themeLight') : t('themeDark')}</span>
        </button>
        <button
          type="button"
          className="icon-button"
          aria-label={t('localeToggle')}
          data-testid="locale-toggle"
          onClick={toggleLocale}
        >
          <Icon name="globe" />
          <span aria-hidden="true">{locale === 'zh' ? 'EN' : '中'}</span>
        </button>
        <NotificationBell />
        <div className="header-user">
          <strong data-testid="current-user">{user?.name ?? ''}</strong>
          <button
            type="button"
            className="icon-button"
            aria-label={t('logout')}
            data-testid="logout-button"
            onClick={() => {
              void logout().then(() => navigate('/login', { replace: true }));
            }}
          >
            <Icon name="logout" />
          </button>
        </div>
      </div>
    </header>
  );
}
