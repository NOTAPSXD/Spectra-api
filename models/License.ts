import mongoose from 'mongoose';

const LicenseSchema = new mongoose.Schema({
  key: {
    type: String,
    required: true,
    unique: true,
  },
  hwid: {
    type: String,
    default: null,
  },
  status: {
    type: String,
    enum: ['active', 'banned', 'expired'],
    default: 'active',
  },
  note: {
    type: String,
    default: '',
  },
  expiresAt: {
    type: Date,
    required: true,
  },
  lastCheckIn: {
    type: Date,
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.models.License || mongoose.model('License', LicenseSchema);
