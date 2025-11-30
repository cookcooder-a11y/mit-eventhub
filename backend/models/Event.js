const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add event title'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Please add event description']
  },
  category: {
    type: String,
    required: [true, 'Please add event category'],
    enum: ['technical', 'cultural', 'sports', 'workshop']
  },
  date: {
    type: Date,
    required: [true, 'Please add event date']
  },
  time: {
    type: String,
    required: [true, 'Please add event time']
  },
  location: {
    type: String,
    required: [true, 'Please add event location']
  },
  image: {
    type: String,
    default: ''
  },
  seats: {
    type: Number,
    required: [true, 'Please add total seats']
  },
  registered: {
    type: Number,
    default: 0
  },
  isTrending: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  organizer: {
    type: String,
    default: 'MIT EventHub'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Event', eventSchema);