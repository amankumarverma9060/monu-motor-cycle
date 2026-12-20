import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import Booking from '../models/Booking.js';
import Customer from '../models/Customer.js';
import { requireAdmin, optionalCustomer } from '../middleware/auth.js';
import { sendOwner } from '../notify.js';

const router = Router();

const limiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 5,
  skipFailedRequests: true,
  message: { message: 'Bahut zyada requests. Thodi der baad try karein ya call karein.' },
});

const cleanPhone = (v) => {
  let d = String(v || '').replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  return d;
};
const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

// Public: customer booking form (works with or without Google login)
router.post('/', limiter, optionalCustomer, async (req, res) => {
  const b = req.body || {};
  if (b.website) return res.status(201).json({ ok: true, code: '0000' }); // honeypot: bots fill this field
  const phone = cleanPhone(b.phone);
  if (!/^[6-9]\d{9}$/.test(phone)) return res.status(400).json({ message: 'Sahi 10 digit mobile number daalein' });
  const name = str(b.name, 80);
  const service = str(b.service, 60);
  if (!name || !service) return res.status(400).json({ message: 'Naam aur kaam bharna zaroori hai' });
  try {
    const cu = req.customer ? await Customer.findById(req.customer.cid).select('email') : null;
    const code = String(Math.floor(1000 + Math.random() * 9000));
    const bk = await Booking.create({
      name, phone, service, code,
      bike: str(b.bike, 80), date: str(b.date, 10), notes: str(b.notes, 300),
      customer: cu ? cu._id : undefined, email: cu ? cu.email : '',
    });
    sendOwner(
      `NAYI BOOKING #${bk.code}\n${bk.name} (${bk.phone})\nKaam: ${bk.service}\nBike: ${bk.bike || '-'}\nTarikh: ${bk.date || '-'}` +
        (bk.notes ? `\nNote: ${bk.notes}` : '') + (cu ? '\n(Google login)' : '')
    ).catch(console.error);
    res.status(201).json({ ok: true, code: bk.code });
  } catch {
    res.status(400).json({ message: 'Booking save nahi hui, dobara try karein' });
  }
});

// Owner only
router.get('/', requireAdmin, async (_req, res) => {
  try { res.json(await Booking.find().sort({ createdAt: -1 }).limit(200)); }
  catch (e) { res.status(500).json({ message: e.message }); }
});

router.patch('/:id', requireAdmin, async (req, res) => {
  try {
    const { status, verified } = req.body || {};
    const set = {};
    if (status !== undefined) {
      if (!['new', 'confirmed', 'done', 'cancelled'].includes(status)) return res.status(400).json({ message: 'Invalid status' });
      set.status = status;
    }
    if (verified !== undefined) set.verified = !!verified;
    if (!Object.keys(set).length) return res.status(400).json({ message: 'Kuch badalne ko nahi mila' });
    const bk = await Booking.findByIdAndUpdate(req.params.id, set, { new: true });
    bk ? res.json(bk) : res.status(404).json({ message: 'Booking not found' });
  } catch (e) { res.status(400).json({ message: e.message }); }
});

router.delete('/:id', requireAdmin, async (req, res) => {
  try { await Booking.findByIdAndDelete(req.params.id); res.status(204).end(); }
  catch (e) { res.status(400).json({ message: e.message }); }
});

export default router;
