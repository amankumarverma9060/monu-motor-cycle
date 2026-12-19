import mongoose from 'mongoose';

const partSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, unique: true },
    category: { type: String, enum: ['High Turnover', 'Medium Turnover', 'Low Turnover'], required: true },
    stock: { type: Number, required: true, min: 0, default: 0 },
    reorderLevel: { type: Number, required: true, min: 0, default: 0 },
    reorderQty: { type: Number, required: true, min: 1, default: 20 },
    price: { type: Number, min: 0, default: 0 },
    lowAlertSent: { type: Boolean, default: false },
  },
  { timestamps: true, toJSON: { virtuals: true } }
);

// Low only when stock has actually dropped to (or below) the reorder level.
partSchema.virtual('status').get(function () {
  return this.stock <= this.reorderLevel ? 'REORDER NOW' : 'OK';
});

export default mongoose.model('Part', partSchema);
