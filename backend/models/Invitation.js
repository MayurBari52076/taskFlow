const mongoose = require('mongoose');

const invitationSchema = new mongoose.Schema(
  {
    taskId: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', required: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    role: { type: String, enum: ['collaborator', 'viewer'], default: 'collaborator' },
    token: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
    accepted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Invitation', invitationSchema);
