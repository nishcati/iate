// src/routes/institution.routes.js
const express = require('express');
const {
  getAllInstitutions,
  getInstitutionById,
  createInstitution,
  updateInstitution,
  deleteInstitution,
  getInstitutionUsers,
  getInstitutionProjects,
  getInstitutionProfile,
  updateInstitutionProfile,
  getInstitutionStats,
  uploadLogo
} = require('../controllers/institution.controller');

const router = express.Router();

// Import middleware
const { protect, authorize } = require('../middleware/auth');

// Debug middleware for upload endpoint
const debugUpload = (req, res, next) => {
  console.log('=== UPLOAD DEBUG ===');
  console.log('Method:', req.method);
  console.log('URL:', req.url);
  console.log('Content-Type:', req.headers['content-type']);
  console.log('User:', req.user ? { id: req.user._id, role: req.user.role } : 'No user');
  console.log('Files keys:', req.files ? Object.keys(req.files) : 'No files');
  console.log('Body keys:', Object.keys(req.body));
  console.log('==================');
  next();
};

// Routes that don't require parameters should come first
router.get('/', protect, getAllInstitutions);
router.post('/', protect, authorize('admin'), createInstitution);

// Profile routes
router.get('/profile', protect, getInstitutionProfile);
router.put('/profile', protect, authorize('admin', 'institution'), updateInstitutionProfile);

// Upload logo route with enhanced permissions and debugging
router.post('/upload-logo', 
  protect, 
  debugUpload,
  // Remove strict authorization for creation workflow
  (req, res, next) => {
    // Custom authorization that allows creation workflow
    const isAdmin = req.user.role === 'admin';
    const hasInstitutionRole = req.user.role === 'institution';
    const hasInstitutionId = req.body.institutionId || req.user.institution;
    
    if (isAdmin || hasInstitutionRole || (hasInstitutionId && req.body.institutionId)) {
      return next();
    }
    
    return res.status(403).json({
      success: false,
      message: 'Not authorized to upload institution logo'
    });
  },
  uploadLogo
);

// Parameterized routes
router.get('/:id', protect, getInstitutionById);
router.put('/:id', protect, authorize('admin'), updateInstitution);
router.delete('/:id', protect, authorize('admin'), deleteInstitution);
router.get('/:id/users', protect, authorize('admin', 'institution'), getInstitutionUsers);
router.get('/:id/devices', protect, getInstitutionProjects);
router.get('/:id/stats', protect, authorize('admin', 'institution'), getInstitutionStats);

module.exports = router;