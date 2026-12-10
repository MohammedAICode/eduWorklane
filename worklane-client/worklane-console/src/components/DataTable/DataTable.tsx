import type { ReactNode } from 'react';
import './DataTable.css';

interface DataTableProps {
  columns: readonly string[];
  empty: string;
  isEmpty: boolean;
  footer?: ReactNode;
  children: ReactNode;
}

export function DataTable({ columns, empty, isEmpty, footer, children }: DataTableProps) {
  return (
    <div className="wl-table">
      <table className="wl-table__grid">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column} className="wl-table__head">
                {column}
              </th>
            ))}
            <th className="wl-table__head" aria-label="Actions" />
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
      {isEmpty && <p className="wl-table__empty">{empty}</p>}
      {footer}
    </div>
  );
}
