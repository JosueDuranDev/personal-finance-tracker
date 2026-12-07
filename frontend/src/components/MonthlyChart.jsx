// Grouped bar chart (income vs. expense) drawn with plain SVG.
import { useState } from 'react';

import { formatCompact, formatMoney, formatMonth, niceMax } from '../lib/format.js';

const WIDTH = 640;
const HEIGHT = 240;
const MARGIN = { top: 10, right: 8, bottom: 24, left: 48 };
const BAR_WIDTH = 22;
const GAP = 2;
const SERIES = [
  { key: 'income', label: 'Ingresos', className: 'series-income' },
  { key: 'expense', label: 'Gastos', className: 'series-expense' },
];

/** A bar with rounded top corners and a square base. */
function barPath(x, y, width, height) {
  const r = Math.min(4, height);
  return `M${x},${y + height} V${y + r} Q${x},${y} ${x + r},${y} H${x + width - r}
    Q${x + width},${y} ${x + width},${y + r} V${y + height} Z`;
}

export default function MonthlyChart({ data }) {
  const [active, setActive] = useState(null);
  const plotWidth = WIDTH - MARGIN.left - MARGIN.right;
  const plotHeight = HEIGHT - MARGIN.top - MARGIN.bottom;
  const max = niceMax(Math.max(...data.flatMap((d) => [Number(d.income), Number(d.expense)])));
  const slot = plotWidth / data.length;
  const y = (value) => MARGIN.top + plotHeight * (1 - value / max);
  const shown = active === null ? null : data[active];

  return (
    <>
      <ul className="legend">
        {SERIES.map((s) => (
          <li key={s.key}>
            <span className={`swatch ${s.className}`} />
            {s.label}
          </li>
        ))}
      </ul>
      <div className="chart">
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="group" aria-label="Ingresos y gastos por mes">
          {[0, 0.25, 0.5, 0.75, 1].map((fraction) => (
            <g key={fraction}>
              <line
                className={fraction === 0 ? 'axis' : 'grid'}
                x1={MARGIN.left}
                x2={WIDTH - MARGIN.right}
                y1={y(max * fraction)}
                y2={y(max * fraction)}
              />
              <text x={MARGIN.left - 6} y={y(max * fraction) + 4} textAnchor="end">
                {formatCompact(max * fraction)}
              </text>
            </g>
          ))}
          {data.map((row, index) => {
            const center = MARGIN.left + slot * (index + 0.5);
            return (
              <g
                key={row.month}
                tabIndex={0}
                aria-label={`${formatMonth(row.month)}: ingresos ${formatMoney(row.income)}, gastos ${formatMoney(row.expense)}`}
                onMouseEnter={() => setActive(index)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(index)}
                onBlur={() => setActive(null)}
              >
                {/* Invisible hit area, much larger than the bars. */}
                <rect
                  className={active === index ? 'hit active' : 'hit'}
                  x={center - slot / 2}
                  y={MARGIN.top}
                  width={slot}
                  height={plotHeight}
                />
                {SERIES.map((s, i) => {
                  const value = Number(row[s.key]);
                  if (value === 0) return null;
                  const x = i === 0 ? center - BAR_WIDTH - GAP / 2 : center + GAP / 2;
                  return (
                    <path
                      key={s.key}
                      className={s.className}
                      d={barPath(x, y(value), BAR_WIDTH, y(0) - y(value))}
                    />
                  );
                })}
                <text x={center} y={HEIGHT - 6} textAnchor="middle">
                  {formatMonth(row.month, 'short')}
                </text>
              </g>
            );
          })}
        </svg>
        {shown && (
          <div
            className="tooltip"
            style={{ left: `${((MARGIN.left + slot * (active + 0.5)) / WIDTH) * 100}%` }}
          >
            <strong>{formatMonth(shown.month)}</strong>
            <span>Ingresos: {formatMoney(shown.income)}</span>
            <span>Gastos: {formatMoney(shown.expense)}</span>
            <span>Balance: {formatMoney(shown.balance)}</span>
          </div>
        )}
      </div>
      <details>
        <summary>Ver como tabla</summary>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Mes</th>
                <th className="number">Ingresos</th>
                <th className="number">Gastos</th>
                <th className="number">Balance</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row) => (
                <tr key={row.month}>
                  <td>{formatMonth(row.month)}</td>
                  <td className="number">{formatMoney(row.income)}</td>
                  <td className="number">{formatMoney(row.expense)}</td>
                  <td className="number">{formatMoney(row.balance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  );
}
