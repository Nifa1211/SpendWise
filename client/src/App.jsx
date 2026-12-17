import { useCallback, useEffect, useState } from 'react';
import * as api from './api.js';
import ExpenseForm from './components/ExpenseForm.jsx';
import ExpenseList from './components/ExpenseList.jsx';
import Summary from './components/Summary.jsx';

const EMPTY_FILTERS = { category: '', from: '', to: '' };

export default function App() {
  const [expenses, setExpenses] = useState([]);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0 });
  const [summary, setSummary] = useState({ total: 0, byCategory: [] });
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [list, sum] = await Promise.all([api.listExpenses({ ...filters, page, limit: 8 }), api.getSummary(filters)]);
      setExpenses(list.data);
      setMeta(list.meta);
      setSummary(sum);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => { load(); }, [load]);

  const changeFilter = (e) => {
    setPage(1);
    setFilters((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSave = async (data) => {
    if (editing) await api.updateExpense(editing._id, data);
    else await api.createExpense(data);
    setEditing(null);
    await load(); // throws are handled by the form, which shows server messages
  };

  const handleDelete = async (exp) => {
    if (!window.confirm(`Delete "${exp.title}"?`)) return;
    try {
      await api.deleteExpense(exp._id);
      if (expenses.length === 1 && page > 1) setPage(page - 1);
      else await load();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <main className="container">
      <h1>SpendWise</h1>
      <p className="muted">Track where your money goes.</p>
      {error && <div className="alert" role="alert">{error}</div>}

      <div className="grid">
        <section className="card">
          <h2>{editing ? 'Edit expense' : 'Add expense'}</h2>
          <ExpenseForm key={editing?._id || 'new'} initial={editing} onSave={handleSave} onCancel={() => setEditing(null)} />
        </section>
        <Summary summary={summary} />
      </div>

      <section className="card">
        <div className="filters">
          <h2>Expenses</h2>
          <select name="category" value={filters.category} onChange={changeFilter} aria-label="Filter by category">
            <option value="">All categories</option>
            {api.CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <input type="date" name="from" value={filters.from} onChange={changeFilter} aria-label="From date" />
          <input type="date" name="to" value={filters.to} onChange={changeFilter} aria-label="To date" />
          <button className="link" onClick={() => { setPage(1); setFilters(EMPTY_FILTERS); }}>Clear</button>
        </div>
        <ExpenseList expenses={expenses} loading={loading} onEdit={setEditing} onDelete={handleDelete} />
        <div className="pager">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</button>
          <span>Page {meta.page} of {Math.max(meta.pages, 1)} · {meta.total} total</span>
          <button disabled={page >= meta.pages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      </section>
    </main>
  );
}
