import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { SHOP } from '../config.js';
import { useCustomer } from '../customer.js';
import CustomerLogin from './CustomerLogin.jsx';
import '../features.css';

const SERVICES = ['बाइक सर्विसिंग', 'बाइक धुलाई', 'इंजन ऑयल बदलवाना', 'ब्रेक का काम', 'चेन / स्प्रोकेट', 'बैटरी / लाइट', 'क्लच / केबल', 'कुछ और'];
const EMPTY = { name: '', phone: '', bike: '', service: SERVICES[0], date: '', notes: '', website: '' };
const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const LAST = 'monu_last_booking';

function remembered() {
  try { return JSON.parse(localStorage.getItem(LAST)) || {}; } catch { return {}; }
}

export default function BookingForm() {
  const customer = useCustomer();
  const [f, setF] = useState(() => ({ ...EMPTY, ...remembered() }));
  const [st, setSt] = useState({ busy: false, done: null, err: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  useEffect(() => {
    if (customer && customer.name) setF((x) => (x.name ? x : { ...x, name: customer.name }));
  }, [customer]);

  const submit = async (e) => {
    e.preventDefault();
    setSt({ busy: true, done: null, err: '' });
    try {
      const r = await api('/bookings', { method: 'POST', body: f, as: 'customer' });
      localStorage.setItem(LAST, JSON.stringify({ name: f.name, phone: f.phone, bike: f.bike }));
      setSt({ busy: false, done: { code: r.code, name: f.name, service: f.service }, err: '' });
      setF({ ...EMPTY, name: f.name, phone: f.phone, bike: f.bike });
    } catch (x) {
      setSt({ busy: false, done: null, err: x.message });
    }
  };

  const d = st.done;
  const confirmLink = d
    ? `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(`नमस्ते, मेरी बुकिंग का कोड #${d.code} है। नाम: ${d.name}, काम: ${d.service}।`)}`
    : '';

  return (
    <section id="book" className="wrap book">
      <h2>सर्विस बुक करें</h2>
      <p>फ़ॉर्म भरिए, हम आपको कॉल करके समय पक्का कर देंगे।</p>
      <CustomerLogin />
      {d && (
        <div className="ok" role="status">
          <p>धन्यवाद! आपकी बुकिंग मिल गई है। बुकिंग कोड: <b>#{d.code}</b></p>
          <p>आपका नंबर पक्का करने के लिए नीचे के बटन से WhatsApp पर एक मैसेज भेज दीजिए (मुफ़्त)।</p>
          <a className="btn btn-yellow" href={confirmLink} target="_blank" rel="noreferrer">WhatsApp पर कन्फ़र्म करें</a>
        </div>
      )}
      <form className="book-form" onSubmit={submit}>
        <label>आपका नाम<input value={f.name} onChange={set('name')} maxLength="80" required autoComplete="name" /></label>
        <label>मोबाइल नंबर<input value={f.phone} onChange={set('phone')} inputMode="numeric" maxLength="14" required autoComplete="tel" placeholder="10 अंकों का नंबर" /></label>
        <label>बाइक का मॉडल / नंबर<input value={f.bike} onChange={set('bike')} maxLength="80" placeholder="जैसे Splendor, BR 25 ..." /></label>
        <label>कौन सा काम<select value={f.service} onChange={set('service')}>{SERVICES.map((s) => <option key={s}>{s}</option>)}</select></label>
        <label>कब आएँगे<input type="date" min={today()} value={f.date} onChange={set('date')} /></label>
        <label className="full">कुछ और बताना हो तो<textarea value={f.notes} onChange={set('notes')} maxLength="300" /></label>
        <div className="hp" aria-hidden="true"><label>Website<input tabIndex="-1" autoComplete="off" value={f.website} onChange={set('website')} /></label></div>
        {st.err && <p className="err full" role="alert">{st.err}</p>}
        <button className="btn btn-navy full" disabled={st.busy}>{st.busy ? 'भेज रहे हैं…' : 'बुकिंग भेजें'}</button>
      </form>
    </section>
  );
}
