// src/routes/user.routes.js
const express = require('express');
const { 
  getUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  // updateProfile,
  // getProfile,
  // changePassword,
  // toggleUserStatus,
  // resetUserPassword
} = require('../controllers/user.controller');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Apply protection to all routes
router.use(protect);

// Profile routes for current user
// router.get('/profile', getProfile);
// router.put('/profile', updateProfile);
// router.put('/change-password', changePassword);

// Routes for managing users
router.route('/')
  .get(authorize('admin', 'institution', 'company_admin'), getUsers)
  .post(authorize('admin', 'institution', 'company_admin'), createUser);

router.route('/:id')
  .get(authorize('admin', 'institution', 'company_admin'), getUser)
  .put(authorize('admin', 'institution', 'company_admin'), updateUser)
  .delete(authorize('admin', 'institution', 'company_admin'), deleteUser);

// Additional admin actions
// router.put('/:id/status', authorize('admin'), toggleUserStatus);
// router.put('/:id/reset-password', authorize('admin'), resetUserPassword);

module.exports = router;