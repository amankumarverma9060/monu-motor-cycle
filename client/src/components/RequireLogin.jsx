import { Navigate } from 'react-router-dom';
import { getToken } from '../api.js';

export default function RequireLogin({ children }) {
  return getToken() ? children : <Navigate to="/admin" replace />;
}
