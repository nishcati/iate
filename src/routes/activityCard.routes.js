// server/src/routes/activityCard.routes.js
const express = require('express');
const multer = require('multer');
const path = require('path');
const { authMiddleware } = require('../middleware/auth.middleware');
const {
  createActivityCard,
  getActivityCards,
  getActivityCardById,
  updateActivityCard,
  deleteActivityCard
} = require('../controllers/activityCard.controller');

const router = express.Router();

// Configure multer for file upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'activity-card-' + uniqueSuffix + path.extname(file.originalname));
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

const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit for activity card images
  }
});

// Activity Card Routes
router.post('/', authMiddleware, upload.single('image'), createActivityCard);
router.get('/', authMiddleware, getActivityCards);
router.get('/:id', authMiddleware, getActivityCardById);
router.put('/:id', authMiddleware, upload.single('image'), updateActivityCard);
router.delete('/:id', authMiddleware, deleteActivityCard);

module.exports = router;