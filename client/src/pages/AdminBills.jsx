import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { SHOP } from '../config.js';
import AdminNav from '../components/AdminNav.jsx';
import '../features.css';

const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
const lineTotal = (l) => (Number(l.qty) || 0) * (Number(l.price) || 0);
const fmtDate = (d) => new Date(d).toLocaleDateString('en-IN');
const EMPTY = { customer: '', phone: '', bike: '', payment: 'cash' };

function billText(b) {
  const rows = b.items.map((i) => `${i.name} x${i.qty} = ${money(i.qty * i.price)}`).join('\n');
  return `*${SHOP.nameEn}*\nBill No: ${b.billNo}   Date: ${fmtDate(b.createdAt)}\nCustomer: ${b.customer}${b.bike ? `\nBike: ${b.bike}` : ''}\n------\n${rows}\n------\n*Total: ${money(b.total)}*\nDhanyavad! Phir aaiyega.`;
}
function waLink(b) {
  const d = String(b.phone || '').replace(/\D/g, '');
  return `https://wa.me/${d.length === 10 ? `91${d}` : d}?text=${encodeURIComponent(billText(b))}`;
}

function BillView({ bill, onClose }) {
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label={`Bill ${bill.billNo}`} onClick={onClose}>
      <div className="panel bill-sheet" onClick={(e) => e.stopPropagation()}>
        <h2>{SHOP.nameEn}</h2>
        <p className="bill-meta">{SHOP.address}<br />Phone: {SHOP.phone}</p>
        <p><b>Bill #{bill.billNo}</b> · {fmtDate(bill.createdAt)}{bill.status === 'void' && <b className="err"> · CANCELLED</b>}</p>
        <p>Customer: {bill.customer}{bill.phone ? ` (${bill.phone})` : ''}{bill.bike ? <><br />Bike: {bill.bike}</> : null}</p>
        <table>
          <thead><tr><th>Item</th><th>Qty</th><th>Rate</th><th>Amount</th></tr></thead>
          <tbody>
            {bill.items.map((i, k) => (
              <tr key={k}><td>{i.name}</td><td>{i.qty}</td><td>{money(i.price)}</td><td>{money(i.qty * i.price)}</td></tr>
            ))}
          </tbody>
          <tfoot><tr><th colSpan="3">Total</th><th>{money(bill.total)}</th></tr></tfoot>
        </table>
        <p className="bill-meta">Payment: {bill.payment}</p>
        <div className="row no-print">
          <button className="btn btn-outline" onClick={onClose}>Close</button>
          <a className="btn btn-yellow" href={waLink(bill)} target="_blank" rel="noreferrer">WhatsApp</a>
          <button className="btn btn-navy" onClick={() => window.print()}>Print</button>
        </div>
      </div>
    </div>
  );
}

export default function AdminBills() {
  const [parts, setParts] = useState([]);
  const [bills, setBills] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [lines, setLines] = useState([]);
  const [pick, setPick] = useState('');
  const [labour, setLabour] = useState({ name: '', price: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [view, setView] = useState(null);

  const load = () =>
    Promise.all([api('/parts'), api('/bills')])
      .then(([p, b]) => { setParts(p); setBills(b); })
      .catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const total = useMemo(() => lines.reduce((s, l) => s + lineTotal(l), 0), [lines]);

  const addPart = () => {
    const p = parts.find((x) => x._id === pick);
    if (!p || lines.some((l) => l.part === p._id)) return;
    setLines([...lines, { kind: 'part', part: p._id, name: p.name, qty: 1, price: p.price || 0, max: p.stock }]);
    setPick('');
  };
  const addLabour = () => {
    if (!labour.name.trim()) return;
    setLines([...lines, { kind: 'labour', name: labour.name.trim(), qty: 1, price: Number(labour.price) || 0 }]);
    setLabour({ name: '', price: '' });
  };
  const upd = (i, k, v) => setLines(lines.map((l, j) => (j === i ? { ...l, [k]: v } : l)));
  const del = (i) => setLines(lines.filter((_, j) => j !== i));

  const save = async () => {
    setError('');
    if (!lines.length) return setError('Kam se kam ek line jodein');
    setBusy(true);
    try {
      const body = { ...form, items: lines.map(({ kind, part, name, qty, price }) => ({ kind, part, name, qty: Number(qty), price: Number(price) })) };
      const bill = await api('/bills', { method: 'POST', body });
      setLines([]); setForm(EMPTY);
      await load();
      setView(bill);
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };

  const voidBill = async (b) => {
    if (!window.confirm(`Bill #${b.billNo} cancel karein? Parts ka stock wapas jud jayega.`)) return;
    try { await api(`/bills/${b._id}/void`, { method: 'POST' }); load(); } catch (e) { setError(e.message); }
  };

  return (
    <main className="admin wrap">
      <header className="admin-head">
        <h1>Bills</h1>
        <div><Link to="/">Website</Link></div>
      </header>
      <AdminNav />
      {error && <p className="err" role="alert">{error}</p>}

      <section className="panel bill-form">
        <h2>Naya bill</h2>
        <div className="grid3">
          <label>Customer<input value={form.customer} onChange={(e) => setForm({ ...form, customer: e.target.value })} placeholder="Naam" /></label>
          <label>Phone<input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} inputMode="numeric" placeholder="10 digit" /></label>
          <label>Bike no.<input value={form.bike} onChange={(e) => setForm({ ...form, bike: e.target.value })} placeholder="BR 25 ..." /></label>
        </div>

        <div className="add-row">
          <select value={pick} onChange={(e) => setPick(e.target.value)} aria-label="Part chuno">
            <option value="">Part chuno (stock se kam hoga)…</option>
            {parts.filter((p) => p.stock > 0).map((p) => <option key={p._id} value={p._id}>{p.name} — stock {p.stock}{p.price ? ` — ₹${p.price}` : ''}</option>)}
          </select>
          <button type="button" className="btn btn-outline" onClick={addPart}>Part jodein</button>
        </div>
        <div className="add-row">
          <input value={labour.name} onChange={(e) => setLabour({ ...labour, name: e.target.value })} placeholder="Kaam / mazdoori (jaise Service, Dhulai)" aria-label="Kaam" />
          <input type="number" min="0" value={labour.price} onChange={(e) => setLabour({ ...labour, price: e.target.value })} placeholder="₹" aria-label="Kaam ka rate" className="narrow" />
          <button type="button" className="btn btn-outline" onClick={addLabour}>Kaam jodein</button>
        </div>

        {lines.length > 0 && (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Item</th><th>Qty</th><th>Rate ₹</th><th>Amount</th><th></th></tr></thead>
              <tbody>
                {lines.map((l, i) => (
                  <tr key={i}>
                    <td data-l="Item">{l.name}{l.kind === 'part' && <small> (stock {l.max})</small>}</td>
                    <td data-l="Qty"><input className="narrow" type="number" min="1" max={l.kind === 'part' ? l.max : undefined} value={l.qty} onChange={(e) => upd(i, 'qty', e.target.value)} aria-label="Qty" /></td>
                    <td data-l="Rate"><input className="narrow" type="number" min="0" value={l.price} onChange={(e) => upd(i, 'price', e.target.value)} aria-label="Rate" /></td>
                    <td data-l="Amount">{money(lineTotal(l))}</td>
                    <td><button className="link danger" onClick={() => del(i)}>Hatao</button></td>
                  </tr>
                ))}
              </tbody>
              <tfoot><tr><th colSpan="3">Total</th><th colSpan="2">{money(total)}</th></tr></tfoot>
            </table>
          </div>
        )}

        <div className="add-row">
          <label className="inline">Payment
            <select value={form.payment} onChange={(e) => setForm({ ...form, payment: e.target.value })}>
              <option value="cash">Cash</option><option value="upi">UPI</option><option value="pending">Baaki (pending)</option>
            </select>
          </label>
          <button type="button" className="btn btn-navy" disabled={busy} onClick={save}>{busy ? 'Saving…' : `Bill banao ${lines.length ? money(total) : ''}`}</button>
        </div>
      </section>

      <h2 className="bills-title">Purane bills</h2>
      <div className="table-wrap">
        <table>
          <thead><tr><th>#</th><th>Date</th><th>Customer</th><th>Total</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {bills.map((b) => (
              <tr key={b._id}>
                <td data-l="Bill">{b.billNo}</td>
                <td data-l="Date">{fmtDate(b.createdAt)}</td>
                <td data-l="Customer">{b.customer}{b.bike ? ` · ${b.bike}` : ''}</td>
                <td data-l="Total">{money(b.total)}</td>
                <td data-l="Status"><span className={`tag ${b.status === 'void' ? 'bad' : 'ok'}`}>{b.status === 'void' ? 'Cancelled' : b.payment}</span></td>
                <td className="acts">
                  <button className="link" onClick={() => setView(b)}>Dekho</button>
                  {b.status !== 'void' && <button className="link danger" onClick={() => voidBill(b)}>Cancel</button>}
                </td>
              </tr>
            ))}
            {!bills.length && <tr><td colSpan="6" className="empty">Abhi koi bill nahi.</td></tr>}
          </tbody>
        </table>
      </div>

      {view && <BillView bill={view} onClose={() => setView(null)} />}
    </main>
  );
}
