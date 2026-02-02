// src/utils/emailTemplates.js
const { getTrackingUrl, getTrackingStatusMessage } = require('./tracking');

/**
 * Generate HTML email template for device order tracking
 * @param {object} params - Template parameters
 * @returns {string} HTML email template
 */
exports.getTrackingEmail = ({
  patientName,
  trackingId,
  deviceName,
  orderStatus,
  orderDate,
  trackingUrl
}) => {
  const statusInfo = getTrackingStatusMessage(orderStatus);

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Device Order Tracking</title>
  <style>
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
      background-color: #f4f4f4;
    }
    .container {
      background-color: #ffffff;
      border-radius: 8px;
      padding: 30px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 20px;
      border-radius: 8px 8px 0 0;
      margin: -30px -30px 20px -30px;
      text-align: center;
    }
    .header h1 {
      margin: 0;
      font-size: 24px;
    }
    .tracking-box {
      background-color: #f8f9fa;
      border-left: 4px solid #667eea;
      padding: 15px;
      margin: 20px 0;
      border-radius: 4px;
    }
    .tracking-id {
      font-size: 20px;
      font-weight: bold;
      color: #667eea;
      margin: 10px 0;
    }
    .status-badge {
      display: inline-block;
      padding: 8px 16px;
      border-radius: 20px;
      font-weight: bold;
      margin: 10px 0;
      background-color: ${getStatusColor(statusInfo.color)};
      color: white;
    }
    .progress-bar {
      width: 100%;
      height: 30px;
      background-color: #e0e0e0;
      border-radius: 15px;
      overflow: hidden;
      margin: 20px 0;
    }
    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
      width: ${statusInfo.progress}%;
      transition: width 0.3s ease;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: bold;
    }
    .info-row {
      display: flex;
      justify-content: space-between;
      padding: 10px 0;
      border-bottom: 1px solid #e0e0e0;
    }
    .info-label {
      font-weight: bold;
      color: #666;
    }
    .info-value {
      color: #333;
    }
    .btn {
      display: inline-block;
      padding: 12px 30px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      text-decoration: none;
      border-radius: 25px;
      font-weight: bold;
      margin: 20px 0;
      text-align: center;
    }
    .btn:hover {
      opacity: 0.9;
    }
    .footer {
      margin-top: 30px;
      padding-top: 20px;
      border-top: 1px solid #e0e0e0;
      text-align: center;
      color: #666;
      font-size: 12px;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🔧 Device Order Tracking</h1>
    </div>

    <p>Dear ${patientName},</p>

    <p>Your assistive device order has been received and is being processed. You can track your order status using the details below:</p>

    <div class="tracking-box">
      <div style="text-align: center;">
        <strong>Tracking ID</strong>
        <div class="tracking-id">${trackingId}</div>
      </div>
    </div>

    <div class="info-row">
      <span class="info-label">Device:</span>
      <span class="info-value">${deviceName}</span>
    </div>

    <div class="info-row">
      <span class="info-label">Order Date:</span>
      <span class="info-value">${new Date(orderDate).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })}</span>
    </div>

    <div class="info-row">
      <span class="info-label">Current Status:</span>
      <span class="status-badge">${statusInfo.title}</span>
    </div>

    <div class="progress-bar">
      <div class="progress-fill">
        ${statusInfo.progress}%
      </div>
    </div>

    <p><strong>Status Update:</strong> ${statusInfo.message}</p>

    <div style="text-align: center; margin: 30px 0;">
      <a href="${trackingUrl}" class="btn">Track Your Order</a>
    </div>

    <div style="background-color: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; border-radius: 4px; margin: 20px 0;">
      <strong>📌 Important:</strong> Save this email for future reference. You can track your order anytime using the tracking ID provided above.
    </div>

    <p>If you have any questions about your order, please don't hesitate to contact us.</p>

    <div class="footer">
      <p>This is an automated email from the Assistive Device Configurator System</p>
      <p>&copy; ${new Date().getFullYear()} IATE - Assistive Technology</p>
      <p style="margin-top: 10px;">
        <small>Please do not reply to this email. If you need assistance, please contact support.</small>
      </p>
    </div>
  </div>
</body>
</html>
  `;
};

/**
 * Get color for status badge
 * @param {string} colorName - Color name (success, warning, error, etc.)
 * @returns {string} Hex color code
 */
function getStatusColor(colorName) {
  const colors = {
    success: '#28a745',
    primary: '#667eea',
    warning: '#ffc107',
    error: '#dc3545',
    info: '#17a2b8',
    default: '#6c757d'
  };

  return colors[colorName] || colors.default;
}

/**
 * Generate plain text version of tracking email
 * @param {object} params - Template parameters
 * @returns {string} Plain text email
 */
exports.getTrackingEmailText = ({
  patientName,
  trackingId,
  deviceName,
  orderStatus,
  orderDate,
  trackingUrl
}) => {
  const statusInfo = getTrackingStatusMessage(orderStatus);

  return `
Dear ${patientName},

Your assistive device order has been received and is being processed.

TRACKING DETAILS:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Tracking ID: ${trackingId}
Device: ${deviceName}
Order Date: ${new Date(orderDate).toLocaleDateString('en-US', {
  year: 'numeric',
  month: 'long',
  day: 'numeric'
})}

CURRENT STATUS: ${statusInfo.title}
Progress: ${statusInfo.progress}%
${statusInfo.message}

TRACK YOUR ORDER:
${trackingUrl}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

IMPORTANT: Save this email for future reference. You can track your order anytime using the tracking ID provided above.

If you have any questions about your order, please don't hesitate to contact us.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
This is an automated email from the Assistive Device Configurator System
© ${new Date().getFullYear()} IATE - Assistive Technology

Please do not reply to this email. If you need assistance, please contact support.
  `;
};

/**
 * Generate status update email
 * @param {object} params - Template parameters
 * @returns {object} Email subject, html, and text
 */
exports.getStatusUpdateEmail = ({
  patientName,
  trackingId,
  deviceName,
  oldStatus,
  newStatus,
  trackingUrl
}) => {
  const statusInfo = getTrackingStatusMessage(newStatus);

  const subject = `Order Status Update - ${trackingId}`;

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Order Status Update</title>
</head>
<body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f4f4f4;">
  <div style="background-color: #ffffff; border-radius: 8px; padding: 30px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
    <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 8px; text-align: center; margin-bottom: 20px;">
      <h1 style="margin: 0; font-size: 24px;">📦 Order Status Update</h1>
    </div>

    <p>Dear ${patientName},</p>

    <p>Good news! There's an update on your device order.</p>

    <div style="background-color: #f8f9fa; border-left: 4px solid #667eea; padding: 15px; margin: 20px 0; border-radius: 4px;">
      <strong>Tracking ID:</strong> ${trackingId}<br>
      <strong>Device:</strong> ${deviceName}
    </div>

    <div style="text-align: center; padding: 20px; background-color: ${getStatusColor(statusInfo.color)}; color: white; border-radius: 8px; margin: 20px 0;">
      <h2 style="margin: 0;">${statusInfo.title}</h2>
      <p style="margin: 10px 0 0 0;">${statusInfo.message}</p>
    </div>

    <div style="text-align: center; margin: 30px 0;">
      <a href="${trackingUrl}" style="display: inline-block; padding: 12px 30px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; text-decoration: none; border-radius: 25px; font-weight: bold;">View Order Details</a>
    </div>

    <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e0e0e0; text-align: center; color: #666; font-size: 12px;">
      <p>&copy; ${new Date().getFullYear()} IATE - Assistive Technology</p>
    </div>
  </div>
</body>
</html>
  `;

  const text = `
Dear ${patientName},

Good news! There's an update on your device order.

Tracking ID: ${trackingId}
Device: ${deviceName}

NEW STATUS: ${statusInfo.title}
${statusInfo.message}

View full order details: ${trackingUrl}

© ${new Date().getFullYear()} IATE - Assistive Technology
  `;

  return { subject, html, text };
};
