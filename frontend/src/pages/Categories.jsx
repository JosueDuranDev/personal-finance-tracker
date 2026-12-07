import { useState } from 'react';

import { ErrorMessage, QueryState } from '../components/Feedback.jsx';
import { useAction } from '../hooks/useAction.js';
import { useQuery } from '../hooks/useQuery.js';
import { api } from '../lib/api.js';

const EMPTY = { name: '', kind: 'expense', color: '#257de0' };

export default function Categories() {
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const action = useAction();
  const categories = useQuery(api.categories, 'categories');
  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  function reset() {
    setEditingId(null);
    setForm(EMPTY);
  }

  async function submit(event) {
    event.preventDefault();
    const saved = await action.run(() =>
      editingId
        ? api.updateCategory(editingId, { name: form.name, color: form.color })
        : api.createCategory(form),
    );
    if (saved) {
      reset();
      categories.reload();
    }
  }

  async function remove(category) {
    const question = `¿Borrar "${category.name}" y sus presupuestos?`;
    if (!window.confirm(question)) return;
    if (await action.run(() => api.deleteCategory(category.id))) {
      reset();
      categories.reload();
    }
  }

  function edit({ id, name, kind, color }) {
    setEditingId(id);
    setForm({ name, kind, color });
  }

  return (
    <>
      <form className="panel form" onSubmit={submit}>
        <h2>{editingId ? 'Editar categoría' : 'Nueva categoría'}</h2>
        <label className="grow">
          Nombre
          <input name="name" maxLength={50} value={form.name} onChange={update} required />
        </label>
        <label>
          Tipo
          <select name="kind" value={form.kind} onChange={update} disabled={editingId !== null}>
            <option value="expense">Gasto</option>
            <option value="income">Ingreso</option>
          </select>
        </label>
        <label>
          Color
          <input name="color" type="color" value={form.color} onChange={update} />
        </label>
        <button type="submit" disabled={action.busy}>
          {editingId ? 'Guardar cambios' : 'Crear'}
        </button>
        {editingId && (
          <button type="button" className="secondary" onClick={reset}>
            Cancelar
          </button>
        )}
        <ErrorMessage error={action.error} />
      </form>
      <section className="panel">
        <h2>Categorías</h2>
        <QueryState query={categories}>
          {(data) => (
            <ul className="rows">
              {data.map((category) => (
                <li className="row-head" key={category.id}>
                  <span>
                    <span className="dot" style={{ background: category.color }} />
                    {category.name}{' '}
                    <small className="muted">
                      {category.kind === 'income' ? 'Ingreso' : 'Gasto'}
                    </small>
                  </span>
                  <span className="actions">
                    <button type="button" className="link" onClick={() => edit(category)}>
                      Editar
                    </button>
                    <button type="button" className="link" onClick={() => remove(category)}>
                      Borrar
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </QueryState>
      </section>
    </>
  );
}
