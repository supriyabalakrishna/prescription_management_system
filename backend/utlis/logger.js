const Log = require('../models/Log');

const logAction = async (userId, action) => {
  await Log.create({
    userId,
    action,
    timestamp: new Date()
  });
};

module.exports = logAction;