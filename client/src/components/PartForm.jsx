import { useState } from 'react';

export default function PartForm({ part, categories, onSave, onClose }) {
  const [f, setF] = useState({ name: '', category: categories[0], stock: 0, reorderLevel: 5, reorderQty: 20, price: 0, ...part });
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setErr('');
    try { await onSave(f); } catch (x) { setErr(x.message); }
  };
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label="Part form" onClick={onClose}>
      <form className="panel" onSubmit={submit} onClick={(e) => e.stopPropagation()}>
        <h2>{part._id ? 'Edit part' : 'Add part'}</h2>
        <label>Part name<input value={f.name} onChange={set('name')} required /></label>
        <label>Category<select value={f.category} onChange={set('category')}>{categories.map((c) => <option key={c}>{c}</option>)}</select></label>
        <div className="grid3">
          <label>Stock<input type="number" min="0" value={f.stock} onChange={set('stock')} required /></label>
          <label>Reorder at<input type="number" min="0" value={f.reorderLevel} onChange={set('reorderLevel')} required /></label>
          <label>Order qty<input type="number" min="1" value={f.reorderQty} onChange={set('reorderQty')} required /></label>
        </div>
        <label>Selling price (₹ per piece)<input type="number" min="0" value={f.price} onChange={set('price')} /></label>
        {err && <p className="err" role="alert">{err}</p>}
        <div className="row">
          <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-navy">Save part</button>
        </div>
      </form>
    </div>
  );
}
