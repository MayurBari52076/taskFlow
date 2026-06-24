const Message = require('../models/Message');

// GET /api/tasks/:id/messages  (role already checked by route middleware)
const getMessageHistory = async (req, res, next) => {
  try {
    const messages = await Message.find({ taskId: req.params.id })
      .sort({ timestamp: 1 })
      .populate('sender', 'name avatar');

    return res.json({ messages });
  } catch (err) {
    next(err);
  }
};

module.exports = { getMessageHistory };
