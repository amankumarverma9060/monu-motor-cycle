import { Router } from 'express';
import Bill from '../models/Bill.js';
import Part from '../models/Part.js';
import { requireAdmin } from '../middleware/auth.js';
import { checkAndAlert } from '../notify.js';

const router = Router();
router.use(requireAdmin);

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

async function restock(list) {
  await Promise.all(list.map((d) => Part.updateOne({ _id: d.id }, { $inc: { stock: d.qty } })));
}

router.get('/', async (_req, res) => {
  try { res.json(await Bill.find().sort({ billNo: -1 }).limit(100)); }
  catch (e) { res.status(500).json({ message: e.message }); }
});

// Create bill: stock of every part line is reduced; if any part is short, nothing changes.
router.post('/', async (req, res) => {
  const b = req.body || {};
  const raw = Array.isArray(b.items) ? b.items.slice(0, 40) : [];
  const items = [];
  for (const it of raw) {
    const qty = Math.floor(Number(it.qty));
    const price = Number(it.price);
    const name = str(it.name, 120);
    if (!name || !(qty >= 1) || !(price >= 0)) {
      return res.status(400).json({ message: 'Har line mein naam, qty aur price sahi bharein' });
    }
    const isPart = it.kind === 'part';
    items.push({ kind: isPart ? 'part' : 'labour', part: isPart ? it.part : undefined, name, qty, price });
  }
  if (!items.length) return res.status(400).json({ message: 'Kam se kam ek line jodein' });

  const taken = [];
  const touched = [];
  try {
    for (const it of items.filter((i) => i.kind === 'part')) {
      const p = await Part.findOneAndUpdate(
        { _id: it.part, stock: { $gte: it.qty } },
        { $inc: { stock: -it.qty } },
        { new: true }
      );
      if (!p) {
        await restock(taken);
        return res.status(400).json({ message: `${it.name}: stock kam hai ya part nahi mila` });
      }
      taken.push({ id: p._id, qty: it.qty });
      touched.push(p);
    }

    const last = await Bill.findOne().sort({ billNo: -1 }).select('billNo');
    const bill = await Bill.create({
      billNo: (last?.billNo || 0) + 1,
      customer: str(b.customer, 80) || 'Walk-in',
      phone: str(b.phone, 15),
      bike: str(b.bike, 80),
      payment: ['cash', 'upi', 'pending'].includes(b.payment) ? b.payment : 'cash',
      items,
      total: items.reduce((s, i) => s + i.qty * i.price, 0),
    });
    touched.forEach((p) => checkAndAlert(p).catch(console.error));
    res.status(201).json(bill);
  } catch (e) {
    await restock(taken).catch(console.error);
    res.status(400).json({ message: e.code === 11000 ? 'Bill number clash, dobara try karein' : 'Bill save nahi hua, dobara try karein' });
  }
});

// Cancel a bill: parts go back into stock.
router.post('/:id/void', async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.id);
    if (!bill) return res.status(404).json({ message: 'Bill not found' });
    if (bill.status === 'void') return res.status(400).json({ message: 'Bill pehle se cancel hai' });
    const back = bill.items.filter((i) => i.kind === 'part' && i.part).map((i) => ({ id: i.part, qty: i.qty }));
    await restock(back);
    bill.status = 'void';
    await bill.save();
    const parts = await Part.find({ _id: { $in: back.map((d) => d.id) } });
    parts.forEach((p) => checkAndAlert(p).catch(console.error));
    res.json(bill);
  } catch (e) { res.status(400).json({ message: e.message }); }
});

export default router;
