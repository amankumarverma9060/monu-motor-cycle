import { Router } from 'express';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { OAuth2Client } from 'google-auth-library';
import Customer from '../models/Customer.js';
import Booking from '../models/Booking.js';
import { requireCustomer } from '../middleware/auth.js';

const router = Router();
const google = new OAuth2Client();

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  skipFailedRequests: true,
  message: { message: 'Bahut zyada login try. Thodi der baad dobara karein.' },
});

// Customer signs in with Google. We verify the Google token on the server; nothing is trusted from the browser.
router.post('/google', limiter, async (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) return res.status(503).json({ message: 'Google login abhi chalu nahi hai' });
  const credential = typeof req.body?.credential === 'string' ? req.body.credential : '';
  if (!credential) return res.status(400).json({ message: 'Google login adhura raha, dobara try karein' });
  try {
    const ticket = await google.verifyIdToken({ idToken: credential, audience: clientId });
    const p = ticket.getPayload();
    if (!p || !p.sub) throw new Error('bad payload');
    const c = await Customer.findOneAndUpdate(
      { googleId: p.sub },
      { $set: { email: p.email || '', name: p.name || p.email || 'Customer', picture: p.picture || '', lastLogin: new Date() } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    const token = jwt.sign({ role: 'customer', cid: String(c._id) }, process.env.JWT_SECRET, { expiresIn: '30d' });
    res.json({ token, customer: { name: c.name, email: c.email, picture: c.picture } });
  } catch {
    res.status(401).json({ message: 'Google login verify nahi hua, dobara try karein' });
  }
});

router.get('/me/bookings', requireCustomer, async (req, res) => {
  try {
    const list = await Booking.find({ customer: req.customer.cid })
      .sort({ createdAt: -1 }).limit(50).select('service bike date status code createdAt');
    res.json(list);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// Customer deletes their own account; bookings stay for the shop's records but are unlinked from the person.
router.delete('/me', requireCustomer, async (req, res) => {
  try {
    await Booking.updateMany({ customer: req.customer.cid }, { $unset: { customer: 1 }, $set: { email: '' } });
    await Customer.findByIdAndDelete(req.customer.cid);
    res.status(204).end();
  } catch (e) { res.status(400).json({ message: e.message }); }
});

export default router;
