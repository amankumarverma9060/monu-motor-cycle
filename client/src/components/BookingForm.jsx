import { useState } from 'react';
import { api } from '../api.js';
import '../features.css';

const SERVICES = ['बाइक सर्विसिंग', 'बाइक धुलाई', 'इंजन ऑयल बदलवाना', 'ब्रेक का काम', 'चेन / स्प्रोकेट', 'बैटरी / लाइट', 'क्लच / केबल', 'कुछ और'];
const EMPTY = { name: '', phone: '', bike: '', service: SERVICES[0], date: '', notes: '', website: '' };
const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

export default function BookingForm() {
  const [f, setF] = useState(EMPTY);
  const [st, setSt] = useState({ busy: false, ok: false, err: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSt({ busy: true, ok: false, err: '' });
    try {
      await api('/bookings', { method: 'POST', body: f });
      setF(EMPTY);
      setSt({ busy: false, ok: true, err: '' });
    } catch (x) {
      setSt({ busy: false, ok: false, err: x.message });
    }
  };

  return (
    <section id="book" className="wrap book">
      <h2>सर्विस बुक करें</h2>
      <p>फ़ॉर्म भरिए, हम आपको कॉल करके समय पक्का कर देंगे।</p>
      {st.ok && <p className="ok" role="status">धन्यवाद! आपकी बुकिंग मिल गई है। हम जल्दी आपको कॉल करेंगे।</p>}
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
