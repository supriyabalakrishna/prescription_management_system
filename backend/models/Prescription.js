const mongoose = require('mongoose');

const prescriptionSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  medication: { type: String, required: true },
  dosage: { type: String, required: true },
  duration: { type: String, required: true },
  instructions: { type: String, default: '' },
  diagnosis: { type: String, default: '' },
  frequency: { type: String, default: 'Once daily' },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  deactivatedAt: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now }
});

// Helps queries for active prescriptions (not enforced uniquely here).
// Consistency is enforced in application logic in `createPrescription`.
prescriptionSchema.index({ patientId: 1, status: 1 });

module.exports = mongoose.model('Prescription', prescriptionSchema);
