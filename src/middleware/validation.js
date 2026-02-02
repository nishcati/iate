// src/middleware/validation.js - Assessment Validation Middleware
const { body, validationResult } = require('express-validator');
const ErrorResponse = require('../utils/errorResponse');

/**
 * Validation rules for assessment creation and updates
 */
const assessmentValidationRules = () => {
  return [
    // Basic fields
    body('patient')
      .optional()
      .isMongoId()
      .withMessage('Invalid patient ID'),
    
    body('assessmentType')
      .optional()
      .isIn(['wheelchair', 'cp_chair', 'walker', 'standing_frame', 'seating_system', 'other'])
      .withMessage('Invalid assessment type'),
    
    body('dateOfAssessment')
      .optional()
      .isISO8601()
      .withMessage('Invalid assessment date'),
    
    body('priority')
      .optional()
      .isIn(['low', 'medium', 'high', 'urgent'])
      .withMessage('Invalid priority level'),
    
    // Identifying Information validation
    body('identifyingInfo.primaryDiagnosis')
      .optional()
      .isLength({ min: 3, max: 200 })
      .withMessage('Primary diagnosis must be between 3 and 200 characters'),
    
    body('identifyingInfo.summaryOfNeeds')
      .optional()
      .isLength({ min: 10, max: 2000 })
      .withMessage('Summary of needs must be between 10 and 2000 characters'),
    
    body('identifyingInfo.medicaidNumber')
      .optional()
      .isLength({ max: 50 })
      .withMessage('Medicaid number too long'),
    
    body('identifyingInfo.insuranceCompany')
      .optional()
      .isLength({ max: 100 })
      .withMessage('Insurance company name too long'),
    
    body('identifyingInfo.referringPhysician')
      .optional()
      .isLength({ min: 2, max: 100 })
      .withMessage('Referring physician name must be between 2 and 100 characters'),
    
    body('identifyingInfo.schoolInfo.daysPerWeek')
      .optional()
      .isInt({ min: 1, max: 7 })
      .withMessage('Days per week must be between 1 and 7'),
    
    body('identifyingInfo.schoolInfo.hours')
      .optional()
      .isFloat({ min: 0.5, max: 24 })
      .withMessage('Hours must be between 0.5 and 24'),
    
    // Wheelchair Use validation
    body('wheelchairUse.usageLocations.hoursPerDay')
      .optional()
      .isFloat({ min: 0, max: 24 })
      .withMessage('Hours per day must be between 0 and 24'),
    
    // Seating Measurements validation
    body('seatingMeasurements.height')
      .optional()
      .isFloat({ min: 1, max: 100 })
      .withMessage('Height must be between 1 and 100 inches'),
    
    body('seatingMeasurements.weight')
      .optional()
      .isFloat({ min: 1, max: 500 })
      .withMessage('Weight must be between 1 and 500 lbs'),
    
    body('seatingMeasurements.widthAcrossHips')
      .optional()
      .isFloat({ min: 1, max: 30 })
      .withMessage('Hip width must be between 1 and 30 inches'),
    
    // Functional Skill Level validation
    body('functionalSkillLevel.sitting.floor')
      .optional()
      .isIn(['I', 'A', 'D'])
      .withMessage('Floor sitting level must be I, A, or D'),
    
    body('functionalSkillLevel.sitting.bench')
      .optional()
      .isIn(['I', 'A', 'D'])
      .withMessage('Bench sitting level must be I, A, or D'),
    
    body('functionalSkillLevel.transfers.level')
      .optional()
      .isIn(['I', 'A', 'D'])
      .withMessage('Transfer level must be I, A, or D'),
    
    body('functionalSkillLevel.selfCare.feeding')
      .optional()
      .isIn(['I', 'A', 'D'])
      .withMessage('Feeding level must be I, A, or D'),
    
    body('functionalSkillLevel.selfCare.dressing')
      .optional()
      .isIn(['I', 'A', 'D'])
      .withMessage('Dressing level must be I, A, or D'),
    
    body('functionalSkillLevel.selfCare.hygiene')
      .optional()
      .isIn(['I', 'A', 'D'])
      .withMessage('Hygiene level must be I, A, or D'),
    
    body('functionalSkillLevel.selfCare.toileting')
      .optional()
      .isIn(['I', 'A', 'D'])
      .withMessage('Toileting level must be I, A, or D'),
    
    body('functionalSkillLevel.wheelchairControl.distances')
      .optional()
      .isIn(['long', 'short'])
      .withMessage('Distance capability must be long or short'),
    
    // Powered Wheelchair Assessment validation
    body('powerMobilityStatus.controlSwitchRecommendation')
      .optional()
      .isIn([
        'Standard Joystick', 'Mini Joystick', 'Head Array', 'Chin Control',
        'Single Switch with Scanning', 'Dual Switch', 'Proximity Switch',
        'Sip and Puff', 'Eye Gaze', 'Voice Control', 'Muscle Activation (EMG)', 'Other', ''
      ])
      .withMessage('Invalid control switch recommendation'),
    
    body('powerMobilityStatus.controlledBy')
      .optional()
      .isIn([
        'Patient/Student', 'Caregiver', 'Parent/Guardian', 'Therapist',
        'Teacher/Aid', 'Shared Control', 'Other', ''
      ])
      .withMessage('Invalid controlled by option'),
    
    // Recommendations validation
    body('recommendations.recommendedFrame.style')
      .optional()
      .isIn([
        'Regular', 'Hemi', 'Kids', 'Adult', 'Tall', 'One Arm Drive',
        'Tilt in Space', 'Folding', 'Rigid', ''
      ])
      .withMessage('Invalid frame style'),
    
    body('recommendations.recommendedFrame.armRests')
      .optional()
      .isIn(['Desk', 'Full-length', 'Fixed', 'Height adjustable', 'Tube', 'Omit', ''])
      .withMessage('Invalid arm rest option'),
    
    body('recommendations.recommendedFrame.batteryType')
      .optional()
      .isIn(['Sealed Lead Acid', 'Gel Cell', 'AGM', 'Lithium Ion', ''])
      .withMessage('Invalid battery type'),
    
    // Custom validation for medical justifications
    body()
      .custom((value, { req }) => {
        const errors = validateMedicalJustifications(req.body);
        if (errors.length > 0) {
          throw new Error(`Medical justification errors: ${errors.join(', ')}`);
        }
        return true;
      })
  ];
};

/**
 * Validation middleware function - DEBUG VERSION
 */
const validateAssessment = (req, res, next) => {
  console.log('\n=== VALIDATION MIDDLEWARE START ===');
  console.log('Request body keys:', Object.keys(req.body));
  console.log('Request method:', req.method);
  console.log('Request URL:', req.originalUrl);
  
  // Run validation rules
  console.log(' Running express-validator rules...');
  assessmentValidationRules().forEach(rule => rule.run(req));
  
  // Check for validation errors
  const errors = validationResult(req);
  console.log('Express-validator errors found:', !errors.isEmpty());
  
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map(error => error.msg);
    console.log(' Express-validator errors:', errorMessages);
    console.log('Detailed errors:', errors.array());
    return next(new ErrorResponse('Validation failed', 400, errorMessages));
  }
  
  console.log(' Express-validator rules passed');
  
  // Additional custom validation
  console.log(' Running custom validation...');
  const customErrors = performCustomValidation(req.body);
  console.log('Custom validation errors found:', customErrors.length > 0);
  
  if (customErrors.length > 0) {
    console.log(' Custom validation errors:', customErrors);
    return next(new ErrorResponse('Validation failed', 400, customErrors));
  }
  
  console.log(' Custom validation passed');
  console.log('=== VALIDATION MIDDLEWARE END ===\n');
  
  next();
};

/**
 * Perform additional custom validation logic - ASYMMETRY CHECKS REMOVED
 */
function performCustomValidation(data) {
  console.log(' Starting custom validation...');
  const errors = [];
  
  // Validate that wheelchair use locations are specified
  if (data.wheelchairUse?.usageLocations) {
    console.log('Checking wheelchair usage locations...');
    const { home, school } = data.wheelchairUse.usageLocations;
    console.log('Usage locations:', { home, school });
    if (!home && !school) {
      const error = 'At least one usage location (home or school) must be specified';
      errors.push(error);
      console.log(' Wheelchair usage error:', error);
    } else {
      console.log(' Wheelchair usage locations valid');
    }
  }
  
  // Validate bilateral measurements consistency - ASYMMETRY CHECKS REMOVED
  if (data.seatingMeasurements) {
    console.log(' Checking seating measurements...');
    console.log('Seating measurements keys:', Object.keys(data.seatingMeasurements));
    
    const bilateralFields = [
      'behindHipsToPoplitealFossa',
      'poplitealFossaToHeel',
      'kneeFlexionAngle',
      'sittingSurfaceToAxilla',
      'sittingSurfaceToShoulder',
      'sittingSurfaceToLateralSupport',
      'sittingSurfaceToHangingElbow',
      'depthOfTrunk',
      'heelToToe'
    ];
    
    bilateralFields.forEach(field => {
      const measurement = data.seatingMeasurements[field];
      if (measurement) {
        console.log(`Checking bilateral field ${field}:`, measurement);
        
        // REMOVED: Asymmetry validation has been completely removed
        // Previously checked for significant asymmetry between left and right measurements
        // This validation is no longer performed
        
        console.log(` ${field} validation complete (asymmetry checks disabled)`);
      }
    });
    console.log(' Seating measurements bilateral check complete');
  }
  
  // Validate powered wheelchair candidacy consistency
  if (data.powerMobilityStatus) {
    console.log(' Checking power mobility consistency...');
    const assessment = data.powerMobilityStatus;
    
    // If they can operate during trials but lack cognitive skills, flag inconsistency
    if (assessment.ableToOperateDuringTrials && !assessment.sufficientCognitiveSkills) {
      const error = 'Inconsistency: Patient able to operate during trials but lacks sufficient cognitive skills';
      errors.push(error);
      console.log(' Power mobility inconsistency:', error);
    }
    
    // If they can propel manual chair but have severe upper extremity dysfunction
    if (assessment.propelsLightweightManual && assessment.severeUpperExtremityDysfunction) {
      const error = 'Inconsistency: Patient can propel manual chair but has severe upper extremity dysfunction';
      errors.push(error);
      console.log(' Power mobility inconsistency:', error);
    }
    
    console.log(' Power mobility consistency check complete');
  }
  
  // Validate frame considerations have costs
  if (data.recommendations?.framesConsidered) {
    console.log(' Checking frame considerations...');
    data.recommendations.framesConsidered.forEach((frame, index) => {
      console.log(`Frame ${index + 1}:`, { basicFrame: frame.basicFrame, approximateCost: frame.approximateCost });
      if (frame.basicFrame && (!frame.approximateCost || frame.approximateCost <= 0)) {
        const error = `Frame ${index + 1}: Approximate cost is required for each frame consideration`;
        errors.push(error);
        console.log(` Frame cost error: ${error}`);
      }
    });
    console.log(' Frame considerations check complete');
  }
  
  // Validate seat dimensions against measurements
  if (data.recommendations?.recommendedFrame && data.seatingMeasurements) {
    console.log(' Checking seat dimensions vs measurements...');
    const frame = data.recommendations.recommendedFrame;
    const measurements = data.seatingMeasurements;
    
    // Check seat width recommendation
    if (frame.seatWidth && measurements.widthAcrossHips) {
      const recommendedWidth = parseFloat(frame.seatWidth);
      const hipWidth = measurements.widthAcrossHips;
      console.log('Seat width check:', { recommendedWidth, hipWidth });
      
      if (recommendedWidth < hipWidth) {
        const error = 'Recommended seat width is less than hip width measurement';
        errors.push(error);
        console.log(' Seat width error:', error);
      }
      
      if (recommendedWidth > hipWidth + 3) {
        const error = 'Recommended seat width is significantly larger than hip width (>3 inches difference)';
        errors.push(error);
        console.log(' Seat width error:', error);
      }
    }
    
    // Check seat depth recommendation
    if (frame.seatDepth && measurements.behindHipsToPoplitealFossa?.left) {
      const recommendedDepth = parseFloat(frame.seatDepth);
      const thighLength = measurements.behindHipsToPoplitealFossa.left;
      console.log('Seat depth check:', { recommendedDepth, thighLength });
      
      if (recommendedDepth >= thighLength) {
        const error = 'Recommended seat depth should be less than thigh length measurement';
        errors.push(error);
        console.log(' Seat depth error:', error);
      }
    }
    
    console.log(' Seat dimensions check complete');
  }
  
  console.log(`Custom validation complete. Total errors: ${errors.length}`);
  if (errors.length > 0) {
    console.log('All custom validation errors:', errors);
  }
  
  return errors;
}

/**
 * Validate that medical justifications are provided when modifications are needed
 */
function validateMedicalJustifications(data) {
  const errors = [];
  
  if (data.musculoskeletalStatus) {
    const sections = ['pelvisHip', 'skin', 'trunkHead', 'lowerExtremities', 'upperExtremities'];
    
    sections.forEach(sectionKey => {
      const section = data.musculoskeletalStatus[sectionKey];
      if (section?.customModifications) {
        Object.entries(section.customModifications).forEach(([modKey, modData]) => {
          if (modData.needed && (!modData.justification || modData.justification.trim().length < 10)) {
            errors.push(`Medical justification required for ${modKey} in ${sectionKey} (minimum 10 characters)`);
          }
        });
      }
    });
  }
  
  // Validate recommendations custom modifications
  if (data.recommendations?.customModifications) {
    const customMods = data.recommendations.customModifications;
    
    Object.entries(customMods).forEach(([modKey, modData]) => {
      if ((modData.removable || modData.fixed || modData.needed) && 
          (!modData.justification || modData.justification.trim().length < 10)) {
        errors.push(`Medical justification required for ${modKey} in recommendations (minimum 10 characters)`);
      }
    });
  }
  
  return errors;
}

/**
 * Validation for device assignment
 */
const validateDeviceAssignment = (req, res, next) => {
  const errors = [];
  
  if (!req.body.deviceId) {
    errors.push('Device ID is required');
  }
  
  if (req.body.notes && req.body.notes.length > 500) {
    errors.push('Notes cannot exceed 500 characters');
  }
  
  if (errors.length > 0) {
    return next(new ErrorResponse('Validation failed', 400, errors));
  }
  
  next();
};

/**
 * Validation for measurement submission
 */
const validateMeasurementSubmission = (req, res, next) => {
  const errors = [];
  
  if (!req.body.inputValues || !Array.isArray(req.body.inputValues)) {
    errors.push('Input values array is required');
  } else {
    req.body.inputValues.forEach((input, index) => {
      if (!input.name || typeof input.name !== 'string') {
        errors.push(`Input ${index + 1}: Name is required and must be a string`);
      }
      
      if (input.value === undefined || input.value === null) {
        errors.push(`Input ${index + 1}: Value is required`);
      }
      
      if (typeof input.value === 'number' && (isNaN(input.value) || !isFinite(input.value))) {
        errors.push(`Input ${index + 1}: Invalid numeric value`);
      }
    });
  }
  
  if (req.body.notes && req.body.notes.length > 1000) {
    errors.push('Notes cannot exceed 1000 characters');
  }
  
  if (errors.length > 0) {
    return next(new ErrorResponse('Validation failed', 400, errors));
  }
  
  next();
};

module.exports = {
  validateAssessment,
  validateDeviceAssignment,
  validateMeasurementSubmission,
  assessmentValidationRules
};