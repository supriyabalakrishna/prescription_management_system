const Log = require('../models/Log');

// GET /api/logs - Get all logs (admin)
const getLogs = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    const logs = await Log.find()
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Log.countDocuments();

    res.json({ logs, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/logs - Clear all logs (admin)
const clearLogs = async (req, res) => {
  try {
    await Log.deleteMany();
    res.json({ message: 'All logs cleared' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getLogs, clearLogs };
