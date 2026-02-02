// src/controllers/tracking.controller.js
const asyncHandler = require('../utils/asyncHandler');
const ErrorResponse = require('../utils/errorResponse');
const DeviceMapping = require('../models/deviceMapping.model');
const Patient = require('../models/patient.model');
const sendEmail = require('../utils/sendEmail');
const { validateDOB, getTrackingUrl, getTrackingEmailSubject } = require('../utils/tracking');
const { getTrackingEmail, getTrackingEmailText, getStatusUpdateEmail } = require('../utils/emailTemplates');

// @desc    Track order by tracking ID and DOB (Public endpoint)
// @route   GET /api/tracking/orders/:trackingId
// @access  Public
exports.trackOrder = asyncHandler(async (req, res, next) => {
  const { trackingId } = req.params;
  const { dob } = req.query;

  if (!trackingId) {
    return next(new ErrorResponse('Tracking ID is required', 400));
  }

  if (!dob) {
    return next(new ErrorResponse('Date of birth is required', 400));
  }

  // Find device mapping by tracking ID
  const order = await DeviceMapping.findOne({ trackingId })
    .populate({
      path: 'patient',
      select: 'firstName lastName dateOfBirth email'
    })
    .populate({
      path: 'device',
      select: 'name type description'
    })
    .populate({
      path: 'createdBy',
      select: 'name email'
    })
    .populate({
      path: 'institution',
      select: 'name phone email'
    })
    .populate({
      path: 'company',
      select: 'name contactInfo'
    });

  if (!order) {
    return next(new ErrorResponse('Order not found with the provided tracking ID', 404));
  }

  // Validate DOB
  if (!order.patient || !order.patient.dateOfBirth) {
    return next(new ErrorResponse('Patient information not available', 404));
  }

  const isValidDOB = validateDOB(dob, order.patient.dateOfBirth);

  if (!isValidDOB) {
    return next(new ErrorResponse('Invalid date of birth. Please check and try again.', 401));
  }

  // Return order tracking information
  const trackingInfo = {
    trackingId: order.trackingId,
    patient: {
      firstName: order.patient.firstName,
      lastName: order.patient.lastName
    },
    device: {
      name: order.device.name,
      type: order.device.type,
      description: order.device.description
    },
    orderDate: order.orderDate,
    status: order.status,
    orderStatus: order.orderStatus,
    completionPercentage: order.completionPercentage,
    estimatedCompletion: order.dueDate,
    institution: order.institution ? {
      name: order.institution.name,
      phone: order.institution.phone,
      email: order.institution.email
    } : null,
    company: order.company ? {
      name: order.company.name,
      phone: order.company.contactInfo?.phone,
      email: order.company.contactInfo?.email
    } : null,
    workflowSteps: order.workflowSteps,
    currentStep: order.currentStep
  };

  res.status(200).json({
    success: true,
    data: trackingInfo
  });
});

// @desc    Send tracking email to patient
// @route   POST /api/tracking/send-email/:orderId
// @access  Private
exports.sendTrackingEmail = asyncHandler(async (req, res, next) => {
  const order = await DeviceMapping.findById(req.params.orderId)
    .populate('patient', 'firstName lastName email dateOfBirth')
    .populate('device', 'name type');

  if (!order) {
    return next(new ErrorResponse('Order not found', 404));
  }

  if (!order.trackingId) {
    return next(new ErrorResponse('Order does not have a tracking ID', 400));
  }

  const patient = order.patient;

  if (!patient.email) {
    return next(new ErrorResponse('Patient does not have an email address', 400));
  }

  const trackingUrl = getTrackingUrl(order.trackingId);

  const emailParams = {
    patientName: `${patient.firstName} ${patient.lastName}`,
    trackingId: order.trackingId,
    deviceName: order.device.name,
    orderStatus: order.status,
    orderDate: order.orderDate,
    trackingUrl
  };

  const htmlContent = getTrackingEmail(emailParams);
  const textContent = getTrackingEmailText(emailParams);

  try {
    await sendEmail({
      email: patient.email,
      subject: getTrackingEmailSubject(order.trackingId, `${patient.firstName} ${patient.lastName}`),
      message: textContent,
      html: htmlContent
    });

    // Update order to mark email as sent
    order.emailSent = true;
    order.trackingEmailSentAt = Date.now();
    await order.save();

    res.status(200).json({
      success: true,
      message: 'Tracking email sent successfully'
    });
  } catch (error) {
    console.error('Error sending tracking email:', error);
    return next(new ErrorResponse('Error sending tracking email', 500));
  }
});

// @desc    Send status update email
// @route   POST /api/tracking/send-status-update/:orderId
// @access  Private
exports.sendStatusUpdateEmail = asyncHandler(async (req, res, next) => {
  const { oldStatus } = req.body;

  const order = await DeviceMapping.findById(req.params.orderId)
    .populate('patient', 'firstName lastName email')
    .populate('device', 'name type');

  if (!order) {
    return next(new ErrorResponse('Order not found', 404));
  }

  if (!order.trackingId) {
    return next(new ErrorResponse('Order does not have a tracking ID', 400));
  }

  const patient = order.patient;

  if (!patient.email) {
    return next(new ErrorResponse('Patient does not have an email address', 400));
  }

  const trackingUrl = getTrackingUrl(order.trackingId);

  const emailParams = {
    patientName: `${patient.firstName} ${patient.lastName}`,
    trackingId: order.trackingId,
    deviceName: order.device.name,
    oldStatus: oldStatus || 'previous status',
    newStatus: order.status,
    trackingUrl
  };

  const { subject, html, text } = getStatusUpdateEmail(emailParams);

  try {
    await sendEmail({
      email: patient.email,
      subject,
      message: text,
      html
    });

    res.status(200).json({
      success: true,
      message: 'Status update email sent successfully'
    });
  } catch (error) {
    console.error('Error sending status update email:', error);
    return next(new ErrorResponse('Error sending status update email', 500));
  }
});

// @desc    Resend tracking email
// @route   POST /api/tracking/resend-email/:orderId
// @access  Private
exports.resendTrackingEmail = asyncHandler(async (req, res, next) => {
  // Reuse the sendTrackingEmail function
  return exports.sendTrackingEmail(req, res, next);
});
