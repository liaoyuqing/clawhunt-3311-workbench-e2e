import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { matchCommands, navItems } from '../nav';
import { useLocale } from '../state/locale';
import { useAuth } from '../state/auth';
import { hasPermission } from '../lib/session';
import { messages } from '../lib/i18n';

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, locale } = useLocale();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const labels = useMemo(() => {
    const map: Record<string, string> = {};
    for (const item of navItems) map[item.id] = messages[locale][item.labelKey];
    return map;
  }, [locale]);

  const visible = useMemo(
    () => navItems.filter((item) => !item.permission || hasPermission(user, item.permission)),
    [user],
  );

  const results = useMemo(
    () => matchCommands(query, labels).filter((item) => visible.some((entry) => entry.id === item.id)),
    [query, locale, labels, visible],
  );

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  const run = (index: number) => {
    const item = results[index];
    if (!item) return;
    onClose();
    navigate(item.path);
  };

  return (
    <div
      className="overlay"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="command-panel" role="dialog" aria-modal="true" aria-labelledby="command-panel-title" data-testid="command-palette">
        <h2 className="visually-hidden" id="command-panel-title">
          {t('commandTitle')}
        </h2>
        <input
          ref={inputRef}
          className="command-panel__input"
          type="text"
          role="combobox"
          aria-expanded="true"
          value={query}
          placeholder={t('commandPlaceholder')}
          aria-label={t('commandTitle')}
          aria-haspopup="listbox"
          aria-controls="command-list"
          aria-activedescendant={results[activeIndex] ? `command-option-${results[activeIndex].id}` : undefined}
          data-testid="command-input"
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown') {
              event.preventDefault();
              setActiveIndex((prev) => (results.length ? (prev + 1) % results.length : 0));
            } else if (event.key === 'ArrowUp') {
              event.preventDefault();
              setActiveIndex((prev) => (results.length ? (prev - 1 + results.length) % results.length : 0));
            } else if (event.key === 'Enter') {
              event.preventDefault();
              run(activeIndex);
            } else if (event.key === 'Escape') {
              event.preventDefault();
              onClose();
            }
          }}
        />
        {results.length === 0 ? (
          <p className="command-empty">{t('commandEmpty')}</p>
        ) : (
          <ul className="command-list" id="command-list" role="listbox" aria-label={t('commandTitle')}>
            {results.map((item, index) => (
              <li
                key={item.id}
                id={`command-option-${item.id}`}
                role="option"
                aria-selected={index === activeIndex}
                className="command-list__item"
                data-testid={`command-item-${item.id}`}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => run(index)}
              >
                <span>{labels[item.id]}</span>
                <span className="command-list__hint">{item.path}</span>
              </li>
            ))}
          </ul>
        )}
        <p className="command-list__hint" style={{ padding: '0 16px 12px' }}>
          {t('commandNavigateHint')}
        </p>
      </div>
    </div>
  );
}
