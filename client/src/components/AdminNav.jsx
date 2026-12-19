import { NavLink } from 'react-router-dom';
import '../features.css';

export default function AdminNav() {
  return (
    <nav className="admin-nav" aria-label="Owner menu">
      <NavLink to="/admin" end>Inventory</NavLink>
      <NavLink to="/admin/bookings">Bookings</NavLink>
      <NavLink to="/admin/bills">Bills</NavLink>
      <NavLink to="/admin/reviews">Reviews</NavLink>
    </nav>
  );
}
