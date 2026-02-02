// src/controllers/institution.controller.js
const Institution = require('../models/institution.model');
const User = require('../models/user.model');
const Device = require('../models/device.model');
const asyncHandler = require('../utils/asyncHandler');
const ErrorResponse = require('../utils/errorResponse');
const fs = require('fs');
const path = require('path');

/**
 * @desc    Get all institutions with filtering and pagination
 * @route   GET /api/institutions
 * @access  Private
 */
exports.getAllInstitutions = asyncHandler(async (req, res, next) => {
  // Extract query parameters for filtering and pagination
  const { 
    name, 
    country, 
    type, 
    status, 
    page = 1, 
    limit = 10, 
    sort = 'name' 
  } = req.query;
  
  // Build query object
  const query = {};
  
  if (name) {
    query.name = { $regex: name, $options: 'i' };
  }
  
  if (country) {
    query.address = { $regex: country, $options: 'i' };
  }
  
  if (type) {
    query.type = type;
  }
  
  if (status) {
    query.status = status;
  }
  
  // Calculate pagination
  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;
  const total = await Institution.countDocuments(query);
  
  // Find institutions with pagination and sorting
  const institutions = await Institution.find(query)
    .sort(sort)
    .skip(startIndex)
    .limit(parseInt(limit));
  
  // Get counts for each institution
  const institutionsWithCounts = await Promise.all(
    institutions.map(async (institution) => {
      const usersCount = await User.countDocuments({ institution: institution._id });
      const devicesCount = await Device.countDocuments({ institution: institution._id });
      
      return {
        ...institution._doc,
        usersCount,
        devicesCount
      };
    })
  );
  
  // Pagination result
  const pagination = {};
  
  if (endIndex < total) {
    pagination.next = {
      page: page + 1,
      limit
    };
  }
  
  if (startIndex > 0) {
    pagination.prev = {
      page: page - 1,
      limit
    };
  }
  
  res.status(200).json({
    success: true,
    count: institutionsWithCounts.length,
    total,
    pagination,
    data: institutionsWithCounts
  });
});

/**
 * @desc    Get institution by ID with detailed information
 * @route   GET /api/institutions/:id
 * @access  Private
 */
exports.getInstitutionById = asyncHandler(async (req, res, next) => {
  const institution = await Institution.findById(req.params.id);
  
  if (!institution) {
    return next(new ErrorResponse(`Institution not found with id of ${req.params.id}`, 404));
  }
  
  // Get additional statistics
  const usersCount = await User.countDocuments({ institution: institution._id });
  const devicesCount = await Device.countDocuments({ institution: institution._id });
  const activeProjectsCount = await Device.countDocuments({ 
    institution: institution._id, 
    status: 'active' 
  });
  
  res.status(200).json({
    success: true,
    data: {
      ...institution._doc,
      usersCount,
      devicesCount,
      activeProjectsCount
    }
  });
});

/**
 * @desc    Get institution profile for current user
 * @route   GET /api/institutions/profile
 * @access  Private/Institution users
 */
exports.getInstitutionProfile = asyncHandler(async (req, res, next) => {
  // Check if user is associated with an institution
  if (!req.user.institution) {
    return next(new ErrorResponse('User is not associated with any institution', 400));
  }
  
  const institution = await Institution.findById(req.user.institution);
  
  if (!institution) {
    return next(new ErrorResponse('Institution not found', 404));
  }
  
  // Get additional statistics for the institution
  const usersCount = await User.countDocuments({ institution: institution._id });
  const devicesCount = await Device.countDocuments({ institution: institution._id });
  const activeProjectsCount = await Device.countDocuments({ 
    institution: institution._id, 
    status: 'active' 
  });
  
  res.status(200).json({
    success: true,
    data: {
      ...institution._doc,
      usersCount,
      devicesCount,
      activeProjectsCount
    }
  });
});

/**
 * @desc    Create new institution
 * @route   POST /api/institutions
 * @access  Private/Admin
 */
exports.createInstitution = asyncHandler(async (req, res, next) => {
  // Validate required fields
  const { name, type, description, address } = req.body;
  
  if (!name || !type || !description) {
    return next(new ErrorResponse('Please provide name, type, and description', 400));
  }
  
  // Check if institution with same name already exists
  const existingInstitution = await Institution.findOne({ 
    name: { $regex: new RegExp('^' + name + '$', 'i') } 
  });
  
  if (existingInstitution) {
    return next(new ErrorResponse('Institution with this name already exists', 400));
  }
  
  // Add creator information
  const institutionData = {
    ...req.body,
    createdBy: req.user._id
  };
  
  // Create institution
  const institution = await Institution.create(institutionData);
  
  res.status(201).json({
    success: true,
    data: institution
  });
});

/**
 * @desc    Update institution by ID
 * @route   PUT /api/institutions/:id
 * @access  Private/Admin
 */
exports.updateInstitution = asyncHandler(async (req, res, next) => {
  // Block company users from modifying institutions
  if (req.user.role === 'company_admin' || req.user.role === 'company_staff') {
    return next(new ErrorResponse('Company users cannot modify institutions', 403));
  }

  let institution = await Institution.findById(req.params.id);

  if (!institution) {
    return next(new ErrorResponse(`Institution not found with id of ${req.params.id}`, 404));
  }

  // Check if name is being changed and if new name already exists
  if (req.body.name && req.body.name !== institution.name) {
    const existingInstitution = await Institution.findOne({ 
      name: { $regex: new RegExp('^' + req.body.name + '$', 'i') },
      _id: { $ne: req.params.id }
    });
    
    if (existingInstitution) {
      return next(new ErrorResponse('Institution with this name already exists', 400));
    }
  }
  
  // Add update information
  req.body.updatedBy = req.user._id;
  req.body.updatedAt = Date.now();
  
  institution = await Institution.findByIdAndUpdate(
    req.params.id,
    req.body,
    {
      new: true,
      runValidators: true
    }
  );
  
  res.status(200).json({
    success: true,
    data: institution
  });
});

/**
 * @desc    Update institution profile for current user
 * @route   PUT /api/institutions/profile
 * @access  Private/Institution Admin
 */
exports.updateInstitutionProfile = asyncHandler(async (req, res, next) => {
  // Check if user is associated with an institution
  if (!req.user.institution) {
    return next(new ErrorResponse('User is not associated with any institution', 400));
  }
  
  // Check if user has permissions to update institution
  if (req.user.role !== 'admin' && req.user.role !== 'institution') {
    return next(new ErrorResponse('Not authorized to update institution profile', 403));
  }
  
  // Check if name is being changed and if new name already exists
  if (req.body.name) {
    const existingInstitution = await Institution.findOne({ 
      name: { $regex: new RegExp('^' + req.body.name + '$', 'i') },
      _id: { $ne: req.user.institution }
    });
    
    if (existingInstitution) {
      return next(new ErrorResponse('Institution with this name already exists', 400));
    }
  }
  
  // Add update information
  req.body.updatedBy = req.user._id;
  req.body.updatedAt = Date.now();
  
  const institution = await Institution.findByIdAndUpdate(
    req.user.institution,
    req.body,
    {
      new: true,
      runValidators: true
    }
  );
  
  if (!institution) {
    return next(new ErrorResponse('Institution not found', 404));
  }
  
  res.status(200).json({
    success: true,
    data: institution
  });
});

/**
 * @desc    Delete institution
 * @route   DELETE /api/institutions/:id
 * @access  Private/Admin
 */
exports.deleteInstitution = asyncHandler(async (req, res, next) => {
  // Block company users from deleting institutions
  if (req.user.role === 'company_admin' || req.user.role === 'company_staff') {
    return next(new ErrorResponse('Company users cannot delete institutions', 403));
  }

  const institution = await Institution.findById(req.params.id);

  if (!institution) {
    return next(new ErrorResponse(`Institution not found with id of ${req.params.id}`, 404));
  }

  // Check if institution has associated users
  const usersCount = await User.countDocuments({ institution: req.params.id });
  if (usersCount > 0) {
    return next(new ErrorResponse('Cannot delete institution with associated users', 400));
  }
  
  // Check if institution has associated devices
  const devicesCount = await Device.countDocuments({ institution: req.params.id });
  if (devicesCount > 0) {
    return next(new ErrorResponse('Cannot delete institution with associated devices', 400));
  }
  
  // Delete associated logo file if exists
  if (institution.logo) {
    const logoPath = path.join(
      process.env.FILE_UPLOAD_PATH || './uploads', 
      institution.logo
    );
    
    if (fs.existsSync(logoPath)) {
      try {
        fs.unlinkSync(logoPath);
      } catch (error) {
        console.error('Error deleting logo file:', error);
      }
    }
  }
  
  // Delete the institution
  await institution.deleteOne();
  
  res.status(200).json({
    success: true,
    data: {},
    message: 'Institution deleted successfully'
  });
});

/**
 * @desc    Upload institution logo
 * @route   POST /api/institutions/upload-logo
 * @access  Private/Institution Admin
 */
exports.uploadLogo = asyncHandler(async (req, res, next) => {
  console.log('=== UPLOAD LOGO START ===');
  console.log('Request body:', req.body);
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
  
  // Determine institution ID
  let institutionId;
  if (req.body.institutionId) {
    // For creation workflow - institution ID passed explicitly
    institutionId = req.body.institutionId;
    console.log('Using institutionId from body:', institutionId);
  } else if (req.user.institution) {
    // For profile update workflow - use user's institution
    institutionId = req.user.institution;
    console.log('Using institutionId from user:', institutionId);
  } else {
    console.error('No institution ID found in request');
    return next(new ErrorResponse('Institution ID is required', 400));
  }

  // Verify institution exists
  const institution = await Institution.findById(institutionId);
  if (!institution) {
    console.error('Institution not found:', institutionId);
    return next(new ErrorResponse('Institution not found', 404));
  }
  console.log('Found institution:', institution.name);
  
  // Check permissions
  const isAdmin = req.user.role === 'admin';
  const isInstitutionAdmin = req.user.role === 'institution' && 
    req.user.institution && 
    req.user.institution.toString() === institutionId;
  
  if (!isAdmin && !isInstitutionAdmin) {
    return next(new ErrorResponse('Not authorized to update institution logo', 403));
  }
  
  // Ensure upload directory exists
  const uploadDir = process.env.FILE_UPLOAD_PATH || './uploads';
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
  
  // Generate unique filename with normalized extension based on MIME type
  const mimeToExt = {
    'image/jpeg': '.jpg',
    'image/jpg': '.jpg',
    'image/png': '.png',
    'image/gif': '.gif',
    'image/webp': '.webp',
    'image/bmp': '.bmp'
  };

  // Use MIME type to determine extension, fallback to original extension
  const fileExtension = mimeToExt[file.mimetype] || path.extname(file.name).toLowerCase();
  const fileName = `institution_logo_${institutionId}_${Date.now()}${fileExtension}`;
  const filePath = path.join(uploadDir, fileName);

  console.log('Generated filename:', fileName);
  console.log('Full file path:', filePath);
  console.log('Upload directory:', uploadDir);

  // Move file to upload directory
  file.mv(filePath, async (err) => {
    if (err) {
      console.error('File upload error:', err);
      return next(new ErrorResponse('Problem with file upload', 500));
    }

    console.log('File moved successfully to:', filePath);
    
    try {
      // Delete old logo if exists
      if (institution.logo) {
        const oldLogoPath = path.join(uploadDir, institution.logo);
        if (fs.existsSync(oldLogoPath)) {
          try {
            fs.unlinkSync(oldLogoPath);
          } catch (deleteError) {
            console.error('Error deleting old logo:', deleteError);
          }
        }
      }
      
      // Update institution with new logo
      console.log('Updating institution in database with logo:', fileName);
      const updatedInstitution = await Institution.findByIdAndUpdate(
        institutionId,
        {
          logo: fileName,
          updatedBy: req.user._id,
          updatedAt: Date.now()
        },
        { new: true }
      );

      console.log('Institution updated successfully');
      console.log('Updated logo field:', updatedInstitution.logo);
      console.log('=== UPLOAD LOGO SUCCESS ===');

      res.status(200).json({
        success: true,
        data: {
          logo: fileName,
          logoUrl: `/uploads/${fileName}`,
          institution: updatedInstitution
        },
        message: 'Logo uploaded successfully'
      });
    } catch (dbError) {
      // If database update fails, clean up uploaded file
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      console.error('Database update error:', dbError);
      return next(new ErrorResponse('Error updating institution with logo', 500));
    }
  });
});

/**
 * @desc    Get institution users
 * @route   GET /api/institutions/:id/users
 * @access  Private/Institution Admin
 */
exports.getInstitutionUsers = asyncHandler(async (req, res, next) => {
  const institution = await Institution.findById(req.params.id);
  
  if (!institution) {
    return next(new ErrorResponse(`Institution not found with id of ${req.params.id}`, 404));
  }
  
  // Check permissions
  const isAdmin = req.user.role === 'admin';
  const isInstitutionAdmin = req.user.role === 'institution' && 
    req.user.institution && 
    req.user.institution.toString() === req.params.id;
  
  if (!isAdmin && !isInstitutionAdmin) {
    return next(new ErrorResponse('Not authorized to view institution users', 403));
  }
  
  // Get users with pagination
  const { page = 1, limit = 10, role, status } = req.query;
  const query = { institution: req.params.id };
  
  if (role) {
    query.role = role;
  }
  
  if (status) {
    query.status = status;
  }
  
  const users = await User.find(query)
    .select('-password')
    .sort({ name: 1 })
    .skip((page - 1) * limit)
    .limit(parseInt(limit));
  
  const total = await User.countDocuments(query);
  
  res.status(200).json({
    success: true,
    count: users.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / limit),
    data: users
  });
});

/**
 * @desc    Get institution devices
 * @route   GET /api/institutions/:id/devices
 * @access  Private
 */
exports.getInstitutionProjects = asyncHandler(async (req, res, next) => {
  const institution = await Institution.findById(req.params.id);
  
  if (!institution) {
    return next(new ErrorResponse(`Institution not found with id of ${req.params.id}`, 404));
  }
  
  // Get devices with filtering and pagination
  const { page = 1, limit = 10, status, type } = req.query;
  const query = { institution: req.params.id };
  
  if (status) {
    query.status = status;
  }
  
  if (type) {
    query.type = type;
  }
  
  const devices = await Device.find(query)
    .populate('createdBy', 'name email')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(parseInt(limit));
  
  const total = await Device.countDocuments(query);
  
  res.status(200).json({
    success: true,
    count: devices.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / limit),
    data: devices
  });
});

/**
 * @desc    Get institution statistics and analytics
 * @route   GET /api/institutions/:id/stats
 * @access  Private/Institution Admin
 */
exports.getInstitutionStats = asyncHandler(async (req, res, next) => {
  const institution = await Institution.findById(req.params.id);
  
  if (!institution) {
    return next(new ErrorResponse(`Institution not found with id of ${req.params.id}`, 404));
  }
  
  // Check permissions
  const isAdmin = req.user.role === 'admin';
  const isInstitutionAdmin = req.user.role === 'institution' && 
    req.user.institution && 
    req.user.institution.toString() === req.params.id;
  
  if (!isAdmin && !isInstitutionAdmin) {
    return next(new ErrorResponse('Not authorized to view institution statistics', 403));
  }
  
  // Get comprehensive statistics
  const [
    usersCount,
    devicesCount,
    activeProjectsCount,
    completedProjectsCount,
    recentUsers,
    recentProjects,
    usersByRole,
    devicesByStatus
  ] = await Promise.all([
    User.countDocuments({ institution: req.params.id }),
    Device.countDocuments({ institution: req.params.id }),
    Device.countDocuments({ institution: req.params.id, status: 'active' }),
    Device.countDocuments({ institution: req.params.id, status: 'completed' }),
    User.find({ institution: req.params.id })
      .select('name email role createdAt')
      .sort({ createdAt: -1 })
      .limit(5),
    Device.find({ institution: req.params.id })
      .select('name status type createdAt')
      .sort({ createdAt: -1 })
      .limit(5),
    User.aggregate([
      { $match: { institution: institution._id } },
      { $group: { _id: '$role', count: { $sum: 1 } } }
    ]),
    Device.aggregate([
      { $match: { institution: institution._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ])
  ]);
  
  res.status(200).json({
    success: true,
    data: {
      overview: {
        usersCount,
        devicesCount,
        activeProjectsCount,
        completedProjectsCount
      },
      recent: {
        users: recentUsers,
        devices: recentProjects
      },
      analytics: {
        usersByRole,
        devicesByStatus
      }
    }
  });
});