// server/src/routes/oddOneOut.routes.js - ENHANCED VERSION
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { authMiddleware } = require('../middleware/auth.middleware');
const {
  createTextWorksheet,
  createImageWorksheet,
  getOddOneOuts,
  getOddOneOutById,
  updateTextWorksheet,
  updateImageWorksheet,
  deleteOddOneOut
} = require('../controllers/oddOneOut.controller');

const router = express.Router();

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log('Created uploads directory:', uploadsDir);
}

// Enhanced logging middleware for debugging
const requestLogger = (req, res, next) => {
  console.log(' OddOneOut Route Request:', {
    method: req.method,
    path: req.path,
    originalUrl: req.originalUrl,
    contentType: req.get('Content-Type'),
    contentLength: req.get('Content-Length'),
    hasFiles: !!(req.files && req.files.length),
    bodyKeys: Object.keys(req.body || {}),
    timestamp: new Date().toISOString()
  });
  next();
};

// Configure multer for image uploads with enhanced error handling
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    console.log('📂 Multer destination called for:', {
      fieldname: file.fieldname,
      originalname: file.originalname,
      uploadsDir
    });
    
    // Ensure directory exists
    if (!fs.existsSync(uploadsDir)) {
      try {
        fs.mkdirSync(uploadsDir, { recursive: true });
        console.log(' Created uploads directory during upload:', uploadsDir);
      } catch (err) {
        console.error(' Failed to create uploads directory:', err);
        return cb(err);
      }
    }
    
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const filename = 'odd-one-out-' + uniqueSuffix + path.extname(file.originalname);
    
    console.log(' Generating filename:', {
      original: file.originalname,
      generated: filename,
      fieldname: file.fieldname
    });
    
    cb(null, filename);
  }
});

const fileFilter = (req, file, cb) => {
  console.log(' File filter checking:', {
    originalname: file.originalname,
    mimetype: file.mimetype,
    fieldname: file.fieldname,
    size: file.size || 'unknown'
  });
  
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
  if (allowedTypes.includes(file.mimetype)) {
    console.log(' File accepted:', file.originalname);
    cb(null, true);
  } else {
    console.log(' File rejected - invalid type:', file.mimetype);
    cb(new Error(`Invalid file type: ${file.mimetype}. Only JPEG, PNG, and WebP images are allowed.`), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit per file
    files: 5, // Maximum 5 files
    fieldSize: 10 * 1024 * 1024, // 10MB field value size
    fieldNameSize: 200, // Max field name size
    fields: 10 // Max number of fields
  },
  onError: (err, next) => {
    console.error('🚨 Multer onError:', err);
    next(err);
  }
});

// Enhanced error handling middleware for multer
const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    console.error('🚨 Multer error:', {
      code: err.code,
      message: err.message,
      field: err.field,
      stack: err.stack
    });
    
    // Clean up any uploaded files on error
    if (req.files && req.files.length > 0) {
      console.log(' Cleaning up files due to multer error');
      req.files.forEach(file => {
        if (file.path && fs.existsSync(file.path)) {
          try {
            fs.unlinkSync(file.path);
            console.log(` Cleaned up: ${file.path}`);
          } catch (cleanupError) {
            console.error(' Cleanup error:', cleanupError);
          }
        }
      });
    }
    
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        status: 'error',
        message: 'File too large. Maximum size is 10MB per file.',
        code: 'FILE_TOO_LARGE'
      });
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        status: 'error',
        message: 'Too many files. Maximum is 5 files.',
        code: 'TOO_MANY_FILES'
      });
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        status: 'error',
        message: 'Unexpected field name. Files should be uploaded with field name "images".',
        code: 'UNEXPECTED_FIELD'
      });
    }
    if (err.code === 'LIMIT_PART_COUNT') {
      return res.status(400).json({
        status: 'error',
        message: 'Too many parts in multipart form.',
        code: 'TOO_MANY_PARTS'
      });
    }
    return res.status(400).json({
      status: 'error',
      message: `Upload error: ${err.message}`,
      code: err.code || 'MULTER_ERROR'
    });
  } else if (err) {
    console.error('🚨 Upload error (non-multer):', {
      message: err.message,
      name: err.name,
      stack: err.stack
    });
    
    // Clean up any uploaded files on error
    if (req.files && req.files.length > 0) {
      console.log(' Cleaning up files due to general error');
      req.files.forEach(file => {
        if (file.path && fs.existsSync(file.path)) {
          try {
            fs.unlinkSync(file.path);
            console.log(` Cleaned up: ${file.path}`);
          } catch (cleanupError) {
            console.error(' Cleanup error:', cleanupError);
          }
        }
      });
    }
    
    return res.status(400).json({
      status: 'error',
      message: err.message || 'Failed to upload files',
      code: 'UPLOAD_ERROR'
    });
  }
  next();
};

// Debug middleware to log successful file uploads
const logSuccessfulUpload = (req, res, next) => {
  if (req.files && req.files.length > 0) {
    console.log(' Files uploaded successfully:', req.files.map(file => ({
      fieldname: file.fieldname,
      originalname: file.originalname,
      filename: file.filename,
      mimetype: file.mimetype,
      size: file.size,
      path: file.path
    })));
  }
  next();
};

// SEPARATE API ENDPOINTS

// Text-only worksheets (JSON only) - NO MULTER
router.post('/text', requestLogger, authMiddleware, createTextWorksheet);
router.put('/text/:id', requestLogger, authMiddleware, updateTextWorksheet);

// Image-only worksheets (FormData only) - WITH MULTER
router.post('/images', 
  requestLogger,
  authMiddleware, 
  (req, res, next) => {
    console.log('🔄 Starting multer processing for POST /images');
    next();
  },
  upload.array('images', 5), 
  logSuccessfulUpload,
  handleMulterError,
  (req, res, next) => {
    console.log(' Multer processing complete, proceeding to controller');
    next();
  },
  createImageWorksheet
);

router.put('/images/:id', 
  requestLogger,
  authMiddleware, 
  (req, res, next) => {
    console.log('🔄 Starting multer processing for PUT /images/:id');
    next();
  },
  upload.array('images', 5), 
  logSuccessfulUpload,
  handleMulterError,
  (req, res, next) => {
    console.log(' Multer processing complete, proceeding to controller');
    next();
  },
  updateImageWorksheet
);

// Common endpoints (no multer needed)
router.get('/', requestLogger, authMiddleware, getOddOneOuts);
router.get('/:id', requestLogger, authMiddleware, getOddOneOutById);
router.delete('/:id', requestLogger, authMiddleware, deleteOddOneOut);

// Test endpoint for debugging multer (development only)
if (process.env.NODE_ENV === 'development') {
  router.post('/test-upload', 
    requestLogger,
    authMiddleware,
    upload.array('images', 5),
    handleMulterError,
    (req, res) => {
      res.json({
        success: true,
        message: 'Test upload successful',
        files: req.files || [],
        body: req.body,
        timestamp: new Date().toISOString()
      });
    }
  );
}

module.exports = router;