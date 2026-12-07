import { formatMoney } from '../lib/format.js';

function Delta({ current, previous, higherIsBetter }) {
  const difference = Number(current) - Number(previous);
  if (difference === 0) return <small className="muted">Igual que el mes anterior</small>;
  const good = difference > 0 === higherIsBetter;
  return (
    <small className={good ? 'good' : 'bad'}>
      {difference > 0 ? '▲' : '▼'} {formatMoney(Math.abs(difference))} vs. mes anterior
    </small>
  );
}

export default function SummaryCards({ summary }) {
  const cards = [
    { label: 'Ingresos', key: 'income', higherIsBetter: true },
    { label: 'Gastos', key: 'expense', higherIsBetter: false },
    { label: 'Balance', key: 'balance', higherIsBetter: true },
  ];
  return (
    <div className="cards">
      {cards.map(({ label, key, higherIsBetter }) => (
        <article className="panel" key={key}>
          <h3>{label}</h3>
          <p className="figure">{formatMoney(summary[key])}</p>
          <Delta
            current={summary[key]}
            previous={summary.previous[key]}
            higherIsBetter={higherIsBetter}
          />
        </article>
      ))}
      <article className="panel">
        <h3>Tasa de ahorro</h3>
        <p className="figure">
          {summary.savings_rate === null ? '—' : `${summary.savings_rate.toLocaleString('es-ES')} %`}
        </p>
        <small className="muted">Parte de los ingresos no gastada</small>
      </article>
    </div>
  );
}
