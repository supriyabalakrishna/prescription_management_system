const User = require('../models/User');
const Patient = require('../models/Patient');
const { logAction } = require('../middleware/auth');

// POST /api/users - Create a new user (admin)
const createUser = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role,
      specialization,
      age,
      gender,
      bloodGroup,
      contactNumber,
      medicalHistory,
      allergies
    } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: 'Missing required fields: name, email, password, role' });
    }

    if (!['doctor', 'patient', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Email already registered' });

    const user = await User.create({
      name,
      email,
      password,
      role,
      specialization: role === 'doctor' ? (specialization || '') : undefined
    });

    // If patient, create patient profile (required by Patient schema)
    if (role === 'patient') {
      await Patient.create({
        userId: user._id,
        name,
        age: Number(age ?? 0),
        gender: gender || 'Other',
        bloodGroup: bloodGroup || '',
        contactNumber: contactNumber || '',
        medicalHistory: medicalHistory || '',
        allergies: Array.isArray(allergies) ? allergies : []
      });
    }

    await logAction(req.user._id, req.user.name, req.user.role, 'CREATE_USER',
      `Created user: ${user.email} (${user.role})`, req);

    return res.status(201).json({
      message: 'User created successfully',
      user: { id: user._id, name: user.name, email: user.email, role: user.role, specialization: user.specialization }
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// GET /api/users - Get all users (admin)
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ users });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/users/patients - Get all patients (doctor/admin)
const getAllPatients = async (req, res) => {
  try {
    const patients = await User.find({ role: 'patient' }).select('-password');
    const patientProfiles = await Patient.find();

    const combined = patients.map(p => {
      const profile = patientProfiles.find(pp => pp.userId.toString() === p._id.toString());
      return { ...p.toObject(), profile: profile || {} };
    });

    res.json({ patients: combined });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/users/doctors - Get all doctors
const getAllDoctors = async (req, res) => {
  try {
    const doctors = await User.find({ role: 'doctor' }).select('-password');
    res.json({ doctors });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/users/:id - Delete a user (admin)
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    await User.findByIdAndDelete(req.params.id);
    if (user.role === 'patient') await Patient.findOneAndDelete({ userId: req.params.id });
    await logAction(req.user._id, req.user.name, req.user.role, 'DELETE_USER',
      `Deleted user: ${user.email} (${user.role})`, req);
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getAllUsers, getAllPatients, getAllDoctors, deleteUser, createUser };
