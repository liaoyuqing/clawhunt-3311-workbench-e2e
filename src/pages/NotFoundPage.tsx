import { Link } from 'react-router-dom';
import { useLocale } from '../state/locale';

export function NotFoundPage() {
  const { t } = useLocale();
  return (
    <div className="error-fallback">
      <p className="error-fallback__code">404</p>
      <h1 className="page-title">{t('notFoundTitle')}</h1>
      <Link className="button button--primary" to="/">
        {t('backHome')}
      </Link>
    </div>
  );
}
