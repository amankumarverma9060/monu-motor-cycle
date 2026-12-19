import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import Booking from '../models/Booking.js';
import { requireAdmin } from '../middleware/auth.js';
import { sendOwner } from '../notify.js';

const router = Router();

const limiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 5,
  message: { message: 'Bahut zyada requests. Thodi der baad try karein ya call karein.' },
});

const cleanPhone = (v) => {
  let d = String(v || '').replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  return d;
};
const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

// Public: customer booking form
router.post('/', limiter, async (req, res) => {
  const b = req.body || {};
  if (b.website) return res.status(201).json({ ok: true }); // honeypot: bots fill this field
  const phone = cleanPhone(b.phone);
  if (!/^[6-9]\d{9}$/.test(phone)) return res.status(400).json({ message: 'Sahi 10 digit mobile number daalein' });
  const name = str(b.name, 80);
  const service = str(b.service, 60);
  if (!name || !service) return res.status(400).json({ message: 'Naam aur kaam bharna zaroori hai' });
  try {
    const bk = await Booking.create({
      name, phone, service,
      bike: str(b.bike, 80), date: str(b.date, 10), notes: str(b.notes, 300),
    });
    sendOwner(
      `NAYI BOOKING\n${bk.name} (${bk.phone})\nKaam: ${bk.service}\nBike: ${bk.bike || '-'}\nTarikh: ${bk.date || '-'}` +
        (bk.notes ? `\nNote: ${bk.notes}` : '')
    ).catch(console.error);
    res.status(201).json({ ok: true });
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
    const { status } = req.body || {};
    if (!['new', 'confirmed', 'done', 'cancelled'].includes(status)) return res.status(400).json({ message: 'Invalid status' });
    const bk = await Booking.findByIdAndUpdate(req.params.id, { status }, { new: true });
    bk ? res.json(bk) : res.status(404).json({ message: 'Booking not found' });
  } catch (e) { res.status(400).json({ message: e.message }); }
});

router.delete('/:id', requireAdmin, async (req, res) => {
  try { await Booking.findByIdAndDelete(req.params.id); res.status(204).end(); }
  catch (e) { res.status(400).json({ message: e.message }); }
});

export default router;
