import mongoose from 'mongoose';

const itemSchema = new mongoose.Schema(
  {
    kind: { type: String, enum: ['part', 'labour'], required: true },
    part: { type: mongoose.Schema.Types.ObjectId, ref: 'Part' },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    qty: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const billSchema = new mongoose.Schema(
  {
    billNo: { type: Number, unique: true, required: true },
    customer: { type: String, trim: true, maxlength: 80, default: 'Walk-in' },
    phone: { type: String, trim: true, maxlength: 15, default: '' },
    bike: { type: String, trim: true, maxlength: 80, default: '' },
    items: { type: [itemSchema], validate: (v) => v.length > 0 },
    total: { type: Number, required: true, min: 0 },
    payment: { type: String, enum: ['cash', 'upi', 'pending'], default: 'cash' },
    status: { type: String, enum: ['active', 'void'], default: 'active' },
  },
  { timestamps: true }
);

export default mongoose.model('Bill', billSchema);
