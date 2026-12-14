import { useCallback, useEffect, useState } from 'react';
import { apiGet, apiPost } from '../lib/api';
import { useAuth } from '../state/auth';
import { useLocale } from '../state/locale';
import { Icon } from './Icon';
import type { NotificationItem } from '../lib/types';

export function NotificationBell() {
  const { t } = useLocale();
  const { token } = useAuth();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!token) return;
    try {
      const data = await apiGet<{ items: NotificationItem[]; unread: number }>('/api/v1/notifications', token);
      setItems(data.items);
      setUnread(data.unread);
    } catch {
      setError('通知加载失败');
    }
  }, [token]);

  useEffect(() => {
    void load();
  }, [load]);

  const markRead = async (id: string) => {
    if (!token) return;
    await apiPost<{ unread: number }>(`/api/v1/notifications/${id}/read`, undefined, token);
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, read: true } : item)));
    setUnread((prev) => Math.max(0, prev - 1));
  };

  return (
    <>
      <button
        type="button"
        className="icon-button"
        aria-label={t('notifications')}
        aria-haspopup="dialog"
        aria-expanded={open}
        data-testid="notification-bell"
        onClick={() => {
          setOpen(true);
          void load();
        }}
      >
        <Icon name="bell" />
        <span
          className={unread > 0 ? 'badge' : 'badge badge--zero'}
          data-testid="notification-badge"
          aria-live="polite"
        >
          {unread}
        </span>
        <span className="visually-hidden">{t('unreadBadge')}</span>
      </button>
      {open ? (
        <>
          <div className="drawer-panel" role="dialog" aria-modal="true" aria-labelledby="notification-drawer-title" data-testid="notification-drawer">
            <div className="drawer-header">
              <h2 className="drawer-title" id="notification-drawer-title">
                {t('notificationsTitle')}
              </h2>
              <button type="button" className="icon-button" aria-label={t('closeNav')} onClick={() => setOpen(false)}>
                <Icon name="close" />
              </button>
            </div>
            <div className="drawer-body">
              {error ? <p className="form-error">{error}</p> : null}
              <ul className="notification-list">
                {items.map((item) => (
                  <li
                    key={item.id}
                    className={item.read ? 'notification-item' : 'notification-item notification-item--unread'}
                  >
                    <div>
                      <p className="notification-item__title">{item.title}</p>
                      <p className="notification-item__meta">{item.body}</p>
                      <p className="notification-item__meta">{item.createdAt}</p>
                    </div>
                    {item.read ? (
                      <span className="notification-item__meta">{t('markRead')} ✓</span>
                    ) : (
                      <button
                        type="button"
                        className="button button--link"
                        data-testid={`mark-read-${item.id}`}
                        onClick={() => void markRead(item.id)}
                      >
                        {t('markRead')}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="overlay" style={{ paddingTop: 0, justifyContent: 'flex-end' }} onClick={() => setOpen(false)} />
        </>
      ) : null}
    </>
  );
}
