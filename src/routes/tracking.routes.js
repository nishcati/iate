// src/routes/tracking.routes.js
const express = require('express');
const {
  trackOrder,
  sendTrackingEmail,
  sendStatusUpdateEmail,
  resendTrackingEmail
} = require('../controllers/tracking.controller');

const router = express.Router();

const { protect } = require('../middleware/auth');

// Public route - no authentication required
router.get('/orders/:trackingId', trackOrder);

// Protected routes
router.post('/send-email/:orderId', protect, sendTrackingEmail);
router.post('/send-status-update/:orderId', protect, sendStatusUpdateEmail);
router.post('/resend-email/:orderId', protect, resendTrackingEmail);

module.exports = router;
