import { useEffect, useState } from 'react';

const TOKEN = 'monu_customer_token';
const PROFILE = 'monu_customer';

export const getCustomerToken = () => localStorage.getItem(TOKEN);
export const getCustomer = () => {
  try { return JSON.parse(localStorage.getItem(PROFILE)); } catch { return null; }
};

export function setCustomer(token, profile) {
  if (token) {
    localStorage.setItem(TOKEN, token);
    localStorage.setItem(PROFILE, JSON.stringify(profile));
  } else {
    localStorage.removeItem(TOKEN);
    localStorage.removeItem(PROFILE);
  }
  window.dispatchEvent(new Event('customer-change'));
}

export function useCustomer() {
  const [c, setC] = useState(getCustomer);
  useEffect(() => {
    const h = () => setC(getCustomer());
    window.addEventListener('customer-change', h);
    return () => window.removeEventListener('customer-change', h);
  }, []);
  return c;
}
