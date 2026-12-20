import fs from 'fs';
import dns from 'dns'; dns.setServers(['8.8.8.8', '1.1.1.1']);
import 'dotenv/config';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import mongoose from 'mongoose';
import authRoutes from './routes/auth.js';
import partRoutes from './routes/parts.js';
import bookingRoutes from './routes/bookings.js';
import billRoutes from './routes/bills.js';
import reviewRoutes from './routes/reviews.js';
import customerRoutes from './routes/customers.js';

for (const k of ['MONGO_URI', 'JWT_SECRET', 'ADMIN_USER', 'ADMIN_PASS']) {
  if (!process.env[k]) { console.error(`Missing ${k} in server/.env`); process.exit(1); }
}

const app = express();
app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: process.env.CLIENT_ORIGIN || true }));
app.use(express.json({ limit: '100kb' }));

app.use('/api/auth', authRoutes);
app.use('/api/parts', partRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/bills', billRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/customers', customerRoutes);
app.get('/api/health', (_req, res) => res.json({ ok: true }));

// Serve built React app in production
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), '../client/dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get('*', (req, res, next) => (req.path.startsWith('/api') ? next() : res.sendFile(path.join(dist, 'index.html'))));
} else {
  app.get('/', (_req, res) => res.json({ ok: true, service: 'monu-api' }));
}

mongoose.connect(process.env.MONGO_URI)
  .then(() => app.listen(process.env.PORT || 5000, () => console.log('Server running on port', process.env.PORT || 5000)))
  .catch((e) => { console.error('MongoDB connection failed:', e.message); process.exit(1); });
