import { useLocale } from '../state/locale';

interface PaginationProps {
  total: number;
  page: number;
  pageSize: number;
  onChange: (page: number) => void;
}

export function Pagination({ total, page, pageSize, onChange }: PaginationProps) {
  const { t } = useLocale();
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  return (
    <div className="pagination" role="navigation" aria-label={t('paginationLabel')}>
      <span data-testid="pagination-total">{t('paginationTotal').replace('{total}', String(total))}</span>
      <div className="pagination__pages">
        {Array.from({ length: pageCount }, (_, index) => index + 1).map((value) => (
          <button
            key={value}
            type="button"
            className="pagination__page"
            aria-current={value === page ? 'page' : undefined}
            data-testid={`pagination-page-${value}`}
            onClick={() => onChange(value)}
          >
            {value}
          </button>
        ))}
      </div>
    </div>
  );
}
