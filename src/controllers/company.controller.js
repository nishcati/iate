// src/controllers/company.controller.js
const asyncHandler = require('../utils/asyncHandler');
const ErrorResponse = require('../utils/errorResponse');
const Company = require('../models/company.model');
const User = require('../models/user.model');
const Device = require('../models/device.model');
const DeviceMapping = require('../models/deviceMapping.model');

// @desc    Get all companies
// @route   GET /api/companies
// @access  Private (Admin only)
exports.getCompanies = asyncHandler(async (req, res, next) => {
  const { search, status, sort = '-createdAt', page = 1, limit = 10 } = req.query;

  // Build query
  const query = {};

  // Search by name
  if (search) {
    query.name = { $regex: search, $options: 'i' };
  }

  // Filter by status
  if (status) {
    query.status = status;
  }

  // Pagination
  const skip = (page - 1) * limit;

  const companies = await Company.find(query)
    .sort(sort)
    .skip(skip)
    .limit(parseInt(limit))
    .populate('createdBy', 'name email')
    .populate('updatedBy', 'name email');

  const total = await Company.countDocuments(query);

  res.status(200).json({
    success: true,
    count: companies.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / limit),
    data: companies
  });
});

// @desc    Get single company
// @route   GET /api/companies/:id
// @access  Private (Admin, Company Admin for own company)
exports.getCompany = asyncHandler(async (req, res, next) => {
  const company = await Company.findById(req.params.id)
    .populate('createdBy', 'name email')
    .populate('updatedBy', 'name email')
    .populate('staff', 'name email role')
    .populate('devices', 'name type status');

  if (!company) {
    return next(new ErrorResponse('Company not found', 404));
  }

  // Check authorization - company admin can only view their own company
  if (
    req.user.role === 'company_admin' &&
    company._id.toString() !== req.user.company?.toString()
  ) {
    return next(new ErrorResponse('Not authorized to access this company', 403));
  }

  res.status(200).json({
    success: true,
    data: company
  });
});

// @desc    Create new company
// @route   POST /api/companies
// @access  Private (Admin only)
exports.createCompany = asyncHandler(async (req, res, next) => {
  // Add user who created the company
  req.body.createdBy = req.user._id;

  const company = await Company.create(req.body);

  res.status(201).json({
    success: true,
    data: company
  });
});

// @desc    Update company
// @route   PUT /api/companies/:id
// @access  Private (Admin, Company Admin for own company)
exports.updateCompany = asyncHandler(async (req, res, next) => {
  let company = await Company.findById(req.params.id);

  if (!company) {
    return next(new ErrorResponse('Company not found', 404));
  }

  // Check authorization - company admin can only update their own company
  if (
    req.user.role === 'company_admin' &&
    company._id.toString() !== req.user.company?.toString()
  ) {
    return next(new ErrorResponse('Not authorized to update this company', 403));
  }

  // Add user who updated
  req.body.updatedBy = req.user._id;
  req.body.updatedAt = Date.now();

  company = await Company.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  res.status(200).json({
    success: true,
    data: company
  });
});

// @desc    Delete company
// @route   DELETE /api/companies/:id
// @access  Private (Admin only)
exports.deleteCompany = asyncHandler(async (req, res, next) => {
  const company = await Company.findById(req.params.id);

  if (!company) {
    return next(new ErrorResponse('Company not found', 404));
  }

  // Check if company has users
  const users = await User.countDocuments({ company: company._id });
  if (users > 0) {
    return next(
      new ErrorResponse(
        `Cannot delete company with ${users} active user(s). Please remove or reassign users first.`,
        400
      )
    );
  }

  // Check if company has devices
  const devices = await Device.countDocuments({ company: company._id });
  if (devices > 0) {
    return next(
      new ErrorResponse(
        `Cannot delete company with ${devices} device(s). Please remove or reassign devices first.`,
        400
      )
    );
  }

  await company.remove();

  res.status(200).json({
    success: true,
    data: {}
  });
});

// @desc    Get company staff
// @route   GET /api/companies/:id/staff
// @access  Private (Admin, Company Admin for own company)
exports.getCompanyStaff = asyncHandler(async (req, res, next) => {
  const company = await Company.findById(req.params.id);

  if (!company) {
    return next(new ErrorResponse('Company not found', 404));
  }

  // Check authorization
  if (
    req.user.role === 'company_admin' &&
    company._id.toString() !== req.user.company?.toString()
  ) {
    return next(new ErrorResponse('Not authorized to access this company', 403));
  }

  const staff = await User.find({ company: company._id })
    .select('-password')
    .sort('-createdAt');

  res.status(200).json({
    success: true,
    count: staff.length,
    data: staff
  });
});

// @desc    Get company devices
// @route   GET /api/companies/:id/devices
// @access  Private (Admin, Company Admin for own company)
exports.getCompanyDevices = asyncHandler(async (req, res, next) => {
  const company = await Company.findById(req.params.id);

  if (!company) {
    return next(new ErrorResponse('Company not found', 404));
  }

  // Check authorization
  if (
    req.user.role === 'company_admin' &&
    company._id.toString() !== req.user.company?.toString()
  ) {
    return next(new ErrorResponse('Not authorized to access this company', 403));
  }

  const devices = await Device.find({ company: company._id })
    .populate('createdBy', 'name email')
    .sort('-createdAt');

  res.status(200).json({
    success: true,
    count: devices.length,
    data: devices
  });
});

// @desc    Get company orders/device mappings
// @route   GET /api/companies/:id/orders
// @access  Private (Admin, Company Admin for own company)
exports.getCompanyOrders = asyncHandler(async (req, res, next) => {
  const company = await Company.findById(req.params.id);

  if (!company) {
    return next(new ErrorResponse('Company not found', 404));
  }

  // Check authorization
  if (
    req.user.role === 'company_admin' &&
    company._id.toString() !== req.user.company?.toString()
  ) {
    return next(new ErrorResponse('Not authorized to access this company', 403));
  }

  const { staffId, status, page = 1, limit = 10 } = req.query;

  // Build query
  const query = { createdByCompany: company._id };

  // Filter by staff member
  if (staffId) {
    query.createdBy = staffId;
  }

  // Filter by status
  if (status) {
    query.status = status;
  }

  // Pagination
  const skip = (page - 1) * limit;

  const orders = await DeviceMapping.find(query)
    .populate('patient', 'firstName lastName')
    .populate('device', 'name type')
    .populate('createdBy', 'name email')
    .sort('-createdAt')
    .skip(skip)
    .limit(parseInt(limit));

  const total = await DeviceMapping.countDocuments(query);

  res.status(200).json({
    success: true,
    count: orders.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / limit),
    data: orders
  });
});

// @desc    Get company statistics
// @route   GET /api/companies/:id/stats
// @access  Private (Admin, Company Admin for own company)
exports.getCompanyStats = asyncHandler(async (req, res, next) => {
  const company = await Company.findById(req.params.id);

  if (!company) {
    return next(new ErrorResponse('Company not found', 404));
  }

  // Check authorization
  if (
    req.user.role === 'company_admin' &&
    company._id.toString() !== req.user.company?.toString()
  ) {
    return next(new ErrorResponse('Not authorized to access this company', 403));
  }

  // Get staff count
  const staffCount = await User.countDocuments({ company: company._id });

  // Get devices count
  const devicesCount = await Device.countDocuments({ company: company._id });

  // Get orders count
  const ordersCount = await DeviceMapping.countDocuments({ createdByCompany: company._id });

  // Get orders by status
  const ordersByStatus = await DeviceMapping.aggregate([
    { $match: { createdByCompany: company._id } },
    { $group: { _id: '$status', count: { $sum: 1 } } }
  ]);

  // Get recent orders
  const recentOrders = await DeviceMapping.find({ createdByCompany: company._id })
    .populate('patient', 'firstName lastName')
    .populate('device', 'name')
    .sort('-createdAt')
    .limit(5);

  res.status(200).json({
    success: true,
    data: {
      staffCount,
      devicesCount,
      ordersCount,
      ordersByStatus,
      recentOrders
    }
  });
});
