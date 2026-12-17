const money = (n) => n.toLocaleString(undefined, { style: 'currency', currency: 'USD' });

export default function ExpenseList({ expenses, loading, onEdit, onDelete }) {
  if (loading) return <p className="muted">Loading…</p>;
  if (!expenses.length) return <p className="muted">No expenses found. Add one to get started.</p>;
  return (
    <table>
      <thead>
        <tr><th>Date</th><th>Title</th><th>Category</th><th className="num">Amount</th><th /></tr>
      </thead>
      <tbody>
        {expenses.map((e) => (
          <tr key={e._id}>
            <td>{new Date(e.date).toLocaleDateString()}</td>
            <td>{e.title}{e.note && <div className="muted small">{e.note}</div>}</td>
            <td><span className="tag">{e.category}</span></td>
            <td className="num">{money(e.amount)}</td>
            <td className="actions">
              <button className="link" onClick={() => onEdit(e)}>Edit</button>
              <button className="link danger" onClick={() => onDelete(e)}>Delete</button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
