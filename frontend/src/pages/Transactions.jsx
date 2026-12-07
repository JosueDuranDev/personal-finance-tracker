import { useState } from 'react';

import { ErrorMessage, QueryState } from '../components/Feedback.jsx';
import TransactionForm from '../components/TransactionForm.jsx';
import { useAction } from '../hooks/useAction.js';
import { useQuery } from '../hooks/useQuery.js';
import { api } from '../lib/api.js';
import { formatDate, formatMoney } from '../lib/format.js';

const PAGE_SIZE = 25;
const NO_FILTERS = { date_from: '', date_to: '', kind: '', category_id: '' };

export default function Transactions() {
  const [filters, setFilters] = useState(NO_FILTERS);
  const [page, setPage] = useState(0);
  const [editing, setEditing] = useState(null);
  const action = useAction();

  const categories = useQuery(api.categories, 'categories');
  const params = { ...filters, limit: PAGE_SIZE, offset: page * PAGE_SIZE };
  const list = useQuery((signal) => api.transactions(params, signal), JSON.stringify(params));

  function changeFilter(event) {
    setFilters({ ...filters, [event.target.name]: event.target.value });
    setPage(0);
  }

  function refresh() {
    setEditing(null);
    list.reload();
  }

  async function remove(item) {
    const question = `¿Borrar el movimiento de ${formatMoney(item.amount)}?`;
    if (!window.confirm(question)) return;
    if (!(await action.run(() => api.deleteTransaction(item.id)))) return;
    // Step back if the last row of a page was removed.
    if (list.data.items.length === 1 && page > 0) setPage(page - 1);
    refresh();
  }

  return (
    <QueryState query={categories}>
      {(options) => (
        <>
          <TransactionForm
            key={editing?.id ?? 'new'}
            categories={options}
            editing={editing}
            onSaved={refresh}
            onCancel={() => setEditing(null)}
          />
          <section className="panel">
            <h2>Historial</h2>
            <div className="form">
              <label>
                Desde
                <input type="date" name="date_from" value={filters.date_from} onChange={changeFilter} />
              </label>
              <label>
                Hasta
                <input type="date" name="date_to" value={filters.date_to} onChange={changeFilter} />
              </label>
              <label>
                Tipo
                <select name="kind" value={filters.kind} onChange={changeFilter}>
                  <option value="">Todos</option>
                  <option value="income">Ingresos</option>
                  <option value="expense">Gastos</option>
                </select>
              </label>
              <label>
                Categoría
                <select name="category_id" value={filters.category_id} onChange={changeFilter}>
                  <option value="">Todas</option>
                  {options.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
              <a className="button secondary" href={api.exportUrl(filters)} download>
                Exportar CSV
              </a>
            </div>
            <ErrorMessage error={action.error} />
            <QueryState query={list}>
              {({ items, total }) =>
                total === 0 ? (
                  <p className="muted">No hay movimientos con estos filtros.</p>
                ) : (
                  <>
                    <div className="scroll">
                      <table>
                        <thead>
                          <tr>
                            <th>Fecha</th>
                            <th>Categoría</th>
                            <th className="description">Descripción</th>
                            <th className="number">Importe</th>
                            <th>
                              <span className="sr-only">Acciones</span>
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {items.map((item) => (
                            <tr key={item.id}>
                              <td>{formatDate(item.occurred_on)}</td>
                              <td>
                                <span className="dot" style={{ background: item.category_color }} />
                                {item.category_name}
                              </td>
                              <td className="description">{item.description}</td>
                              <td className={`number ${item.kind === 'income' ? 'good' : ''}`}>
                                {item.kind === 'income' ? '+' : '−'}
                                {formatMoney(item.amount)}
                              </td>
                              <td className="actions">
                                <button type="button" className="link" onClick={() => setEditing(item)}>
                                  Editar
                                </button>
                                <button type="button" className="link" onClick={() => remove(item)}>
                                  Borrar
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="pager">
                      <button
                        type="button"
                        className="secondary"
                        disabled={page === 0}
                        onClick={() => setPage(page - 1)}
                      >
                        Anterior
                      </button>
                      <span className="muted">
                        Página {page + 1} de {Math.ceil(total / PAGE_SIZE)} · {total} en total
                      </span>
                      <button
                        type="button"
                        className="secondary"
                        disabled={(page + 1) * PAGE_SIZE >= total}
                        onClick={() => setPage(page + 1)}
                      >
                        Siguiente
                      </button>
                    </div>
                  </>
                )
              }
            </QueryState>
          </section>
        </>
      )}
    </QueryState>
  );
}
