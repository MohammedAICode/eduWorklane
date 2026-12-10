import { TEXT } from '../../constants/console';
import { Button } from '../Button/Button';
import './Pagination.css';

interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  onChange: (page: number) => void;
}

export function Pagination({ page, pageSize, total, onChange }: PaginationProps) {
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <div className="wl-pagination">
      <p className="wl-pagination__info">{TEXT.tenants.showing(from, to, total)}</p>
      <div className="wl-pagination__actions">
        <Button variant="ghost" compact disabled={page <= 1} onClick={() => onChange(page - 1)}>
          {TEXT.previous}
        </Button>
        <Button variant="ghost" compact disabled={to >= total} onClick={() => onChange(page + 1)}>
          {TEXT.next}
        </Button>
      </div>
    </div>
  );
}
