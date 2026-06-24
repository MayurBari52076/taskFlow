const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { protect } = require('../middleware/authMiddleware');
const { checkTaskRole } = require('../middleware/roleMiddleware');
const { uploadFile, listFiles, deleteFile, ALL_ALLOWED_EXTENSIONS } = require('../controllers/fileController');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ALL_ALLOWED_EXTENSIONS.includes(ext)) {
      cb(null, true);
    } else {
      const err = new Error(`File type ${ext} is not allowed`);
      err.statusCode = 400;
      cb(err);
    }
  },
});

router.post('/:id/files', protect, checkTaskRole(['owner', 'collaborator']), upload.single('file'), uploadFile);
router.get('/:id/files', protect, checkTaskRole(['owner', 'collaborator', 'viewer']), listFiles);
router.delete('/:id/files/:fileId', protect, checkTaskRole(['owner', 'collaborator']), deleteFile);

module.exports = router;
