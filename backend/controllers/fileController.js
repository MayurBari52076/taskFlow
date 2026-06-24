const path = require('path');
const cloudinary = require('../config/cloudinary');
const File = require('../models/File');
const { getIO } = require('../sockets/io');
const { notifyTaskRoom, notifyTaskMembers } = require('../sockets/notificationSocket');
const { logActivity } = require('../services/activityService');

// Extensions treated as Cloudinary "image" resources (get previews/zoom on frontend)
const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];

// Everything else allowed by the spec is uploaded as a Cloudinary "raw" resource
const RAW_EXTENSIONS = [
  '.pdf', '.docx', '.ppt', '.pptx', '.xlsx',
  '.cpp', '.java', '.js', '.py', '.html', '.css',
  '.zip',
];

const ALL_ALLOWED_EXTENSIONS = [...IMAGE_EXTENSIONS, ...RAW_EXTENSIONS];

function uploadBufferToCloudinary(buffer, { folder, resourceType, filename }) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: resourceType,
        public_id: filename ? filename.replace(/\.[^/.]+$/, '') : undefined,
        use_filename: true,
        unique_filename: true,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(buffer);
  });
}

// POST /api/tasks/:id/files  (role already checked by route middleware: owner/collaborator)
const uploadFile = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file was uploaded' });
    }

    const ext = path.extname(req.file.originalname).toLowerCase();
    if (!ALL_ALLOWED_EXTENSIONS.includes(ext)) {
      return res.status(400).json({ message: `File type ${ext} is not allowed` });
    }

    const resourceType = IMAGE_EXTENSIONS.includes(ext) ? 'image' : 'raw';

    const result = await uploadBufferToCloudinary(req.file.buffer, {
      folder: `taskflow/tasks/${req.params.id}`,
      resourceType,
      filename: req.file.originalname,
    });

    const file = await File.create({
      taskId: req.params.id,
      uploader: req.user._id,
      fileName: req.file.originalname,
      fileUrl: result.secure_url,
      fileType: ext.replace('.', ''),
      cloudinaryId: result.public_id,
      fileSize: req.file.size,
    });

    await file.populate('uploader', 'name avatar');

    const io = getIO();
    notifyTaskRoom(io, req.params.id, 'fileUploaded', { taskId: req.params.id, file });
    notifyTaskMembers(io, req.task, 'notification', {
      type: 'fileUploaded',
      message: `${req.user.name} uploaded "${file.fileName}"`,
      taskId: req.params.id,
    });
    await logActivity(req.params.id, req.user._id, `uploaded file "${file.fileName}"`);

    return res.status(201).json({ file });
  } catch (err) {
    next(err);
  }
};

// GET /api/tasks/:id/files
const listFiles = async (req, res, next) => {
  try {
    const files = await File.find({ taskId: req.params.id })
      .sort({ uploadedAt: -1 })
      .populate('uploader', 'name avatar');

    return res.json({ files });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/tasks/:id/files/:fileId  (uploader or task owner only)
const deleteFile = async (req, res, next) => {
  try {
    const file = await File.findById(req.params.fileId);
    if (!file) return res.status(404).json({ message: 'File not found' });

    const isUploader = file.uploader.toString() === req.user._id.toString();
    const isOwner = req.task.owner.toString() === req.user._id.toString();
    if (!isUploader && !isOwner) {
      return res.status(403).json({ message: 'Only the uploader or task owner can delete this file' });
    }

    if (file.cloudinaryId) {
      const resourceType = IMAGE_EXTENSIONS.includes(`.${file.fileType}`) ? 'image' : 'raw';
      await cloudinary.uploader.destroy(file.cloudinaryId, { resource_type: resourceType }).catch(() => {});
    }

    await file.deleteOne();
    return res.json({ message: 'File deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = { uploadFile, listFiles, deleteFile, ALL_ALLOWED_EXTENSIONS };
