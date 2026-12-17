import { useState } from 'react';
import { CATEGORIES } from '../api.js';

const today = () => new Date().toISOString().slice(0, 10);

export default function ExpenseForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState({
    title: initial?.title ?? '',
    amount: initial?.amount ?? '',
    category: initial?.category ?? CATEGORIES[0],
    date: initial ? initial.date.slice(0, 10) : today(),
    note: initial?.note ?? '',
  });
  const [errors, setErrors] = useState([]);
  const [saving, setSaving] = useState(false);

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const clientValidate = () => {
    const errs = [];
    if (!form.title.trim()) errs.push('Title is required');
    if (!(Number(form.amount) > 0)) errs.push('Amount must be greater than 0');
    if (!form.date) errs.push('Date is required');
    return errs;
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = clientValidate();
    if (errs.length) return setErrors(errs);
    setSaving(true);
    setErrors([]);
    try {
      await onSave({ ...form, amount: Number(form.amount) });
      if (!initial) setForm({ ...form, title: '', amount: '', note: '' });
    } catch (err) {
      setErrors(err.details?.length ? err.details : [err.message]);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate>
      <label>Title<input name="title" value={form.title} onChange={set} maxLength={100} /></label>
      <label>Amount<input name="amount" type="number" step="0.01" min="0" value={form.amount} onChange={set} /></label>
      <label>Category
        <select name="category" value={form.category} onChange={set}>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <label>Date<input name="date" type="date" value={form.date} onChange={set} /></label>
      <label>Note<input name="note" value={form.note} onChange={set} maxLength={500} /></label>
      {errors.length > 0 && <ul className="errors">{errors.map((m) => <li key={m}>{m}</li>)}</ul>}
      <div className="row">
        <button type="submit" disabled={saving}>{saving ? 'Saving…' : initial ? 'Update' : 'Add'}</button>
        {initial && <button type="button" className="link" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
