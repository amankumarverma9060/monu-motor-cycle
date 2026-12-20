import mongoose from 'mongoose';

const customerSchema = new mongoose.Schema(
  {
    googleId: { type: String, required: true, unique: true },
    email: { type: String, trim: true, default: '' },
    name: { type: String, trim: true, default: '' },
    picture: { type: String, trim: true, default: '' },
    lastLogin: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model('Customer', customerSchema);
