// Thin wrapper around fetch: one function per API operation.
import { queryString } from './format.js';

function errorMessage(body, status) {
  if (typeof body?.detail === 'string') return body.detail;
  // FastAPI validation errors arrive as a list.
  if (Array.isArray(body?.detail)) return 'Revisa los datos del formulario.';
  return `Error del servidor (${status}).`;
}

async function request(path, { method = 'GET', body, signal } = {}) {
  const response = await fetch(`/api${path}`, {
    method,
    signal,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(errorMessage(data, response.status));
  return data;
}

export const api = {
  categories: (signal) => request('/categories', { signal }),
  createCategory: (body) => request('/categories', { method: 'POST', body }),
  updateCategory: (id, body) => request(`/categories/${id}`, { method: 'PUT', body }),
  deleteCategory: (id) => request(`/categories/${id}`, { method: 'DELETE' }),

  transactions: (params, signal) => request(`/transactions${queryString(params)}`, { signal }),
  createTransaction: (body) => request('/transactions', { method: 'POST', body }),
  updateTransaction: (id, body) => request(`/transactions/${id}`, { method: 'PUT', body }),
  deleteTransaction: (id) => request(`/transactions/${id}`, { method: 'DELETE' }),
  exportUrl: (params) => `/api/transactions/export.csv${queryString(params)}`,

  budgets: (month, signal) => request(`/budgets?month=${month}`, { signal }),
  saveBudget: (body) => request('/budgets', { method: 'PUT', body }),
  deleteBudget: (id) => request(`/budgets/${id}`, { method: 'DELETE' }),

  summary: (month, signal) => request(`/stats/summary?month=${month}`, { signal }),
  byCategory: (month, signal) => request(`/stats/by-category?month=${month}`, { signal }),
  monthly: (month, signal) => request(`/stats/monthly?month=${month}&months=6`, { signal }),
};
