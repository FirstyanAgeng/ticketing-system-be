const mongoose = require('mongoose');

const visitorSchema = new mongoose.Schema({
  ticketCode: { type: String, required: true, unique: true },
  eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  fullName: { type: String, required: true },
  email: { type: String, required: true },
  whatsapp: { type: String, required: true },
  institution: { type: String, default: '-' },
  consentGiven: { type: Boolean, required: true, default: true },
  status: { type: String, enum: ['Terdaftar', 'Hadir'], default: 'Terdaftar' },
  registeredAt: { type: Date, default: Date.now },
  checkInAt: { type: Date, default: null },
  qrCodeUrl: { type: String, default: '' }
});

module.exports = mongoose.model('Visitor', visitorSchema);
