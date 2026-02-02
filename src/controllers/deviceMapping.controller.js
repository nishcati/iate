// src/controllers/deviceMapping.controller.js
const DeviceMapping = require('../models/deviceMapping.model');
const Device = require('../models/device.model');
const Assessment = require('../models/assessment.model');
const Patient = require('../models/patient.model');
const User = require('../models/user.model');
const asyncHandler = require('../utils/asyncHandler');
const ErrorResponse = require('../utils/errorResponse');
const mongoose = require('mongoose');
const { generateTrackingId, getTrackingUrl, getTrackingEmailSubject } = require('../utils/tracking');
const { getTrackingEmail, getTrackingEmailText, getStatusUpdateEmail } = require('../utils/emailTemplates');
const sendEmail = require('../utils/sendEmail');

// @desc    Get all device mappings for institution with filtering and pagination
// @route   GET /api/v1/device-mappings
// @access  Private
exports.getDeviceMappings = asyncHandler(async (req, res, next) => {
  const {
    patient,
    assessment,
    device,
    status,
    priority,
    assignedTo,
    currentStep,
    search,
    page = 1,
    limit = 20,
    sort = '-updatedAt'
  } = req.query;

  const userRole = req.user.role;
  const isAdmin = userRole === 'admin' || userRole === 'superadmin';

  // Build filter object
  const filter = {};

  // Role-based filtering
  if (isAdmin) {
    // Admin sees all mappings
  } else if (userRole === 'company_admin') {
    // Company admin sees: mappings for company devices + staff mappings
    const companyDevices = await Device.find({ company: req.user.company }).select('_id');
    const companyStaff = await User.find({ company: req.user.company }).select('_id');
    const deviceIds = companyDevices.map(d => d._id);
    const staffIds = companyStaff.map(s => s._id);

    filter.$or = [
      { device: { $in: deviceIds } },
      { createdBy: { $in: staffIds } },
      { createdByCompany: req.user.company }
    ];
  } else if (userRole === 'company_staff') {
    // Company staff sees only own mappings
    filter.createdBy = req.user._id;
  } else if (userRole === 'institution') {
    // Institution sees all institution mappings
    filter.$or = [
      { institution: req.user.institution },
      { createdByInstitution: req.user.institution }
    ];
  } else if (userRole === 'clinician') {
    // Clinician sees only own mappings
    filter.createdBy = req.user._id;
  } else if (userRole === 'clinic') {
    // Clinic sees only own mappings
    filter.createdBy = req.user._id;
  } else if (req.user.institution) {
    // Fallback for other roles with institution
    filter.institution = req.user.institution;
  }

  // Apply additional filters
  if (patient) filter.patient = patient;
  if (assessment) filter.assessment = assessment;
  if (device) filter.device = device;
  if (status) {
    if (status.includes(',')) {
      filter.status = { $in: status.split(',') };
    } else {
      filter.status = status;
    }
  }
  if (priority) filter.priority = priority;
  if (assignedTo) filter.assignedTo = assignedTo;
  if (currentStep) filter.currentStep = currentStep;

  // Search functionality
  if (search) {
    const searchFilter = {
      $or: [
        { mappingName: { $regex: search, $options: 'i' } },
        { mappingNumber: { $regex: search, $options: 'i' } },
        { trackingId: { $regex: search, $options: 'i' } },
        { clinicalNotes: { $regex: search, $options: 'i' } }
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

  console.log(' Device mappings query filter:', filter, 'role:', userRole);

  // Execute query with population
  const mappings = await DeviceMapping.find(filter)
    .populate('patient', 'firstName lastName dateOfBirth mrn gender email contactInfo bystanderData')
    .populate('device') // Populate full device object for draft editing
    .populate('assessment', 'dateOfAssessment assessmentType status')
    .populate('createdBy', 'firstName lastName role')
    .populate('lastModifiedBy', 'firstName lastName role')
    .populate('assignedTo', 'firstName lastName role')
    .populate('approvedBy', 'firstName lastName role')
    .sort(sort)
    .skip((page - 1) * limit)
    .limit(parseInt(limit));

  // Get total count for pagination
  const total = await DeviceMapping.countDocuments(filter);

  // Calculate pagination info
  const pagination = {
    page: parseInt(page),
    limit: parseInt(limit),
    total,
    pages: Math.ceil(total / limit)
  };

  res.status(200).json({
    success: true,
    count: mappings.length,
    pagination,
    data: mappings,
    meta: {
      accessedByAdmin: isAdmin,
      userInstitution: req.user.institution || null,
      institutionFilter: filter.institution || 'all_institutions'
    }
  });
});

// @desc    Get single device mapping with full details
// @route   GET /api/v1/device-mappings/:id
// @access  Private
exports.getDeviceMapping = asyncHandler(async (req, res, next) => {
  const isAdmin = req.user.role === 'admin' || req.user.role === 'superadmin';
  
  const mapping = await DeviceMapping.findById(req.params.id)
    .populate({
      path: 'patient',
      select: 'firstName lastName dateOfBirth gender mrn email contactInfo bystanderData'
    })
    .populate({
      path: 'device',
      select: 'name type description inputMeasurements outputMeasurements categories'
    })
    .populate({
      path: 'assessment',
      select: 'dateOfAssessment assessmentType status seatingMeasurements musculoskeletalStatus'
    })
    .populate('createdBy', 'firstName lastName role email')
    .populate('lastModifiedBy', 'firstName lastName role')
    .populate('assignedTo', 'firstName lastName role email')
    .populate('approvedBy', 'firstName lastName role')
    .populate('workflowSteps.completedBy', 'firstName lastName role')
    .populate('workflowSteps.reviewer', 'firstName lastName role');

  if (!mapping) {
    return next(new ErrorResponse(`Device mapping not found with id of ${req.params.id}`, 404));
  }

  // Check authorization - admins can access any mapping
  if (!isAdmin && req.user.institution && mapping.institution && 
      mapping.institution.toString() !== req.user.institution.toString()) {
    return next(new ErrorResponse('Not authorized to access this mapping', 401));
  }

  res.status(200).json({
    success: true,
    data: mapping,
    meta: {
      accessedByAdmin: isAdmin,
      mappingInstitution: mapping.institution,
      userInstitution: req.user.institution || null
    }
  });
});

// @desc    Create new device mapping
// @route   POST /api/v1/device-mappings
// @access  Private (OT, PT, Engineers, Admin)
exports.createDeviceMapping = asyncHandler(async (req, res, next) => {
  const { patient, assessment, device, mappingName, priority, dueDate, assignedTo, orderType } = req.body;

  console.log(' Create Device Mapping Request:', {
    patient: patient,
    assessment: assessment,
    device: device,
    orderType: orderType,
    patientType: typeof patient,
    assessmentType: typeof assessment,
    deviceType: typeof device,
    userInstitution: req.user.institution,
    userId: req.user._id,
    userRole: req.user.role,
    isAdmin: req.user.role === 'admin'
  });

  // ENHANCED VALIDATION with better error messages
  if (!patient) {
    console.error(' No patient ID provided in request');
    return next(new ErrorResponse('Patient ID is required', 400));
  }

  // Assessment is optional for general orders
  if (!assessment && orderType !== 'general') {
    console.error(' No assessment ID provided for clinical order');
    return next(new ErrorResponse('Assessment ID is required for clinical orders', 400));
  }

  if (!device) {
    console.error(' No device ID provided in request');
    return next(new ErrorResponse('Device ID is required', 400));
  }

  // VALIDATE MongoDB ObjectId format
  if (!mongoose.Types.ObjectId.isValid(patient)) {
    console.error(' Invalid patient ID format:', patient);
    return next(new ErrorResponse('Invalid patient ID format', 400));
  }
  if (assessment && !mongoose.Types.ObjectId.isValid(assessment)) {
    console.error(' Invalid assessment ID format:', assessment);
    return next(new ErrorResponse('Invalid assessment ID format', 400));
  }
  if (!mongoose.Types.ObjectId.isValid(device)) {
    console.error(' Invalid device ID format:', device);
    return next(new ErrorResponse('Invalid device ID format', 400));
  }

  // ADMIN CHECK - Admins can access any institution
  const isAdmin = req.user.role === 'admin' || req.user.role === 'superadmin';
  
  try {
    // ADMIN-FRIENDLY PATIENT VERIFICATION
    console.log(' Verifying patient exists...');
    let patientQuery = { _id: patient };
    
    // Non-admin users are restricted to their institution
    if (!isAdmin && req.user.institution) {
      patientQuery.institution = req.user.institution;
    }
    
    console.log(' Patient query:', patientQuery);
    const patientDoc = await Patient.findOne(patientQuery);

    console.log(' Patient query result:', {
      found: !!patientDoc,
      patientId: patient,
      userInstitution: req.user.institution,
      patientInstitution: patientDoc?.institution,
      isAdmin: isAdmin,
      queryUsed: patientQuery
    });

    if (!patientDoc) {
      console.error(' Patient not found', {
        patientId: patient,
        userInstitution: req.user.institution,
        queryAttempted: patientQuery,
        isAdmin: isAdmin
      });
      
      // Check if patient exists anywhere (for debugging)
      const patientAnyInstitution = await Patient.findById(patient);
      if (patientAnyInstitution) {
        console.error(' Patient exists but access denied:', {
          patientInstitution: patientAnyInstitution.institution,
          userInstitution: req.user.institution,
          userRole: req.user.role,
          isAdmin: isAdmin
        });
        if (!isAdmin) {
          return next(new ErrorResponse('Patient not found in your institution', 404));
        } else {
          // This shouldn't happen for admin, but just in case
          return next(new ErrorResponse('Patient not found', 404));
        }
      } else {
        console.error(' Patient does not exist in database at all');
        return next(new ErrorResponse('Patient not found', 404));
      }
    }

    console.log(' Patient found:', {
      id: patientDoc._id,
      name: `${patientDoc.firstName} ${patientDoc.lastName}`,
      institution: patientDoc.institution,
      accessGranted: isAdmin ? 'admin_access' : 'institution_match'
    });

    // ADMIN-FRIENDLY ASSESSMENT VERIFICATION (only for clinical orders)
    let assessmentDoc = null;
    if (assessment) {
      console.log(' Verifying assessment exists...');
      let assessmentQuery = { _id: assessment };

      // Non-admin users are restricted to their institution
      if (!isAdmin && req.user.institution) {
        assessmentQuery.institution = req.user.institution;
      }

      console.log(' Assessment query:', assessmentQuery);
      assessmentDoc = await Assessment.findOne(assessmentQuery);

      if (!assessmentDoc) {
        console.error(' Assessment not found', {
          assessmentId: assessment,
          userInstitution: req.user.institution,
          queryAttempted: assessmentQuery,
          isAdmin: isAdmin
        });

        if (!isAdmin) {
          return next(new ErrorResponse('Assessment not found in your institution', 404));
        } else {
          return next(new ErrorResponse('Assessment not found', 404));
        }
      }

      console.log(' Assessment found:', {
        id: assessmentDoc._id,
        type: assessmentDoc.assessmentType,
        patient: assessmentDoc.patient,
        institution: assessmentDoc.institution,
        accessGranted: isAdmin ? 'admin_access' : 'institution_match'
      });

      // VERIFY ASSESSMENT BELONGS TO THE SAME PATIENT
      const assessmentPatientId = assessmentDoc.patient?.toString();
      const requestPatientId = patient?.toString();

      if (assessmentPatientId !== requestPatientId) {
        console.error(' Assessment does not belong to the specified patient', {
          assessmentPatient: assessmentPatientId,
          requestPatient: requestPatientId
        });
        return next(new ErrorResponse('Assessment does not belong to the specified patient', 400));
      }
    } else {
      console.log(' No assessment - creating general order');
    }

    // DEVICE VERIFICATION WITH ROLE-BASED ACCESS
    console.log(' Verifying device exists...');
    let deviceQuery = { _id: device };
    const userRole = req.user.role;

    // Role-based device access rules
    if (!isAdmin) {
      if (userRole === 'company_admin' || userRole === 'company_staff') {
        // Company users can only map to their company's devices
        deviceQuery.company = req.user.company;
        deviceQuery.ownerType = 'company';
      } else if (userRole === 'institution') {
        // Institution can map to their own devices
        deviceQuery.institution = req.user.institution;
        deviceQuery.ownerType = 'institution';
      } else if (userRole === 'clinician') {
        // Clinicians can map to ANY device (cross-device mapping)
        // No additional filter applied
      } else if (userRole === 'clinic') {
        // Clinic users can map to any device (for ordering)
        // No additional filter applied
      } else if (req.user.institution) {
        // Fallback for other roles with institution
        deviceQuery.institution = req.user.institution;
      }
    }

    console.log(' Device query:', deviceQuery, 'role:', userRole);
    const deviceDoc = await Device.findOne(deviceQuery);

    if (!deviceDoc) {
      console.error(' Device not found or access denied', {
        deviceId: device,
        userRole,
        userCompany: req.user.company,
        userInstitution: req.user.institution,
        queryAttempted: deviceQuery,
        isAdmin: isAdmin
      });

      if (userRole === 'company_admin' || userRole === 'company_staff') {
        return next(new ErrorResponse('Device not found in your company', 404));
      } else if (userRole === 'institution' && !isAdmin) {
        return next(new ErrorResponse('Device not found in your institution', 404));
      } else {
        return next(new ErrorResponse('Device not found', 404));
      }
    }

    console.log(' Device found:', {
      id: deviceDoc._id,
      name: deviceDoc.name,
      type: deviceDoc.type,
      ownerType: deviceDoc.ownerType,
      company: deviceDoc.company,
      institution: deviceDoc.institution,
      accessGranted: isAdmin ? 'admin_access' : (userRole === 'clinician' || userRole === 'clinic' ? 'cross_device_access' : 'owner_match')
    });

    // Check if mapping already exists for this combination (only if assessment exists)
    if (assessment) {
      console.log(' Checking for existing mappings...');
      const existingMapping = await DeviceMapping.findOne({
        patient,
        assessment,
        device,
        status: { $nin: ['rejected', 'archived'] }
      });

      if (existingMapping) {
        console.error(' Mapping already exists:', existingMapping._id);
        return next(new ErrorResponse('Device mapping already exists for this patient/assessment/device combination', 400));
      }
    }

    // Create mapping name if not provided
    const finalMappingName = mappingName ||
      `${deviceDoc.name} - ${patientDoc.firstName} ${patientDoc.lastName}`;

    // Use provided field mappings or initialize empty ones
    const fieldMappings = req.body.fieldMappings || deviceDoc.inputMeasurements?.map(input => ({
      deviceInputField: input.name,
      deviceInputLabel: input.description || input.name,
      mappingType: 'direct',
      sourceFields: [],
      calculatedValue: null,
      validationStatus: 'pending'
    })) || [];

    console.log('📊 Field mappings:', fieldMappings.length, 'mappings provided');

    // DETERMINE WHICH INSTITUTION TO USE FOR THE MAPPING
    // For admin users, use the patient's institution as the primary institution
    // This ensures the mapping is properly associated with the patient's care team
    // For general orders, institution may be null/undefined
    const mappingInstitution = isAdmin ? patientDoc.institution : (req.user.institution || patientDoc.institution);

    console.log(' Creating mapping with data:', {
      patient,
      assessment,
      device,
      finalMappingName,
      priority: priority || 'medium',
      fieldMappingsCount: fieldMappings.length,
      institution: mappingInstitution || 'null (general order)',
      createdBy: req.user._id,
      isAdmin: isAdmin,
      orderType: orderType,
      institutionDecision: mappingInstitution ? (isAdmin ? 'using_patient_institution' : 'using_user_institution') : 'no_institution_general_order'
    });

    // Prepare mapping data
    const mappingData = {
      patient,
      device,
      mappingName: finalMappingName,
      priority: priority || 'medium',
      dueDate,
      assignedTo: assignedTo || req.user._id,
      fieldMappings,
      createdBy: req.user._id,
      lastModifiedBy: req.user._id,
      status: req.body.status || 'draft',
      currentStep: 'mapping',
      trackingId: generateTrackingId(), // Generate unique tracking ID
      workflowSteps: [{
        step: 'created',
        status: 'completed',
        completedBy: req.user._id,
        completedAt: new Date(),
        notes: 'Mapping created'
      }, {
        step: 'mapping',
        status: 'in_progress',
        completedBy: req.user._id,
        notes: 'Field mapping in progress'
      }]
    };

    // Set ownership fields based on user role
    if (userRole === 'company_admin' || userRole === 'company_staff') {
      mappingData.createdByCompany = req.user.company;
      mappingData.company = req.user.company;
    }

    if (userRole === 'institution' || userRole === 'clinician') {
      mappingData.createdByInstitution = req.user.institution;
    }

    if (userRole === 'clinic') {
      mappingData.createdByClinic = req.user.clinicName;
    }

    // Only include assessment if it exists (not required for general orders)
    if (assessment) {
      mappingData.assessment = assessment;
    }

    // Only include institution if it exists (not required for general orders)
    if (mappingInstitution) {
      mappingData.institution = mappingInstitution;
    }

    // Add optional fields if provided
    if (req.body.calculatedOutputs) {
      mappingData.calculatedOutputs = req.body.calculatedOutputs;
      console.log('📈 Calculated outputs:', req.body.calculatedOutputs.length);
    }

    if (req.body.accessories) {
      mappingData.accessories = req.body.accessories;
      console.log('🔩 Accessories:', req.body.accessories.length);
    }

    if (req.body.colors) {
      mappingData.colors = req.body.colors;
      console.log('🎨 Colors:', Object.keys(req.body.colors).length);
    }

    if (req.body.extraFeatures) {
      mappingData.extraFeatures = req.body.extraFeatures;
      console.log('⭐ Extra features:', req.body.extraFeatures.length);
    }

    if (req.body.confirmed === true) {
      mappingData.confirmed = true;
      mappingData.confirmedAt = new Date();
      mappingData.confirmedBy = req.user._id;
      mappingData.status = 'approved'; // Use 'approved' instead of 'confirmed'
      console.log('✅ Creating as confirmed mapping');
    }

    // Add order management fields
    if (req.body.orderType) {
      mappingData.orderType = req.body.orderType;
      console.log('📦 Order type:', req.body.orderType);
    }
    if (req.body.orderStatus) {
      mappingData.orderStatus = req.body.orderStatus;
      console.log('📊 Order status:', req.body.orderStatus);
    }
    if (req.body.orderDate) {
      mappingData.orderDate = req.body.orderDate;
    }

    // Create the mapping
    const mapping = await DeviceMapping.create(mappingData);

    console.log(' Device mapping created successfully:', {
      id: mapping._id,
      mappingNumber: mapping.mappingNumber,
      trackingId: mapping.trackingId,
      institution: mapping.institution,
      company: mapping.company,
      createdByAdmin: isAdmin
    });

    // Populate the created mapping with full device object for UI
    await mapping.populate([
      { path: 'patient', select: 'firstName lastName dateOfBirth mrn email contactInfo' },
      { path: 'device' }, // Full device object with measurements, accessories, colors
      { path: 'assessment', select: 'dateOfAssessment assessmentType' },
      { path: 'createdBy', select: 'firstName lastName role' }
    ]);

    // Send tracking email if patient has email
    if (mapping.patient?.email) {
      const trackingUrl = getTrackingUrl(mapping.trackingId);

      const emailParams = {
        patientName: `${mapping.patient.firstName} ${mapping.patient.lastName}`,
        trackingId: mapping.trackingId,
        deviceName: mapping.device.name,
        orderStatus: mapping.status,
        orderDate: mapping.orderDate || mapping.createdAt,
        trackingUrl
      };

      try {
        await sendEmail({
          email: mapping.patient.email,
          subject: getTrackingEmailSubject(mapping.trackingId, emailParams.patientName),
          message: getTrackingEmailText(emailParams),
          html: getTrackingEmail(emailParams)
        });

        // Update mapping to mark email as sent
        mapping.emailSent = true;
        mapping.trackingEmailSentAt = Date.now();
        await mapping.save();

        console.log(' Tracking email sent successfully to:', mapping.patient.email);
      } catch (emailError) {
        console.error(' Error sending tracking email:', emailError);
        // Don't fail the creation, just log the error
      }
    } else {
      console.log(' No patient email - skipping tracking email');
    }

    // FIXED: Safe comparison for cross-institution access
    let crossInstitutionAccess = false;
    if (isAdmin && req.user.institution && patientDoc.institution) {
      crossInstitutionAccess = patientDoc.institution.toString() !== req.user.institution.toString();
    } else if (isAdmin && !req.user.institution) {
      // Admin user has no institution assigned, so any mapping is cross-institution
      crossInstitutionAccess = true;
    }

    console.log(' Response metadata:', {
      isAdmin,
      userInstitution: req.user.institution,
      patientInstitution: patientDoc.institution,
      crossInstitutionAccess
    });

    res.status(201).json({
      success: true,
      data: mapping,
      meta: {
        createdByAdmin: isAdmin,
        crossInstitutionAccess: crossInstitutionAccess,
        userInstitution: req.user.institution || null,
        patientInstitution: patientDoc.institution
      }
    });

  } catch (error) {
    console.error(' Error in createDeviceMapping:', error);
    
    // Enhanced error handling
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return next(new ErrorResponse(`Validation Error: ${errors.join(', ')}`, 400));
    }
    
    if (error.code === 11000) {
      return next(new ErrorResponse('Duplicate mapping detected', 400));
    }
    
    return next(new ErrorResponse('Failed to create device mapping', 500));
  }
});

// @desc    Get mappings by assessment
// @route   GET /api/v1/device-mappings/assessment/:assessmentId
// @access  Private
exports.getMappingsByAssessment = asyncHandler(async (req, res, next) => {
  const { assessmentId } = req.params;
  
  console.log(' Getting mappings for assessment:', assessmentId);
  
  if (!mongoose.Types.ObjectId.isValid(assessmentId)) {
    return next(new ErrorResponse('Invalid assessment ID format', 400));
  }

  const isAdmin = req.user.role === 'admin' || req.user.role === 'superadmin';

  // First verify the assessment exists and user has access
  let assessmentQuery = { _id: assessmentId };
  
  // Non-admin users are restricted to their institution
  if (!isAdmin && req.user.institution) {
    assessmentQuery.institution = req.user.institution;
  }

  const assessment = await Assessment.findOne(assessmentQuery);

  if (!assessment) {
    console.error(' Assessment not found for mappings query:', {
      assessmentId,
      userInstitution: req.user.institution,
      isAdmin: isAdmin
    });
    
    if (!isAdmin) {
      return next(new ErrorResponse('Assessment not found in your institution', 404));
    } else {
      return next(new ErrorResponse('Assessment not found', 404));
    }
  }

  console.log(' Assessment found for mappings query:', {
    id: assessment._id,
    patient: assessment.patient,
    type: assessment.assessmentType,
    institution: assessment.institution,
    accessGranted: isAdmin ? 'admin_access' : 'institution_match'
  });

  // For mappings, admins can see mappings from any institution for this assessment
  let mappingQuery = { assessment: assessmentId };
  
  // Non-admin users are restricted to their institution
  if (!isAdmin && req.user.institution) {
    mappingQuery.institution = req.user.institution;
  }

  const mappings = await DeviceMapping.find(mappingQuery)
    .populate('device') // Populate full device object with all measurements, accessories, colors, etc.
    .populate('createdBy', 'firstName lastName role')
    .populate('assignedTo', 'firstName lastName role')
    .sort({ updatedAt: -1 });

  console.log(' Found mappings:', mappings.length);

  res.status(200).json({
    success: true,
    count: mappings.length,
    data: mappings,
    meta: {
      accessedByAdmin: isAdmin,
      assessmentInstitution: assessment.institution,
      userInstitution: req.user.institution || null
    }
  });
});

// @desc    Update device mapping (for draft editing)
// @route   PUT /api/v1/device-mappings/:id
// @access  Private
exports.updateDeviceMapping = asyncHandler(async (req, res, next) => {
  const userRole = req.user.role;
  const isAdmin = userRole === 'admin' || userRole === 'superadmin';

  let mapping = await DeviceMapping.findById(req.params.id)
    .populate('device')
    .populate('patient', 'firstName lastName email');

  if (!mapping) {
    return next(new ErrorResponse(`Device mapping not found with id of ${req.params.id}`, 404));
  }

  console.log('📝 Updating device mapping:', req.params.id);
  console.log('   Current status:', mapping.status);
  console.log('   Confirmed:', mapping.confirmed);
  console.log('   User role:', userRole);

  // Enhanced authorization check
  if (!isAdmin) {
    // Check institution/company ownership
    if (userRole === 'company_admin' || userRole === 'company_staff') {
      if (mapping.company && mapping.company.toString() !== req.user.company?.toString()) {
        return next(new ErrorResponse('Not authorized to update this mapping', 403));
      }
    } else if (req.user.institution && mapping.institution &&
        mapping.institution.toString() !== req.user.institution.toString()) {
      return next(new ErrorResponse('Not authorized to update this mapping', 403));
    }
  }

  // Check if user can modify
  const canModify = mapping.createdBy.toString() === req.user._id.toString() ||
                   mapping.assignedTo?.toString() === req.user._id.toString() ||
                   isAdmin ||
                   (userRole === 'institution' && req.user.institution?.toString() === mapping.institution?.toString());

  if (!canModify) {
    return next(new ErrorResponse('Not authorized to modify this mapping', 403));
  }

  // **CRITICAL: Prevent updates to confirmed mappings**
  if (mapping.confirmed && !isAdmin) {
    console.log('❌ Attempted to edit confirmed mapping');
    return next(new ErrorResponse('Cannot modify confirmed configuration. This mapping is locked.', 400));
  }

  // Store old status for email notification
  const oldStatus = mapping.status;

  // Update all fields for draft mappings
  const updateData = {
    lastModifiedBy: req.user._id,
    updatedAt: new Date()
  };

  // Check if status is being changed
  if (req.body.status && req.body.status !== oldStatus) {
    // Company staff cannot change status
    if (userRole === 'company_staff') {
      return next(new ErrorResponse('Company staff cannot change order status', 403));
    }

    console.log('📊 Status change:', oldStatus, '→', req.body.status);
  }

  // Allow updating all configuration fields for drafts
  const allowedFields = [
    'mappingName', 'priority', 'status', 'fieldMappings', 'calculatedOutputs',
    'accessories', 'colors', 'extraFeatures',
    'clinicalNotes', 'recommendations', 'contraindications',
    'dueDate', 'assignedTo', 'device', 'confirmed', 'confirmedAt',
    'orderType', 'orderStatus', 'orderDate' // Order management fields
  ];

  allowedFields.forEach(field => {
    if (req.body[field] !== undefined) {
      updateData[field] = req.body[field];
    }
  });

  // If confirming, add confirmation metadata
  if (req.body.confirmed === true && !mapping.confirmed) {
    updateData.confirmed = true;
    updateData.confirmedAt = new Date();
    updateData.confirmedBy = req.user._id;
    updateData.status = 'approved'; // Use 'approved' instead of 'confirmed'
    console.log('✅ Confirming mapping');
  }

  console.log('📦 Update data:', Object.keys(updateData));

  mapping = await DeviceMapping.findByIdAndUpdate(
    req.params.id,
    updateData,
    {
      new: true,
      runValidators: true
    }
  ).populate('device')
   .populate('patient', 'firstName lastName email'); // Full device population for UI

  console.log('✅ Mapping updated successfully');

  // Send status update email if status changed and patient has email
  if (req.body.status && req.body.status !== oldStatus && mapping.patient?.email) {
    const trackingUrl = getTrackingUrl(mapping.trackingId);

    const emailData = getStatusUpdateEmail({
      patientName: `${mapping.patient.firstName} ${mapping.patient.lastName}`,
      trackingId: mapping.trackingId,
      deviceName: mapping.device.name,
      oldStatus,
      newStatus: req.body.status,
      trackingUrl
    });

    try {
      await sendEmail({
        email: mapping.patient.email,
        subject: emailData.subject,
        message: emailData.text,
        html: emailData.html
      });

      console.log('📧 Status update email sent to:', mapping.patient.email);
    } catch (emailError) {
      console.error('❌ Error sending status update email:', emailError);
      // Don't fail the update, just log the error
    }
  }

  res.status(200).json({
    success: true,
    data: mapping,
    message: mapping.confirmed ? 'Configuration confirmed and locked' : 'Draft updated successfully'
  });
});

// @desc    Delete device mapping
// @route   DELETE /api/v1/device-mappings/:id
// @access  Private (Creator or Admin only)
exports.deleteDeviceMapping = asyncHandler(async (req, res, next) => {
  const isAdmin = req.user.role === 'admin' || req.user.role === 'superadmin';
  
  const mapping = await DeviceMapping.findById(req.params.id);

  if (!mapping) {
    return next(new ErrorResponse(`Device mapping not found with id of ${req.params.id}`, 404));
  }

  // Check authorization - admins can delete any mapping
  if (!isAdmin && req.user.institution && mapping.institution && 
      mapping.institution.toString() !== req.user.institution.toString()) {
    return next(new ErrorResponse('Not authorized to delete this mapping', 401));
  }

  // Only creator or admin can delete
  const canDelete = mapping.createdBy.toString() === req.user._id.toString() || isAdmin;

  if (!canDelete) {
    return next(new ErrorResponse('Not authorized to delete this mapping', 403));
  }

  // Cannot delete approved mappings unless admin
  if (mapping.status === 'approved' && !isAdmin) {
    return next(new ErrorResponse('Cannot delete approved mapping', 400));
  }

  await mapping.deleteOne();

  res.status(200).json({
    success: true,
    data: {}
  });
});

// @desc    Get assessment data for mapping (extract available fields)
// @route   GET /api/v1/device-mappings/assessment-data/:assessmentId
// @access  Private
exports.getAssessmentData = asyncHandler(async (req, res, next) => {
  const isAdmin = req.user.role === 'admin' || req.user.role === 'superadmin';
  
  let assessmentQuery = {
    _id: req.params.assessmentId
  };
  
  // Non-admin users are restricted to their institution
  if (!isAdmin && req.user.institution) {
    assessmentQuery.institution = req.user.institution;
  }

  const assessment = await Assessment.findOne(assessmentQuery)
    .populate('patient', 'firstName lastName dateOfBirth gender');

  if (!assessment) {
    return next(new ErrorResponse('Assessment not found or not authorized', 404));
  }

  // Extract available fields from assessment
  const availableFields = extractAvailableFields(assessment);

  res.status(200).json({
    success: true,
    data: {
      assessment: {
        _id: assessment._id,
        dateOfAssessment: assessment.dateOfAssessment,
        assessmentType: assessment.assessmentType,
        patient: assessment.patient
      },
      availableFields,
      fieldCategories: groupFieldsByCategory(availableFields)
    }
  });
});

// @desc    Update field mappings for device mapping
// @route   PUT /api/v1/device-mappings/:id/mappings
// @access  Private (Assigned user, Creator, or Admin)
exports.updateFieldMappings = asyncHandler(async (req, res, next) => {
  const isAdmin = req.user.role === 'admin' || req.user.role === 'superadmin';
  
  const mapping = await DeviceMapping.findById(req.params.id)
    .populate('device')
    .populate('assessment');

  if (!mapping) {
    return next(new ErrorResponse(`Device mapping not found with id of ${req.params.id}`, 404));
  }

  // Check authorization - admins can update any mapping
  if (!isAdmin && req.user.institution && mapping.institution && 
      mapping.institution.toString() !== req.user.institution.toString()) {
    return next(new ErrorResponse('Not authorized to update this mapping', 401));
  }

  // Check if user can modify
  const canModify = mapping.createdBy.toString() === req.user._id.toString() ||
                   mapping.assignedTo?.toString() === req.user._id.toString() ||
                   isAdmin;

  if (!canModify) {
    return next(new ErrorResponse('Not authorized to modify this mapping', 403));
  }

  const { fieldMappings } = req.body;

  if (!fieldMappings || !Array.isArray(fieldMappings)) {
    return next(new ErrorResponse('Field mappings array is required', 400));
  }

  // Process and validate each field mapping
  for (const fieldMapping of fieldMappings) {
    const { deviceInputField, mappingType, sourceFields, equation, manualValue, manualUnit, adjustment, clinicalNotes } = fieldMapping;
    
    // Validate required fields
    if (!deviceInputField || !mappingType) {
      return next(new ErrorResponse('Device input field and mapping type are required', 400));
    }

    // Calculate the value based on mapping type
    let calculatedValue = null;
    let finalUnit = null;
    let validationStatus = 'valid';
    let validationMessage = '';

    try {
      const result = await calculateFieldValue(fieldMapping, mapping.assessment);
      calculatedValue = result.value;
      finalUnit = result.unit;
      validationStatus = result.status;
      validationMessage = result.message;
    } catch (error) {
      validationStatus = 'error';
      validationMessage = error.message;
    }

    // Update the field mapping
    mapping.updateFieldMapping(deviceInputField, {
      deviceInputLabel: fieldMapping.deviceInputLabel || deviceInputField,
      mappingType,
      sourceFields: sourceFields || [],
      equation,
      adjustment: adjustment || { operation: 'none' },
      manualValue,
      manualUnit,
      calculatedValue,
      finalUnit,
      clinicalNotes,
      validationStatus,
      validationMessage
    }, req.user._id);
  }

  // Update mapping status and workflow
  mapping.status = 'mapped';
  mapping.updateWorkflowStep('mapping', 'completed', req.user._id, 'Field mappings completed');
  mapping.updateWorkflowStep('calculation', 'pending', req.user._id);

  await mapping.save();

  // Re-populate and return
  await mapping.populate([
    { path: 'patient', select: 'firstName lastName dateOfBirth' },
    { path: 'device', select: 'name type inputMeasurements outputMeasurements' },
    { path: 'assessment', select: 'dateOfAssessment assessmentType' }
  ]);

  res.status(200).json({
    success: true,
    data: mapping
  });
});

// @desc    Calculate outputs for device mapping
// @route   POST /api/v1/device-mappings/:id/calculate
// @access  Private (Engineers, Admin)
exports.calculateOutputs = asyncHandler(async (req, res, next) => {
  const isAdmin = req.user.role === 'admin' || req.user.role === 'superadmin';
  
  const mapping = await DeviceMapping.findById(req.params.id)
    .populate('device')
    .populate('assessment');

  if (!mapping) {
    return next(new ErrorResponse(`Device mapping not found with id of ${req.params.id}`, 404));
  }

  // Check authorization - admins can calculate any mapping
  if (!isAdmin && req.user.institution && mapping.institution && 
      mapping.institution.toString() !== req.user.institution.toString()) {
    return next(new ErrorResponse('Not authorized to calculate this mapping', 401));
  }

  // Check if mapping is ready for calculation
  if (mapping.status !== 'mapped') {
    return next(new ErrorResponse('Mapping must be in mapped status before calculation', 400));
  }

  try {
    // Update workflow
    mapping.updateWorkflowStep('calculation', 'in_progress', req.user._id, 'Calculation started');
    
    // Calculate outputs
    const calculationResult = await mapping.calculateAllOutputs();
    
    // Update workflow based on result
    if (calculationResult.success) {
      mapping.status = 'calculated';
      mapping.updateWorkflowStep('calculation', 'completed', req.user._id, 'Outputs calculated successfully');
      mapping.updateWorkflowStep('validation', 'pending', req.user._id);
    } else {
      mapping.updateWorkflowStep('calculation', 'failed', req.user._id, 
        `Calculation failed: ${calculationResult.errors.map(e => e.message || e.error).join(', ')}`);
    }

    mapping.lastModifiedBy = req.user._id;
    await mapping.save();

    res.status(200).json({
      success: true,
      data: {
        mapping,
        calculation: calculationResult
      }
    });
  } catch (error) {
    console.error('Calculation error:', error);
    mapping.updateWorkflowStep('calculation', 'failed', req.user._id, `Calculation error: ${error.message}`);
    await mapping.save();
    
    return next(new ErrorResponse('Failed to calculate outputs', 500));
  }
});

// @desc    Validate device mapping
// @route   POST /api/v1/device-mappings/:id/validate
// @access  Private (Clinical staff)
exports.validateMapping = asyncHandler(async (req, res, next) => {
  const isAdmin = req.user.role === 'admin' || req.user.role === 'superadmin';
  
  const mapping = await DeviceMapping.findById(req.params.id)
    .populate('device')
    .populate('assessment')
    .populate('patient');

  if (!mapping) {
    return next(new ErrorResponse(`Device mapping not found with id of ${req.params.id}`, 404));
  }

  // Check authorization - admins can validate any mapping
  if (!isAdmin && req.user.institution && mapping.institution && 
      mapping.institution.toString() !== req.user.institution.toString()) {
    return next(new ErrorResponse('Not authorized to validate this mapping', 401));
  }

  // Update workflow
  mapping.updateWorkflowStep('validation', 'in_progress', req.user._id, 'Validation started');

  // Run validation
  const validationResults = mapping.validateMapping();
  
  const hasErrors = validationResults.some(r => r.type === 'error');
  const hasWarnings = validationResults.some(r => r.type === 'warning');

  // Update status based on validation
  if (hasErrors) {
    mapping.status = 'mapped'; // Back to mapped status to fix errors
    mapping.updateWorkflowStep('validation', 'failed', req.user._id, 
      `Validation failed: ${validationResults.filter(r => r.type === 'error').length} errors found`);
  } else {
    mapping.status = 'validated';
    mapping.updateWorkflowStep('validation', 'completed', req.user._id, 'Validation passed');
    mapping.updateWorkflowStep('clinical_review', 'pending', req.user._id);
  }

  mapping.lastModifiedBy = req.user._id;
  await mapping.save();

  res.status(200).json({
    success: true,
    data: {
      mapping,
      validationResults,
      summary: {
        hasErrors,
        hasWarnings,
        errorCount: validationResults.filter(r => r.type === 'error').length,
        warningCount: validationResults.filter(r => r.type === 'warning').length,
        validationScore: mapping.validationScore
      }
    }
  });
});

// @desc    Submit mapping for clinical review
// @route   POST /api/v1/device-mappings/:id/submit-review
// @access  Private
exports.submitForReview = asyncHandler(async (req, res, next) => {
  const isAdmin = req.user.role === 'admin' || req.user.role === 'superadmin';
  
  const mapping = await DeviceMapping.findById(req.params.id);

  if (!mapping) {
    return next(new ErrorResponse(`Device mapping not found with id of ${req.params.id}`, 404));
  }

  // Check authorization - admins can submit any mapping
  if (!isAdmin && req.user.institution && mapping.institution && 
      mapping.institution.toString() !== req.user.institution.toString()) {
    return next(new ErrorResponse('Not authorized to submit this mapping', 401));
  }

  // Check if mapping is ready for review
  if (mapping.status !== 'validated') {
    return next(new ErrorResponse('Mapping must be validated before clinical review', 400));
  }

  const { reviewNotes } = req.body;

  mapping.status = 'under_review';
  mapping.updateWorkflowStep('clinical_review', 'in_progress', req.user._id, reviewNotes || 'Submitted for clinical review');
  mapping.lastModifiedBy = req.user._id;

  await mapping.save();

  // Populate for response
  await mapping.populate([
    { path: 'patient', select: 'firstName lastName' },
    { path: 'device', select: 'name type' },
    { path: 'assignedTo', select: 'firstName lastName' }
  ]);

  res.status(200).json({
    success: true,
    data: mapping
  });
});

// @desc    Approve device mapping
// @route   POST /api/v1/device-mappings/:id/approve
// @access  Private (Senior clinical staff, Admin)
exports.approveMapping = asyncHandler(async (req, res, next) => {
  const isAdmin = req.user.role === 'admin' || req.user.role === 'superadmin';
  
  const mapping = await DeviceMapping.findById(req.params.id);

  if (!mapping) {
    return next(new ErrorResponse(`Device mapping not found with id of ${req.params.id}`, 404));
  }

  // Check authorization - admins can approve any mapping
  if (!isAdmin && req.user.institution && mapping.institution && 
      mapping.institution.toString() !== req.user.institution.toString()) {
    return next(new ErrorResponse('Not authorized to approve this mapping', 401));
  }

  // Check if mapping is ready for approval
  if (!['validated', 'under_review'].includes(mapping.status)) {
    return next(new ErrorResponse('Mapping must be validated or under review before approval', 400));
  }

  const { approvalComments, conditionalApproval } = req.body;

  mapping.status = 'approved';
  mapping.approvedBy = req.user._id;
  mapping.approvedAt = new Date();
  mapping.approvalComments = approvalComments;
  mapping.completedAt = new Date();
  mapping.lastModifiedBy = req.user._id;

  mapping.updateWorkflowStep('clinical_review', 'completed', req.user._id, 'Clinical review completed');
  mapping.updateWorkflowStep('approval', 'completed', req.user._id, approvalComments || 'Mapping approved');

  await mapping.save();

  // Populate for response
  await mapping.populate([
    { path: 'patient', select: 'firstName lastName' },
    { path: 'device', select: 'name type' },
    { path: 'approvedBy', select: 'firstName lastName role' }
  ]);

  res.status(200).json({
    success: true,
    data: mapping
  });
});

// @desc    Reject device mapping
// @route   POST /api/v1/device-mappings/:id/reject
// @access  Private (Senior clinical staff, Admin)
exports.rejectMapping = asyncHandler(async (req, res, next) => {
  const isAdmin = req.user.role === 'admin' || req.user.role === 'superadmin';
  
  const mapping = await DeviceMapping.findById(req.params.id);

  if (!mapping) {
    return next(new ErrorResponse(`Device mapping not found with id of ${req.params.id}`, 404));
  }

  // Check authorization - admins can reject any mapping
  if (!isAdmin && req.user.institution && mapping.institution && 
      mapping.institution.toString() !== req.user.institution.toString()) {
    return next(new ErrorResponse('Not authorized to reject this mapping', 401));
  }

  const { rejectionReason } = req.body;

  if (!rejectionReason) {
    return next(new ErrorResponse('Rejection reason is required', 400));
  }

  mapping.status = 'rejected';
  mapping.rejectedBy = req.user._id;
  mapping.rejectedAt = new Date();
  mapping.rejectionReason = rejectionReason;
  mapping.lastModifiedBy = req.user._id;

  mapping.updateWorkflowStep('approval', 'failed', req.user._id, rejectionReason);

  await mapping.save();

  res.status(200).json({
    success: true,
    data: mapping
  });
});

// @desc    Get mappings by patient
// @route   GET /api/v1/device-mappings/patient/:patientId
// @access  Private
exports.getMappingsByPatient = asyncHandler(async (req, res, next) => {
  const isAdmin = req.user.role === 'admin' || req.user.role === 'superadmin';
  
  let patientQuery = {
    _id: req.params.patientId
  };
  
  // Non-admin users are restricted to their institution
  if (!isAdmin && req.user.institution) {
    patientQuery.institution = req.user.institution;
  }

  const patient = await Patient.findOne(patientQuery);

  if (!patient) {
    return next(new ErrorResponse('Patient not found or not authorized', 404));
  }

  const mappings = await DeviceMapping.findByPatient(req.params.patientId, req.query);

  res.status(200).json({
    success: true,
    count: mappings.length,
    data: mappings
  });
});

// @desc    Get mappings by device
// @route   GET /api/v1/device-mappings/device/:deviceId
// @access  Private
exports.getMappingsByDevice = asyncHandler(async (req, res, next) => {
  const isAdmin = req.user.role === 'admin' || req.user.role === 'superadmin';
  
  let deviceQuery = {
    _id: req.params.deviceId
  };
  
  // Non-admin users are restricted to their institution
  if (!isAdmin && req.user.institution) {
    deviceQuery.institution = req.user.institution;
  }

  const device = await Device.findOne(deviceQuery);

  if (!device) {
    return next(new ErrorResponse('Device not found or not authorized', 404));
  }

  const mappings = await DeviceMapping.findByDevice(req.params.deviceId, req.query);

  res.status(200).json({
    success: true,
    count: mappings.length,
    data: mappings
  });
});

// @desc    Get pending mappings dashboard data
// @route   GET /api/v1/device-mappings/dashboard/pending
// @access  Private
exports.getPendingMappings = asyncHandler(async (req, res, next) => {
  const isAdmin = req.user.role === 'admin' || req.user.role === 'superadmin';
  const { assignedToMe } = req.query;
  
  const filter = {};
  
  // Non-admin users are restricted to their institution
  if (!isAdmin && req.user.institution) {
    filter.institution = req.user.institution;
  }
  
  if (assignedToMe === 'true') {
    filter.assignedTo = req.user._id;
  }

  const institutionFilter = !isAdmin && req.user.institution ? req.user.institution : null;
  const pending = await DeviceMapping.findPending(institutionFilter, filter);

  // Group by status for dashboard
  const grouped = pending.reduce((acc, mapping) => {
    const status = mapping.status;
    if (!acc[status]) acc[status] = [];
    acc[status].push(mapping);
    return acc;
  }, {});

  // Get statistics
  const stats = institutionFilter 
    ? await DeviceMapping.getStatistics(institutionFilter)
    : await DeviceMapping.getStatistics(null);

  res.status(200).json({
    success: true,
    count: pending.length,
    data: {
      total: pending.length,
      grouped,
      mappings: pending,
      statistics: stats[0] || {}
    }
  });
});

// @desc    Get mapping statistics for dashboard
// @route   GET /api/v1/device-mappings/statistics
// @access  Private
exports.getMappingStatistics = asyncHandler(async (req, res, next) => {
  const isAdmin = req.user.role === 'admin' || req.user.role === 'superadmin';
  const { dateFrom, dateTo, assignedTo } = req.query;
  
  const filter = {};
  
  // Non-admin users are restricted to their institution
  if (!isAdmin && req.user.institution) {
    filter.institution = req.user.institution;
  }
  
  if (dateFrom || dateTo) {
    filter.createdAt = {};
    if (dateFrom) filter.createdAt.$gte = new Date(dateFrom);
    if (dateTo) filter.createdAt.$lte = new Date(dateTo);
  }
  
  if (assignedTo) filter.assignedTo = assignedTo;

  const institutionFilter = !isAdmin && req.user.institution ? req.user.institution : null;
  const stats = await DeviceMapping.getStatistics(institutionFilter, filter);

  res.status(200).json({
    success: true,
    data: stats[0] || {}
  });
});

// ========================================
// HELPER FUNCTIONS
// ========================================

// Helper function to extract available fields from assessment
const extractAvailableFields = (assessment) => {
  const fields = [];

  // Extract seating measurements with clinical purpose
  if (assessment.seatingMeasurements) {
    const measurements = assessment.seatingMeasurements;
    
    // Bilateral measurements
    const bilateralFields = [
      { field: 'behindHipsToPoplitealFossa', display: 'Behind hips to popliteal fossa', purpose: 'Seat depth determination', mapping: 'direct' },
      { field: 'poplitealFossaToHeel', display: 'Popliteal fossa to heel', purpose: 'Footrest length/footplate placement', mapping: 'direct' },
      { field: 'kneeFlexionAngle', display: 'Knee flexion angle', purpose: 'Seat tilt and backrest angle', mapping: 'clinical' },
      { field: 'sittingSurfaceToAxilla', display: 'Sitting surface to axilla', purpose: 'Armrest height', mapping: 'partial' },
      { field: 'sittingSurfaceToShoulder', display: 'Sitting surface to shoulder', purpose: 'Backrest height', mapping: 'direct' },
      { field: 'sittingSurfaceToLateralSupport', display: 'Sitting surface to lateral support', purpose: 'Lateral trunk support height', mapping: 'partial' },
      { field: 'sittingSurfaceToHangingElbow', display: 'Sitting surface to hanging elbow', purpose: 'Armrest/lateral support height', mapping: 'partial' },
      { field: 'depthOfTrunk', display: 'Depth of trunk', purpose: 'Backrest width/containment', mapping: 'partial' },
      { field: 'heelToToe', display: 'Heel to toe', purpose: 'Footrest length/footplate size', mapping: 'direct' }
    ];

    // Unilateral measurements
    const unilateralFields = [
      { field: 'sittingSurfaceToOcciput', display: 'Sitting surface to occiput', purpose: 'Headrest height (lower)', mapping: 'partial' },
      { field: 'sittingSurfaceToCrownOfHead', display: 'Sitting surface to crown of head', purpose: 'Headrest height (upper)', mapping: 'partial' },
      { field: 'widthAcrossShoulders', display: 'Width across shoulders', purpose: 'Backrest width (shoulder clearance)', mapping: 'partial' },
      { field: 'widthAcrossTrunk', display: 'Width across trunk', purpose: 'Backrest width (trunk fit)', mapping: 'partial' },
      { field: 'widthAcrossHips', display: 'Width across hips', purpose: 'Seat width determination', mapping: 'direct' },
      { field: 'widthAcrossThighs', display: 'Width across thighs', purpose: 'Seat width confirmation', mapping: 'direct' },
      { field: 'seatBeltGirth', display: 'Seat belt girth', purpose: 'Harness/restraint sizing', mapping: 'direct' },
      { field: 'headCircumference', display: 'Head circumference', purpose: 'Headrest/helmet fit', mapping: 'direct' },
      { field: 'neckCircumference', display: 'Neck circumference', purpose: 'Headrest straps/lateral support', mapping: 'direct' },
      { field: 'height', display: 'Patient height', purpose: 'General compatibility check', mapping: 'direct' },
      { field: 'weight', display: 'Patient weight', purpose: 'Maximum weight limit validation', mapping: 'direct' }
    ];

    // Process bilateral measurements
    bilateralFields.forEach(({ field, display, purpose, mapping }) => {
      const value = measurements[field];
      if (value !== null && value !== undefined) {
        if (typeof value === 'object' && (value.left !== undefined || value.right !== undefined)) {
          ['left', 'right'].forEach(side => {
            if (value[side] !== null && value[side] !== undefined) {
              fields.push({
                fieldName: `${field}.${side}`,
                fieldPath: `seatingMeasurements.${field}.${side}`,
                displayName: `${display} (${side})`,
                value: value[side],
                unit: measurements.measurementUnit || 'inches',
                category: 'Bilateral Measurements',
                clinicalPurpose: purpose,
                recommendedMapping: mapping,
                side: side
              });
            }
          });
        }
      }
    });

    // Process unilateral measurements
    unilateralFields.forEach(({ field, display, purpose, mapping }) => {
      const value = measurements[field];
      if (value !== null && value !== undefined && typeof value === 'number') {
        fields.push({
          fieldName: field,
          fieldPath: `seatingMeasurements.${field}`,
          displayName: display,
          value: value,
          unit: measurements.measurementUnit || 'inches',
          category: 'Unilateral Measurements',
          clinicalPurpose: purpose,
          recommendedMapping: mapping,
          side: 'unilateral'
        });
      }
    });
  }

  // Extract clinical assessment data
  if (assessment.musculoskeletalStatus) {
    const musculo = assessment.musculoskeletalStatus;
    
    // Add clinical assessment fields
    if (musculo.pelvisHip?.pelvicTilt?.type) {
      fields.push({
        fieldName: 'pelvicTilt',
        fieldPath: 'musculoskeletalStatus.pelvisHip.pelvicTilt.type',
        displayName: 'Pelvic tilt type',
        value: musculo.pelvisHip.pelvicTilt.type,
        unit: 'categorical',
        category: 'Clinical Assessment',
        clinicalPurpose: 'Determines seat-to-back angle requirements',
        recommendedMapping: 'clinical',
        side: 'clinical'
      });
    }

    // Add thigh length measurements if different
    if (musculo.pelvisHip?.thighLength) {
      ['left', 'right'].forEach(side => {
        if (musculo.pelvisHip.thighLength[side]) {
          fields.push({
            fieldName: `thighLength.${side}`,
            fieldPath: `musculoskeletalStatus.pelvisHip.thighLength.${side}`,
            displayName: `Thigh length (${side})`,
            value: musculo.pelvisHip.thighLength[side],
            unit: 'inches',
            category: 'Musculoskeletal Assessment',
            clinicalPurpose: 'Individual seat depth adjustment',
            recommendedMapping: 'partial',
            side: side
          });
        }
      });
    }
  }

  // Add patient demographic data
  if (assessment.patient) {
    const patient = assessment.patient;
    if (patient.dateOfBirth) {
      const age = Math.floor((new Date() - new Date(patient.dateOfBirth)) / (365.25 * 24 * 60 * 60 * 1000));
      fields.push({
        fieldName: 'patientAge',
        fieldPath: 'patient.age',
        displayName: 'Patient Age',
        value: age,
        unit: 'years',
        category: 'Patient Demographics',
        clinicalPurpose: 'Age-appropriate sizing and safety features',
        recommendedMapping: 'clinical',
        side: 'demographic'
      });
    }
  }

  return fields;
};

// Helper function to group fields by category
const groupFieldsByCategory = (fields) => {
  return fields.reduce((acc, field) => {
    const category = field.category || 'Other';
    if (!acc[category]) acc[category] = [];
    acc[category].push(field);
    return acc;
  }, {});
};

// Helper function to calculate field value based on mapping type
const calculateFieldValue = async (fieldMapping, assessment) => {
  const { mappingType, sourceFields, equation, manualValue, manualUnit, adjustment } = fieldMapping;
  
  let calculatedValue = null;
  let unit = null;
  let status = 'valid';
  let message = '';

  try {
    switch (mappingType) {
      case 'direct':
        if (sourceFields && sourceFields.length > 0) {
          calculatedValue = sourceFields[0].value;
          unit = sourceFields[0].unit;
          
          // Apply adjustment if specified
          if (adjustment && adjustment.operation !== 'none') {
            calculatedValue = applyAdjustment(calculatedValue, adjustment);
          }
        } else {
          status = 'error';
          message = 'No source field specified for direct mapping';
        }
        break;

      case 'partial':
        if (equation && sourceFields && sourceFields.length > 0) {
          calculatedValue = evaluateEquation(equation, sourceFields);
          unit = sourceFields[0].unit; // Use first field's unit as default
        } else {
          status = 'error';
          message = 'Equation and source fields required for partial mapping';
        }
        break;

      case 'clinical':
        if (sourceFields && sourceFields.length > 0) {
          // For clinical mappings, we may use the source value as reference
          // but the final value is determined by clinical judgment
          calculatedValue = sourceFields[0].value;
          unit = sourceFields[0].unit;
          status = 'warning';
          message = 'Clinical judgment required for final value';
        } else {
          status = 'warning';
          message = 'Clinical assessment required - no direct calculation';
        }
        break;

      case 'calculated':
        if (equation && sourceFields && sourceFields.length > 0) {
          calculatedValue = evaluateComplexEquation(equation, sourceFields);
          unit = sourceFields[0].unit;
        } else {
          status = 'error';
          message = 'Complex equation and source fields required';
        }
        break;

      case 'manual':
        if (manualValue !== null && manualValue !== undefined) {
          calculatedValue = parseFloat(manualValue);
          unit = manualUnit || 'units';
        } else {
          status = 'error';
          message = 'Manual value required for manual mapping';
        }
        break;

      case 'not_applicable':
        calculatedValue = null;
        unit = null;
        status = 'valid';
        message = 'Field not applicable for this configuration';
        break;

      default:
        status = 'error';
        message = 'Invalid mapping type';
    }
  } catch (error) {
    status = 'error';
    message = `Calculation error: ${error.message}`;
  }

  return {
    value: calculatedValue,
    unit,
    status,
    message
  };
};

// Helper function to apply adjustment
const applyAdjustment = (value, adjustment) => {
  const { operation, value: adjustmentValue } = adjustment;
  
  switch (operation) {
    case 'add':
      return value + adjustmentValue;
    case 'subtract':
      return value - adjustmentValue;
    case 'multiply':
      return value * adjustmentValue;
    case 'divide':
      return value / adjustmentValue;
    default:
      return value;
  }
};

// Helper function to evaluate equation
const evaluateEquation = (equation, sourceFields) => {
  let processedEquation = equation;
  
  sourceFields.forEach((field, index) => {
    const placeholder = `field${index + 1}`;
    const regex = new RegExp(`\\b${placeholder}\\b`, 'g');
    processedEquation = processedEquation.replace(regex, field.value || 0);
  });
  
  // Safety check for equation
  if (!/^[0-9+\-*/.() ]+$/.test(processedEquation)) {
    throw new Error('Invalid equation - only numbers and basic operators allowed');
  }
  
  return eval(processedEquation);
};

// Helper function to evaluate complex equation (same as simple for now)
const evaluateComplexEquation = (equation, sourceFields) => {
  return evaluateEquation(equation, sourceFields);
};