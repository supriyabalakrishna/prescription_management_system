const express = require('express');
const router = express.Router();
const { getAllUsers, getAllPatients, getAllDoctors, deleteUser, createUser } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

// POST /api/users - Admin creates new users
router.post('/', protect, authorize('admin'), createUser);
router.get('/', protect, authorize('admin'), getAllUsers);
router.get('/patients', protect, authorize('doctor', 'admin'), getAllPatients);
router.get('/doctors', protect, authorize('admin'), getAllDoctors);
router.delete('/:id', protect, authorize('admin'), deleteUser);

module.exports = router;
