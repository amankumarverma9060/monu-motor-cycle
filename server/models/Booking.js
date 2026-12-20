import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    phone: { type: String, required: true, trim: true },
    bike: { type: String, trim: true, maxlength: 80, default: '' },
    service: { type: String, required: true, trim: true, maxlength: 60 },
    date: { type: String, trim: true, maxlength: 10, default: '' },
    notes: { type: String, trim: true, maxlength: 300, default: '' },
    status: { type: String, enum: ['new', 'confirmed', 'done', 'cancelled'], default: 'new' },
    code: { type: String, default: '' },          // shown to the customer, sent on WhatsApp
    verified: { type: Boolean, default: false },  // owner ticks this after the customer's WhatsApp message arrives
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
    email: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('Booking', bookingSchema);
