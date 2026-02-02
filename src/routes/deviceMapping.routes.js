// src/routes/deviceMapping.routes.js
const express = require('express');
const router = express.Router();

// Import controllers
const {
  getDeviceMappings,
  getDeviceMapping,
  createDeviceMapping,
  updateDeviceMapping,
  deleteDeviceMapping,
  getAssessmentData,
  updateFieldMappings,
  calculateOutputs,
  validateMapping,
  submitForReview,
  approveMapping,
  rejectMapping,
  getMappingsByPatient,
  getMappingsByDevice,
  getMappingsByAssessment,
  getPendingMappings,
  getMappingStatistics
} = require('../controllers/deviceMapping.controller');

// Import middleware
const { protect, authorize } = require('../middleware/auth');
const { validateObjectId } = require('../middleware/validation_devicemapping');

// Apply authentication to all routes
router.use(protect);

// ========================================
// BASIC CRUD ROUTES
// ========================================

// @route   GET /api/v1/device-mappings
// @desc    Get all device mappings with filtering and pagination
// @access  Private (All authenticated users)
router.get('/', getDeviceMappings);

// @route   GET /api/v1/device-mappings/:id
// @desc    Get single device mapping with full details
// @access  Private
router.get('/:id', validateObjectId('id'), getDeviceMapping);

// @route   POST /api/v1/device-mappings
// @desc    Create new device mapping
// @access  Private (OT, PT, Engineers, Admin, Company Admin, Institution)
router.post('/',
  authorize('ot', 'pt', 'engineer', 'senior_ot', 'senior_pt', 'admin', 'company_admin', 'institution', 'clinician', 'clinic'),
  createDeviceMapping
);

// @route   PUT /api/v1/device-mappings/:id
// @desc    Update device mapping basic information
// @access  Private (Creator, Assigned user, or Admin)
router.put('/:id', 
  validateObjectId('id'), 
  updateDeviceMapping
);

// @route   DELETE /api/v1/device-mappings/:id
// @desc    Delete device mapping
// @access  Private (Creator or Admin only)
router.delete('/:id', 
  validateObjectId('id'), 
  deleteDeviceMapping
);

// ========================================
// SPECIALIZED MAPPING OPERATIONS
// ========================================

// @route   GET /api/v1/device-mappings/assessment-data/:assessmentId
// @desc    Get assessment data for mapping (extract available fields)
// @access  Private
router.get('/assessment-data/:assessmentId', 
  validateObjectId('assessmentId'), 
  getAssessmentData
);

// @route   PUT /api/v1/device-mappings/:id/mappings
// @desc    Update field mappings for device mapping
// @access  Private (OT, PT, Engineers, Admin, Company Admin, Institution)
router.put('/:id/mappings',
  validateObjectId('id'),
  authorize('ot', 'pt', 'engineer', 'senior_ot', 'senior_pt', 'admin', 'company_admin', 'institution', 'clinician', 'clinic'),
  updateFieldMappings
);

// @route   POST /api/v1/device-mappings/:id/calculate
// @desc    Calculate outputs for mapping
// @access  Private (Engineers, Admin, Company Admin, Institution)
router.post('/:id/calculate',
  validateObjectId('id'),
  authorize('engineer', 'senior_ot', 'senior_pt', 'admin', 'company_admin', 'institution', 'clinician'),
  calculateOutputs
);

// @route   POST /api/v1/device-mappings/:id/validate
// @desc    Validate mapping (clinical and technical validation)
// @access  Private (Clinical staff, Engineers, Company Admin, Institution)
router.post('/:id/validate',
  validateObjectId('id'),
  authorize('ot', 'pt', 'engineer', 'senior_ot', 'senior_pt', 'admin', 'company_admin', 'institution', 'clinician', 'clinic'),
  validateMapping
);

// @route   POST /api/v1/device-mappings/:id/submit-review
// @desc    Submit mapping for clinical review
// @access  Private (OT, PT, Engineers, Company Admin, Institution)
router.post('/:id/submit-review',
  validateObjectId('id'),
  authorize('ot', 'pt', 'engineer', 'senior_ot', 'senior_pt', 'admin', 'company_admin', 'institution', 'clinician', 'clinic'),
  submitForReview
);

// @route   POST /api/v1/device-mappings/:id/approve
// @desc    Approve device mapping
// @access  Private (Senior clinical staff, Admin, Institution)
router.post('/:id/approve',
  validateObjectId('id'),
  authorize('senior_ot', 'senior_pt', 'admin', 'institution'),
  approveMapping
);

// @route   POST /api/v1/device-mappings/:id/reject
// @desc    Reject device mapping with reason
// @access  Private (Senior clinical staff, Admin, Institution)
router.post('/:id/reject',
  validateObjectId('id'),
  authorize('senior_ot', 'senior_pt', 'admin', 'institution'),
  rejectMapping
);

// ========================================
// QUERY AND RELATIONSHIP ROUTES
// ========================================

// @route   GET /api/v1/device-mappings/patient/:patientId
// @desc    Get all device mappings for a specific patient
// @access  Private
router.get('/patient/:patientId', 
  validateObjectId('patientId'), 
  getMappingsByPatient
);

// @route   GET /api/v1/device-mappings/device/:deviceId
// @desc    Get all device mappings for a specific device
// @access  Private
router.get('/device/:deviceId', 
  validateObjectId('deviceId'), 
  getMappingsByDevice
);

// @route   GET /api/v1/device-mappings/assessment/:assessmentId
// @desc    Get all device mappings for a specific assessment
// @access  Private
router.get('/assessment/:assessmentId', 
  validateObjectId('assessmentId'), 
  getMappingsByAssessment
);
const validatePatientAccess = async (patientId, userInstitution) => {
  if (!mongoose.Types.ObjectId.isValid(patientId)) {
    throw new ErrorResponse('Invalid patient ID format', 400);
  }

  const patient = await Patient.findOne({
    _id: patientId,
    institution: userInstitution
  });

  if (!patient) {
    // Check if patient exists in different institution
    const patientOtherInst = await Patient.findById(patientId);
    if (patientOtherInst) {
      throw new ErrorResponse('Patient not found in your institution', 404);
    } else {
      throw new ErrorResponse('Patient not found', 404);
    }
  }

  return patient;
};
// ========================================
// DASHBOARD AND ANALYTICS ROUTES
// ========================================

// @route   GET /api/v1/device-mappings/dashboard/pending
// @desc    Get pending mappings for dashboard
// @access  Private
router.get('/dashboard/pending', getPendingMappings);

// @route   GET /api/v1/device-mappings/statistics
// @desc    Get mapping statistics for dashboard and reporting
// @access  Private
router.get('/statistics', getMappingStatistics);

module.exports = router;