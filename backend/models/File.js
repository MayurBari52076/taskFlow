const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema(
  {
    taskId: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', required: true },
    uploader: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    fileName: { type: String, required: true },
    fileUrl: { type: String, required: true },
    fileType: { type: String, required: true },
    cloudinaryId: { type: String }, // needed to delete the asset from Cloudinary later
    fileSize: { type: Number }, // bytes
  },
  { timestamps: { createdAt: 'uploadedAt', updatedAt: false } }
);

module.exports = mongoose.model('File', fileSchema);
