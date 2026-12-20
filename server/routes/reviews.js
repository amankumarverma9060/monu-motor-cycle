import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import Review from '../models/Review.js';
import { requireAdmin, optionalCustomer } from '../middleware/auth.js';
import { sendOwner } from '../notify.js';

const router = Router();

const limiter = rateLimit({
  windowMs: 30 * 60 * 1000,
  max: 3,
  skipFailedRequests: true, // typos / validation errors don't use up the allowance
  message: { message: 'Aap bahut jaldi review bhej rahe hain. Thodi der baad try karein.' },
});
const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

// Public: only approved reviews + average
router.get('/', async (_req, res) => {
  try {
    const [reviews, agg] = await Promise.all([
      Review.find({ status: 'approved' }).sort({ createdAt: -1 }).limit(30).select('name rating comment verified createdAt'),
      Review.aggregate([
        { $match: { status: 'approved' } },
        { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
      ]),
    ]);
    const s = agg[0];
    res.json({ summary: { avg: s ? Math.round(s.avg * 10) / 10 : 0, count: s ? s.count : 0 }, reviews });
  } catch {
    res.status(500).json({ message: 'Reviews load nahi hue' });
  }
});

// Public: new review (saved as pending until the owner approves it)
router.post('/', limiter, optionalCustomer, async (req, res) => {
  const b = req.body || {};
  if (b.website) return res.status(201).json({ ok: true }); // honeypot
  const name = str(b.name, 60);
  const rating = Math.round(Number(b.rating));
  if (!name) return res.status(400).json({ message: 'Apna naam likhein' });
  if (!(rating >= 1 && rating <= 5)) return res.status(400).json({ message: 'Star rating chunein (1 se 5)' });
  try {
    const r = await Review.create({
      name, rating, comment: str(b.comment, 500),
      customer: req.customer ? req.customer.cid : undefined, verified: !!req.customer,
    });
    sendOwner(
      `NAYA REVIEW (${r.rating}/5)\n${r.name}${r.comment ? `\n${r.comment}` : ''}\n\nOwner panel > Reviews mein approve karein.`
    ).catch(console.error);
    res.status(201).json({ ok: true });
  } catch {
    res.status(400).json({ message: 'Review save nahi hua, dobara try karein' });
  }
});

// Owner only
router.get('/all', requireAdmin, async (_req, res) => {
  try { res.json(await Review.find().sort({ createdAt: -1 }).limit(200)); }
  catch (e) { res.status(500).json({ message: e.message }); }
});

router.patch('/:id', requireAdmin, async (req, res) => {
  try {
    const { status } = req.body || {};
    if (!['pending', 'approved', 'hidden'].includes(status)) return res.status(400).json({ message: 'Invalid status' });
    const r = await Review.findByIdAndUpdate(req.params.id, { status }, { new: true });
    r ? res.json(r) : res.status(404).json({ message: 'Review not found' });
  } catch (e) { res.status(400).json({ message: e.message }); }
});

router.delete('/:id', requireAdmin, async (req, res) => {
  try { await Review.findByIdAndDelete(req.params.id); res.status(204).end(); }
  catch (e) { res.status(400).json({ message: e.message }); }
});

export default router;
