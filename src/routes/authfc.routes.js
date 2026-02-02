
// src/routes/userfc.routes.js
const express = require('express');
const {
  login,
  createSampleUser,
  getCurrentUser,
  logout,
  forgotPassword,
  resetPassword
} = require('../controllers/authfc.controller');
const { authMiddleware, protect, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

// Public routes
router.post('/login', login);
router.post('/logout', logout);
router.post('/create-sample-user', createSampleUser);
router.post('/forgot-password', forgotPassword);

// Protected routes (require authentication)
router.get('/me', authMiddleware, getCurrentUser);
router.put('/reset-password', authMiddleware, resetPassword);

module.exports = router; 