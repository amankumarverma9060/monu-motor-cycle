import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, getToken, setToken } from '../api.js';
import PartForm from '../components/PartForm.jsx';
import AdminNav from '../components/AdminNav.jsx';

const CATS = ['High Turnover', 'Medium Turnover', 'Low Turnover'];
const needed = (p) => p.reorderQty;
const message = (p) =>
  `Garage Reorder Alert: ${p.name} stock low (${p.stock} left). Please send ${needed(p)} units.`;
const wa = (text, number = '') => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;

function Login({ onDone }) {
  const [f, setF] = useState({ username: '', password: '' });
  const [err, setErr] = useState('');
  const submit = async (e) => {
    e.preventDefault(); setErr('');
    try { const { token } = await api('/auth/login', { method: 'POST', body: f }); setToken(token); onDone(); }
    catch (x) { setErr(x.message); }
  };
  return (
    <main className="login">
      <form onSubmit={submit} className="panel">
        <h1>Owner login</h1>
        <label>Username<input value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} autoComplete="username" required /></label>
        <label>Password<input type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete="current-password" required /></label>
        {err && <p className="err" role="alert">{err}</p>}
        <button className="btn btn-navy">Login</button>
        <Link to="/">← Back to website</Link>
      </form>
    </main>
  );
}

export default function Admin() {
  const [authed, setAuthed] = useState(!!getToken());
  const [parts, setParts] = useState([]);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');
  const [onlyLow, setOnlyLow] = useState(false);
  const [editing, setEditing] = useState(null); // part | {} for new | null
  const [supplier, setSupplier] = useState(localStorage.getItem('supplier_wa') || '');
  const [error, setError] = useState('');

  const load = () => api('/parts').then(setParts).catch((e) => setError(e.message));
  useEffect(() => { if (authed) load(); }, [authed]);
  useEffect(() => localStorage.setItem('supplier_wa', supplier), [supplier]);

  const low = useMemo(() => parts.filter((p) => p.status === 'REORDER NOW'), [parts]);
  const shown = useMemo(
    () => parts.filter((p) =>
      (cat === 'All' || p.category === cat) &&
      (!onlyLow || p.status === 'REORDER NOW') &&
      p.name.toLowerCase().includes(q.toLowerCase())),
    [parts, q, cat, onlyLow]
  );

  const num = supplier.replace(/\D/g, '');
  const bulk = low.length ? `Garage Reorder Alert:\n${low.map((p) => `- ${p.name}: ${p.stock} left, send ${needed(p)}`).join('\n')}` : '';

  const adjust = async (p, delta) => {
    try { const u = await api(`/parts/${p._id}/stock`, { method: 'PATCH', body: { delta } }); setParts((ps) => ps.map((x) => (x._id === u._id ? u : x))); }
    catch (e) { setError(e.message); }
  };
  const save = async (data) => {
    if (data._id) await api(`/parts/${data._id}`, { method: 'PUT', body: data });
    else await api('/parts', { method: 'POST', body: data });
    setEditing(null); load();
  };
  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.name}"?`)) return;
    await api(`/parts/${p._id}`, { method: 'DELETE' }); load();
  };

  if (!authed) return <Login onDone={() => setAuthed(true)} />;

  return (
    <main className="admin wrap">
      <header className="admin-head">
        <h1>Owner panel</h1>
        <div>
          <Link to="/">Website</Link>
          <button className="link" onClick={() => { setToken(null); setAuthed(false); }}>Logout</button>
        </div>
      </header>
      <AdminNav />

      {error && <p className="err" role="alert">{error}</p>}

      <section className={`alert ${low.length ? 'alert-on' : ''}`}>
        <div>
          <strong>{low.length ? `${low.length} part(s) need reorder` : 'All parts are in stock'}</strong>
          <label className="inline">Supplier WhatsApp
            <input value={supplier} onChange={(e) => setSupplier(e.target.value)} placeholder="91XXXXXXXXXX" inputMode="numeric" />
          </label>
        </div>
        {low.length > 0 && <a className="btn btn-yellow" href={wa(bulk, num)} target="_blank" rel="noreferrer">Send full reorder list</a>}
      </section>

      <section className="filters">
        <input placeholder="Search part…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search part" />
        <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Category">
          <option>All</option>{CATS.map((c) => <option key={c}>{c}</option>)}
        </select>
        <label className="inline"><input type="checkbox" checked={onlyLow} onChange={(e) => setOnlyLow(e.target.checked)} /> Only low stock</label>
        <button className="btn btn-navy" onClick={() => setEditing({})}>Add part</button>
      </section>

      <div className="table-wrap">
        <table>
          <thead><tr><th>Part</th><th>Category</th><th>Stock</th><th>Reorder at</th><th>Status</th><th>Order qty</th><th>Price</th><th></th></tr></thead>
          <tbody>
            {shown.map((p) => (
              <tr key={p._id} className={p.status === 'REORDER NOW' ? 'row-low' : ''}>
                <td data-l="Part">{p.name}</td>
                <td data-l="Category">{p.category}</td>
                <td data-l="Stock" className="stock">
                  <button aria-label={`Decrease ${p.name}`} onClick={() => adjust(p, -1)}>−</button>
                  <b>{p.stock}</b>
                  <button aria-label={`Increase ${p.name}`} onClick={() => adjust(p, 1)}>+</button>
                </td>
                <td data-l="Reorder at">{p.reorderLevel}</td>
                <td data-l="Status"><span className={`tag ${p.status === 'OK' ? 'ok' : 'bad'}`}>{p.status}</span></td>
                <td data-l="Order qty">{p.status === 'OK' ? '—' : needed(p)}</td>
                <td data-l="Price">{p.price ? `₹${p.price}` : '—'}</td>
                <td className="acts">
                  {p.status !== 'OK' && <a href={wa(message(p), num)} target="_blank" rel="noreferrer">WhatsApp</a>}
                  <button className="link" onClick={() => setEditing(p)}>Edit</button>
                  <button className="link danger" onClick={() => remove(p)}>Delete</button>
                </td>
              </tr>
            ))}
            {!shown.length && <tr><td colSpan="8" className="empty">No parts match. Clear the filters or add a new part.</td></tr>}
          </tbody>
        </table>
      </div>

      {editing && <PartForm part={editing} categories={CATS} onSave={save} onClose={() => setEditing(null)} />}
    </main>
  );
}
