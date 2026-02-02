// backend/src/routes/platformSettings.routes.js
const express = require('express');
const {
  getPlatformSettings,
  createPlatformSettings,
  updatePlatformSettings,
  deletePlatformSettings,
  uploadLogo
} = require('../controllers/platformSettings.controller');

const router = express.Router();

// Import middleware
const { protect, authorize } = require('../middleware/auth');

// Platform Settings routes
// GET - Get platform settings for current user's organization
router.get('/', protect, authorize('admin', 'institution', 'company_admin', 'clinic'), getPlatformSettings);

// POST - Create platform settings
router.post('/', protect, authorize('admin', 'institution', 'company_admin', 'clinic'), createPlatformSettings);

// PUT - Update platform settings
router.put('/', protect, authorize('admin', 'institution', 'company_admin', 'clinic'), updatePlatformSettings);

// DELETE - Delete platform settings
router.delete('/', protect, authorize('admin', 'institution', 'company_admin'), deletePlatformSettings);

// POST - Upload logo
router.post('/upload-logo',
  protect,
  authorize('admin', 'institution', 'company_admin', 'clinic'),
  uploadLogo
);

module.exports = router;
