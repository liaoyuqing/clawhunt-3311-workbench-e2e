import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiGet } from '../lib/api';
import { useAuth } from '../state/auth';
import { useLocale } from '../state/locale';
import type { MemberRow } from '../lib/types';

export function MembersPage() {
  const { t } = useLocale();
  const { token } = useAuth();
  const [searchParams] = useSearchParams();
  const shouldFail = searchParams.get('fail') === '1';
  const [rows, setRows] = useState<MemberRow[]>([]);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    apiGet<{ items: MemberRow[] }>('/api/v1/members?page=1&pageSize=12', token)
      .then((data) => {
        if (!cancelled) setRows(data.items);
      })
      .catch(() => {
        if (!cancelled) setRows([]);
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  if (shouldFail) {
    // 演示用：?fail=1 触发渲染异常，用于验证外层 ErrorBoundary 的兜底界面。
    throw new Error('members page render failure (demo)');
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t('membersTitle')}</h1>
          <p className="page-subtitle">{t('membersSubtitle')}</p>
        </div>
      </div>
      <section className="card">
        <table className="table">
          <caption>{t('membersSubtitle')}</caption>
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
              <tr key={row.id}>
                <td>{row.name}</td>
                <td>{row.industry}</td>
                <td>{row.joinedAt}</td>
                <td>{row.status === 'active' ? t('statusActive') : t('statusPending')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
