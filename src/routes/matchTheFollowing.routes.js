// server/src/routes/matchTheFollowing.routes.js
const express = require('express');
const multer = require('multer');
const path = require('path');
const { authMiddleware } = require('../middleware/auth.middleware');
const {
  createMatchTheFollowing,
  getMatchTheFollowings,
  getMatchTheFollowingById,
  updateMatchTheFollowing,
  deleteMatchTheFollowing
} = require('../controllers/matchTheFollowing.controller');

const router = express.Router();

// Configure multer for file upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const prefix = file.fieldname === 'leftImages' ? 'match-left-' : 'match-right-';
    cb(null, prefix + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, and WebP images are allowed.'), false);
  }
};

// Configure multer to handle multiple files for both left and right sides
const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit per file
    files: 10 // Maximum 10 files (5 left + 5 right)
  }
});

// Define the upload fields for left and right images
const uploadFields = upload.fields([
  { name: 'leftImages', maxCount: 5 },
  { name: 'rightImages', maxCount: 5 }
]);

// Match The Following Routes
router.post('/', authMiddleware, uploadFields, createMatchTheFollowing);
router.get('/', authMiddleware, getMatchTheFollowings);
router.get('/:id', authMiddleware, getMatchTheFollowingById);
router.put('/:id', authMiddleware, uploadFields, updateMatchTheFollowing);
router.delete('/:id', authMiddleware, deleteMatchTheFollowing);

module.exports = router;