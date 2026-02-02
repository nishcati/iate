// server/src/routes/storyBook.routes.js - IMPROVED WITH FIXES
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { authMiddleware } = require('../middleware/auth.middleware');
const {
  createStoryBook,
  getStoryBooks,
  getStoryBookById,
  updateStoryBook,
  deleteStoryBook,
  searchStoryBooks
} = require('../controllers/storyBook.controller');

const router = express.Router();

// ==========================================
// CRITICAL FIX: Ensure upload directory exists
// ==========================================
const uploadPath = process.env.FILE_UPLOAD_PATH || path.join(__dirname, '../../uploads');
const storybookUploadPath = path.join(uploadPath, 'storybooks');

console.log('\n📚 ===== STORYBOOK ROUTES INITIALIZATION =====');
console.log('Upload paths configured:');
console.log('  Base:', uploadPath);
console.log('  Storybooks:', storybookUploadPath);

// Create base uploads directory
if (!fs.existsSync(uploadPath)) {
  try {
    fs.mkdirSync(uploadPath, { recursive: true });
    console.log('✅ Created base upload directory');
  } catch (error) {
    console.error('❌ Failed to create base upload directory:', error.message);
  }
} else {
  console.log('✅ Base upload directory exists');
}

// Create storybooks subdirectory
if (!fs.existsSync(storybookUploadPath)) {
  try {
    fs.mkdirSync(storybookUploadPath, { recursive: true });
    console.log('✅ Created storybook upload directory');
  } catch (error) {
    console.error('❌ Failed to create storybook directory:', error.message);
  }
} else {
  console.log('✅ Storybook upload directory exists');
}

// Test write permissions
try {
  const testFile = path.join(storybookUploadPath, '.test-write-permission');
  fs.writeFileSync(testFile, 'test');
  fs.unlinkSync(testFile);
  console.log('✅ Upload directory is writable');
} catch (error) {
  console.error('❌ Upload directory is NOT writable');
  console.error('   Path:', storybookUploadPath);
  console.error('   Error:', error.message);
  console.error('   Fix: Run chmod 755', storybookUploadPath);
}

console.log('===== INITIALIZATION COMPLETE =====\n');

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Double-check directory exists
    if (!fs.existsSync(storybookUploadPath)) {
      try {
        fs.mkdirSync(storybookUploadPath, { recursive: true });
        console.log('✅ Created missing storybook directory during upload');
      } catch (error) {
        console.error('❌ Failed to create directory:', error);
        return cb(error);
      }
    }
    
    cb(null, storybookUploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const fileExtension = path.extname(file.originalname).toLowerCase();
    const filename = `storybook-${uniqueSuffix}${fileExtension}`;
    cb(null, filename);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Invalid file type: ${file.mimetype}. Only JPEG, PNG, and WebP are allowed.`), false);
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
    files: 1
  },
  fileFilter: fileFilter
});

// Image upload endpoint - IMPROVED VERSION
router.post('/upload-image', authMiddleware, (req, res, next) => {
  console.log('\n📤 ===== IMAGE UPLOAD REQUEST =====');
  console.log('Time:', new Date().toISOString());
  console.log('User:', {
    id: req.user?.id,
    role: req.user?.role,
    email: req.user?.email
  });
  console.log('Headers:', {
    'content-type': req.headers['content-type']?.substring(0, 50) + '...',
    'content-length': req.headers['content-length']
  });
  
  // Process upload with multer
  upload.single('image')(req, res, (err) => {
    if (err) {
      console.error('❌ Upload error:', {
        name: err.name,
        message: err.message,
        code: err.code
      });
      
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({
            status: 'error',
            message: 'File size too large. Maximum size is 5MB.',
            code: 'LIMIT_FILE_SIZE'
          });
        }
        
        if (err.code === 'LIMIT_UNEXPECTED_FILE') {
          return res.status(400).json({
            status: 'error',
            message: 'Unexpected field. Use "image" as the field name.',
            code: 'LIMIT_UNEXPECTED_FILE'
          });
        }
        
        return res.status(400).json({
          status: 'error',
          message: err.message,
          code: err.code
        });
      }
      
      return res.status(400).json({
        status: 'error',
        message: err.message || 'File upload failed'
      });
    }
    
    if (!req.file) {
      console.error('❌ No file received');
      return res.status(400).json({
        status: 'error',
        message: 'No image file provided. Use "image" as the field name.'
      });
    }
    
    console.log('✅ File received:', {
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: `${(req.file.size / 1024).toFixed(2)} KB`,
      path: req.file.path
    });
    
    try {
      // Verify file exists on disk
      if (!fs.existsSync(req.file.path)) {
        throw new Error('File not saved to disk');
      }
      
      const fileStats = fs.statSync(req.file.path);
      console.log('✅ File verified on disk:', {
        size: fileStats.size,
        path: req.file.path
      });
      
      // Generate public URL (relative to static serving)
      const imageUrl = `/uploads/storybooks/${req.file.filename}`;
      
      console.log('✅ Upload successful!');
      console.log('📍 Image URL:', imageUrl);
      console.log('===== UPLOAD COMPLETE =====\n');
      
      res.status(200).json({
        status: 'success',
        data: {
          imageUrl: imageUrl,
          filename: req.file.filename,
          originalName: req.file.originalname,
          size: req.file.size,
          mimeType: req.file.mimetype
        },
        message: 'Image uploaded successfully'
      });
      
    } catch (error) {
      console.error('❌ Post-upload processing error:', error.message);
      console.log('===== UPLOAD FAILED =====\n');
      
      // Clean up file
      if (req.file && req.file.path && fs.existsSync(req.file.path)) {
        try {
          fs.unlinkSync(req.file.path);
          console.log('🗑️ Cleaned up file');
        } catch (unlinkError) {
          console.error('Failed to delete file:', unlinkError.message);
        }
      }
      
      res.status(500).json({
        status: 'error',
        message: error.message || 'Failed to process image'
      });
    }
  });
});

// Other routes
router.get('/search', authMiddleware, searchStoryBooks);
router.get('/', authMiddleware, getStoryBooks);
router.get('/:id', authMiddleware, getStoryBookById);
router.post('/', authMiddleware, createStoryBook);
router.put('/:id', authMiddleware, updateStoryBook);
router.delete('/:id', authMiddleware, deleteStoryBook);

// Global error handler
router.use((error, req, res, next) => {
  console.error('\n❌ ===== ERROR HANDLER =====');
  console.error('Error:', error.message);
  console.error('Stack:', error.stack);
  console.error('===== END =====\n');
  
  if (error instanceof multer.MulterError) {
    return res.status(400).json({
      status: 'error',
      message: error.message,
      code: error.code
    });
  }
  
  if (error.message && error.message.includes('Invalid file type')) {
    return res.status(400).json({
      status: 'error',
      message: error.message
    });
  }

  res.status(500).json({
    status: 'error',
    message: error.message || 'Internal server error'
  });
});

module.exports = router;