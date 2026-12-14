import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiGet } from '../lib/api';
import { useAuth } from '../state/auth';
import { useLocale } from '../state/locale';
import type { SearchHit } from '../lib/types';

export function SearchResultsPage() {
  const { t } = useLocale();
  const { token } = useAuth();
  const [searchParams] = useSearchParams();
  const keyword = searchParams.get('q') ?? '';
  const [hits, setHits] = useState<SearchHit[]>([]);

  useEffect(() => {
    if (!token || !keyword) {
      setHits([]);
      return;
    }
    let cancelled = false;
    apiGet<{ items: SearchHit[] }>(`/api/v1/search?q=${encodeURIComponent(keyword)}`, token)
      .then((data) => {
        if (!cancelled) setHits(data.items);
      })
      .catch(() => {
        if (!cancelled) setHits([]);
      });
    return () => {
      cancelled = true;
    };
  }, [token, keyword]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t('searchResultsFor')}</h1>
          <p className="page-subtitle">
            {t('searchKeyword')}：<strong data-testid="search-keyword">{keyword}</strong>
            <span className="search-option__kind"> · {t('searchPageHint')}</span>
          </p>
        </div>
      </div>
      <section className="card">
        {hits.length === 0 ? (
          <p className="empty-state" data-testid="search-empty">
            {t('searchPageEmpty')}
          </p>
        ) : (
          <ul className="notification-list" data-testid="search-result-list">
            {hits.map((hit) => (
              <li key={hit.id} className="notification-item" data-testid={`search-result-${hit.id}`}>
                <div>
                  <p className="notification-item__title">{hit.title}</p>
                  <p className="notification-item__meta">{hit.description}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
