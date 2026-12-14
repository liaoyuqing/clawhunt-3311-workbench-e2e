import { useLocale } from '../state/locale';

export function DashboardPage() {
  const { t } = useLocale();
  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t('dashboardTitle')}</h1>
        </div>
      </div>
      <section className="card">
        <p>{t('homeSubtitle')}</p>
      </section>
    </div>
  );
}
