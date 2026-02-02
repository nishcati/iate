// src/controllers/device.controller.js - COMPLETE FIXED VERSION
const Device = require('../models/device.model');
const Institution = require('../models/institution.model');
const User = require('../models/user.model');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../utils/asyncHandler');
const path = require('path');
const fs = require('fs');

/**
 * Helper function to check device ownership authorization
 * @param {Object} device - Device document
 * @param {Object} user - Request user object
 * @returns {boolean} - True if authorized, false otherwise
 */
const checkDeviceOwnership = (device, user) => {
  // Super admin has access to all devices
  if (user.role === 'admin') {
    return true;
  }

  // Check company ownership
  if (device.ownerType === 'company') {
    if (!user.company || !device.company) {
      return false;
    }
    return device.company.toString() === user.company.toString();
  }

  // Check institution ownership
  if (device.ownerType === 'institution') {
    if (!user.institution || !device.institution) {
      return false;
    }
    return device.institution.toString() === user.institution.toString();
  }

  // If no owner type or unrecognized, deny access
  return false;
};

/**
 * @desc    Get all devices
 * @route   GET /api/devices
 * @access  Private
 */
exports.getDevices = asyncHandler(async (req, res, next) => {
  const userRole = req.user.role;
  let filter = {};

  // Check if filtering by institution (route parameter)
  if (req.params.institutionId) {
    filter.institution = req.params.institutionId;
    filter.ownerType = 'institution';
  } else {
    // Role-based filtering
    if (userRole === 'admin') {
      // Admin sees all devices
    } else if (userRole === 'company_admin' || userRole === 'company_staff') {
      // Company users see only their company's devices
      filter.company = req.user.company;
      filter.ownerType = 'company';
    } else if (userRole === 'institution' || userRole === 'clinician') {
      // Institution users see only their institution's devices
      filter.institution = req.user.institution;
      filter.ownerType = 'institution';
    } else if (userRole === 'clinic') {
      // Clinic users can see all devices (for ordering purposes, read-only)
      // No filter applied
    } else if (req.user.institution) {
      // Fallback for other roles with institution
      filter.institution = req.user.institution;
    }
  }

  // Apply additional filters
  if (req.query.name) {
    filter.name = new RegExp(req.query.name, 'i');
  }

  if (req.query.type) {
    filter.type = req.query.type;
  }

  if (req.query.status) {
    filter.status = req.query.status;
  }

  if (req.query.targetUser) {
    filter.targetUsers = { $in: [req.query.targetUser] };
  }

  if (req.query.ownerType) {
    filter.ownerType = req.query.ownerType;
  }

  console.log('Device filter:', filter, 'Role:', userRole);

  // Pagination
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;
  const total = await Device.countDocuments(filter);

  // Execute query with population
  const devices = await Device.find(filter)
    .populate('institution', 'name')
    .populate('company', 'name')
    .populate('createdBy', 'name')
    .skip(startIndex)
    .limit(limit);

  // Pagination results
  const pagination = {};

  if (endIndex < total) {
    pagination.next = { page: page + 1, limit };
  }

  if (startIndex > 0) {
    pagination.prev = { page: page - 1, limit };
  }

  res.status(200).json({
    success: true,
    count: devices.length,
    pagination,
    total,
    data: devices
  });
});

/**
 * @desc    Get single device
 * @route   GET /api/devices/:id
 * @access  Private
 */
exports.getDevice = asyncHandler(async (req, res, next) => {
  const device = await Device.findById(req.params.id)
    .populate('institution', 'name')
    .populate('company', 'name')
    .populate('createdBy', 'name');

  if (!device) {
    return next(new ErrorResponse(`Device not found with id of ${req.params.id}`, 404));
  }

  const userRole = req.user.role;

  // Authorization check
  if (userRole !== 'admin' && userRole !== 'clinic' && userRole !== 'clinician') {
    // Check company ownership
    if (device.ownerType === 'company') {
      if (!req.user.company || device.company._id.toString() !== req.user.company.toString()) {
        return next(new ErrorResponse(`Not authorized to access this device`, 403));
      }
    }
    // Check institution ownership
    else if (device.ownerType === 'institution') {
      if (!req.user.institution || device.institution._id.toString() !== req.user.institution.toString()) {
        return next(new ErrorResponse(`Not authorized to access this device`, 403));
      }
    }
  }
  
  // Transform field names for frontend compatibility
  const deviceData = device.toObject();
  deviceData.inputs = deviceData.inputMeasurements || [];
  deviceData.outputs = deviceData.outputMeasurements || [];
  delete deviceData.inputMeasurements;
  delete deviceData.outputMeasurements;
  
  res.status(200).json({
    success: true,
    data: deviceData
  });
});

/**
 * @desc    Create new device
 * @route   POST /api/devices
 * @access  Private/Institution/Admin
 */
exports.createDevice = asyncHandler(async (req, res, next) => {
  const userRole = req.user.role;

  console.log('Creating device. User role:', userRole);

  // Set creator
  req.body.createdBy = req.user.id;

  // Determine owner type and set ownership
  if (userRole === 'company_admin') {
    req.body.company = req.user.company;
    req.body.ownerType = 'company';
    delete req.body.institution; // Remove institution if provided
  } else if (userRole === 'institution') {
    if (!req.body.institution) {
      req.body.institution = req.params.institutionId || req.user.institution;
    }
    req.body.ownerType = 'institution';
    delete req.body.company; // Remove company if provided

    // Verify institution exists
    const institution = await Institution.findById(req.body.institution);
    if (!institution) {
      return next(new ErrorResponse(`Institution not found with id of ${req.body.institution}`, 404));
    }

    // Authorization check
    if (userRole !== 'admin' && institution._id.toString() !== req.user.institution.toString()) {
      return next(new ErrorResponse(`Not authorized to add a device to this institution`, 403));
    }
  } else if (userRole === 'admin') {
    // Admin must specify ownerType
    if (!req.body.ownerType) {
      return next(new ErrorResponse('Admin must specify ownerType (company or institution)', 400));
    }

    if (req.body.ownerType === 'company' && !req.body.company) {
      return next(new ErrorResponse('Company ID is required for company-owned devices', 400));
    }

    if (req.body.ownerType === 'institution' && !req.body.institution) {
      return next(new ErrorResponse('Institution ID is required for institution-owned devices', 400));
    }
  } else {
    return next(new ErrorResponse('Only company admins and institutions can create devices', 403));
  }

  console.log('Device ownership:', {
    ownerType: req.body.ownerType,
    company: req.body.company,
    institution: req.body.institution
  });

  const device = await Device.create(req.body);

  res.status(201).json({
    success: true,
    data: device
  });
});

/**
 * @desc    Update device
 * @route   PUT /api/devices/:id
 * @access  Private/Institution/Admin
 */
exports.updateDevice = asyncHandler(async (req, res, next) => {
  let device = await Device.findById(req.params.id);

  if (!device) {
    return next(new ErrorResponse(`Device not found with id of ${req.params.id}`, 404));
  }

  const userRole = req.user.role;

  // Ownership validation
  if (userRole !== 'admin') {
    if (device.ownerType === 'company') {
      if (!req.user.company || device.company.toString() !== req.user.company.toString()) {
        return next(new ErrorResponse(`Not authorized to update this device`, 403));
      }
    } else if (device.ownerType === 'institution') {
      if (!req.user.institution || device.institution.toString() !== req.user.institution.toString()) {
        return next(new ErrorResponse(`Not authorized to update this device`, 403));
      }
    }
  }

  // Prevent changing ownership fields
  delete req.body.company;
  delete req.body.institution;
  delete req.body.ownerType;
  delete req.body.createdBy;

  // Set updatedBy and updatedAt
  req.body.updatedBy = req.user.id;
  req.body.updatedAt = Date.now();

  device = await Device.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  res.status(200).json({
    success: true,
    data: device
  });
});

/**
 * @desc    Delete device
 * @route   DELETE /api/devices/:id
 * @access  Private/Institution/Admin
 */
exports.deleteDevice = asyncHandler(async (req, res, next) => {
  const device = await Device.findById(req.params.id);

  if (!device) {
    return next(new ErrorResponse(`Device not found with id of ${req.params.id}`, 404));
  }

  const userRole = req.user.role;

  // Ownership validation
  if (userRole !== 'admin') {
    if (device.ownerType === 'company') {
      if (!req.user.company || device.company.toString() !== req.user.company.toString()) {
        return next(new ErrorResponse(`Not authorized to delete this device`, 403));
      }
    } else if (device.ownerType === 'institution') {
      if (!req.user.institution || device.institution.toString() !== req.user.institution.toString()) {
        return next(new ErrorResponse(`Not authorized to delete this device`, 403));
      }
    }
  }

  // Clean up associated files
  await cleanupDeviceFiles(device);

  await device.deleteOne();
  
  res.status(200).json({
    success: true,
    data: {}
  });
});

// ================== INPUT MANAGEMENT ==================

/**
 * @desc    Add inputs to device
 * @route   POST /api/devices/:id/inputs
 * @access  Private/Institution/Admin
 */
exports.addInputs = asyncHandler(async (req, res, next) => {
  const device = await Device.findById(req.params.id);

  if (!device) {
    return next(new ErrorResponse(`Device not found with id of ${req.params.id}`, 404));
  }

  // Authorization check
  const userRole = req.user.role;

  if (userRole !== 'admin') {
    // Check company ownership
    if (device.ownerType === 'company') {
      if (!req.user.company || device.company.toString() !== req.user.company.toString()) {
        return next(new ErrorResponse(`Not authorized to modify this device`, 403));
      }
    }
    // Check institution ownership
    else if (device.ownerType === 'institution') {
      if (!req.user.institution || device.institution.toString() !== req.user.institution.toString()) {
        return next(new ErrorResponse(`Not authorized to modify this device`, 403));
      }
    }
  }
  
  const inputsToAdd = req.body.inputs || [req.body];
  
  // Validate inputs
  for (const input of inputsToAdd) {
    if (!input.name || !input.name.trim()) {
      return next(new ErrorResponse(`Input name is required`, 400));
    }
    if (!input.description || !input.description.trim()) {
      return next(new ErrorResponse(`Input description is required`, 400));
    }
    if (!input.unit || !input.unit.trim()) {
      return next(new ErrorResponse(`Input unit is required`, 400));
    }
  }
  
  // Initialize inputMeasurements array if it doesn't exist
  if (!device.inputMeasurements) {
    device.inputMeasurements = [];
  }
  
  // 🔧 FIXED: Improved input handling for single vs multiple
  let createdInputs;
  
  if (req.body.inputs && Array.isArray(req.body.inputs)) {
    // Replace all inputs
    device.inputMeasurements = inputsToAdd;
    createdInputs = device.inputMeasurements;
  } else {
    // Add single input
    device.inputMeasurements.push(req.body);
    
    // Save first to generate _id
    await device.save();
    
    // Get the newly created input (last one with generated _id)
    createdInputs = device.inputMeasurements[device.inputMeasurements.length - 1];
  }
  
  // Save again if we replaced all
  if (req.body.inputs && Array.isArray(req.body.inputs)) {
    await device.save();
  }
  
  res.status(201).json({
    success: true,
    data: createdInputs,
    // 🆕 NEW: Include input ID for single creation
    inputId: !Array.isArray(req.body.inputs) ? createdInputs._id : null
  });
});

/**
 * @desc    Update input
 * @route   PUT /api/devices/:id/inputs/:inputId
 * @access  Private/Institution/Admin
 */
exports.updateInput = asyncHandler(async (req, res, next) => {
  const device = await Device.findById(req.params.id);

  if (!device) {
    return next(new ErrorResponse(`Device not found with id of ${req.params.id}`, 404));
  }

  // Authorization check
  const userRole = req.user.role;

  if (userRole !== 'admin') {
    // Check company ownership
    if (device.ownerType === 'company') {
      if (!req.user.company || device.company.toString() !== req.user.company.toString()) {
        return next(new ErrorResponse(`Not authorized to modify this device`, 403));
      }
    }
    // Check institution ownership
    else if (device.ownerType === 'institution') {
      if (!req.user.institution || device.institution.toString() !== req.user.institution.toString()) {
        return next(new ErrorResponse(`Not authorized to modify this device`, 403));
      }
    }
  }
  
  const input = device.inputMeasurements.id(req.params.inputId);
  if (!input) {
    return next(new ErrorResponse(`Input not found with id of ${req.params.inputId}`, 404));
  }
  
  // Update input fields
  Object.keys(req.body).forEach(key => {
    input[key] = req.body[key];
  });
  
  await device.save();
  
  res.status(200).json({
    success: true,
    data: input
  });
});

/**
 * @desc    Delete input
 * @route   DELETE /api/devices/:id/inputs/:inputId
 * @access  Private/Institution/Admin
 */
exports.deleteInput = asyncHandler(async (req, res, next) => {
  const device = await Device.findById(req.params.id);

  if (!device) {
    return next(new ErrorResponse(`Device not found with id of ${req.params.id}`, 404));
  }

  // Authorization check
  const userRole = req.user.role;

  if (userRole !== 'admin') {
    // Check company ownership
    if (device.ownerType === 'company') {
      if (!req.user.company || device.company.toString() !== req.user.company.toString()) {
        return next(new ErrorResponse(`Not authorized to modify this device`, 403));
      }
    }
    // Check institution ownership
    else if (device.ownerType === 'institution') {
      if (!req.user.institution || device.institution.toString() !== req.user.institution.toString()) {
        return next(new ErrorResponse(`Not authorized to modify this device`, 403));
      }
    }
  }
  
  const input = device.inputMeasurements.id(req.params.inputId);
  if (!input) {
    return next(new ErrorResponse(`Input not found with id of ${req.params.inputId}`, 404));
  }
  
  // Clean up associated image
  if (input.supportingImage) {
    deleteFile(input.supportingImage);
  }
  
  input.deleteOne();
  await device.save();
  
  res.status(200).json({
    success: true,
    data: {}
  });
});

// ================== OUTPUT MANAGEMENT ==================

/**
 * @desc    Add outputs to device
 * @route   POST /api/devices/:id/outputs
 * @access  Private/Institution/Admin
 */
exports.addOutputs = asyncHandler(async (req, res, next) => {
  const device = await Device.findById(req.params.id);

  if (!device) {
    return next(new ErrorResponse(`Device not found with id of ${req.params.id}`, 404));
  }

  // Authorization check
  const userRole = req.user.role;

  if (userRole !== 'admin') {
    // Check company ownership
    if (device.ownerType === 'company') {
      if (!req.user.company || device.company.toString() !== req.user.company.toString()) {
        return next(new ErrorResponse(`Not authorized to modify this device`, 403));
      }
    }
    // Check institution ownership
    else if (device.ownerType === 'institution') {
      if (!req.user.institution || device.institution.toString() !== req.user.institution.toString()) {
        return next(new ErrorResponse(`Not authorized to modify this device`, 403));
      }
    }
  }
  
  const outputsToAdd = req.body.outputs || [req.body];
  
  // Validate outputs
  for (const output of outputsToAdd) {
    if (!output.name || !output.name.trim()) {
      return next(new ErrorResponse(`Output name is required`, 400));
    }
    if (!output.description || !output.description.trim()) {
      return next(new ErrorResponse(`Output description is required`, 400));
    }
    if (!output.unit || !output.unit.trim()) {
      return next(new ErrorResponse(`Output unit is required`, 400));
    }
    if (!output.equation || !output.equation.trim()) {
      return next(new ErrorResponse(`Output equation is required`, 400));
    }
    if (!output.inputFields || !Array.isArray(output.inputFields) || output.inputFields.length === 0) {
      return next(new ErrorResponse(`At least one input field must be specified for the equation`, 400));
    }
    
    // Validate that referenced input fields exist
    const inputNames = device.inputMeasurements ? device.inputMeasurements.map(input => input.name) : [];
    for (const inputField of output.inputFields) {
      if (!inputNames.includes(inputField)) {
        return next(new ErrorResponse(`Referenced input field '${inputField}' does not exist`, 400));
      }
    }
  }
  
  // Initialize outputMeasurements array if it doesn't exist
  if (!device.outputMeasurements) {
    device.outputMeasurements = [];
  }
  
  // 🔧 FIXED: Improved output handling for single vs multiple
  let createdOutputs;
  
  if (req.body.outputs && Array.isArray(req.body.outputs)) {
    // Replace all outputs
    device.outputMeasurements = outputsToAdd;
    createdOutputs = device.outputMeasurements;
  } else {
    // Add single output
    device.outputMeasurements.push(req.body);
    
    // Save first to generate _id
    await device.save();
    
    // Get the newly created output (last one with generated _id)
    createdOutputs = device.outputMeasurements[device.outputMeasurements.length - 1];
  }
  
  // Save again if we replaced all
  if (req.body.outputs && Array.isArray(req.body.outputs)) {
    await device.save();
  }
  
  res.status(201).json({
    success: true,
    data: createdOutputs,
    // 🆕 NEW: Include output ID for single creation
    outputId: !Array.isArray(req.body.outputs) ? createdOutputs._id : null
  });
});

/**
 * @desc    Update output
 * @route   PUT /api/devices/:id/outputs/:outputId
 * @access  Private/Institution/Admin
 */
exports.updateOutput = asyncHandler(async (req, res, next) => {
  const device = await Device.findById(req.params.id);

  if (!device) {
    return next(new ErrorResponse(`Device not found with id of ${req.params.id}`, 404));
  }

  // Authorization check
  const userRole = req.user.role;

  if (userRole !== 'admin') {
    // Check company ownership
    if (device.ownerType === 'company') {
      if (!req.user.company || device.company.toString() !== req.user.company.toString()) {
        return next(new ErrorResponse(`Not authorized to modify this device`, 403));
      }
    }
    // Check institution ownership
    else if (device.ownerType === 'institution') {
      if (!req.user.institution || device.institution.toString() !== req.user.institution.toString()) {
        return next(new ErrorResponse(`Not authorized to modify this device`, 403));
      }
    }
  }
  
  const output = device.outputMeasurements.id(req.params.outputId);
  if (!output) {
    return next(new ErrorResponse(`Output not found with id of ${req.params.outputId}`, 404));
  }
  
  // Validate input fields if being updated
  if (req.body.inputFields) {
    const inputNames = device.inputMeasurements ? device.inputMeasurements.map(input => input.name) : [];
    for (const inputField of req.body.inputFields) {
      if (!inputNames.includes(inputField)) {
        return next(new ErrorResponse(`Referenced input field '${inputField}' does not exist`, 400));
      }
    }
  }
  
  // Update output fields
  Object.keys(req.body).forEach(key => {
    output[key] = req.body[key];
  });
  
  await device.save();
  
  res.status(200).json({
    success: true,
    data: output
  });
});

/**
 * @desc    Delete output
 * @route   DELETE /api/devices/:id/outputs/:outputId
 * @access  Private/Institution/Admin
 */
exports.deleteOutput = asyncHandler(async (req, res, next) => {
  const device = await Device.findById(req.params.id);
  
  if (!device) {
    return next(new ErrorResponse(`Device not found with id of ${req.params.id}`, 404));
  }
  
  // Authorization check
  if (!checkDeviceOwnership(device, req.user)) {
    return next(new ErrorResponse(`Not authorized to modify this device`, 403));
  }
  
  const output = device.outputMeasurements.id(req.params.outputId);
  if (!output) {
    return next(new ErrorResponse(`Output not found with id of ${req.params.outputId}`, 404));
  }
  
  // Clean up associated image
  if (output.supportingImage) {
    deleteFile(output.supportingImage);
  }
  
  output.deleteOne();
  await device.save();
  
  res.status(200).json({
    success: true,
    data: {}
  });
});

// ================== ACCESSORY MANAGEMENT - FIXED VERSION ==================

/**
 * @desc    Add accessories to device - COMPLETE FIXED VERSION
 * @route   POST /api/devices/:id/accessories
 * @access  Private/Institution/Admin
 */
exports.addAccessories = asyncHandler(async (req, res, next) => {
  console.log('🔄 Adding accessories to device:', req.params.id);
  console.log(' Request body:', JSON.stringify(req.body, null, 2));
  
  const device = await Device.findById(req.params.id);
  
  if (!device) {
    return next(new ErrorResponse(`Device not found with id of ${req.params.id}`, 404));
  }
  
  // Authorization check
  if (!checkDeviceOwnership(device, req.user)) {
    return next(new ErrorResponse(`Not authorized to modify this device`, 403));
  }
  
  const accessoriesToAdd = req.body.accessories || [req.body];
  console.log('📦 Accessories to add:', accessoriesToAdd.length);
  
  // Enhanced validation for accessories
  for (const accessory of accessoriesToAdd) {
    if (!accessory.name || !accessory.name.trim()) {
      return next(new ErrorResponse(`Accessory name is required`, 400));
    }
    if (!accessory.description || !accessory.description.trim()) {
      return next(new ErrorResponse(`Accessory description is required`, 400));
    }
    
    // Validate supported disabilities
    if (accessory.supportedDisabilities) {
      for (const disability of accessory.supportedDisabilities) {
        if (!disability.condition) {
          return next(new ErrorResponse(`Disability condition is required`, 400));
        }
      }
    }
    
    // Validate contraindications
    if (accessory.contraindications) {
      for (const contra of accessory.contraindications) {
        if (!contra.condition) {
          return next(new ErrorResponse(`Contraindication condition is required`, 400));
        }
        if (!contra.description || !contra.description.trim()) {
          return next(new ErrorResponse(`Contraindication description is required`, 400));
        }
      }
    }
    
    // Validate age range
    if (accessory.ageRange && accessory.ageRange.minAge && accessory.ageRange.maxAge) {
      if (accessory.ageRange.minAge > accessory.ageRange.maxAge) {
        return next(new ErrorResponse(`Minimum age cannot be greater than maximum age`, 400));
      }
    }
    
    // Validate specifications
    if (accessory.specifications) {
      if (accessory.specifications.minHeight && accessory.specifications.maxHeight) {
        if (accessory.specifications.minHeight > accessory.specifications.maxHeight) {
          return next(new ErrorResponse(`Minimum height cannot be greater than maximum height`, 400));
        }
      }
    }
  }
  
  // Initialize accessories array if it doesn't exist
  if (!device.accessories) {
    device.accessories = [];
  }
  
  console.log(' Current accessories count:', device.accessories.length);
  
  // 🔧 CRITICAL FIX: Handle single accessory creation differently
  let createdAccessories;
  
  if (req.body.accessories && Array.isArray(req.body.accessories)) {
    // Replace all accessories
    device.accessories = accessoriesToAdd;
    createdAccessories = device.accessories;
    console.log('🔄 Replaced all accessories');
  } else {
    // Add single accessory - FIXED: Push and get the newly created one
    device.accessories.push(req.body);
    
    // Save the device first to get the generated _id
    await device.save();
    
    // Get the newly created accessory (last one with the generated _id)
    const newAccessory = device.accessories[device.accessories.length - 1];
    createdAccessories = newAccessory;
    
    console.log('➕ Added single accessory with ID:', newAccessory._id);
  }
  
  // Save again if we replaced all (for the array case)
  if (req.body.accessories && Array.isArray(req.body.accessories)) {
    device.markModified('accessories');
    await device.save();
  }
  
  console.log(' Device saved successfully');
  console.log('📦 Final accessories:', device.accessories.map(acc => ({ 
    id: acc._id, 
    name: acc.name, 
    image: acc.image 
  })));
  
  // 🔧 FIXED: Return the specific created accessory for single creation
  res.status(201).json({
    success: true,
    data: createdAccessories,
    message: `Successfully added ${Array.isArray(accessoriesToAdd) ? accessoriesToAdd.length : 1} accessory(ies)`,
    // 🆕 NEW: Include the accessory ID for single creation
    accessoryId: !Array.isArray(req.body.accessories) ? createdAccessories._id : null
  });
});

/**
 * @desc    Update accessory
 * @route   PUT /api/devices/:id/accessories/:accessoryId
 * @access  Private/Institution/Admin
 */
exports.updateAccessory = asyncHandler(async (req, res, next) => {
  const device = await Device.findById(req.params.id);
  
  if (!device) {
    return next(new ErrorResponse(`Device not found with id of ${req.params.id}`, 404));
  }
  
  // Authorization check
  if (!checkDeviceOwnership(device, req.user)) {
    return next(new ErrorResponse(`Not authorized to modify this device`, 403));
  }
  
  const accessory = device.accessories.id(req.params.accessoryId);
  if (!accessory) {
    return next(new ErrorResponse(`Accessory not found with id of ${req.params.accessoryId}`, 404));
  }
  
  // Update accessory fields
  Object.keys(req.body).forEach(key => {
    accessory[key] = req.body[key];
  });
  
  await device.save();
  
  res.status(200).json({
    success: true,
    data: accessory
  });
});

/**
 * @desc    Delete accessory
 * @route   DELETE /api/devices/:id/accessories/:accessoryId
 * @access  Private/Institution/Admin
 */
exports.deleteAccessory = asyncHandler(async (req, res, next) => {
  const device = await Device.findById(req.params.id);
  
  if (!device) {
    return next(new ErrorResponse(`Device not found with id of ${req.params.id}`, 404));
  }
  
  // Authorization check
  if (!checkDeviceOwnership(device, req.user)) {
    return next(new ErrorResponse(`Not authorized to modify this device`, 403));
  }
  
  const accessory = device.accessories.id(req.params.accessoryId);
  if (!accessory) {
    return next(new ErrorResponse(`Accessory not found with id of ${req.params.accessoryId}`, 404));
  }
  
  // Clean up associated image
  if (accessory.image) {
    deleteFile(accessory.image);
  }
  
  accessory.deleteOne();
  await device.save();
  
  res.status(200).json({
    success: true,
    data: {}
  });
});

/**
 * @desc    Get suitable accessories for user profile
 * @route   POST /api/devices/:id/accessories/suitable
 * @access  Private/Institution/Admin
 */
exports.getSuitableAccessories = asyncHandler(async (req, res, next) => {
  const device = await Device.findById(req.params.id);
  
  if (!device) {
    return next(new ErrorResponse(`Device not found with id of ${req.params.id}`, 404));
  }
  
  // Authorization check
  if (!checkDeviceOwnership(device, req.user)) {
    return next(new ErrorResponse(`Not authorized to access this device`, 403));
  }
  
  const userProfile = req.body;
  
  if (!userProfile || !userProfile.disabilities) {
    return next(new ErrorResponse(`User profile with disabilities is required`, 400));
  }
  
  // Get suitability for each accessory
  const accessoriesWithSuitability = device.accessories.map(accessory => {
    const suitability = accessory.isSuitableFor(userProfile);
    return {
      ...accessory.toObject(),
      suitability
    };
  });
  
  // Filter and sort suitable accessories
  const suitableAccessories = accessoriesWithSuitability
    .filter(acc => acc.suitability.suitable)
    .sort((a, b) => b.suitability.score - a.suitability.score);
  
  res.status(200).json({
    success: true,
    data: suitableAccessories,
    count: suitableAccessories.length,
    total: device.accessories.length
  });
});

// ================== CATEGORY MANAGEMENT ==================

/**
 * @desc    Add categories to device
 * @route   POST /api/devices/:id/categories
 * @access  Private/Institution/Admin
 */
exports.addCategories = asyncHandler(async (req, res, next) => {
  const device = await Device.findById(req.params.id);
  
  if (!device) {
    return next(new ErrorResponse(`Device not found with id of ${req.params.id}`, 404));
  }
  
  // Authorization check
  if (!checkDeviceOwnership(device, req.user)) {
    return next(new ErrorResponse(`Not authorized to modify this device`, 403));
  }
  
  const categoriesToAdd = req.body.categories || [req.body];
  
  // Validate categories
  for (const category of categoriesToAdd) {
    if (!category.categoryName || !category.categoryName.trim()) {
      return next(new ErrorResponse(`Category name is required`, 400));
    }
    if (!category.outputField || !category.outputField.trim()) {
      return next(new ErrorResponse(`Output field is required`, 400));
    }
    if (!category.conditions || !Array.isArray(category.conditions) || category.conditions.length === 0) {
      return next(new ErrorResponse(`At least one condition is required`, 400));
    }
    
    // Validate that referenced output field exists
    const outputNames = device.outputMeasurements ? device.outputMeasurements.map(output => output.name) : [];
    if (!outputNames.includes(category.outputField)) {
      return next(new ErrorResponse(`Referenced output field '${category.outputField}' does not exist`, 400));
    }
    
    // Validate conditions
    for (const condition of category.conditions) {
      if (!condition.operation || condition.value === undefined) {
        return next(new ErrorResponse(`Condition operation and value are required`, 400));
      }
      if (condition.operation === 'between' && condition.upperValue === undefined) {
        return next(new ErrorResponse(`Upper value is required for 'between' operation`, 400));
      }
    }
  }
  
  // Initialize categories array if it doesn't exist
  if (!device.categories) {
    device.categories = [];
  }
  
  // 🔧 FIXED: Improved category handling for single vs multiple
  let createdCategories;
  
  if (req.body.categories && Array.isArray(req.body.categories)) {
    // Replace all categories
    device.categories = categoriesToAdd;
    createdCategories = device.categories;
  } else {
    // Add single category
    device.categories.push(req.body);
    
    // Save first to generate _id
    await device.save();
    
    // Get the newly created category (last one with generated _id)
    createdCategories = device.categories[device.categories.length - 1];
  }
  
  // Save again if we replaced all
  if (req.body.categories && Array.isArray(req.body.categories)) {
    await device.save();
  }
  
  res.status(201).json({
    success: true,
    data: createdCategories,
    // 🆕 NEW: Include category ID for single creation
    categoryId: !Array.isArray(req.body.categories) ? createdCategories._id : null
  });
});

/**
 * @desc    Update category
 * @route   PUT /api/devices/:id/categories/:categoryId
 * @access  Private/Institution/Admin
 */
exports.updateCategory = asyncHandler(async (req, res, next) => {
  const device = await Device.findById(req.params.id);
  
  if (!device) {
    return next(new ErrorResponse(`Device not found with id of ${req.params.id}`, 404));
  }
  
  // Authorization check
  if (!checkDeviceOwnership(device, req.user)) {
    return next(new ErrorResponse(`Not authorized to modify this device`, 403));
  }
  
  const category = device.categories.id(req.params.categoryId);
  if (!category) {
    return next(new ErrorResponse(`Category not found with id of ${req.params.categoryId}`, 404));
  }
  
  // Validate output field if being updated
  if (req.body.outputField) {
    const outputNames = device.outputMeasurements ? device.outputMeasurements.map(output => output.name) : [];
    if (!outputNames.includes(req.body.outputField)) {
      return next(new ErrorResponse(`Referenced output field '${req.body.outputField}' does not exist`, 400));
    }
  }
  
  // Update category fields
  Object.keys(req.body).forEach(key => {
    category[key] = req.body[key];
  });
  
  await device.save();
  
  res.status(200).json({
    success: true,
    data: category
  });
});

/**
 * @desc    Delete category
 * @route   DELETE /api/devices/:id/categories/:categoryId
 * @access  Private/Institution/Admin
 */
exports.deleteCategory = asyncHandler(async (req, res, next) => {
  const device = await Device.findById(req.params.id);
  
  if (!device) {
    return next(new ErrorResponse(`Device not found with id of ${req.params.id}`, 404));
  }
  
  // Authorization check
  if (!checkDeviceOwnership(device, req.user)) {
    return next(new ErrorResponse(`Not authorized to modify this device`, 403));
  }
  
  const category = device.categories.id(req.params.categoryId);
  if (!category) {
    return next(new ErrorResponse(`Category not found with id of ${req.params.categoryId}`, 404));
  }
  
  category.deleteOne();
  await device.save();
  
  res.status(200).json({
    success: true,
    data: {}
  });
});

// ================== IMAGE UPLOAD HANDLERS - ENHANCED FIXED VERSION ==================

/**
 * @desc    Upload input supporting image
 * @route   POST /api/devices/:id/inputs/:inputId/image
 * @access  Private/Institution/Admin
 */
exports.uploadInputImage = asyncHandler(async (req, res, next) => {
  const device = await Device.findById(req.params.id);
  
  if (!device) {
    return next(new ErrorResponse(`Device not found with id of ${req.params.id}`, 404));
  }
  
  // Authorization check
  if (!checkDeviceOwnership(device, req.user)) {
    return next(new ErrorResponse(`Not authorized to modify this device`, 403));
  }
  
  if (!req.files || Object.keys(req.files).length === 0) {
    return next(new ErrorResponse('Please upload an image file', 400));
  }
  
  const file = req.files.image;
  
  // Validate file type
  if (!file.mimetype.startsWith('image')) {
    return next(new ErrorResponse('Please upload an image file', 400));
  }
  
  // Check file size
  if (file.size > process.env.MAX_FILE_UPLOAD || file.size > 5000000) {
    return next(new ErrorResponse('Please upload an image less than 5MB', 400));
  }
  
  // Create custom filename
  file.name = `input_${device._id}_${req.params.inputId}_${Date.now()}${path.parse(file.name).ext}`;
  
  // Create upload directory if it doesn't exist
  const uploadDir = process.env.FILE_UPLOAD_PATH || 'uploads';
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
  
  // Upload file
  const uploadPath = `${uploadDir}/${file.name}`;
  
  file.mv(uploadPath, async (err) => {
    if (err) {
      console.error(err);
      return next(new ErrorResponse('Problem with file upload', 500));
    }
    
    // Update input with image path
    const input = device.inputMeasurements.id(req.params.inputId);
    if (!input) {
      return next(new ErrorResponse(`Input not found with id of ${req.params.inputId}`, 404));
    }
    
    // Delete old image if exists
    if (input.supportingImage) {
      deleteFile(input.supportingImage);
    }
    
    // FIXED: Set the correct field name and return consistent response
    input.supportingImage = `/uploads/${file.name}`;
    await device.save();
    
    res.status(200).json({
      success: true,
      data: {
        path: input.supportingImage,
        filename: file.name,
        fullUrl: `${req.protocol}://${req.get('host')}${input.supportingImage}`
      }
    });
  });
});

/**
 * @desc    Upload output supporting image
 * @route   POST /api/devices/:id/outputs/:outputId/image
 * @access  Private/Institution/Admin
 */
exports.uploadOutputImage = asyncHandler(async (req, res, next) => {
  const device = await Device.findById(req.params.id);
  
  if (!device) {
    return next(new ErrorResponse(`Device not found with id of ${req.params.id}`, 404));
  }
  
  // Authorization check
  if (!checkDeviceOwnership(device, req.user)) {
    return next(new ErrorResponse(`Not authorized to modify this device`, 403));
  }
  
  if (!req.files || Object.keys(req.files).length === 0) {
    return next(new ErrorResponse('Please upload an image file', 400));
  }
  
  const file = req.files.image;
  
  // Validate file type
  if (!file.mimetype.startsWith('image')) {
    return next(new ErrorResponse('Please upload an image file', 400));
  }
  
  // Check file size
  if (file.size > process.env.MAX_FILE_UPLOAD || file.size > 5000000) {
    return next(new ErrorResponse('Please upload an image less than 5MB', 400));
  }
  
  // Create custom filename
  file.name = `output_${device._id}_${req.params.outputId}_${Date.now()}${path.parse(file.name).ext}`;
  
  // Create upload directory if it doesn't exist
  const uploadDir = process.env.FILE_UPLOAD_PATH || 'uploads';
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
  
  // Upload file
  const uploadPath = `${uploadDir}/${file.name}`;
  
  file.mv(uploadPath, async (err) => {
    if (err) {
      console.error(err);
      return next(new ErrorResponse('Problem with file upload', 500));
    }
    
    // Update output with image path
    const output = device.outputMeasurements.id(req.params.outputId);
    if (!output) {
      return next(new ErrorResponse(`Output not found with id of ${req.params.outputId}`, 404));
    }
    
    // Delete old image if exists
    if (output.supportingImage) {
      deleteFile(output.supportingImage);
    }
    
    // FIXED: Set the correct field name and return consistent response
    output.supportingImage = `/uploads/${file.name}`;
    await device.save();
    
    res.status(200).json({
      success: true,
      data: {
        path: output.supportingImage,
        filename: file.name,
        fullUrl: `${req.protocol}://${req.get('host')}${output.supportingImage}`
      }
    });
  });
});

/**
 * @desc    Upload accessory image - ENHANCED FIXED VERSION
 * @route   POST /api/devices/:id/accessories/:accessoryId/image
 * @access  Private/Institution/Admin
 */
exports.uploadAccessoryImage = asyncHandler(async (req, res, next) => {
  console.log('🔄 Starting accessory image upload...');
  console.log('📋 Request details:', {
    deviceId: req.params.id,
    accessoryId: req.params.accessoryId,
    files: req.files ? Object.keys(req.files) : 'none',
    userRole: req.user.role
  });
  
  const device = await Device.findById(req.params.id);
  
  if (!device) {
    console.error(' Device not found:', req.params.id);
    return next(new ErrorResponse(`Device not found with id of ${req.params.id}`, 404));
  }
  
  console.log(' Device found:', device.name);
  
  // Authorization check
  if (!checkDeviceOwnership(device, req.user)) {
    console.error(' Authorization failed for user:', req.user.id);
    return next(new ErrorResponse(`Not authorized to modify this device`, 403));
  }
  
  // Check if files were uploaded
  if (!req.files || Object.keys(req.files).length === 0) {
    console.error(' No files uploaded');
    return next(new ErrorResponse('Please upload an image file', 400));
  }
  
  const file = req.files.image;
  console.log('File details:', {
    name: file.name,
    size: file.size,
    mimetype: file.mimetype
  });
  
  // Validate file type
  if (!file.mimetype.startsWith('image')) {
    console.error(' Invalid file type:', file.mimetype);
    return next(new ErrorResponse('Please upload an image file', 400));
  }
  
  // Check file size (5MB limit)
  const maxSize = process.env.MAX_FILE_UPLOAD || 5000000;
  if (file.size > maxSize) {
    console.error(' File too large:', file.size);
    return next(new ErrorResponse('Please upload an image less than 5MB', 400));
  }
  
  // 🔧 CRITICAL FIX: Find the accessory and verify it exists BEFORE processing
  console.log(' Searching for accessory in device...');
  console.log(' Device accessories count:', device.accessories?.length || 0);
  console.log('🆔 Looking for accessory ID:', req.params.accessoryId);
  
  if (!device.accessories || device.accessories.length === 0) {
    console.error(' No accessories found in device');
    return next(new ErrorResponse('No accessories found in this device', 404));
  }
  
  const accessory = device.accessories.id(req.params.accessoryId);
  if (!accessory) {
    console.error(' Accessory not found:', req.params.accessoryId);
    console.log('📋 Available accessories:', device.accessories.map(acc => ({ 
      id: acc._id?.toString(), 
      name: acc.name 
    })));
    return next(new ErrorResponse(`Accessory not found with id of ${req.params.accessoryId}`, 404));
  }
  
  console.log(' Found accessory:', {
    id: accessory._id,
    name: accessory.name,
    currentImage: accessory.image
  });
  
  // Create custom filename with timestamp to avoid collisions
  const fileExtension = path.parse(file.name).ext;
  const customFileName = `accessory_${device._id}_${req.params.accessoryId}_${Date.now()}${fileExtension}`;
  
  console.log(' Generated filename:', customFileName);
  
  // Create upload directory if it doesn't exist
  const uploadDir = process.env.FILE_UPLOAD_PATH || 'uploads';
  if (!fs.existsSync(uploadDir)) {
    console.log('Creating upload directory:', uploadDir);
    fs.mkdirSync(uploadDir, { recursive: true });
  }
  
  // Full upload path
  const uploadPath = path.join(uploadDir, customFileName);
  console.log('📍 Upload path:', uploadPath);
  
  // 🔧 FIXED: Delete old image AFTER successful upload, not before
  const oldImagePath = accessory.image;
  
  // Upload the file
  file.mv(uploadPath, async (uploadErr) => {
    if (uploadErr) {
      console.error(' File upload failed:', uploadErr);
      return next(new ErrorResponse('Problem with file upload', 500));
    }
    
    console.log(' File uploaded successfully to:', uploadPath);
    
    try {
      // 🔧 CRITICAL FIX: Re-fetch device to ensure we have the latest data
      const latestDevice = await Device.findById(req.params.id);
      if (!latestDevice) {
        throw new Error('Device not found after upload');
      }
      
      const latestAccessory = latestDevice.accessories.id(req.params.accessoryId);
      if (!latestAccessory) {
        throw new Error('Accessory not found after upload');
      }
      
      // Update accessory with new image path
      const imagePath = `/uploads/${customFileName}`;
      console.log('Updating accessory image path to:', imagePath);
      
      // 🔧 CRITICAL FIX: Update the accessory image and save properly
      latestAccessory.image = imagePath;
      
      // Mark the accessories array as modified to ensure Mongoose saves it
      latestDevice.markModified('accessories');
      
      // Save the device
      await latestDevice.save();
      
      console.log(' Device saved successfully');
      console.log('📸 Final accessory image path:', latestAccessory.image);
      
      // 🔧 FIXED: Delete old image only after successful save
      if (oldImagePath && oldImagePath !== '/placeholder.jpg' && oldImagePath !== imagePath) {
        console.log(' Deleting old image:', oldImagePath);
        deleteFile(oldImagePath);
      }
      
      // Verify the save worked by re-fetching the specific accessory
      const verificationDevice = await Device.findById(req.params.id);
      const verificationAccessory = verificationDevice.accessories.id(req.params.accessoryId);
      console.log(' Verification - saved image path:', verificationAccessory.image);
      
      if (verificationAccessory.image !== imagePath) {
        throw new Error('Image path verification failed - save may not have worked correctly');
      }
      
      res.status(200).json({
        success: true,
        data: {
          path: imagePath,
          filename: customFileName,
          accessoryId: req.params.accessoryId,
          accessoryName: latestAccessory.name,
          fullUrl: `${req.protocol}://${req.get('host')}${imagePath}`
        },
        message: 'Image uploaded successfully'
      });
      
    } catch (saveError) {
      console.error(' Database save failed:', saveError);
      
      // Clean up uploaded file since database save failed
      try {
        fs.unlinkSync(uploadPath);
        console.log(' Cleaned up uploaded file due to save failure');
      } catch (cleanupError) {
        console.error(' Failed to cleanup file:', cleanupError);
      }
      
      return next(new ErrorResponse(`Failed to save image reference: ${saveError.message}`, 500));
    }
  });
});

// ==================  COLORS MANAGEMENT ==================

/**
 * @desc    Add color to device
 * @route   POST /api/devices/:id/colors
 * @access  Private
 */
exports.addColor = asyncHandler(async (req, res, next) => {
  const device = await Device.findById(req.params.id);

  if (!device) {
    return next(new ErrorResponse(`Device not found with id of ${req.params.id}`, 404));
  }

  // Authorization check
  if (!checkDeviceOwnership(device, req.user)) {
    return next(new ErrorResponse(`Not authorized to modify this device`, 403));
  }

  const { name, hexCode, available = true } = req.body;

  if (!name) {
    return next(new ErrorResponse('Please provide a color name', 400));
  }

  device.colors.push({ name, hexCode, available });
  await device.save();

  res.status(200).json({
    success: true,
    data: device.colors[device.colors.length - 1]
  });
});

/**
 * @desc    Update color
 * @route   PUT /api/devices/:id/colors/:colorId
 * @access  Private
 */
exports.updateColor = asyncHandler(async (req, res, next) => {
  const device = await Device.findById(req.params.id);

  if (!device) {
    return next(new ErrorResponse(`Device not found with id of ${req.params.id}`, 404));
  }

  // Authorization check
  if (!checkDeviceOwnership(device, req.user)) {
    return next(new ErrorResponse(`Not authorized to modify this device`, 403));
  }

  const color = device.colors.id(req.params.colorId);

  if (!color) {
    return next(new ErrorResponse(`Color not found with id of ${req.params.colorId}`, 404));
  }

  const { name, hexCode, available } = req.body;

  if (name !== undefined) color.name = name;
  if (hexCode !== undefined) color.hexCode = hexCode;
  if (available !== undefined) color.available = available;

  await device.save();

  res.status(200).json({
    success: true,
    data: color
  });
});

/**
 * @desc    Delete color
 * @route   DELETE /api/devices/:id/colors/:colorId
 * @access  Private
 */
exports.deleteColor = asyncHandler(async (req, res, next) => {
  const device = await Device.findById(req.params.id);

  if (!device) {
    return next(new ErrorResponse(`Device not found with id of ${req.params.id}`, 404));
  }

  // Authorization check
  if (!checkDeviceOwnership(device, req.user)) {
    return next(new ErrorResponse(`Not authorized to modify this device`, 403));
  }

  const color = device.colors.id(req.params.colorId);

  if (!color) {
    return next(new ErrorResponse(`Color not found with id of ${req.params.colorId}`, 404));
  }

  color.deleteOne();
  await device.save();

  res.status(200).json({
    success: true,
    data: {}
  });
});

// ==================  EXTRA FEATURES MANAGEMENT ==================

/**
 * @desc    Add extra feature to device
 * @route   POST /api/devices/:id/extra-features
 * @access  Private
 */
exports.addExtraFeature = asyncHandler(async (req, res, next) => {
  const device = await Device.findById(req.params.id);

  if (!device) {
    return next(new ErrorResponse(`Device not found with id of ${req.params.id}`, 404));
  }

  // Authorization check
  if (!checkDeviceOwnership(device, req.user)) {
    return next(new ErrorResponse(`Not authorized to modify this device`, 403));
  }

  const { key, value, category = 'Other' } = req.body;

  if (!key || !value) {
    return next(new ErrorResponse('Please provide both key and value', 400));
  }

  device.extraFeatures.push({ key, value, category });
  await device.save();

  res.status(200).json({
    success: true,
    data: device.extraFeatures[device.extraFeatures.length - 1]
  });
});

/**
 * @desc    Update extra feature
 * @route   PUT /api/devices/:id/extra-features/:featureId
 * @access  Private
 */
exports.updateExtraFeature = asyncHandler(async (req, res, next) => {
  const device = await Device.findById(req.params.id);

  if (!device) {
    return next(new ErrorResponse(`Device not found with id of ${req.params.id}`, 404));
  }

  // Authorization check
  if (!checkDeviceOwnership(device, req.user)) {
    return next(new ErrorResponse(`Not authorized to modify this device`, 403));
  }

  const feature = device.extraFeatures.id(req.params.featureId);

  if (!feature) {
    return next(new ErrorResponse(`Extra feature not found with id of ${req.params.featureId}`, 404));
  }

  const { key, value, category } = req.body;

  if (key !== undefined) feature.key = key;
  if (value !== undefined) feature.value = value;
  if (category !== undefined) feature.category = category;

  await device.save();

  res.status(200).json({
    success: true,
    data: feature
  });
});

/**
 * @desc    Delete extra feature
 * @route   DELETE /api/devices/:id/extra-features/:featureId
 * @access  Private
 */
exports.deleteExtraFeature = asyncHandler(async (req, res, next) => {
  const device = await Device.findById(req.params.id);

  if (!device) {
    return next(new ErrorResponse(`Device not found with id of ${req.params.id}`, 404));
  }

  // Authorization check
  if (!checkDeviceOwnership(device, req.user)) {
    return next(new ErrorResponse(`Not authorized to modify this device`, 403));
  }

  const feature = device.extraFeatures.id(req.params.featureId);

  if (!feature) {
    return next(new ErrorResponse(`Extra feature not found with id of ${req.params.featureId}`, 404));
  }

  feature.deleteOne();
  await device.save();

  res.status(200).json({
    success: true,
    data: {}
  });
});

// ================== HELPER FUNCTIONS - ENHANCED VERSION ==================

/**
 * Enhanced delete file function with better error handling and logging
 */
const deleteFile = (filePath) => {
  try {
    if (!filePath || filePath === '/placeholder.jpg') {
      console.log('⏭️ Skipping deletion of placeholder or empty path');
      return;
    }
    
    // Handle both absolute paths and relative paths
    let fullPath;
    
    if (path.isAbsolute(filePath)) {
      fullPath = filePath;
    } else {
      // Extract filename from path like "/uploads/filename.jpg"
      const filename = path.basename(filePath);
      fullPath = path.join(
        process.env.FILE_UPLOAD_PATH || 'uploads',
        filename
      );
    }
    
    console.log(' Attempting to delete file:', fullPath);
    
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
      console.log(' File deleted successfully:', fullPath);
    } else {
      console.log('⚠️ File not found for deletion:', fullPath);
    }
  } catch (error) {
    console.error(' Error deleting file:', error);
  }
};

/**
 * Clean up all files associated with a device
 */
const cleanupDeviceFiles = async (device) => {
  try {
    console.log('🧹 Starting device file cleanup for device:', device._id);
    
    // Clean input images
    if (device.inputMeasurements) {
      console.log(' Cleaning input images...');
      device.inputMeasurements.forEach(input => {
        if (input.supportingImage) {
          deleteFile(input.supportingImage);
        }
      });
    }
    
    // Clean output images
    if (device.outputMeasurements) {
      console.log(' Cleaning output images...');
      device.outputMeasurements.forEach(output => {
        if (output.supportingImage) {
          deleteFile(output.supportingImage);
        }
      });
    }
    
    // Clean accessory images
    if (device.accessories) {
      console.log(' Cleaning accessory images...');
      device.accessories.forEach(accessory => {
        if (accessory.image && accessory.image !== '/placeholder.jpg') {
          deleteFile(accessory.image);
        }
      });
    }
    
    // Clean document files
    if (device.documents) {
      console.log(' Cleaning document files...');
      device.documents.forEach(doc => {
        if (doc.fileUrl) {
          deleteFile(doc.fileUrl);
        }
      });
    }
    
    console.log(' Device file cleanup completed');
  } catch (error) {
    console.error(' Error cleaning up device files:', error);
  }
};