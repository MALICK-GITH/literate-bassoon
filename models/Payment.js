const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  tournament_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tournament',
    required: true
  },
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  method: {
    type: String,
    default: 'WAVE_MANUAL'
  },
  status: {
    type: String,
    enum: ['PENDING', 'SUBMITTED', 'VERIFIED', 'REJECTED'],
    default: 'PENDING'
  },
  unique_code: {
    type: String,
    required: true,
    unique: true
  },
  tx_ref: {
    type: String,
    trim: true,
    default: null,
    index: { unique: true, sparse: true }
  },
  created_at: {
    type: Date,
    default: Date.now
  },
  updated_at: {
    type: Date,
    default: Date.now
  }
});

paymentSchema.pre('save', function() {
  this.updated_at = new Date();
});

module.exports = mongoose.model('Payment', paymentSchema);
