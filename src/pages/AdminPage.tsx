import { useLocale } from '../state/locale';

export function AdminPage() {
  const { t } = useLocale();
  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t('adminTitle')}</h1>
          <p className="page-subtitle">{t('adminSubtitle')}</p>
        </div>
      </div>
      <section className="card">
        <p>账号、角色与权限策略（演示桩）。</p>
      </section>
    </div>
  );
}
