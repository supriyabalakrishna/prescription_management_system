const express = require('express');
const router = express.Router();
const { getLogs, clearLogs } = require('../controllers/logController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, authorize('admin'), getLogs);
router.delete('/', protect, authorize('admin'), clearLogs);

module.exports = router;
