const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  event: {
    type: mongoose.Schema.ObjectId,
    ref: 'Event',
    required: true
  },
  registrationDate: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['registered', 'attended', 'cancelled'],
    default: 'registered'
  },
  additionalInfo: {
    type: String,
    default: ''
  },
  ticketNumber: {
    type: String,
    unique: true
  }
});

registrationSchema.index({ user: 1, event: 1 }, { unique: true });

registrationSchema.pre('save', async function(next) {
  if (!this.ticketNumber) {
    this.ticketNumber = `TKT${Date.now()}${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
  }
  next();
});

module.exports = mongoose.model('Registration', registrationSchema);