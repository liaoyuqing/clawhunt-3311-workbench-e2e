import { useEffect } from 'react';
import { useLocale } from '../state/locale';
import { SideNav } from './SideNav';
import { Icon } from './Icon';

export function MobileNavDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useLocale();

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <>
      <div
        className="drawer-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="mobile-nav-title"
        data-testid="nav-drawer"
      >
        <div className="drawer-header">
          <h2 className="drawer-title" id="mobile-nav-title">
            {t('mainNav')}
          </h2>
          <button type="button" className="icon-button" aria-label={t('closeNav')} data-testid="nav-drawer-close" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>
        <div className="drawer-body">
          <SideNav onNavigate={onClose} />
        </div>
      </div>
      <div className="overlay" onClick={onClose} />
    </>
  );
}
