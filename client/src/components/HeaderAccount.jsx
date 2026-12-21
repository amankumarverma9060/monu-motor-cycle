import { setCustomer, useCustomer } from '../customer.js';
import '../account.css';

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

export default function HeaderAccount() {
  const c = useCustomer();
  if (!CLIENT_ID) return null; // Google login is off until VITE_GOOGLE_CLIENT_ID is set

  if (!c) return <a className="acct-login" href="#book">लॉगिन</a>;

  const first = (c.name || c.email || '?').split(' ')[0];
  const close = (e) => { const d = e.currentTarget.closest('details'); if (d) d.open = false; };
  const showBookings = (e) => { close(e); setTimeout(() => window.dispatchEvent(new Event('show-bookings')), 400); };
  const logout = (e) => {
    close(e);
    if (window.google && window.google.accounts) window.google.accounts.id.disableAutoSelect();
    setCustomer(null);
  };

  return (
    <details className="acct">
      <summary aria-label={`मेरा अकाउंट: ${c.name}`}>
        {c.picture
          ? <img src={c.picture} alt="" referrerPolicy="no-referrer" width="34" height="34" />
          : <span className="acct-dot" aria-hidden="true">{first.charAt(0).toUpperCase()}</span>}
        <span className="acct-name">{first}</span>
      </summary>
      <div className="acct-menu">
        <p><b>{c.name}</b><small>{c.email}</small></p>
        <a href="#book" onClick={showBookings}>मेरी बुकिंग</a>
        <button className="link danger" onClick={logout}>लॉगआउट</button>
      </div>
    </details>
  );
}
