import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { SHOP } from '../config.js';
import AdminNav from '../components/AdminNav.jsx';
import '../features.css';

const LABEL = { new: 'New', confirmed: 'Confirmed', done: 'Done', cancelled: 'Cancelled' };
const waLink = (b) => {
  const text = `Namaste ${b.name}, ${SHOP.nameEn} se. Aapki ${b.service} ki booking${b.code ? ` #${b.code}` : ''}${b.date ? ` (${b.date})` : ''} mil gayi hai. Hum jaldi aapko confirm karenge.`;
  return `https://wa.me/91${b.phone}?text=${encodeURIComponent(text)}`;
};

export default function AdminBookings() {
  const [rows, setRows] = useState([]);
  const [filter, setFilter] = useState('open');
  const [error, setError] = useState('');

  const load = () => api('/bookings').then(setRows).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const patch = async (b, body) => {
    try { const u = await api(`/bookings/${b._id}`, { method: 'PATCH', body }); setRows((r) => r.map((x) => (x._id === u._id ? u : x))); }
    catch (e) { setError(e.message); }
  };
  const remove = async (b) => {
    if (!window.confirm(`${b.name} ki booking delete karein?`)) return;
    try { await api(`/bookings/${b._id}`, { method: 'DELETE' }); load(); } catch (e) { setError(e.message); }
  };

  const shown = useMemo(
    () => rows.filter((r) => (filter === 'all' ? true : filter === 'open' ? ['new', 'confirmed'].includes(r.status) : r.status === filter)),
    [rows, filter]
  );
  const fresh = rows.filter((r) => r.status === 'new').length;

  return (
    <main className="admin wrap">
      <header className="admin-head">
        <h1>Bookings{fresh ? ` (${fresh} new)` : ''}</h1>
        <div><Link to="/">Website</Link></div>
      </header>
      <AdminNav />
      {error && <p className="err" role="alert">{error}</p>}
      <p>Customer jab WhatsApp par booking code bheje, to us booking par <b>Number verified</b> tick kar do.</p>

      <section className="filters">
        <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter">
          <option value="open">Open (new + confirmed)</option>
          <option value="all">All</option>
          <option value="done">Done</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </section>

      <div className="table-wrap">
        <table>
          <thead><tr><th>Code</th><th>Date booked</th><th>Customer</th><th>Service</th><th>Bike</th><th>Visit date</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {shown.map((b) => (
              <tr key={b._id} className={b.status === 'new' ? 'row-low' : ''}>
                <td data-l="Code">{b.code ? `#${b.code}` : '—'}<br /><span className={`tag ${b.verified ? 'ok' : ''}`}>{b.verified ? 'Verified' : 'Not verified'}</span></td>
                <td data-l="Booked">{new Date(b.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</td>
                <td data-l="Customer">{b.name}<br /><a href={`tel:+91${b.phone}`}>{b.phone}</a>{b.email ? <><br /><small>{b.email}</small></> : null}</td>
                <td data-l="Service">{b.service}{b.notes ? <><br /><small>{b.notes}</small></> : null}</td>
                <td data-l="Bike">{b.bike || '—'}</td>
                <td data-l="Visit">{b.date || '—'}</td>
                <td data-l="Status"><span className={`tag ${b.status === 'done' ? 'ok' : b.status === 'cancelled' ? '' : 'bad'}`}>{LABEL[b.status]}</span></td>
                <td className="acts">
                  <a href={waLink(b)} target="_blank" rel="noreferrer">WhatsApp</a>
                  <button className="link" onClick={() => patch(b, { verified: !b.verified })}>{b.verified ? 'Unverify' : 'Number verified'}</button>
                  {b.status === 'new' && <button className="link" onClick={() => patch(b, { status: 'confirmed' })}>Confirm</button>}
                  {['new', 'confirmed'].includes(b.status) && <button className="link" onClick={() => patch(b, { status: 'done' })}>Done</button>}
                  {['new', 'confirmed'].includes(b.status) && <button className="link danger" onClick={() => patch(b, { status: 'cancelled' })}>Cancel</button>}
                  <button className="link danger" onClick={() => remove(b)}>Delete</button>
                </td>
              </tr>
            ))}
            {!shown.length && <tr><td colSpan="8" className="empty">Koi booking nahi.</td></tr>}
          </tbody>
        </table>
      </div>
    </main>
  );
}
