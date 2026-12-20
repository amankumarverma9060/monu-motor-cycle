import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, trim: true, maxlength: 500, default: '' },
    status: { type: String, enum: ['pending', 'approved', 'hidden'], default: 'pending' },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
    verified: { type: Boolean, default: false }, // true when sent by a logged-in (Google) customer
  },
  { timestamps: true }
);

export default mongoose.model('Review', reviewSchema);
