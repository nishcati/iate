// src/routes/assessment.routes.js - Final Enhanced Version
const express = require('express');
const {
  getAssessments,
  getAssessment,
  createAssessment,
  updateAssessment,
  deleteAssessment,
  getAssessmentAnalytics,
  generateAssessmentReport,
  assignDevice,
  submitMeasurements,
  getMeasurementHistory,
  markModuleComplete,
  resetModuleCompletion
} = require('../controllers/assessment.controller');

const { protect, authorize } = require('../middleware/auth');
const { validateAssessment } = require('../middleware/validation');
const advancedResults = require('../middleware/advancedResults');
const Assessment = require('../models/assessment.model');

const router = express.Router();

// ========================================
// MIDDLEWARE - Apply to all routes
// ========================================
router.use(protect); // All assessment routes require authentication

// ========================================
// ANALYTICS & REPORTING ROUTES
// ========================================

// /**
//  * @route   GET /api/assessments/analytics
//  * @desc    Get comprehensive assessment analytics and statistics
//  * @access  Private (Therapist+)
//  */
// router.get('/analytics', 
//   authorize('therapist', 'supervisor', 'admin'),
//   getAssessmentAnalytics
// );
// : Module completion tracking routes
router.route('/:id/modules/:moduleId/complete')
  .post(markModuleComplete)
  .delete(authorize('admin'), resetModuleCompletion);

// ========================================
// MAIN ASSESSMENT CRUD ROUTES
// ========================================

/**
 * @route   GET /api/assessments
 * @desc    Get all assessments with advanced filtering and pagination
 * @access  Private (All authenticated users)
 * @params  Query parameters:
 *          - page: Page number (default: 1)
 *          - limit: Items per page (default: 20, max: 200)
 *          - patient: Filter by patient ID
 *          - assessmentType: Filter by type (wheelchair, cp_chair, etc.)
 *          - status: Filter by status (active, completed, expired, cancelled)
 *          - priority: Filter by priority (low, medium, high, urgent)
 *          - assessedBy: Filter by therapist ID
 *          - startDate: Filter assessments from this date
 *          - endDate: Filter assessments to this date
 *          - diagnosis: Search in primary diagnosis (case-insensitive)
 *          - expired: true to show only expired assessments
 *          - expiringSoon: true to show assessments expiring in 30 days
 *          - poweredCandidates: true to show powered wheelchair candidates (score >= 5)
 *          - sortBy: Field to sort by (dateOfAssessment, priority, status, etc.)
 *          - sortOrder: asc or desc (default: desc)
 */
router.get('/',
  advancedResults(Assessment, [
    { path: 'patient', select: 'firstName lastName dateOfBirth gender' },
    { path: 'assessedBy', select: 'firstName lastName title department' },
    { path: 'createdBy', select: 'firstName lastName' }
  ]),
  getAssessments
);

/**
 * @route   POST /api/assessments
 * @desc    Create a new comprehensive assessment
 * @access  Private (Clinician, Clinic, Therapist+)
 * @body    Complete assessment object with all sections
 */
router.post('/',
  authorize('clinician', 'clinic', 'therapist', 'supervisor', 'admin'),
  validateAssessment,
  createAssessment
);

// ========================================
// INDIVIDUAL ASSESSMENT ROUTES
// ========================================

/**
 * @route   GET /api/assessments/:id
 * @desc    Get single assessment with comprehensive details
 * @access  Private (All authenticated users)
 */
router.get('/:id', getAssessment);

/**
 * @route   PUT /api/assessments/:id
 * @desc    Update assessment with enhanced validation
 * @access  Private (Clinician, Clinic, Therapist+ or assessment creator)
 */
router.put('/:id',
  authorize('clinician', 'clinic', 'therapist', 'supervisor', 'admin'),
  validateAssessment,
  updateAssessment
);

/**
 * @route   DELETE /api/assessments/:id
 * @desc    Delete assessment (soft delete - changes status to cancelled)
 * @access  Private (Supervisor+ only)
 */
router.delete('/:id',
  authorize('supervisor', 'admin'),
  deleteAssessment
);

// /**
//  * @route   GET /api/assessments/:id/report
//  * @desc    Generate comprehensive assessment report
//  * @access  Private (All authenticated users)
//  * @returns Complete assessment data with computed fields for reporting
//  */
// router.get('/:id/report', generateAssessmentReport);

// ========================================
// DEVICE ASSIGNMENT ROUTES
// ========================================

/**
 * @route   POST /api/assessments/:id/devices
 * @desc    Assign a device to an assessment
 * @access  Private (Clinician, Clinic, Therapist+)
 * @body    { deviceId: string, notes?: string }
 */
router.post('/:id/devices',
  authorize('clinician', 'clinic', 'therapist', 'supervisor', 'admin'),
  assignDevice
);

/**
 * @route   GET /api/assessments/:id/devices/:deviceId/measurements
 * @desc    Get measurement history for a specific device assignment
 * @access  Private (All authenticated users)
 */
router.get('/:id/devices/:deviceId/measurements', getMeasurementHistory);

/**
 * @route   POST /api/assessments/:id/devices/:deviceId/measurements
 * @desc    Submit measurements for an assigned device
 * @access  Private (Clinician, Clinic, Therapist+)
 * @body    { inputValues: array, notes?: string }
 */
router.post('/:id/devices/:deviceId/measurements',
  authorize('clinician', 'clinic', 'therapist', 'supervisor', 'admin'),
  submitMeasurements
);

// ========================================
// SPECIALIZED QUERY ROUTES
// ========================================

/**
 * @route   GET /api/assessments/expired
 * @desc    Get all expired assessments
 * @access  Private (Clinician, Clinic, Therapist+)
 */
router.get('/status/expired',
  authorize('clinician', 'clinic', 'therapist', 'supervisor', 'admin'),
  (req, res, next) => {
    req.query.expired = 'true';
    next();
  },
  getAssessments
);

/**
 * @route   GET /api/assessments/expiring-soon
 * @desc    Get assessments expiring within 30 days
 * @access  Private (Clinician, Clinic, Therapist+)
 */
router.get('/status/expiring-soon',
  authorize('clinician', 'clinic', 'therapist', 'supervisor', 'admin'),
  (req, res, next) => {
    req.query.expiringSoon = 'true';
    next();
  },
  getAssessments
);

/**
 * @route   GET /api/assessments/powered-candidates
 * @desc    Get powered wheelchair candidates (candidacy score >= 5)
 * @access  Private (Clinician, Clinic, Therapist+)
 */
router.get('/powered/candidates',
  authorize('clinician', 'clinic', 'therapist', 'supervisor', 'admin'),
  (req, res, next) => {
    req.query.poweredCandidates = 'true';
    next();
  },
  getAssessments
);

/**
 * @route   GET /api/assessments/patient/:patientId
 * @desc    Get all assessments for a specific patient
 * @access  Private (All authenticated users)
 */
router.get('/patient/:patientId',
  (req, res, next) => {
    req.query.patient = req.params.patientId;
    next();
  },
  getAssessments
);

/**
 * @route   GET /api/assessments/therapist/:therapistId
 * @desc    Get all assessments by a specific therapist/clinician
 * @access  Private (Clinician, Clinic, Therapist+ or self)
 */
router.get('/therapist/:therapistId',
  authorize('clinician', 'clinic', 'therapist', 'supervisor', 'admin'),
  (req, res, next) => {
    // Users can only see their own assessments unless they're supervisor+
    if ((req.user.role === 'therapist' || req.user.role === 'clinician' || req.user.role === 'clinic') && req.user.id !== req.params.therapistId) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view your own assessments.'
      });
    }
    req.query.assessedBy = req.params.therapistId;
    next();
  },
  getAssessments
);

// ========================================
// EXPORT ROUTES
// ========================================

/**
 * @route   GET /api/assessments/:id/export/vendor
 * @desc    Export assessment data in vendor specification format
 * @access  Private (Clinician, Clinic, Therapist+)
 */
router.get('/:id/export/vendor',
  authorize('clinician', 'clinic', 'therapist', 'supervisor', 'admin'),
  async (req, res, next) => {
    try {
      const assessment = await Assessment.findOne({
        _id: req.params.id,
        institution: req.user.institution
      })
        .populate('patient', 'firstName lastName dateOfBirth')
        .populate('assessedBy', 'firstName lastName title');

      if (!assessment) {
        return res.status(404).json({
          success: false,
          message: 'Assessment not found'
        });
      }

      // Generate vendor-specific export format
      const vendorSpec = {
        patientInfo: {
          name: `${assessment.patient.firstName} ${assessment.patient.lastName}`,
          dateOfBirth: assessment.patient.dateOfBirth,
          assessmentDate: assessment.dateOfAssessment
        },
        wheelchairSpecifications: assessment.recommendations?.recommendedFrame || {},
        customModifications: assessment.recommendations?.customModifications || {},
        measurements: assessment.seatingMeasurements || {},
        medicalJustifications: extractMedicalJustifications(assessment),
        assessedBy: `${assessment.assessedBy.firstName} ${assessment.assessedBy.lastName}, ${assessment.assessedBy.title}`,
        exportedAt: new Date()
      };

      res.status(200).json({
        success: true,
        data: vendorSpec,
        message: 'Vendor specification exported successfully'
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   GET /api/assessments/:id/export/insurance
 * @desc    Export assessment data for insurance authorization
 * @access  Private (Clinician, Clinic, Therapist+)
 */
router.get('/:id/export/insurance',
  authorize('clinician', 'clinic', 'therapist', 'supervisor', 'admin'),
  async (req, res, next) => {
    try {
      const assessment = await Assessment.findOne({
        _id: req.params.id,
        institution: req.user.institution
      })
        .populate('patient')
        .populate('assessedBy', 'firstName lastName title credentials');

      if (!assessment) {
        return res.status(404).json({
          success: false,
          message: 'Assessment not found'
        });
      }

      // Generate insurance authorization format
      const insuranceReport = {
        patientDemographics: {
          name: `${assessment.patient.firstName} ${assessment.patient.lastName}`,
          dateOfBirth: assessment.patient.dateOfBirth,
          medicaidNumber: assessment.identifyingInfo?.medicaidNumber,
          insuranceCompany: assessment.identifyingInfo?.insuranceCompany,
          primaryDiagnosis: assessment.identifyingInfo?.primaryDiagnosis,
          secondaryDiagnosis: assessment.identifyingInfo?.secondaryDiagnosis
        },
        clinicalFindings: {
          summaryOfNeeds: assessment.identifyingInfo?.summaryOfNeeds,
          functionalLimitations: extractFunctionalLimitations(assessment),
          medicalNecessity: extractMedicalJustifications(assessment)
        },
        equipmentSpecifications: assessment.recommendations?.recommendedFrame || {},
        poweredWheelchairCandidacy: {
          score: assessment.getPoweredWheelchairCandidacyScore(),
          recommendation: assessment.getPoweredWheelchairCandidacyScore() >= 5 ? 'APPROVED' : 'NOT APPROVED',
          justification: assessment.powerMobilityStatus?.trialDescription
        },
        professionalSignature: {
          assessedBy: `${assessment.assessedBy.firstName} ${assessment.assessedBy.lastName}`,
          title: assessment.assessedBy.title,
          credentials: assessment.assessedBy.credentials,
          assessmentDate: assessment.dateOfAssessment,
          exportDate: new Date()
        }
      };

      res.status(200).json({
        success: true,
        data: insuranceReport,
        message: 'Insurance authorization report exported successfully'
      });
    } catch (error) {
      next(error);
    }
  }
);

// ========================================
// UTILITY FUNCTIONS
// ========================================

/**
 * Extract medical justifications from assessment
 */
function extractMedicalJustifications(assessment) {
  const justifications = [];
  
  if (assessment.musculoskeletalStatus) {
    const sections = ['pelvisHip', 'skin', 'trunkHead', 'lowerExtremities', 'upperExtremities'];
    
    sections.forEach(section => {
      const sectionData = assessment.musculoskeletalStatus[section];
      if (sectionData?.customModifications) {
        Object.entries(sectionData.customModifications).forEach(([modKey, modData]) => {
          if (modData.needed && modData.justification) {
            justifications.push({
              modification: modKey.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()),
              section: section.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()),
              justification: modData.justification
            });
          }
        });
      }
    });
  }
  
  return justifications;
}

/**
 * Extract functional limitations from assessment
 */
function extractFunctionalLimitations(assessment) {
  const limitations = [];
  
  if (assessment.functionalSkillLevel) {
    const skillLevel = assessment.functionalSkillLevel;
    
    // Check sitting abilities
    if (skillLevel.sitting?.floor === 'D' || skillLevel.sitting?.bench === 'D') {
      limitations.push('Dependent for sitting balance');
    }
    
    // Check transfers
    if (skillLevel.transfers?.level === 'D') {
      limitations.push('Dependent for transfers');
    }
    
    // Check self-care
    const selfCareDependent = Object.values(skillLevel.selfCare || {}).filter(level => level === 'D');
    if (selfCareDependent.length > 0) {
      limitations.push(`Dependent for ${selfCareDependent.length} self-care activities`);
    }
    
    // Check mobility
    if (!skillLevel.ambulatory?.status) {
      limitations.push('Non-ambulatory - requires wheelchair for mobility');
    }
  }
  
  return limitations;
}

module.exports = router;