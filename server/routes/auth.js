import { Router } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';

const router = Router();
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10, message: { message: 'Too many attempts. Try again in 15 minutes.' } });
let passHash;

router.post('/login', limiter, async (req, res) => {
  const { username, password } = req.body || {};
  passHash ||= await bcrypt.hash(process.env.ADMIN_PASS, 10);
  const ok = username === process.env.ADMIN_USER && (await bcrypt.compare(String(password || ''), passHash));
  if (!ok) return res.status(401).json({ message: 'Wrong username or password' });
  const token = jwt.sign({ role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.json({ token });
});

export default router;
