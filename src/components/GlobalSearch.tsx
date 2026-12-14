import { useEffect, useId, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiGet } from '../lib/api';
import { useAuth } from '../state/auth';
import { useLocale } from '../state/locale';
import type { SearchHit } from '../lib/types';

export function GlobalSearch() {
  const { t } = useLocale();
  const { token } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!query.trim()) {
      setHits([]);
      setOpen(false);
      setActiveIndex(-1);
      return;
    }
    let cancelled = false;
    apiGet<{ items: SearchHit[] }>(`/api/v1/search?q=${encodeURIComponent(query.trim())}`, token ?? undefined)
      .then((data) => {
        if (cancelled) return;
        setHits(data.items);
        setOpen(true);
        setActiveIndex(data.items.length > 0 ? 0 : -1);
      })
      .catch(() => {
        if (cancelled) return;
        setHits([]);
        setOpen(false);
      });
    return () => {
      cancelled = true;
    };
  }, [query, token]);

  const commit = (hit: SearchHit) => {
    setOpen(false);
    navigate(`/search?q=${encodeURIComponent(query.trim())}&hit=${encodeURIComponent(hit.id)}`);
    setQuery('');
  };

  return (
    <div className="header-search" ref={containerRef}>
      <input
        className="header-search__input"
        type="search"
        role="combobox"
        value={query}
        placeholder={t('searchPlaceholder')}
        aria-label={t('searchLabel')}
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-haspopup="listbox"
        data-testid="global-search-input"
        onChange={(event) => setQuery(event.target.value)}
        onFocus={() => {
          if (hits.length > 0) setOpen(true);
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            if (hits.length === 0) return;
            setOpen(true);
            setActiveIndex((prev) => (prev + 1) % hits.length);
          } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            if (hits.length === 0) return;
            setOpen(true);
            setActiveIndex((prev) => (prev - 1 + hits.length) % hits.length);
          } else if (event.key === 'Enter') {
            if (!open) return;
            const hit = hits[activeIndex];
            if (hit) {
              event.preventDefault();
              commit(hit);
            }
          } else if (event.key === 'Escape') {
            setOpen(false);
          }
        }}
      />
      <ul className="search-dropdown" id={listId} role="listbox" aria-label={t('searchLabel')} hidden={!open}>
          {hits.length === 0 ? (
            <li className="search-option" role="option" aria-selected="false" aria-disabled="true">
              {t('searchNoResult')}
            </li>
          ) : (
            hits.map((hit, index) => (
              <li
                key={hit.id}
                className="search-option"
                role="option"
                aria-selected={index === activeIndex}
                data-testid={`search-option-${index}`}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => commit(hit)}
              >
                <span>{hit.title}</span>
                <span className="search-option__kind">{hit.description}</span>
              </li>
            ))
          )}
      </ul>
    </div>
  );
}
