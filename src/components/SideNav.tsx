import { NavLink } from 'react-router-dom';
import { navItems } from '../nav';
import { Icon } from './Icon';
import { useLocale } from '../state/locale';
import { useAuth } from '../state/auth';
import { hasPermission } from '../lib/session';

export function SideNav({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useLocale();
  const { user } = useAuth();
  const visible = navItems.filter((item) => !item.permission || hasPermission(user, item.permission));

  return (
    <nav aria-label={t('mainNav')}>
      <ul className="nav-list">
        {visible.map((item) => (
          <li key={item.id}>
            <NavLink
              to={item.path}
              end={item.path === '/'}
              className="nav-link"
              data-testid={`nav-${item.id}`}
              onClick={onNavigate}
            >
              <Icon name={item.icon} />
              <span>{t(item.labelKey)}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
