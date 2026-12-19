import { Router } from 'express';
import Part from '../models/Part.js';
import { requireAdmin } from '../middleware/auth.js';
import { checkAndAlert } from '../notify.js';

const router = Router();
router.use(requireAdmin);

const pick = (b) => ({
  name: b.name,
  category: b.category,
  stock: Number(b.stock),
  reorderLevel: Number(b.reorderLevel),
  reorderQty: Number(b.reorderQty ?? 20),
  price: Number(b.price) || 0,
});

router.get('/', async (_req, res) => {
  try { res.json(await Part.find().sort({ category: 1, name: 1 })); }
  catch (e) { res.status(500).json({ message: e.message }); }
});

router.post('/', async (req, res) => {
  try {
    const p = await Part.create(pick(req.body));
    checkAndAlert(p).catch(console.error);
    res.status(201).json(p);
  } catch (e) { res.status(400).json({ message: e.code === 11000 ? 'Part already exists' : e.message }); }
});

router.put('/:id', async (req, res) => {
  try {
    const p = await Part.findByIdAndUpdate(req.params.id, pick(req.body), { new: true, runValidators: true });
    if (!p) return res.status(404).json({ message: 'Part not found' });
    checkAndAlert(p).catch(console.error);
    res.json(p);
  } catch (e) { res.status(400).json({ message: e.message }); }
});

router.patch('/:id/stock', async (req, res) => {
  try {
    const delta = Number(req.body.delta);
    if (!Number.isFinite(delta)) return res.status(400).json({ message: 'delta must be a number' });
    const p = await Part.findById(req.params.id);
    if (!p) return res.status(404).json({ message: 'Part not found' });
    p.stock = Math.max(0, p.stock + delta);
    await p.save();
    checkAndAlert(p).catch(console.error);
    res.json(p);
  } catch (e) { res.status(400).json({ message: e.message }); }
});

router.delete('/:id', async (req, res) => {
  try { await Part.findByIdAndDelete(req.params.id); res.status(204).end(); }
  catch (e) { res.status(400).json({ message: e.message }); }
});

export default router;
