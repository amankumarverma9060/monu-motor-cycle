import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Admin from './pages/Admin.jsx';
import AdminBookings from './pages/AdminBookings.jsx';
import AdminBills from './pages/AdminBills.jsx';
import AdminReviews from './pages/AdminReviews.jsx';
import PrivacyPage from './pages/PrivacyPage.jsx';
import RequireLogin from './components/RequireLogin.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/privacy" element={<PrivacyPage />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="/admin/bookings" element={<RequireLogin><AdminBookings /></RequireLogin>} />
      <Route path="/admin/bills" element={<RequireLogin><AdminBills /></RequireLogin>} />
      <Route path="/admin/reviews" element={<RequireLogin><AdminReviews /></RequireLogin>} />
      <Route path="*" element={<Home />} />
    </Routes>
  );
}
