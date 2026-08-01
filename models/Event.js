const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  date: { type: String, required: true },
  time: { type: String, required: true },
  location: { type: String, required: true },
  poster: { type: String, default: '' },
  quota: { type: Number, required: true, default: 100 },
  registeredCount: { type: Number, default: 0 },
  status: { type: String, enum: ['Active', 'Draft', 'Completed', 'Cancelled'], default: 'Active' },
  category: { type: String, default: 'General' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Event', eventSchema);
