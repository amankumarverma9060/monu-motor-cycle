import dns from 'dns'; dns.setServers(['8.8.8.8','1.1.1.1']);
import 'dotenv/config';
import mongoose from 'mongoose';
import Part from './models/Part.js';

const H = 'High Turnover', M = 'Medium Turnover', L = 'Low Turnover';
const rows = [
  ['Engine Oil (10W-30 / 20W-40)', H, 10, 10], ['Front Disc Brake Pads', H, 20, 5], ['Rear Drum Brake Shoes', H, 20, 5],
  ['Spark Plug', H, 25, 8], ['Oil Filter', H, 25, 8], ['Air Filter', H, 15, 5],
  ['Chain Lube & Cleaner Spray', M, 15, 4], ['Accelerator / Clutch Cable', M, 15, 5],
  ['Indicator / Headlight Bulb', M, 20, 6], ['Coolant', M, 10, 3],
  ['Chain Sprocket Kit', L, 6, 2], ['12V Bike Battery', L, 4, 1], ['Clutch Plate Set', L, 5, 2],
];

await mongoose.connect(process.env.MONGO_URI);
await Part.deleteMany({});
await Part.insertMany(rows.map(([name, category, stock, reorderLevel]) => ({ name, category, stock, reorderLevel, reorderQty: 20 })));
console.log(`Seeded ${rows.length} parts`);
await mongoose.disconnect();
