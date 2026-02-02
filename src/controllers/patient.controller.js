// src/controllers/patient.controller.js
const asyncHandler = require('../utils/asyncHandler');
const ErrorResponse = require('../utils/errorResponse');
const Patient = require('../models/patient.model');
const Assessment = require('../models/assessment.model');
const Device = require('../models/device.model');
const DeviceMapping = require('../models/deviceMapping.model');
const User = require('../models/user.model');

/**
 * @desc    Get all patients with role-based access control
 * @route   GET /api/patients
 * @access  Private
 */
exports.getPatients = asyncHandler(async (req, res, next) => {
  console.log('getPatients called with query:', req.query);
  console.log('User role:', req.user?.role);
  console.log('User institution:', req.user?.institution);
  
  try {
    // Build filter object based on user role
    const filter = {};
    const userRole = req.user.role;

    // Check if user and user.institution exist
    if (!req.user) {
      return next(new ErrorResponse('User not authenticated', 401));
    }

    // Role-based filtering
    if (userRole === 'admin') {
      // Admin sees all patients
    } else if (userRole === 'company_admin') {
      // Company admin sees: company patients + patients assigned to their devices
      const companyDevices = await Device.find({ company: req.user.company }).select('_id');
      const companyStaff = await User.find({ company: req.user.company }).select('_id');
      const deviceIds = companyDevices.map(d => d._id);
      const staffIds = companyStaff.map(s => s._id);

      // Get patient IDs from device mappings using company devices
      const deviceMappings = await DeviceMapping.find({
        device: { $in: deviceIds }
      }).distinct('patient');

      filter.$or = [
        { company: req.user.company },
        { createdBy: { $in: staffIds } },
        { _id: { $in: deviceMappings } }
      ];
    } else if (userRole === 'company_staff') {
      // Company staff sees only patients they created
      filter.createdBy = req.user._id;
    } else if (userRole === 'institution') {
      // Institution sees all institution patients
      filter.institution = req.user.institution;
    } else if (userRole === 'clinician') {
      // Clinician sees institution patients + own added patients
      filter.$or = [
        { institution: req.user.institution },
        { createdBy: req.user._id }
      ];
    } else if (userRole === 'clinic') {
      // Clinic sees only own patients
      filter.createdBy = req.user._id;
    } else if (req.user.institution) {
      // Fallback for other roles with institution
      filter.institution = req.user.institution;
    }

    // Search by name
    if (req.query.search && req.query.search.trim()) {
      const searchRegex = new RegExp(req.query.search.trim(), 'i');
      const searchFilter = {
        $or: [
          { firstName: searchRegex },
          { lastName: searchRegex }
        ]
      };

      // Combine with existing $or filter if it exists
      if (filter.$or) {
        filter.$and = [{ $or: filter.$or }, searchFilter];
        delete filter.$or;
      } else {
        Object.assign(filter, searchFilter);
      }
    }

    // Active/inactive filter
    if (req.query.active !== undefined) {
      filter.active = req.query.active === 'true';
    }

    // Filter by institution (overrides role-based filtering if specified and user is admin)
    if (req.query.institution && userRole === 'admin') {
      filter.institution = req.query.institution;
    }

    console.log('Filter criteria:', JSON.stringify(filter, null, 2));
    
    // Execute query with pagination
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const startIndex = (page - 1) * limit;
    
    // Get total count first
    const total = await Patient.countDocuments(filter);
    console.log('Total patients matching filter:', total);
    
    // Prepare sort options
    const allowedSortFields = ['firstName', 'lastName', 'dateOfBirth', 'createdAt', 'updatedAt'];
    const sortBy = allowedSortFields.includes(req.query.sort) ? req.query.sort : 'lastName';
    const sortOrder = req.query.order === 'asc' ? 1 : -1;
    const sortOptions = { [sortBy]: sortOrder };
    
    // Execute main query
    console.log('Executing main query...');
    const patients = await Patient.find(filter)
      .sort(sortOptions)
      .skip(startIndex)
      .limit(limit)
      .populate('institution', 'name')
      .populate('primaryCareProvider', 'firstName lastName')
      .lean(); // Use lean() for better performance
    
    console.log(`Retrieved ${patients.length} patients`);

    // Get assessments for each patient
    const patientIds = patients.map(p => p._id);
    const assessments = await Assessment.find({ 
      patient: { $in: patientIds } 
    }).lean();

    // Group assessments by patient
    const assessmentsByPatient = assessments.reduce((acc, assessment) => {
      const patientId = assessment.patient.toString();
      if (!acc[patientId]) {
        acc[patientId] = [];
      }
      acc[patientId].push(assessment);
      return acc;
    }, {});

    // Add assessments to patients
    const patientsWithAssessments = patients.map(patient => ({
      ...patient,
      assessments: assessmentsByPatient[patient._id.toString()] || []
    }));
    
    // Pagination result
    const pagination = {};
    
    if (startIndex + limit < total) {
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
    
    console.log('Sending response with', patients.length, 'patients');
    
    res.status(200).json({
      success: true,
      count: patients.length,
      pagination,
      total,
      data: patientsWithAssessments
    });
  } catch (error) {
    console.error('Error in getPatients:', error);
    console.error('Error stack:', error.stack);
    
    // Provide more specific error information
    if (error.name === 'CastError') {
      return next(new ErrorResponse('Invalid ID format', 400));
    }
    
    if (error.name === 'ValidationError') {
      return next(new ErrorResponse('Invalid query parameters', 400));
    }
    
    return next(new ErrorResponse(`Failed to retrieve patients: ${error.message}`, 500));
  }
});

/**
 * @desc    Get single patient
 * @route   GET /api/patients/:id
 * @access  Private
 */
exports.getPatient = asyncHandler(async (req, res, next) => {
  try {
    console.log('Getting patient with ID:', req.params.id);
    console.log('User institution:', req.user.institution);
    console.log('User role:', req.user.role);

    // Build query based on user role
    let query = { _id: req.params.id };
    
    // Only filter by institution if user is not admin
    if (req.user.role !== 'admin' && req.user.institution) {
      query.institution = req.user.institution;
    }

    console.log('Query:', query);

    const patient = await Patient.findOne(query)
      .populate('institution', 'name')
      .populate('primaryCareProvider', 'firstName lastName')
      .populate('createdBy', 'firstName lastName');

    if (!patient) {
      console.log('Patient not found with query:', query);
      return next(new ErrorResponse('Patient not found', 404));
    }

    console.log('Patient found:', patient.firstName, patient.lastName);

    // Get all assessments for this patient
    const assessments = await Assessment.find({ patient: req.params.id })
      .populate('assessedBy', 'firstName lastName')
      .populate('deviceAssignments.device', 'name deviceType')
      .sort({ dateOfAssessment: -1 });

    console.log('Found', assessments.length, 'assessments for patient');

    res.status(200).json({
      success: true,
      data: {
        ...patient.toObject(),
        assessments
      }
    });
  } catch (error) {
    console.error('Error in getPatient:', error);
    return next(new ErrorResponse(`Failed to retrieve patient: ${error.message}`, 500));
  }
});

/**
 * @desc    Create patient
 * @route   POST /api/patients
 * @access  Private
 */
exports.createPatient = asyncHandler(async (req, res, next) => {
  console.log('Creating patient:', req.body);
  console.log('User institution:', req.user.institution);
  console.log('User role:', req.user.role);
  console.log('User company:', req.user.company);

  const userRole = req.user.role;

  // Set createdByRole
  req.body.createdByRole = userRole;

  // Set createdBy
  req.body.createdBy = req.user.id;

  // Auto-assign company or institution based on user role
  if (userRole === 'company_admin' || userRole === 'company_staff') {
    req.body.company = req.user.company;
    // Company users may not have institution
    if (!req.body.institution) {
      delete req.body.institution;
    }
  }

  if (userRole === 'institution' || userRole === 'clinician') {
    if (!req.body.institution) {
      req.body.institution = req.user.institution;
    }
  }

  // Clinic users don't have company or institution
  if (userRole === 'clinic') {
    if (!req.body.institution) {
      delete req.body.institution;
    }
  }

  const patient = await Patient.create(req.body);

  console.log('Patient created successfully:', patient.firstName, patient.lastName);
  console.log('Created by role:', patient.createdByRole);
  console.log('Company:', patient.company);
  console.log('Institution:', patient.institution);

  res.status(201).json({
    success: true,
    data: patient
  });
});

/**
 * @desc    Update patient
 * @route   PUT /api/patients/:id
 * @access  Private
 */
exports.updatePatient = asyncHandler(async (req, res, next) => {
  console.log('Updating patient with ID:', req.params.id);
  console.log('User institution:', req.user.institution);
  console.log('User role:', req.user.role);
  console.log('Update data:', req.body);
  
  // Remove fields that shouldn't be updated directly
  delete req.body.institution;
  delete req.body.createdBy;
  
  req.body.updatedAt = Date.now();
  
  // Build query based on user role - SAME LOGIC as getPatient
  let query = { _id: req.params.id };
  
  // Only filter by institution if user is not admin
  if (req.user.role !== 'admin' && req.user.institution) {
    query.institution = req.user.institution;
  }
  
  console.log('Update query:', query);
  
  const patient = await Patient.findOneAndUpdate(
    query,  // Use the role-based query instead of always filtering by institution
    req.body,
    {
      new: true,
      runValidators: true
    }
  ).populate('institution', 'name')
   .populate('primaryCareProvider', 'firstName lastName');

  if (!patient) {
    console.log('Patient not found with query:', query);
    return next(new ErrorResponse('Patient not found', 404));
  }

  console.log('Patient updated successfully:', patient.firstName, patient.lastName);

  res.status(200).json({
    success: true,
    data: patient
  });
});

/**
 * @desc    Delete patient
 * @route   DELETE /api/patients/:id
 * @access  Private
 */
exports.deletePatient = asyncHandler(async (req, res, next) => {
  console.log('Deleting patient with ID:', req.params.id);
  console.log('User institution:', req.user.institution);
  console.log('User role:', req.user.role);
  
  // Build query based on user role - SAME LOGIC as getPatient
  let query = { _id: req.params.id };
  
  // Only filter by institution if user is not admin
  if (req.user.role !== 'admin' && req.user.institution) {
    query.institution = req.user.institution;
  }
  
  console.log('Delete query:', query);
  
  const patient = await Patient.findOne(query);

  if (!patient) {
    console.log('Patient not found with query:', query);
    return next(new ErrorResponse('Patient not found', 404));
  }

  console.log('Patient found for deletion:', patient.firstName, patient.lastName);

  // Check if patient has active assessments
  const activeAssessments = await Assessment.countDocuments({
    patient: req.params.id,
    status: 'active'
  });

  console.log('Active assessments for patient:', activeAssessments);

  if (activeAssessments > 0) {
    return next(new ErrorResponse('Cannot delete patient with active assessments', 400));
  }

  await patient.deleteOne();

  console.log('Patient deleted successfully');

  res.status(200).json({
    success: true,
    data: {}
  });
});

/**
 * @desc    Debug patient access (TEMPORARY - Remove in production)
 * @route   GET /api/patients/:id/debug
 * @access  Private
 */
exports.debugPatient = asyncHandler(async (req, res, next) => {
  try {
    const patientId = req.params.id;
    
    console.log('=== DEBUG PATIENT ACCESS ===');
    console.log('Patient ID:', patientId);
    console.log('User:', {
      id: req.user.id,
      role: req.user.role,
      institution: req.user.institution
    });
    
    // Get patient without any filters
    const patientRaw = await Patient.findById(patientId);
    
    // Get patient with institution filter
    const patientWithInstitution = await Patient.findOne({
      _id: patientId,
      institution: req.user.institution
    });
    
    // Get patient with role-based filter
    let roleBasedQuery = { _id: patientId };
    if (req.user.role !== 'admin' && req.user.institution) {
      roleBasedQuery.institution = req.user.institution;
    }
    const patientRoleBased = await Patient.findOne(roleBasedQuery);
    
    const debugInfo = {
      debug: true,
      patientId,
      user: {
        id: req.user.id,
        role: req.user.role,
        institution: req.user.institution
      },
      queries: {
        raw: {
          found: !!patientRaw,
          institution: patientRaw?.institution?.toString(),
          name: patientRaw ? `${patientRaw.firstName} ${patientRaw.lastName}` : null,
          query: { _id: patientId }
        },
        withInstitution: {
          found: !!patientWithInstitution,
          institution: patientWithInstitution?.institution?.toString(),
          name: patientWithInstitution ? `${patientWithInstitution.firstName} ${patientWithInstitution.lastName}` : null,
          query: { _id: patientId, institution: req.user.institution }
        },
        roleBased: {
          found: !!patientRoleBased,
          institution: patientRoleBased?.institution?.toString(),
          name: patientRoleBased ? `${patientRoleBased.firstName} ${patientRoleBased.lastName}` : null,
          query: roleBasedQuery
        }
      },
      institutionMatch: patientRaw?.institution?.toString() === req.user.institution?.toString(),
      recommendations: {
        canView: !!patientRoleBased,
        canEdit: !!patientRoleBased,
        canDelete: !!patientRoleBased,
        reason: patientRoleBased ? 'Access granted by role-based query' : 
                req.user.role === 'admin' ? 'Patient not found in database' :
                'Patient belongs to different institution'
      }
    };
    
    console.log('Debug info:', JSON.stringify(debugInfo, null, 2));
    
    res.json(debugInfo);
  } catch (error) {
    console.error('Debug endpoint error:', error);
    res.status(500).json({ 
      debug: true,
      error: error.message,
      stack: error.stack 
    });
  }
});

/**
 * @desc    Get patients by institution (Admin only)
 * @route   GET /api/patients/institution/:institutionId
 * @access  Private (Admin only)
 */
exports.getPatientsByInstitution = asyncHandler(async (req, res, next) => {
  console.log('Getting patients for institution:', req.params.institutionId);
  console.log('User role:', req.user.role);
  
  // Only allow admin users
  if (req.user.role !== 'admin') {
    return next(new ErrorResponse('Access denied. Admin role required.', 403));
  }
  
  const patients = await Patient.find({ institution: req.params.institutionId })
    .populate('institution', 'name')
    .populate('primaryCareProvider', 'firstName lastName')
    .sort({ lastName: 1, firstName: 1 });
  
  console.log(`Found ${patients.length} patients for institution`);
  
  res.status(200).json({
    success: true,
    count: patients.length,
    data: patients
  });
});

/**
 * @desc    Search patients across all institutions (Admin only)
 * @route   GET /api/patients/search/:query
 * @access  Private (Admin only)
 */
exports.searchPatientsGlobal = asyncHandler(async (req, res, next) => {
  console.log('Global patient search:', req.params.query);
  console.log('User role:', req.user.role);
  
  // Only allow admin users
  if (req.user.role !== 'admin') {
    return next(new ErrorResponse('Access denied. Admin role required.', 403));
  }
  
  const searchQuery = req.params.query;
  const searchRegex = new RegExp(searchQuery, 'i');
  
  const patients = await Patient.find({
    $or: [
      { firstName: searchRegex },
      { lastName: searchRegex },
      { 'contactInfo.phone': searchRegex },
      { 'contactInfo.email': searchRegex }
    ]
  })
  .populate('institution', 'name')
  .limit(50) // Limit results for performance
  .sort({ lastName: 1, firstName: 1 });
  
  console.log(`Found ${patients.length} patients matching search`);
  
  res.status(200).json({
    success: true,
    count: patients.length,
    data: patients
  });
});