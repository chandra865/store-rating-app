import React from 'react';

interface Column {
  key: string;
  label: string;
  sortable?: boolean;
  render?: (row: any) => React.ReactNode;
}

interface Props {
  columns: Column[];
  data: any[];
  sortField?: string;
  sortOrder?: 'ASC' | 'DESC';
  onSort?: (field: string) => void;
  emptyMessage?: string;
}

export default function SortableTable({ columns, data, sortField, sortOrder, onSort, emptyMessage = 'No data found' }: Props) {
  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                onClick={() => col.sortable && onSort?.(col.key)}
                style={{ cursor: col.sortable ? 'pointer' : 'default' }}
              >
                {col.label}
                {col.sortable && sortField === col.key && (
                  <span style={{ marginLeft: 4, color: 'var(--accent)' }}>
                    {sortOrder === 'ASC' ? '↑' : '↓'}
                  </span>
                )}
                {col.sortable && sortField !== col.key && (
                  <span style={{ marginLeft: 4, color: 'var(--text-muted)', opacity: 0.4 }}>↕</span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length}>
                <div className="empty-state">
                  <div className="icon">◎</div>
                  <p>{emptyMessage}</p>
                </div>
              </td>
            </tr>
          ) : (
            data.map((row, i) => (
              <tr key={row.id || i}>
                {columns.map((col) => (
                  <td key={col.key}>
                    {col.render ? col.render(row) : row[col.key] ?? '—'}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
