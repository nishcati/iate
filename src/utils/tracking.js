// src/utils/tracking.js
const crypto = require('crypto');

/**
 * Generate a unique tracking ID for device orders
 * Format: TRK-YYYYMMDD-XXXXX (e.g., TRK-20250127-A3B9C)
 * @returns {string} Unique tracking ID
 */
exports.generateTrackingId = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const dateStr = `${year}${month}${day}`;

  // Generate 5-character random alphanumeric string
  const randomStr = crypto.randomBytes(3).toString('hex').toUpperCase().substring(0, 5);

  return `TRK-${dateStr}-${randomStr}`;
};

/**
 * Validate tracking ID format
 * @param {string} trackingId - Tracking ID to validate
 * @returns {boolean} True if valid format
 */
exports.isValidTrackingId = (trackingId) => {
  if (!trackingId || typeof trackingId !== 'string') {
    return false;
  }

  // Check format: TRK-YYYYMMDD-XXXXX
  const trackingIdRegex = /^TRK-\d{8}-[A-Z0-9]{5}$/;
  return trackingIdRegex.test(trackingId);
};

/**
 * Format date of birth for tracking validation
 * @param {Date|string} dob - Date of birth
 * @returns {string} Formatted DOB (YYYY-MM-DD)
 */
exports.formatDOB = (dob) => {
  const date = new Date(dob);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

/**
 * Validate DOB matches the provided date
 * @param {Date|string} providedDOB - User provided DOB
 * @param {Date|string} actualDOB - Actual patient DOB
 * @returns {boolean} True if DOBs match
 */
exports.validateDOB = (providedDOB, actualDOB) => {
  try {
    const provided = new Date(providedDOB);
    const actual = new Date(actualDOB);

    return (
      provided.getFullYear() === actual.getFullYear() &&
      provided.getMonth() === actual.getMonth() &&
      provided.getDate() === actual.getDate()
    );
  } catch (error) {
    return false;
  }
};

/**
 * Get tracking status message based on order status
 * @param {string} status - Order status
 * @returns {object} Status message and description
 */
exports.getTrackingStatusMessage = (status) => {
  const statusMessages = {
    'draft': {
      title: 'Order Created',
      message: 'Your order has been created and is being prepared.',
      color: 'info',
      progress: 10
    },
    'in_progress': {
      title: 'In Progress',
      message: 'Your order is being processed.',
      color: 'primary',
      progress: 25
    },
    'mapped': {
      title: 'Device Mapped',
      message: 'Device specifications have been mapped.',
      color: 'primary',
      progress: 40
    },
    'calculated': {
      title: 'Calculations Complete',
      message: 'Device measurements have been calculated.',
      color: 'primary',
      progress: 50
    },
    'validated': {
      title: 'Validated',
      message: 'Your device specifications have been validated.',
      color: 'primary',
      progress: 60
    },
    'under_review': {
      title: 'Under Review',
      message: 'Your order is under clinical review.',
      color: 'warning',
      progress: 70
    },
    'approved': {
      title: 'Approved',
      message: 'Your order has been approved and is ready for manufacturing.',
      color: 'success',
      progress: 80
    },
    'ordered': {
      title: 'Order Placed',
      message: 'Your device has been ordered.',
      color: 'success',
      progress: 85
    },
    'processing': {
      title: 'Processing',
      message: 'Your device is being manufactured.',
      color: 'primary',
      progress: 90
    },
    'trying_device': {
      title: 'Ready for Trial',
      message: 'Your device is ready for fitting and trial.',
      color: 'success',
      progress: 95
    },
    'delivered': {
      title: 'Delivered',
      message: 'Your device has been delivered.',
      color: 'success',
      progress: 100
    },
    'rejected': {
      title: 'Rejected',
      message: 'Your order has been rejected. Please contact support.',
      color: 'error',
      progress: 0
    },
    'archived': {
      title: 'Archived',
      message: 'This order has been archived.',
      color: 'default',
      progress: 0
    }
  };

  return statusMessages[status] || {
    title: 'Unknown Status',
    message: 'Status information not available.',
    color: 'default',
    progress: 0
  };
};

/**
 * Generate tracking email subject
 * @param {string} trackingId - Tracking ID
 * @param {string} patientName - Patient name
 * @returns {string} Email subject
 */
exports.getTrackingEmailSubject = (trackingId, patientName) => {
  return `Device Order Tracking - ${trackingId} for ${patientName}`;
};

/**
 * Generate tracking URL
 * @param {string} trackingId - Tracking ID
 * @param {string} baseUrl - Base URL of the application
 * @returns {string} Full tracking URL
 */
exports.getTrackingUrl = (trackingId, baseUrl = process.env.FRONTEND_URL || 'http://localhost:3000') => {
  return `${baseUrl}/track/${trackingId}`;
};
