// src/middleware/auth.js
const jwt = require('jsonwebtoken');
const asyncHandler = require('../utils/asyncHandler');
const ErrorResponse = require('../utils/errorResponse');
const User = require('../models/user.model');
const config = require('../config/jwt');

// Protect routes
exports.protect = asyncHandler(async (req, res, next) => {
  let token;

  // Get token from Authorization header
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    // Set token from Bearer token
    token = req.headers.authorization.split(' ')[1];
  }

  // Make sure token exists
  if (!token) {
    return next(new ErrorResponse('Not authorized to access this route', 401));
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, config.jwtSecret);

    // Set user to req.user
    req.user = await User.findById(decoded.id);

    if (!req.user) {
      return next(new ErrorResponse('User not found', 404));
    }

    next();
  } catch (err) {
    return next(new ErrorResponse('Not authorized to access this route', 401));
  }
});

// Grant access to specific roles
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ErrorResponse('Not authorized to access this route', 401));
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new ErrorResponse(
          `User role ${req.user.role} is not authorized to access this route`,
          403
        )
      );
    }
    next();
  };
};

// Check if user can modify institution data
exports.canModifyInstitution = (req, res, next) => {
  const userRole = req.user.role;

  // Company users cannot modify institutions
  if (userRole === 'company_admin' || userRole === 'company_staff') {
    return next(
      new ErrorResponse(
        'Company users are not authorized to modify institutions',
        403
      )
    );
  }

  next();
};

// Validate ownership of a resource
exports.validateOwnership = (model) => {
  return asyncHandler(async (req, res, next) => {
    const Model = require(`../models/${model}.model`);
    const resourceId = req.params.id;
    const resource = await Model.findById(resourceId);

    if (!resource) {
      return next(new ErrorResponse(`${model} not found`, 404));
    }

    const userRole = req.user.role;

    // Admin has access to everything
    if (userRole === 'admin') {
      return next();
    }

    // Check company ownership
    if (userRole === 'company_admin' || userRole === 'company_staff') {
      if (resource.company && resource.company.toString() !== req.user.company?.toString()) {
        return next(
          new ErrorResponse('Not authorized to access this resource', 403)
        );
      }
    }

    // Check institution ownership
    if (userRole === 'institution' || userRole === 'clinician') {
      if (resource.institution && resource.institution.toString() !== req.user.institution?.toString()) {
        return next(
          new ErrorResponse('Not authorized to access this resource', 403)
        );
      }
    }

    // Check if user created the resource
    if (resource.createdBy && resource.createdBy.toString() !== req.user._id.toString()) {
      // Staff can only access their own resources
      if (userRole === 'company_staff' || userRole === 'clinic') {
        return next(
          new ErrorResponse('Not authorized to access this resource', 403)
        );
      }
    }

    next();
  });
};

// Check permission for specific action
exports.checkPermission = (resource, action) => {
  return (req, res, next) => {
    const userRole = req.user.role;

    const permissions = {
      device: {
        create: ['admin', 'company_admin', 'institution'],
        edit: ['admin', 'company_admin', 'institution'],
        delete: ['admin', 'company_admin', 'institution'],
        view: ['admin', 'company_admin', 'company_staff', 'institution', 'clinician', 'clinic']
      },
      patient: {
        create: ['admin', 'company_admin', 'company_staff', 'institution', 'clinician', 'clinic'],
        edit: ['admin', 'company_admin', 'institution', 'clinician', 'clinic'],
        delete: ['admin', 'institution', 'clinician', 'clinic'],
        view: ['admin', 'company_admin', 'company_staff', 'institution', 'clinician', 'clinic']
      },
      deviceMapping: {
        create: ['admin', 'company_staff', 'clinician', 'clinic'],
        edit: ['admin', 'clinician', 'institution'],
        delete: ['admin', 'institution'],
        view: ['admin', 'company_admin', 'company_staff', 'institution', 'clinician', 'clinic'],
        changeStatus: ['admin', 'clinician', 'institution']
      },
      institution: {
        create: ['admin'],
        edit: ['admin', 'institution'],
        delete: ['admin'],
        view: ['admin', 'company_admin', 'company_staff', 'institution', 'clinician', 'clinic'],
        block: ['admin']
      },
      company: {
        create: ['admin'],
        edit: ['admin', 'company_admin'],
        delete: ['admin'],
        view: ['admin', 'company_admin']
      },
      assessment: {
        create: ['admin', 'institution', 'clinician', 'clinic'],
        edit: ['admin', 'institution', 'clinician', 'clinic'],
        delete: ['admin', 'institution', 'clinician', 'clinic'],
        view: ['admin', 'institution', 'clinician', 'clinic']
      }
    };

    if (!permissions[resource] || !permissions[resource][action]) {
      return next(
        new ErrorResponse('Invalid permission configuration', 500)
      );
    }

    if (!permissions[resource][action].includes(userRole)) {
      return next(
        new ErrorResponse(
          `Not authorized to ${action} ${resource}`,
          403
        )
      );
    }

    next();
  };
};