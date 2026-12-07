import { useState } from 'react';

import { api } from '../lib/api.js';
import { today } from '../lib/format.js';
import { useAction } from '../hooks/useAction.js';
import { ErrorMessage } from './Feedback.jsx';

const emptyForm = () => ({ category_id: '', amount: '', occurred_on: today(), description: '' });

/**
 * Create a transaction, or edit `editing` when given.
 * The parent sets `key` so the form resets when the edited item changes.
 */
export default function TransactionForm({ categories, editing, onSaved, onCancel }) {
  const [form, setForm] = useState(() =>
    editing
      ? {
          category_id: String(editing.category_id),
          amount: editing.amount,
          occurred_on: editing.occurred_on,
          description: editing.description,
        }
      : emptyForm(),
  );
  const { run, busy, error } = useAction();
  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  async function submit(event) {
    event.preventDefault();
    const body = { ...form, category_id: Number(form.category_id) };
    const saved = await run(() =>
      editing ? api.updateTransaction(editing.id, body) : api.createTransaction(body),
    );
    if (saved) {
      setForm(emptyForm());
      onSaved();
    }
  }

  return (
    <form className="panel form" onSubmit={submit}>
      <h2>{editing ? 'Editar movimiento' : 'Nuevo movimiento'}</h2>
      <label>
        Categoría
        <select name="category_id" value={form.category_id} onChange={update} required>
          <option value="">Elige…</option>
          {[
            ['expense', 'Gastos'],
            ['income', 'Ingresos'],
          ].map(([kind, label]) => (
            <optgroup key={kind} label={label}>
              {categories
                .filter((c) => c.kind === kind)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
      </label>
      <label>
        Importe (€)
        <input
          name="amount"
          type="number"
          min="0.01"
          step="0.01"
          value={form.amount}
          onChange={update}
          required
        />
      </label>
      <label>
        Fecha
        <input name="occurred_on" type="date" value={form.occurred_on} onChange={update} required />
      </label>
      <label className="grow">
        Descripción
        <input name="description" maxLength={200} value={form.description} onChange={update} />
      </label>
      <button type="submit" disabled={busy}>
        {editing ? 'Guardar cambios' : 'Añadir'}
      </button>
      {editing && (
        <button type="button" className="secondary" onClick={onCancel}>
          Cancelar
        </button>
      )}
      <ErrorMessage error={error} />
    </form>
  );
}
