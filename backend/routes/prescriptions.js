const express = require('express');
const router = express.Router();
const {
  createPrescription,
  getPatientPrescriptions,
  getActivePrescription,
  getAllPrescriptions
} = require('../controllers/prescriptionController');
const { protect, authorize } = require('../middleware/auth');

// Must be before /:patientId to avoid route conflict
router.get('/active/:patientId', protect, getActivePrescription);
router.get('/all', protect, authorize('admin', 'doctor'), getAllPrescriptions);
router.get('/:patientId', protect, getPatientPrescriptions);
router.post('/', protect, authorize('doctor'), createPrescription);

module.exports = router;
