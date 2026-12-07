import { useState } from 'react';

import BudgetList from '../components/BudgetList.jsx';
import { ErrorMessage, QueryState } from '../components/Feedback.jsx';
import { useAction } from '../hooks/useAction.js';
import { useQuery } from '../hooks/useQuery.js';
import { api } from '../lib/api.js';

export default function Budgets({ month }) {
  const [categoryId, setCategoryId] = useState('');
  const [amount, setAmount] = useState('');
  const action = useAction();
  const categories = useQuery(api.categories, 'categories');
  const budgets = useQuery((signal) => api.budgets(month, signal), month);

  async function save(event) {
    event.preventDefault();
    const body = { category_id: Number(categoryId), month, amount };
    if (await action.run(() => api.saveBudget(body))) {
      setCategoryId('');
      setAmount('');
      budgets.reload();
    }
  }

  async function remove(budget) {
    if (await action.run(() => api.deleteBudget(budget.id))) budgets.reload();
  }

  return (
    <>
      <form className="panel form" onSubmit={save}>
        <h2>Definir presupuesto</h2>
        <label>
          Categoría de gasto
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
            <option value="">Elige…</option>
            {(categories.data ?? [])
              .filter((c) => c.kind === 'expense')
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
          </select>
        </label>
        <label>
          Límite mensual (€)
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </label>
        <button type="submit" disabled={action.busy}>
          Guardar
        </button>
        <ErrorMessage error={action.error ?? categories.error} />
      </form>
      <section className="panel">
        <h2>Presupuestos del mes</h2>
        <QueryState query={budgets}>
          {(data) => <BudgetList budgets={data} onDelete={remove} />}
        </QueryState>
      </section>
    </>
  );
}
