import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { getCustomerToken, setCustomer, useCustomer } from '../customer.js';
import '../features.css';
import '../customer.css';

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const STATUS = { new: 'नई', confirmed: 'पक्की', done: 'पूरी', cancelled: 'रद्द' };

function loadGsi() {
  return new Promise((resolve, reject) => {
    if (window.google && window.google.accounts && window.google.accounts.id) return resolve();
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.onload = resolve;
    s.onerror = reject;
    document.head.appendChild(s);
  });
}

export default function CustomerLogin() {
  const customer = useCustomer();
  const btn = useRef(null);
  const [err, setErr] = useState('');
  const [list, setList] = useState(null);

  const loadBookings = async () => {
    try { setList(await api('/customers/me/bookings', { as: 'customer' })); } catch (e) { setErr(e.message); }
  };

  useEffect(() => {
    if (customer || !CLIENT_ID) return undefined;
    let dead = false;
    loadGsi().then(() => {
      if (dead || !btn.current) return;
      window.google.accounts.id.initialize({
        client_id: CLIENT_ID,
        callback: async ({ credential }) => {
          setErr('');
          try {
            const r = await api('/customers/google', { method: 'POST', body: { credential }, as: 'customer' });
            setCustomer(r.token, r.customer);
          } catch (e) { setErr(e.message); }
        },
      });
      window.google.accounts.id.renderButton(btn.current, { theme: 'outline', size: 'large', text: 'signin_with', locale: 'hi' });
    }).catch(() => setErr('Google login load nahi hua. Internet check karein.'));
    return () => { dead = true; };
  }, [customer]);

  // Header menu "मेरी बुकिंग" asks this section to open the list.
  useEffect(() => {
    const h = () => { if (getCustomerToken()) loadBookings(); };
    window.addEventListener('show-bookings', h);
    return () => window.removeEventListener('show-bookings', h);
  }, []);

  if (!CLIENT_ID) return null; // Google login is off until VITE_GOOGLE_CLIENT_ID is set

  const toggleBookings = () => (list ? setList(null) : loadBookings());
  const logout = () => {
    if (window.google && window.google.accounts) window.google.accounts.id.disableAutoSelect();
    setCustomer(null); setList(null);
  };
  const removeAccount = async () => {
    if (!window.confirm('Aapka login account delete ho jayega. Pichli bookings dukaan ke record mein rahengi. Delete karein?')) return;
    try { await api('/customers/me', { method: 'DELETE', as: 'customer' }); logout(); } catch (e) { setErr(e.message); }
  };

  if (customer) {
    return (
      <div className="cust">
        {customer.picture && <img src={customer.picture} alt="" referrerPolicy="no-referrer" />}
        <div><p>नमस्ते, <b>{customer.name}</b></p><small>{customer.email}</small></div>
        <button className="link" onClick={toggleBookings}>{list ? 'बुकिंग छिपाएँ' : 'मेरी बुकिंग'}</button>
        <button className="link" onClick={logout}>लॉगआउट</button>
        <button className="link danger" onClick={removeAccount}>अकाउंट हटाएँ</button>
        {err && <p className="err" role="alert">{err}</p>}
        {list && (
          <ul className="my-bookings">
            {list.map((b) => (
              <li key={b._id}>#{b.code} · {b.service} · {STATUS[b.status]}{b.date ? ` · ${b.date}` : ''}</li>
            ))}
            {!list.length && <li>अभी कोई बुकिंग नहीं।</li>}
          </ul>
        )}
      </div>
    );
  }

  return (
    <div className="cust">
      <div ref={btn} />
      <small>ज़रूरी नहीं। लॉगिन करने पर नाम भर जाएगा और आप अपनी बुकिंग देख सकेंगे। लॉगिन करके आप हमारी <Link to="/privacy">प्राइवेसी नीति</Link> मानते हैं।</small>
      {err && <p className="err" role="alert">{err}</p>}
    </div>
  );
}
