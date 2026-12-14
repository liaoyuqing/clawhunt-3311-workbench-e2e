import { Link } from 'react-router-dom';
import { useLocale } from '../state/locale';

export function ForbiddenPage() {
  const { t } = useLocale();
  return (
    <div className="error-fallback" data-testid="forbidden-page">
      <p className="error-fallback__code">403</p>
      <h1 className="page-title">{t('forbiddenTitle')}</h1>
      <p className="page-subtitle">{t('forbiddenDesc')}</p>
      <Link className="button button--primary" to="/">
        {t('backHome')}
      </Link>
    </div>
  );
}
