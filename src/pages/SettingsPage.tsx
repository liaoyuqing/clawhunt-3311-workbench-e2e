import { useLocale } from '../state/locale';
import { useTheme } from '../state/theme';
import { useAuth } from '../state/auth';

export function SettingsPage() {
  const { t, locale, toggleLocale } = useLocale();
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t('settingsTitle')}</h1>
          <p className="page-subtitle">{t('settingsSubtitle')}</p>
        </div>
      </div>

      <section className="card" style={{ marginBottom: 16 }}>
        <h2 style={{ marginTop: 0 }}>{t('appearance')}</h2>
        <p className="page-subtitle">{t('appearanceDesc')}</p>
        <button type="button" className="button" data-testid="settings-theme-toggle" onClick={toggleTheme}>
          {t('themeToggle')}：{theme === 'dark' ? t('themeDark') : t('themeLight')}
        </button>
      </section>

      <section className="card" style={{ marginBottom: 16 }}>
        <h2 style={{ marginTop: 0 }}>{t('language')}</h2>
        <p className="page-subtitle">{t('languageDesc')}</p>
        <button type="button" className="button" data-testid="settings-locale-toggle" onClick={toggleLocale}>
          {t('localeToggle')}：{locale === 'zh' ? '中文' : 'English'}
        </button>
      </section>

      <section className="card">
        <h2 style={{ marginTop: 0 }}>{t('permissionNote')}</h2>
        <p className="page-subtitle">
          {user?.role === 'admin' ? t('permissionRoleAdmin') : t('permissionRoleMember')} · {user?.name}
        </p>
      </section>
    </div>
  );
}
