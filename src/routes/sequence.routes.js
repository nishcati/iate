// server/src/routes/sequence.routes.js
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { authMiddleware } = require('../middleware/auth.middleware');
const {
  createTextSequence,
  createImageSequence,
  getSequence,
  getSequenceById,
  deleteSequence
} = require('../controllers/sequence.controller');

const router = express.Router();

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log('Created uploads directory:', uploadsDir);
}

// Request logging middleware
const requestLogger = (req, res, next) => {
  console.log('🔢 Sequence Route Request:', {
    method: req.method,
    path: req.path,
    hasFiles: !!(req.files && req.files.length),
    timestamp: new Date().toISOString()
  });
  next();
};

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const filename = 'sequence-' + uniqueSuffix + path.extname(file.originalname);
    cb(null, filename);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Invalid file type: ${file.mimetype}. Only JPEG, PNG, and WebP images are allowed.`), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit per file
    files: 10, // Maximum 10 files
  }
});

// Multer error handling middleware
const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    console.error('🚨 Multer error:', err.message);

    // Clean up any uploaded files on error
    if (req.files && req.files.length > 0) {
      req.files.forEach(file => {
        if (file.path && fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
      });
    }

    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        status: 'error',
        message: 'File too large. Maximum size is 10MB per file.'
      });
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        status: 'error',
        message: 'Too many files. Maximum 10 files allowed.'
      });
    }
    return res.status(400).json({
      status: 'error',
      message: `Upload error: ${err.message}`
    });
  } else if (err) {
    // Clean up any uploaded files on error
    if (req.files && req.files.length > 0) {
      req.files.forEach(file => {
        if (file.path && fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
      });
    }

    return res.status(400).json({
      status: 'error',
      message: err.message || 'Failed to upload files'
    });
  }
  next();
};

// Routes

// Text-based sequence (JSON only) - NO MULTER
router.post('/text', requestLogger, authMiddleware, createTextSequence);

// Image-based sequence (FormData) - WITH MULTER
router.post('/images',
  requestLogger,
  authMiddleware,
  upload.array('images', 10),
  handleMulterError,
  createImageSequence
);

// Common endpoints
router.get('/', requestLogger, authMiddleware, getSequence);
router.get('/:id', requestLogger, authMiddleware, getSequenceById);
router.delete('/:id', requestLogger, authMiddleware, deleteSequence);

module.exports = router;
