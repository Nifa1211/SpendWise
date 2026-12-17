const money = (n) => n.toLocaleString(undefined, { style: 'currency', currency: 'USD' });

export default function Summary({ summary }) {
  const max = Math.max(...summary.byCategory.map((r) => r.total), 1);
  return (
    <section className="card">
      <h2>Summary</h2>
      <p className="big">{money(summary.total)}</p>
      {summary.byCategory.length === 0 && <p className="muted">Nothing to summarise yet.</p>}
      {summary.byCategory.map((r) => (
        <div key={r.category} className="bar-row">
          <div className="bar-label"><span>{r.category} ({r.count})</span><span>{money(r.total)}</span></div>
          <div className="bar"><div style={{ width: `${(r.total / max) * 100}%` }} /></div>
        </div>
      ))}
    </section>
  );
}
