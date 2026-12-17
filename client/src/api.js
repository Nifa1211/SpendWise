const BASE = '/api/expenses';

async function request(url, options) {
  let res;
  try {
    res = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options });
  } catch {
    throw new Error('Cannot reach the server. Is the API running?');
  }
  if (res.status === 204) return null;
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(body.error || 'Request failed');
    err.details = body.details || [];
    throw err;
  }
  return body;
}

const qs = (params) => {
  const p = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => v !== '' && v != null && p.set(k, v));
  return p.toString();
};

export const CATEGORIES = ['Food', 'Transport', 'Housing', 'Health', 'Entertainment', 'Shopping', 'Other'];

export const listExpenses = (filters) => request(`${BASE}?${qs(filters)}`);
export const getSummary = (filters) => request(`${BASE}/summary?${qs(filters)}`);
export const createExpense = (data) => request(BASE, { method: 'POST', body: JSON.stringify(data) });
export const updateExpense = (id, data) => request(`${BASE}/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteExpense = (id) => request(`${BASE}/${id}`, { method: 'DELETE' });
