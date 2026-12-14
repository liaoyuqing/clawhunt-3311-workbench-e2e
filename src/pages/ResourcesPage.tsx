import { useLocale } from '../state/locale';

export function ResourcesPage() {
  const { t } = useLocale();
  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t('resourcesTitle')}</h1>
          <p className="page-subtitle">{t('resourcesSubtitle')}</p>
        </div>
      </div>
      <section className="card">
        <ul className="notification-list">
          <li className="notification-item">
            <div>
              <p className="notification-item__title">园区联合招商资源</p>
              <p className="notification-item__meta">资源对接 · 招商</p>
            </div>
          </li>
          <li className="notification-item">
            <div>
              <p className="notification-item__title">产业基金对接通道</p>
              <p className="notification-item__meta">资源对接 · 资本</p>
            </div>
          </li>
          <li className="notification-item">
            <div>
              <p className="notification-item__title">海外市场拓展资源包</p>
              <p className="notification-item__meta">资源对接 · 出海</p>
            </div>
          </li>
        </ul>
      </section>
    </div>
  );
}
