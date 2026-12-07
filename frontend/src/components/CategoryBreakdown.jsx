import { formatMoney } from '../lib/format.js';

/** Horizontal bars ranking this month's expenses by category. */
export default function CategoryBreakdown({ data }) {
  if (data.length === 0) return <p className="muted">No hay gastos este mes.</p>;

  const total = data.reduce((sum, row) => sum + Number(row.total), 0);
  const largest = Math.max(...data.map((row) => Number(row.total)));

  return (
    <ul className="rows">
      {data.map((row) => (
        <li key={row.category_id}>
          <div className="row-head">
            <span>
              <span className="dot" style={{ background: row.color }} />
              {row.name}
            </span>
            <span>
              {formatMoney(row.total)}{' '}
              <small className="muted">{Math.round((Number(row.total) / total) * 100)} %</small>
            </span>
          </div>
          <div className="track">
            <div className="fill" style={{ width: `${(Number(row.total) / largest) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
