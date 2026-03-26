require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Patient = require('./models/Patient');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  // Clear existing data
  await User.deleteMany({});
  await Patient.deleteMany({});

  // Create Admin
  const admin = await User.create({
    name: 'Dr. Admin',
    email: 'admin@hospital.com',
    password: 'admin123',
    role: 'admin'
  });

  // Create Doctors
  const doctor1 = await User.create({
    name: 'Dr. Sarah Johnson',
    email: 'sarah@hospital.com',
    password: 'doctor123',
    role: 'doctor',
    specialization: 'General Medicine'
  });

  const doctor2 = await User.create({
    name: 'Dr. Michael Chen',
    email: 'michael@hospital.com',
    password: 'doctor123',
    role: 'doctor',
    specialization: 'Cardiology'
  });

  // Create Patients
  const patient1User = await User.create({
    name: 'Alice Thompson',
    email: 'alice@patient.com',
    password: 'patient123',
    role: 'patient'
  });
  await Patient.create({
    userId: patient1User._id,
    name: 'Alice Thompson',
    age: 35,
    gender: 'Female',
    bloodGroup: 'A+',
    contactNumber: '9876543210',
    medicalHistory: 'Hypertension, Diabetes Type 2',
    allergies: ['Penicillin']
  });

  const patient2User = await User.create({
    name: 'Bob Martinez',
    email: 'bob@patient.com',
    password: 'patient123',
    role: 'patient'
  });
  await Patient.create({
    userId: patient2User._id,
    name: 'Bob Martinez',
    age: 52,
    gender: 'Male',
    bloodGroup: 'O+',
    contactNumber: '9123456789',
    medicalHistory: 'Chronic Back Pain',
    allergies: []
  });

  const patient3User = await User.create({
    name: 'Clara Singh',
    email: 'clara@patient.com',
    password: 'patient123',
    role: 'patient'
  });
  await Patient.create({
    userId: patient3User._id,
    name: 'Clara Singh',
    age: 28,
    gender: 'Female',
    bloodGroup: 'B+',
    contactNumber: '9988776655',
    medicalHistory: 'Asthma',
    allergies: ['Aspirin', 'Ibuprofen']
  });

  console.log('✅ Seed data inserted successfully!');
  console.log('\n--- LOGIN CREDENTIALS ---');
  console.log('Admin:   admin@hospital.com   / admin123');
  console.log('Doctor:  sarah@hospital.com   / doctor123');
  console.log('Doctor:  michael@hospital.com / doctor123');
  console.log('Patient: alice@patient.com    / patient123');
  console.log('Patient: bob@patient.com      / patient123');
  console.log('Patient: clara@patient.com    / patient123');
  console.log('-------------------------');

  await mongoose.disconnect();
};

seed().catch(err => { console.error(err); process.exit(1); });
