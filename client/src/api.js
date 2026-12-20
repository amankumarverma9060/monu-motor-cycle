import { getCustomerToken, setCustomer } from './customer.js';

const TOKEN_KEY = 'monu_admin_token';
const API_BASE = (import.meta.env.VITE_API_URL || 'https://monu-motor-cycle.onrender.com').replace(/\/$/, '');

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t) => (t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY));

// as: 'admin' (owner panel, default) or 'customer' (Google-login customer)
export async function api(path, { method = 'GET', body, as = 'admin' } = {}) {
  const token = as === 'customer' ? getCustomerToken() : getToken();
  let res;
  try {
    res = await fetch(`${API_BASE}/api${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Cannot reach server. Wait 1 minute and try again.');
  }
  if (res.status === 401) {
    if (as === 'customer') { if (token) setCustomer(null); }
    else if (path !== '/auth/login') { setToken(null); window.location.assign('/admin'); }
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `Server error ${res.status}`);
  return data;
}
