const Prescription = require('../models/Prescription');
const Patient = require('../models/Patient');
const User = require('../models/User');
const { logAction } = require('../middleware/auth');

// POST /api/prescriptions  - Create or update prescription
const createPrescription = async (req, res) => {
  try {
    const { patientId, medication, dosage, duration, instructions, diagnosis, frequency } = req.body;
    const doctorId = req.user._id;

    // Verify patient exists
    const patient = await User.findOne({ _id: patientId, role: 'patient' });
    if (!patient) return res.status(404).json({ message: 'Patient not found' });

    // Step 1: Deactivate any existing active prescriptions for this patient
    const existingActive = await Prescription.findOne({ patientId, status: 'active' });
    let previousDeactivated = false;

    if (existingActive) {
      const now = new Date();
      await Prescription.updateMany(
        { patientId, status: 'active' },
        { $set: { status: 'inactive', deactivatedAt: now } }
      );
      previousDeactivated = true;
      await logAction(doctorId, req.user.name, req.user.role, 'DEACTIVATE_PRESCRIPTION',
        `Deactivated existing active prescription(s) for patient ${patient.name} (e.g. ${existingActive._id})`, req);
    }

    // Step 2: Create new active prescription
    const newPrescription = await Prescription.create({
      patientId,
      doctorId,
      medication,
      dosage,
      duration,
      instructions: instructions || '',
      diagnosis: diagnosis || '',
      frequency: frequency || 'Once daily',
      status: 'active'
    });

    // Step 3: Enforce invariant even under concurrent creates:
    // deactivate any other "active" records created at the same time.
    await Prescription.updateMany(
      { patientId, status: 'active', _id: { $ne: newPrescription._id } },
      { $set: { status: 'inactive', deactivatedAt: new Date() } }
    );

    await logAction(doctorId, req.user.name, req.user.role, 'CREATE_PRESCRIPTION',
      `Created prescription for patient ${patient.name}: ${medication}`, req);

    res.status(201).json({
      message: previousDeactivated
        ? 'Previous prescription deactivated. New prescription activated.'
        : 'Prescription created successfully.',
      prescription: newPrescription,
      previousDeactivated
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/prescriptions/:patientId - Get all prescriptions for a patient
const getPatientPrescriptions = async (req, res) => {
  try {
    const { patientId } = req.params;

    // Patients can only view their own
    if (req.user.role === 'patient' && req.user._id.toString() !== patientId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const prescriptions = await Prescription.find({ patientId })
      .populate('doctorId', 'name specialization email')
      .sort({ createdAt: -1 });

    res.json({ prescriptions });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/prescriptions/active/:patientId - Get active prescription
const getActivePrescription = async (req, res) => {
  try {
    const { patientId } = req.params;

    if (req.user.role === 'patient' && req.user._id.toString() !== patientId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const prescription = await Prescription.findOne({ patientId, status: 'active' })
      .populate('doctorId', 'name specialization email');

    res.json({ prescription: prescription || null });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/prescriptions - Get all prescriptions (admin/doctor)
const getAllPrescriptions = async (req, res) => {
  try {
    const prescriptions = await Prescription.find()
      .populate('patientId', 'name email')
      .populate('doctorId', 'name specialization')
      .sort({ createdAt: -1 });
    res.json({ prescriptions });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createPrescription, getPatientPrescriptions, getActivePrescription, getAllPrescriptions };
