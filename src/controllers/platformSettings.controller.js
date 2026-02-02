// backend/src/controllers/platformSettings.controller.js
const PlatformSettings = require('../models/platformSettings.model');
const Institution = require('../models/institution.model');
const Company = require('../models/company.model');
const asyncHandler = require('../utils/asyncHandler');
const ErrorResponse = require('../utils/errorResponse');
const fs = require('fs');
const path = require('path');

/**
 * Helper function to determine owner type and ID from user
 */
const getOwnerInfo = (user) => {
  let ownerType, ownerId;

  if (user.role === 'admin') {
    // Super admin - use system-level settings (use a fixed identifier)
    ownerType = 'institution';
    // If admin has institution, use it; otherwise use a system identifier
    ownerId = user.institution || 'system-admin';
  } else if (user.role === 'institution') {
    ownerType = 'institution';
    ownerId = user.institution;
  } else if (user.role === 'company_admin' || user.role === 'company_staff') {
    ownerType = 'company';
    ownerId = user.company;
  } else if (user.role === 'clinic' || user.role === 'clinician') {
    ownerType = 'clinic';
    ownerId = user.clinic || user._id; // Use clinic ID or user ID as fallback
  }

  return { ownerType, ownerId };
};

/**
 * @desc    Get platform settings for current user's organization
 * @route   GET /api/platform-settings
 * @access  Private (admin, institution, company_admin, clinic)
 */
exports.getPlatformSettings = asyncHandler(async (req, res, next) => {
  const { ownerType, ownerId } = getOwnerInfo(req.user);

  if (!ownerId) {
    return next(new ErrorResponse('User is not associated with any organization', 400));
  }

  let settings = await PlatformSettings.findOne({ ownerType, ownerId })
    .populate('createdBy', 'name email')
    .populate('updatedBy', 'name email');

  // If no settings exist, return empty object with owner info
  if (!settings) {
    return res.status(200).json({
      success: true,
      data: null,
      ownerInfo: { ownerType, ownerId }
    });
  }

  res.status(200).json({
    success: true,
    data: settings,
    ownerInfo: { ownerType, ownerId }
  });
});

/**
 * @desc    Create platform settings
 * @route   POST /api/platform-settings
 * @access  Private (admin, institution, company_admin, clinic)
 */
exports.createPlatformSettings = asyncHandler(async (req, res, next) => {
  const { ownerType, ownerId } = getOwnerInfo(req.user);

  if (!ownerId) {
    return next(new ErrorResponse('User is not associated with any organization', 400));
  }

  // Check if settings already exist
  const existingSettings = await PlatformSettings.findOne({ ownerType, ownerId });
  if (existingSettings) {
    return next(new ErrorResponse('Platform settings already exist. Use update endpoint.', 400));
  }

  // Add owner information and creator
  const settingsData = {
    ...req.body,
    ownerType,
    ownerId,
    createdBy: req.user._id
  };

  const settings = await PlatformSettings.create(settingsData);

  res.status(201).json({
    success: true,
    data: settings
  });
});

/**
 * @desc    Update platform settings
 * @route   PUT /api/platform-settings
 * @access  Private (admin, institution, company_admin, clinic)
 */
exports.updatePlatformSettings = asyncHandler(async (req, res, next) => {
  const { ownerType, ownerId } = getOwnerInfo(req.user);

  if (!ownerId) {
    return next(new ErrorResponse('User is not associated with any organization', 400));
  }

  let settings = await PlatformSettings.findOne({ ownerType, ownerId });

  if (!settings) {
    return next(new ErrorResponse('Platform settings not found. Create settings first.', 404));
  }

  // Update fields
  const allowedFields = [
    'organizationName',
    'address',
    'contact',
    'tagline',
    'licenseNumber',
    'accreditation',
    'footerText'
  ];

  allowedFields.forEach(field => {
    if (req.body[field] !== undefined) {
      settings[field] = req.body[field];
    }
  });

  settings.updatedBy = req.user._id;
  await settings.save();

  res.status(200).json({
    success: true,
    data: settings
  });
});

/**
 * @desc    Delete platform settings
 * @route   DELETE /api/platform-settings
 * @access  Private (admin, institution, company_admin)
 */
exports.deletePlatformSettings = asyncHandler(async (req, res, next) => {
  const { ownerType, ownerId } = getOwnerInfo(req.user);

  if (!ownerId) {
    return next(new ErrorResponse('User is not associated with any organization', 400));
  }

  const settings = await PlatformSettings.findOne({ ownerType, ownerId });

  if (!settings) {
    return next(new ErrorResponse('Platform settings not found', 404));
  }

  // Delete logo file if exists
  if (settings.logo && settings.logo.fileName) {
    const logoPath = path.join(__dirname, '../../public/uploads/logos', settings.logo.fileName);
    if (fs.existsSync(logoPath)) {
      fs.unlinkSync(logoPath);
    }
  }

  await settings.deleteOne();

  res.status(200).json({
    success: true,
    data: {}
  });
});

/**
 * @desc    Upload logo for platform settings
 * @route   POST /api/platform-settings/upload-logo
 * @access  Private (admin, institution, company_admin, clinic)
 */
exports.uploadLogo = asyncHandler(async (req, res, next) => {
  console.log('=== PLATFORM SETTINGS LOGO UPLOAD START ===');
  console.log('Request files:', req.files ? Object.keys(req.files) : 'No files');
  console.log('User:', req.user ? { id: req.user._id, role: req.user.role } : 'No user');

  // Check if files were uploaded
  if (!req.files || Object.keys(req.files).length === 0 || !req.files.logo) {
    console.error('No logo file in request');
    return next(new ErrorResponse('Please upload a logo file', 400));
  }

  const file = req.files.logo;
  console.log('Logo file:', { name: file.name, size: file.size, mimetype: file.mimetype });

  // Validate file type
  if (!file.mimetype.startsWith('image')) {
    return next(new ErrorResponse('Please upload an image file', 400));
  }

  // Check file size (limit to 5MB)
  const maxSize = process.env.MAX_FILE_UPLOAD || 5000000;
  if (file.size > maxSize) {
    return next(new ErrorResponse(`Please upload an image less than ${maxSize / 1000000}MB`, 400));
  }

  const { ownerType, ownerId } = getOwnerInfo(req.user);

  if (!ownerId) {
    return next(new ErrorResponse('User is not associated with any organization', 400));
  }

  // Get or create settings
  let settings = await PlatformSettings.findOne({ ownerType, ownerId });

  if (!settings) {
    // Create new settings if doesn't exist
    settings = await PlatformSettings.create({
      ownerType,
      ownerId,
      organizationName: req.body.organizationName || 'Organization',
      createdBy: req.user._id
    });
  }

  // Create custom filename
  const fileExtension = path.extname(file.name);
  const fileName = `logo_${ownerType}_${ownerId}_${Date.now()}${fileExtension}`;

  // Ensure upload directory exists
  const uploadDir = path.join(__dirname, '../../public/uploads/logos');
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const uploadPath = path.join(uploadDir, fileName);

  // Delete old logo if exists
  if (settings.logo && settings.logo.fileName) {
    const oldLogoPath = path.join(uploadDir, settings.logo.fileName);
    if (fs.existsSync(oldLogoPath)) {
      fs.unlinkSync(oldLogoPath);
      console.log('Deleted old logo:', settings.logo.fileName);
    }
  }

  // Move file to uploads directory
  file.mv(uploadPath, async (err) => {
    if (err) {
      console.error('Error uploading file:', err);
      return next(new ErrorResponse('Problem with file upload', 500));
    }

    // Update settings with new logo
    settings.logo = {
      url: `/uploads/logos/${fileName}`,
      fileName: fileName,
      uploadDate: new Date()
    };
    settings.updatedBy = req.user._id;

    await settings.save();

    console.log('Logo uploaded successfully:', fileName);

    res.status(200).json({
      success: true,
      data: settings.logo
    });
  });
});
