// src/controllers/user.controller.js
const User = require('../models/user.model');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
exports.getUsers = asyncHandler(async (req, res, next) => {
  const userRole = req.user.role;
  let filter = {};

  // ALWAYS exclude the current user from the list (don't show themselves)
  filter._id = { $ne: req.user._id };

  // Filter out admin users from the list
  filter.role = { $ne: 'admin' };

  // Role-based filtering
  if (userRole === 'admin') {
    // Super admin sees all users (except admins and themselves)
    // No additional filters needed
  } else if (userRole === 'company_admin') {
    // Company admin sees only users in their company (created by them or in their company)
    filter.company = req.user.company;
  } else if (userRole === 'institution') {
    // Institution admin sees only users in their institution (created by them or in their institution)
    filter.institution = req.user.institution;
  } else {
    // Other roles: only see users they directly created
    filter.createdBy = req.user._id;
  }

  console.log('User filter:', filter, 'Role:', userRole, 'Current User ID:', req.user._id);

  const users = await User.find(filter)
    .populate('institution', 'name')
    .populate('company', 'name')
    .populate('createdBy', 'name email')
    .select('-password'); // Don't send passwords

  res.status(200).json({
    success: true,
    count: users.length,
    data: users
  });
});

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Private/Admin
exports.getUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id)
    .populate('institution', 'name')
    .populate('company', 'name');

  if (!user) {
    return next(
      new ErrorResponse(`User not found with id of ${req.params.id}`, 404)
    );
  }

  // Check permissions - users can only view users under their organization
  const currentUserRole = req.user.role;

  if (currentUserRole === 'company_admin') {
    // Company admin can only view users in their company
    if (!user.company || user.company._id.toString() !== req.user.company.toString()) {
      return next(
        new ErrorResponse('Not authorized to view this user', 403)
      );
    }
  } else if (currentUserRole === 'institution') {
    // Institution admin can only view users in their institution
    if (!user.institution || user.institution._id.toString() !== req.user.institution.toString()) {
      return next(
        new ErrorResponse('Not authorized to view this user', 403)
      );
    }
  }
  // Super admin can view all users

  res.status(200).json({
    success: true,
    data: user
  });
});

// @desc    Create user
// @route   POST /api/users
// @access  Private/Admin
exports.createUser = asyncHandler(async (req, res, next) => {
  const newUserRole = req.body.role;
  const currentUserRole = req.user.role;

  console.log('Creating user with role:', newUserRole, 'by user role:', currentUserRole);

  // Role-based restrictions on who can create what
  if (currentUserRole === 'company_admin') {
    // Company admin can ONLY create company_staff
    if (newUserRole !== 'company_staff') {
      return next(new ErrorResponse('Company admins can only create company staff users', 403));
    }
    // Auto-assign to their company
    req.body.company = req.user.company;
  } else if (currentUserRole === 'institution') {
    // Institution admin can ONLY create clinicians
    if (newUserRole !== 'clinician') {
      return next(new ErrorResponse('Institution admins can only create clinician users', 403));
    }
    // Auto-assign to their institution
    req.body.institution = req.user.institution;

    // Validate clinician tags
    if (!req.body.clinicianTags || req.body.clinicianTags.length === 0) {
      return next(new ErrorResponse('At least one clinician tag is required for clinicians', 400));
    }
  } else if (currentUserRole === 'admin') {
    // Super admin can create: company_admin, institution, clinic, and staff under institutions
    const allowedRoles = ['company_admin', 'company_staff', 'institution', 'clinician', 'clinic', 'staff'];

    if (!allowedRoles.includes(newUserRole)) {
      return next(new ErrorResponse(`Super admin cannot create users with role: ${newUserRole}`, 403));
    }

    // Validation for super admin creating users
    if (newUserRole === 'company_admin' || newUserRole === 'company_staff') {
      if (!req.body.company) {
        return next(new ErrorResponse('Company is required for company users', 400));
      }
    }

    if (newUserRole === 'clinician') {
      if (!req.body.clinicianTags || req.body.clinicianTags.length === 0) {
        return next(new ErrorResponse('At least one clinician tag is required for clinicians', 400));
      }
      if (!req.body.institution) {
        return next(new ErrorResponse('Institution is required for clinicians', 400));
      }
    }

    if (newUserRole === 'institution' || newUserRole === 'staff') {
      if (!req.body.institution) {
        return next(new ErrorResponse('Institution is required for this role', 400));
      }
    }

    if (newUserRole === 'clinic') {
      if (!req.body.clinicName) {
        return next(new ErrorResponse('Clinic name is required for clinic users', 400));
      }
    }
  }

  // Set createdBy
  req.body.createdBy = req.user.id;

  const user = await User.create(req.body);

  // Don't return password
  const userObj = user.toObject();
  delete userObj.password;

  res.status(201).json({
    success: true,
    data: userObj
  });
});

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private/Admin
exports.updateUser = asyncHandler(async (req, res, next) => {
  let user = await User.findById(req.params.id);

  if (!user) {
    return next(
      new ErrorResponse(`User not found with id of ${req.params.id}`, 404)
    );
  }

  // Check permissions - users can only update users under their organization
  const currentUserRole = req.user.role;

  if (currentUserRole === 'company_admin') {
    // Company admin can only update users in their company
    if (!user.company || user.company.toString() !== req.user.company.toString()) {
      return next(
        new ErrorResponse('Not authorized to update this user', 403)
      );
    }
    // Prevent changing company
    delete req.body.company;
    delete req.body.institution;
  } else if (currentUserRole === 'institution') {
    // Institution admin can only update users in their institution
    if (!user.institution || user.institution.toString() !== req.user.institution.toString()) {
      return next(
        new ErrorResponse('Not authorized to update this user', 403)
      );
    }
    // Prevent changing institution
    delete req.body.institution;
    delete req.body.company;
  }
  // Super admin can update all users

  // Prevent changing critical fields
  delete req.body.password; // Use separate endpoint for password change
  delete req.body.role; // Prevent role changes for security

  user = await User.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  res.status(200).json({
    success: true,
    data: user
  });
});

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
exports.deleteUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return next(
      new ErrorResponse(`User not found with id of ${req.params.id}`, 404)
    );
  }

  // Check permissions - users can only delete users under their organization
  const currentUserRole = req.user.role;

  if (currentUserRole === 'company_admin') {
    // Company admin can only delete users in their company
    if (!user.company || user.company.toString() !== req.user.company.toString()) {
      return next(
        new ErrorResponse('Not authorized to delete this user', 403)
      );
    }
  } else if (currentUserRole === 'institution') {
    // Institution admin can only delete users in their institution
    if (!user.institution || user.institution.toString() !== req.user.institution.toString()) {
      return next(
        new ErrorResponse('Not authorized to delete this user', 403)
      );
    }
  }
  // Super admin can delete all users

  await user.deleteOne();

  res.status(200).json({
    success: true,
    data: {}
  });
});