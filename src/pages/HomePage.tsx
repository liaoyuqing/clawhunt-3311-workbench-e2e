import { useEffect, useState } from 'react';
import { apiGet } from '../lib/api';
import { useAuth } from '../state/auth';
import { useLocale } from '../state/locale';
import { Pagination } from '../components/Pagination';
import type { MemberRow } from '../lib/types';

const PAGE_SIZE = 10;

export function HomePage() {
  const { t } = useLocale();
  const { token } = useAuth();
  const [rows, setRows] = useState<MemberRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    apiGet<{ items: MemberRow[]; total: number }>(`/api/v1/members?page=${page}&pageSize=${PAGE_SIZE}`, token)
      .then((data) => {
        if (cancelled) return;
        setRows(data.items);
        setTotal(data.total);
      })
      .catch(() => {
        if (cancelled) return;
        setRows([]);
      });
    return () => {
      cancelled = true;
    };
  }, [token, page]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t('homeTitle')}</h1>
          <p className="page-subtitle">{t('homeSubtitle')}</p>
        </div>
      </div>

      <section className="stat-grid" aria-label={t('homeTitle')}>
        <div className="card">
          <p className="stat-card__label">{t('statMembers')}</p>
          <p className="stat-card__value">12</p>
        </div>
        <div className="card">
          <p className="stat-card__label">{t('statResources')}</p>
          <p className="stat-card__value">37</p>
        </div>
        <div className="card">
          <p className="stat-card__label">{t('statPendingTasks')}</p>
          <p className="stat-card__value">6</p>
        </div>
        <div className="card">
          <p className="stat-card__label">{t('statWeeklyNew')}</p>
          <p className="stat-card__value">3</p>
        </div>
      </section>

      <section className="card">
        <table className="table">
          <caption>{t('recentMembers')}</caption>
          <thead>
            <tr>
              <th scope="col">{t('tableName')}</th>
              <th scope="col">{t('tableIndustry')}</th>
              <th scope="col">{t('tableJoined')}</th>
              <th scope="col">{t('tableStatus')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} data-testid={`member-row-${row.id}`}>
                <td>{row.name}</td>
                <td>{row.industry}</td>
                <td>{row.joinedAt}</td>
                <td>{row.status === 'active' ? t('statusActive') : t('statusPending')}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination total={total} page={page} pageSize={PAGE_SIZE} onChange={setPage} />
      </section>
    </div>
  );
}
