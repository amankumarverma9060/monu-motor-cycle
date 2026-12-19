import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import AdminNav from '../components/AdminNav.jsx';
import { Stars } from '../components/ReviewsSection.jsx';
import '../features.css';
import '../reviews.css';

const LABEL = { pending: 'Pending', approved: 'Showing', hidden: 'Hidden' };

export default function AdminReviews() {
  const [rows, setRows] = useState([]);
  const [filter, setFilter] = useState('pending');
  const [error, setError] = useState('');

  const load = () => api('/reviews/all').then(setRows).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const setStatus = async (r, status) => {
    try { const u = await api(`/reviews/${r._id}`, { method: 'PATCH', body: { status } }); setRows((x) => x.map((y) => (y._id === u._id ? u : y))); }
    catch (e) { setError(e.message); }
  };
  const remove = async (r) => {
    if (!window.confirm('Ye review delete karein?')) return;
    try { await api(`/reviews/${r._id}`, { method: 'DELETE' }); load(); } catch (e) { setError(e.message); }
  };

  const shown = useMemo(() => rows.filter((r) => filter === 'all' || r.status === filter), [rows, filter]);
  const pending = rows.filter((r) => r.status === 'pending').length;

  return (
    <main className="admin wrap">
      <header className="admin-head">
        <h1>Reviews{pending ? ` (${pending} pending)` : ''}</h1>
        <div><Link to="/">Website</Link></div>
      </header>
      <AdminNav />
      {error && <p className="err" role="alert">{error}</p>}

      <section className="filters">
        <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter">
          <option value="pending">Pending (approve karna baaki)</option>
          <option value="approved">Site par dikh rahe</option>
          <option value="hidden">Hidden</option>
          <option value="all">All</option>
        </select>
      </section>

      <div className="table-wrap">
        <table>
          <thead><tr><th>Date</th><th>Customer</th><th>Rating</th><th>Review</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r._id} className={r.status === 'pending' ? 'row-low' : ''}>
                <td data-l="Date">{new Date(r.createdAt).toLocaleDateString('en-IN')}</td>
                <td data-l="Customer">{r.name}</td>
                <td data-l="Rating"><Stars value={r.rating} /></td>
                <td data-l="Review">{r.comment || '—'}</td>
                <td data-l="Status"><span className={`tag ${r.status === 'approved' ? 'ok' : r.status === 'pending' ? 'bad' : ''}`}>{LABEL[r.status]}</span></td>
                <td className="acts">
                  {r.status !== 'approved' && <button className="link" onClick={() => setStatus(r, 'approved')}>Approve</button>}
                  {r.status !== 'hidden' && <button className="link danger" onClick={() => setStatus(r, 'hidden')}>Hide</button>}
                  <button className="link danger" onClick={() => remove(r)}>Delete</button>
                </td>
              </tr>
            ))}
            {!shown.length && <tr><td colSpan="6" className="empty">Koi review nahi.</td></tr>}
          </tbody>
        </table>
      </div>
    </main>
  );
}
