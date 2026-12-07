import { formatMoney } from '../lib/format.js';

/** Status is shown with an icon and a label, never with colour alone. */
function budgetStatus(ratio) {
  if (ratio > 1) return { level: 'over', label: '✖ Superado' };
  if (ratio >= 0.8) return { level: 'near', label: '▲ Cerca del límite' };
  return { level: 'ok', label: '✔ En orden' };
}

export default function BudgetList({ budgets, onDelete }) {
  if (budgets.length === 0) return <p className="muted">No hay presupuestos para este mes.</p>;

  return (
    <ul className="rows">
      {budgets.map((budget) => {
        const ratio = Number(budget.spent) / Number(budget.amount);
        const { level, label } = budgetStatus(ratio);
        return (
          <li key={budget.id}>
            <div className="row-head">
              <span>
                <span className="dot" style={{ background: budget.category_color }} />
                {budget.category_name}
              </span>
              <span>
                {formatMoney(budget.spent)} de {formatMoney(budget.amount)}
              </span>
            </div>
            <div
              className="track"
              role="progressbar"
              aria-label={`Presupuesto de ${budget.category_name}`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.min(100, Math.round(ratio * 100))}
            >
              <div className={`fill ${level}`} style={{ width: `${Math.min(100, ratio * 100)}%` }} />
            </div>
            <div className="row-head">
              <small>
                {label} ({Math.round(ratio * 100)} %)
              </small>
              {onDelete && (
                <button type="button" className="link" onClick={() => onDelete(budget)}>
                  Quitar
                </button>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
