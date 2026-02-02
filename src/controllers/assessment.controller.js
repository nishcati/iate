// server/src/controllers/assessment.controller.js - COMPLETE FIXED VERSION
const asyncHandler = require('../utils/asyncHandler');
const ErrorResponse = require('../utils/errorResponse');
const Assessment = require('../models/assessment.model');
const Patient = require('../models/patient.model');
const Device = require('../models/device.model');
const { validateInputs, calculateOutputs, formatOutputValues } = require('../utils/measurement');
const { get } = require('mongoose');
const mongoose = require('mongoose');

// ========================================
// STANDARDIZED VALIDATION RULES - MATCHES FRONTEND
// ========================================

const VALIDATION_RULES = {
  bilateral: {
    'behindHipsToPoplitealFossa': { min: 0, max: 30, unit: 'inches' },
    'poplitealFossaToHeel': { min: 0, max: 30, unit: 'inches' },
    'kneeFlexionAngle': { min: 0, max: 180, unit: 'degrees' },
    'sittingSurfaceToAxilla': { min: 0, max: 50, unit: 'inches' },
    'sittingSurfaceToShoulder': { min: 0, max: 50, unit: 'inches' },
    'sittingSurfaceToLateralSupport': { min: 0, max: 50, unit: 'inches' },
    'sittingSurfaceToHangingElbow': { min: 0, max: 50, unit: 'inches' },
    'depthOfTrunk': { min: 0, max: 30, unit: 'inches' },
    'heelToToe': { min: 0, max: 20, unit: 'inches' }
  },
  unilateral: {
    'sittingSurfaceToOcciput': { min: 0, max: 50, unit: 'inches' },
    'sittingSurfaceToCrownOfHead': { min: 0, max: 50, unit: 'inches' },
    'widthAcrossShoulders': { min: 0, max: 30, unit: 'inches' },
    'widthAcrossTrunk': { min: 0, max: 30, unit: 'inches' },
    'widthAcrossHips': { min: 0, max: 30, unit: 'inches' },
    'widthAcrossThighs': { min: 0, max: 30, unit: 'inches' },
    'seatBeltGirth': { min: 0, max: 100, unit: 'inches' },
    'headCircumference': { min: 0, max: 30, unit: 'inches' },
    'neckCircumference': { min: 0, max: 30, unit: 'inches' },
    'height': { min: 0, max: 100, unit: 'inches' },
    'weight': { min: 0, max: 500, unit: 'lbs' }
  }
};

// ========================================
// SIMPLIFIED VALIDATION AND CLEANING FUNCTIONS
// ========================================

const validateMeasurementValue = (value, fieldName, side = null) => {
  if (value === null || value === undefined || value === '') {
    return { isValid: true, cleanValue: null };
  }
  
  const numValue = Number(value);
  if (isNaN(numValue)) {
    return { isValid: false, cleanValue: value };
  }
  
  // Determine if bilateral or unilateral
  const isBilateral = VALIDATION_RULES.bilateral[fieldName] !== undefined;
  const rule = isBilateral ? VALIDATION_RULES.bilateral[fieldName] : VALIDATION_RULES.unilateral[fieldName];
  
  if (!rule) {
    return { isValid: true, cleanValue: numValue };
  }
  
  if (numValue < rule.min || numValue > rule.max) {
    return { isValid: false, cleanValue: numValue };
  }
  
  return { isValid: true, cleanValue: numValue };
};
// Replace the cleanSeatingMeasurements function with this debug version:

const cleanSeatingMeasurements = (measurements) => {
  console.log('\n📏 === CLEANING SEATING MEASUREMENTS START ===');
  console.log('Input measurements:', measurements);
  
  if (!measurements) {
    console.log(' No measurements provided, returning empty object');
    return {};
  }
  
  const cleaned = {};
  
  // Copy simple fields directly
  console.log('🔧 Processing simple fields...');
  cleaned.measurementUnit = measurements.measurementUnit || 'inches';
  cleaned.measuredWithBraces = Boolean(measurements.measuredWithBraces);
  cleaned.measuredWithShoes = Boolean(measurements.measuredWithShoes);
  cleaned.measuredWithJacket = Boolean(measurements.measuredWithJacket);
  cleaned.measurementNotes = measurements.measurementNotes || '';
  cleaned.measuredBy = measurements.measuredBy || '';
  
  console.log('Simple fields processed:', {
    measurementUnit: cleaned.measurementUnit,
    measuredWithBraces: cleaned.measuredWithBraces,
    measuredWithShoes: cleaned.measuredWithShoes,
    measuredWithJacket: cleaned.measuredWithJacket,
    measurementNotes: cleaned.measurementNotes.length + ' chars',
    measuredBy: cleaned.measuredBy
  });
  
  if (measurements.measurementDate) {
    cleaned.measurementDate = measurements.measurementDate;
    console.log('Measurement date:', cleaned.measurementDate);
  }
  
  // Handle bilateral measurements - only include if they have actual values
  console.log('🔧 Processing bilateral measurements...');
  const bilateralFields = [
    'behindHipsToPoplitealFossa', 'poplitealFossaToHeel', 'kneeFlexionAngle',
    'sittingSurfaceToAxilla', 'sittingSurfaceToShoulder', 'sittingSurfaceToLateralSupport',
    'sittingSurfaceToHangingElbow', 'depthOfTrunk', 'heelToToe'
  ];
  
  bilateralFields.forEach(field => {
    const fieldData = measurements[field];
    console.log(`Processing ${field}:`, fieldData);
    
    if (fieldData && typeof fieldData === 'object') {
      const cleanField = {};
      
      // Only add left/right if they have actual numeric values
      if (fieldData.left !== undefined && fieldData.left !== null && fieldData.left !== '') {
        const leftVal = Number(fieldData.left);
        console.log(`  Left value: "${fieldData.left}" -> ${leftVal} (isNaN: ${isNaN(leftVal)})`);
        if (!isNaN(leftVal)) {
          cleanField.left = leftVal;
          console.log(`   Added left: ${leftVal}`);
        }
      }
      
      if (fieldData.right !== undefined && fieldData.right !== null && fieldData.right !== '') {
        const rightVal = Number(fieldData.right);
        console.log(`  Right value: "${fieldData.right}" -> ${rightVal} (isNaN: ${isNaN(rightVal)})`);
        if (!isNaN(rightVal)) {
          cleanField.right = rightVal;
          console.log(`   Added right: ${rightVal}`);
        }
      }
      
      // Only include the field if it has at least one value
      if (Object.keys(cleanField).length > 0) {
        cleaned[field] = cleanField;
        console.log(`   ${field} added to cleaned data:`, cleanField);
      } else {
        console.log(`  ⚠️ ${field} skipped - no valid values`);
      }
    } else {
      console.log(`  ⚠️ ${field} skipped - not an object or empty`);
    }
  });
  
  // Handle unilateral measurements - only include if they have actual values
  console.log('🔧 Processing unilateral measurements...');
  const unilateralFields = [
    'sittingSurfaceToOcciput', 'sittingSurfaceToCrownOfHead', 'widthAcrossShoulders',
    'widthAcrossTrunk', 'widthAcrossHips', 'widthAcrossThighs', 'seatBeltGirth',
    'headCircumference', 'neckCircumference', 'height', 'weight'
  ];
  
  unilateralFields.forEach(field => {
    const value = measurements[field];
    console.log(`Processing ${field}:`, value);
    
    if (value !== undefined && value !== null && value !== '') {
      const numVal = Number(value);
      console.log(`  Value: "${value}" -> ${numVal} (isNaN: ${isNaN(numVal)})`);
      if (!isNaN(numVal)) {
        cleaned[field] = numVal;
        console.log(`   Added ${field}: ${numVal}`);
      } else {
        console.log(`   Invalid number for ${field}: ${value}`);
      }
    } else {
      console.log(`  ⚠️ ${field} skipped - empty/undefined/null`);
    }
  });
  
  console.log('Cleaning complete. Final cleaned object keys:', Object.keys(cleaned));
  console.log('Final cleaned measurements:', cleaned);
  console.log('=== CLEANING SEATING MEASUREMENTS END ===\n');
  
  return cleaned;
};
// ========================================
// ASSESSMENT VALIDATION FUNCTION
// ========================================

// Replace the validateAssessmentData function in your controller with this debug version:

function validateAssessmentData(data, isUpdate = false) {
  console.log('\n=== CONTROLLER VALIDATION START ===');
  console.log('Validation mode:', isUpdate ? 'UPDATE' : 'CREATE');
  console.log('Data keys:', Object.keys(data));
  
  const errors = [];
  
  // Basic validation
  console.log(' Checking basic validation...');
  if (!isUpdate && !data.patient) {
    const error = 'Patient ID is required';
    errors.push(error);
    console.log(' Basic validation error:', error);
  } else if (data.patient) {
    console.log(' Patient ID present:', data.patient);
  }
  
  if (!isUpdate && !data.assessmentType) {
    const error = 'Assessment type is required';
    errors.push(error);
    console.log(' Basic validation error:', error);
  } else if (data.assessmentType) {
    console.log(' Assessment type present:', data.assessmentType);
  }
  
  // Identifying information validation
  if (data.identifyingInfo) {
    console.log(' Checking identifying info...');
    console.log('Identifying info keys:', Object.keys(data.identifyingInfo));
    
    if (!data.identifyingInfo.primaryDiagnosis) {
      const error = 'Primary diagnosis is required';
      errors.push(error);
      console.log(' Identifying info error:', error);
    } else {
      console.log(' Primary diagnosis present:', data.identifyingInfo.primaryDiagnosis);
    }
    
    if (!data.identifyingInfo.summaryOfNeeds) {
      const error = 'Summary of needs is required';
      errors.push(error);
      console.log(' Identifying info error:', error);
    } else if (data.identifyingInfo.summaryOfNeeds.length < 10) {
      const error = 'Summary of needs must be at least 10 characters';
      errors.push(error);
      console.log(' Identifying info error:', error);
    } else {
      console.log(' Summary of needs valid:', data.identifyingInfo.summaryOfNeeds.length, 'characters');
    }
  } else {
    console.log('ℹ️ No identifying info provided');
  }
  
  // SKIP SEATING MEASUREMENTS VALIDATION ENTIRELY
  if (data.seatingMeasurements) {
    console.log(' Seating measurements detected - SKIPPING validation (as requested)');
    console.log('Seating measurements keys:', Object.keys(data.seatingMeasurements));
  }
  
  // Custom modifications validation
  if (data.musculoskeletalStatus) {
    console.log(' Checking musculoskeletal custom modifications...');
    
    const validateCustomMods = (section, sectionName) => {
      if (section?.customModifications) {
        console.log(`Checking ${sectionName} custom modifications:`, Object.keys(section.customModifications));
        Object.keys(section.customModifications).forEach(modKey => {
          const mod = section.customModifications[modKey];
          console.log(`  - ${modKey}:`, { needed: mod?.needed, justification: mod?.justification?.length || 0 });
          if (mod?.needed && (!mod?.justification || mod.justification.trim().length === 0)) {
            const error = `Medical justification required for ${modKey} in ${sectionName}`;
            errors.push(error);
            console.log(`     ${error}`);
          }
        });
      }
    };
    
    if (data.musculoskeletalStatus.pelvisHip) {
      validateCustomMods(data.musculoskeletalStatus.pelvisHip, 'Pelvis/Hip');
    }
    if (data.musculoskeletalStatus.skin) {
      validateCustomMods(data.musculoskeletalStatus.skin, 'Skin');
    }
    if (data.musculoskeletalStatus.trunkHead) {
      validateCustomMods(data.musculoskeletalStatus.trunkHead, 'Trunk/Head');
    }
    if (data.musculoskeletalStatus.lowerExtremities) {
      validateCustomMods(data.musculoskeletalStatus.lowerExtremities, 'Lower Extremities');
    }
    if (data.musculoskeletalStatus.upperExtremities) {
      validateCustomMods(data.musculoskeletalStatus.upperExtremities, 'Upper Extremities');
    }
    
    console.log(' Musculoskeletal custom modifications check complete');
  } else {
    console.log('ℹ️ No musculoskeletal status provided');
  }
  
  const result = {
    isValid: errors.length === 0,
    errors
  };
  
  console.log('Controller validation result:', result);
  console.log('=== CONTROLLER VALIDATION END ===\n');
  
  return result;
}
// ========================================
// MODULE COMPLETION CHECK FUNCTIONS
// ========================================

function hasCompleteMeasurementsData(assessment) {
  const measurements = assessment.seatingMeasurements;
  if (!measurements) return false;
  
  console.log('Checking measurements completion for:', measurements);
  
  // Check for actual measurements (not 0 or empty)
  const hasBasicMeasurements = (measurements.widthAcrossHips && measurements.widthAcrossHips > 0) ||
                              (measurements.height && measurements.height > 0) ||
                              (measurements.weight && measurements.weight > 0);

  const hasBilateralMeasurements = Object.keys(VALIDATION_RULES.bilateral).some(field => {
    const measurement = measurements[field];
    return measurement && (
      (measurement.left && measurement.left > 0) ||
      (measurement.right && measurement.right > 0)
    );
  });

  const hasDocumentation = measurements.measurementNotes && measurements.measurementNotes.trim().length > 0;
  
  // Count completed bilateral measurements
  const completedBilateral = Object.keys(VALIDATION_RULES.bilateral).filter(field => {
    const measurement = measurements[field];
    return measurement && (measurement.left || measurement.right);
  }).length;
  
  // Count completed unilateral measurements
  const completedUnilateral = Object.keys(VALIDATION_RULES.unilateral).filter(field => 
    measurements[field] && measurements[field] > 0
  ).length;
  
  const totalCompleted = completedBilateral + completedUnilateral;
  const totalFields = Object.keys(VALIDATION_RULES.bilateral).length + Object.keys(VALIDATION_RULES.unilateral).length;
  const completionPercentage = (totalCompleted / totalFields) * 100;
  
  console.log('Measurements completion analysis:', {
    completedBilateral,
    completedUnilateral,
    totalCompleted,
    totalFields,
    completionPercentage,
    hasBasicMeasurements,
    hasBilateralMeasurements,
    hasDocumentation
  });
  
  // Consider complete if at least 20% of measurements are done OR essential measurements are present
  return completionPercentage >= 20 || hasBasicMeasurements || hasBilateralMeasurements || hasDocumentation;
}

function hasCompleteInitialData(assessment) {
  const info = assessment.identifyingInfo;
  if (!info) return false;
  
  // Check for non-filler data
  const hasRealDiagnosis = info.primaryDiagnosis && 
                          info.primaryDiagnosis !== 'Pending' && 
                          info.primaryDiagnosis.trim().length > 0;
                          
  const hasRealPhysician = info.referringPhysician && 
                          info.referringPhysician !== 'Pending' && 
                          info.referringPhysician.trim().length > 0;
                          
  const hasRealSummary = info.summaryOfNeeds && 
                        info.summaryOfNeeds !== 'Initial assessment created; details to be filled by the team.' &&
                        info.summaryOfNeeds.trim().length >= 10;
  
  console.log('Initial data check:', { hasRealDiagnosis, hasRealPhysician, hasRealSummary });
  return hasRealDiagnosis && hasRealPhysician && hasRealSummary;
}

function hasCompleteWheelchairUseData(assessment) {
  const wheelchair = assessment.wheelchairUse;
  if (!wheelchair) return false;
  
  // Check for actual usage data (not defaults)
  const hasUsageData = wheelchair.usageLocations && 
                      (wheelchair.usageLocations.home === true || wheelchair.usageLocations.school === true) &&
                      wheelchair.usageLocations.hoursPerDay && wheelchair.usageLocations.hoursPerDay > 0;
                      
  const hasTransportData = wheelchair.transportation && 
                          wheelchair.transportation.method && 
                          wheelchair.transportation.method !== '';

  const hasCurrentWheelchairData = wheelchair.currentWheelchair &&
                                  wheelchair.currentWheelchair.description &&
                                  wheelchair.currentWheelchair.description.trim().length > 0;
  
  return hasUsageData || hasTransportData || hasCurrentWheelchairData;
}

function hasCompleteMusculoskeletalData(assessment) {
  const musculo = assessment.musculoskeletalStatus;
  if (!musculo) return false;
  
  // Check for actual assessment data (not defaults)
  const hasPelvicData = musculo.pelvisHip?.pelvicTilt?.type && 
                       musculo.pelvisHip.pelvicTilt.type !== 'neutral';
                       
  const hasHeadControlData = musculo.trunkHead?.headControl?.erectPercentage &&
                            musculo.trunkHead.headControl.erectPercentage !== '80-100';
                            
  const hasToneData = (musculo.lowerExtremities?.tone?.left && musculo.lowerExtremities.tone.left.trim() !== '') ||
                     (musculo.upperExtremities?.tone?.left && musculo.upperExtremities.tone.left.trim() !== '');

  const hasROMData = (musculo.lowerExtremities?.rangeOfMotion?.hip?.left && musculo.lowerExtremities.rangeOfMotion.hip.left.trim() !== '') ||
                    (musculo.upperExtremities?.rangeOfMotion?.shoulder?.left && musculo.upperExtremities.rangeOfMotion.shoulder.left.trim() !== '');
  
  return hasPelvicData || hasHeadControlData || hasToneData || hasROMData;
}

function hasCompleteFunctionalSkillsData(assessment) {
  const functional = assessment.functionalSkillLevel;
  if (!functional) return false;
  
  // Check for actual functional assessments (not defaults)
  const hasSittingData = functional.sitting?.floor && functional.sitting.floor !== 'I';
  const hasTransferData = functional.transfers?.level && functional.transfers.level !== 'I';
  const hasSelfCareData = functional.selfCare?.feeding && functional.selfCare.feeding !== 'I';
  
  // Check for ambulatory status
  const hasAmbulatoryData = functional.ambulatory?.status === true ||
                           (functional.ambulatory?.conditions && 
                            (functional.ambulatory.conditions.exercise || 
                             functional.ambulatory.conditions.household || 
                             functional.ambulatory.conditions.community));

  // Check for wheelchair control data
  const hasWheelchairControlData = functional.wheelchairControl &&
                                  (functional.wheelchairControl.independent || 
                                   functional.wheelchairControl.selfPropelManual || 
                                   functional.wheelchairControl.selfPropelPower);
  
  return hasSittingData || hasTransferData || hasSelfCareData || hasAmbulatoryData || hasWheelchairControlData;
}

function hasCompletePowerMobilityData(assessment) {
  const powerMobility = assessment.powerMobilityStatus;
  if (!powerMobility) return false;
  
  console.log('Checking power mobility completion for:', Object.keys(powerMobility));
  
  let completedSections = 0;
  
  // Check each of the 8 sections for meaningful data
  if (powerMobility.currentMobility?.primaryMobility && 
      powerMobility.currentMobility.primaryMobility !== '') {
    completedSections++;
    console.log('✓ Current mobility section completed');
  }
  
  if (powerMobility.physicalAssessment?.upperExtremityFunction?.dominantHand ||
      powerMobility.physicalAssessment?.endurance?.level) {
    completedSections++;
    console.log('✓ Physical assessment section completed');
  }
  
  if (powerMobility.cognitiveAssessment?.cognitiveFunction?.attention ||
      powerMobility.cognitiveAssessment?.safetyAwareness?.level) {
    completedSections++;
    console.log('✓ Cognitive assessment section completed');
  }
  
  if (powerMobility.visionAssessment?.visualAcuity?.distance ||
      powerMobility.visionAssessment?.visualField?.status) {
    completedSections++;
    console.log('✓ Vision assessment section completed');
  }
  
  if (powerMobility.accessAssessment?.recommendedAccess?.primary ||
      Object.values(powerMobility.accessAssessment?.trialMethods || {}).some(method => method.tried)) {
    completedSections++;
    console.log('✓ Access method section completed');
  }
  
  if (powerMobility.environmentalAssessment?.homeEnvironment?.entryways ||
      powerMobility.environmentalAssessment?.barriers?.physical?.length > 0) {
    completedSections++;
    console.log('✓ Environmental assessment section completed');
  }
  
  if (Object.values(powerMobility.trainingNeeds?.basicSkills || {}).some(skill => skill === true) ||
      Object.values(powerMobility.trainingNeeds?.advancedSkills || {}).some(skill => skill === true)) {
    completedSections++;
    console.log('✓ Training needs section completed');
  }
  
  if (powerMobility.equipmentRecommendations?.chairType ||
      powerMobility.equipmentRecommendations?.funding?.primarySource) {
    completedSections++;
    console.log('✓ Equipment recommendations section completed');
  }
  
  console.log(`Power mobility sections completed: ${completedSections}/8`);
  
  return completedSections >= 6;
}

function hasCompleteRecommendationsData(assessment) {
  const rec = assessment.recommendations;
  if (!rec) return false;
  
  const hasFramesConsidered = rec.framesConsidered && rec.framesConsidered.length > 0 &&
                             rec.framesConsidered.some(frame => frame.basicFrame && frame.basicFrame.trim() !== '');
  
  const hasRecommendedFrame = rec.recommendedFrame?.style && rec.recommendedFrame.style !== '';
  
  const hasCustomModifications = rec.customModifications &&
                                (rec.customModifications.solidSeat?.removable === true || 
                                 rec.customModifications.solidSeat?.fixed === true ||
                                 rec.customModifications.solidBack?.removable === true ||
                                 rec.customModifications.solidBack?.fixed === true);

  const hasAdditionalModifications = rec.additionalModifications && 
                                    rec.additionalModifications.trim().length > 0;
  
  return hasFramesConsidered || hasRecommendedFrame || hasCustomModifications || hasAdditionalModifications;
}

function calculateCompletionPercentage(assessment) {
  return assessment.completionMetadata?.completionPercentage || 0;
}

// ========================================
// CONTROLLER FUNCTIONS
// ========================================

/**
 * @desc    Create assessment with completion tracking
 * @route   POST /api/assessments
 * @access  Private (Therapist+)
 */
exports.createAssessment = asyncHandler(async (req, res, next) => {
  console.log('Creating enhanced assessment with completion tracking:', {
    patient: req.body.patient,
    assessmentType: req.body.assessmentType,
    hasIdentifyingInfo: !!req.body.identifyingInfo
  });

  // 1) Normalize dates; set defaults if UI didn't send
  const dateOfAssessment = req.body.dateOfAssessment
    ? new Date(req.body.dateOfAssessment)
    : new Date();
  if (Number.isNaN(dateOfAssessment.getTime())) {
    return next(new ErrorResponse('Invalid dateOfAssessment format', 400));
  }
  req.body.dateOfAssessment = dateOfAssessment;

  if (!req.body.expiryDate) {
    const expiry = new Date(dateOfAssessment);
    expiry.setMonth(expiry.getMonth() + 6);
    req.body.expiryDate = expiry;
  } else {
    const providedExpiry = new Date(req.body.expiryDate);
    if (Number.isNaN(providedExpiry.getTime())) {
      return next(new ErrorResponse('Invalid expiryDate format', 400));
    }
  }

  // 2) Load patient & enforce institution
  let patient;
  try {
    patient = await Patient.findById(req.body.patient).select('_id institution');
  } catch {
    return next(new ErrorResponse('Invalid patient ID format', 400));
  }
  if (!patient) {
    return next(new ErrorResponse('Patient not found', 404));
  }

  const userInst = req.user.institution?.toString?.();
  const patientInst = patient.institution?.toString?.();
  if (req.user.role !== 'admin' && userInst && patientInst && userInst !== patientInst) {
    return next(new ErrorResponse('Access denied: patient belongs to a different institution', 403));
  }

  // Prefer user's institution; else patient's
  req.body.institution = req.user.institution || patient.institution;

  // 3) Enforce one active (non-expired) assessment per patient
  const existingActive = await Assessment.findOne({
    patient: req.body.patient,
    institution: req.body.institution,
    status: 'active'
  }).sort({ createdAt: -1 });

  if (existingActive) {
    const now = new Date();
    if (existingActive.expiryDate && existingActive.expiryDate > now) {
      return next(
        new ErrorResponse(
          'An active assessment already exists for this patient and has not expired yet.',
          409,
          {
            existingAssessmentId: existingActive._id,
            expiresOn: existingActive.expiryDate
          }
        )
      );
    } else if (existingActive.expiryDate && existingActive.expiryDate <= now) {
      if (existingActive.status !== 'expired') {
        existingActive.status = 'expired';
        existingActive.updatedAt = new Date();
        await existingActive.save();
      }
    }
  }

  // 4) Ensure unique assessmentNumber
  if (!req.body.assessmentNumber) {
    const ymd = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const suffix = new mongoose.Types.ObjectId().toHexString().slice(-6).toUpperCase();
    req.body.assessmentNumber = `ASM-${ymd}-${suffix}`;
  }

  // 5) System fields
  req.body.createdBy = req.user.id;
  req.body.assessedBy = req.body.assessedBy || req.user.id;

  // 6) Initialize completion tracking
  req.body.completedModules = [];
  req.body.completionMetadata = {
    totalModules: 7,
    completedCount: 0,
    completionPercentage: 0,
    lastUpdated: new Date()
  };

  // 7) BACKFILL REQUIRED IDENTIFYING INFO
  const defaults = {
    primaryDiagnosis: 'Pending',
    referringPhysician: 'Pending',
    summaryOfNeeds: 'Initial assessment created; details to be filled by the team.'
  };
  const ensureMinLen = (v, min) => (typeof v === 'string' && v.trim().length >= min ? v.trim() : null);

  if (!req.body.identifyingInfo || typeof req.body.identifyingInfo !== 'object') {
    req.body.identifyingInfo = { ...defaults };
  } else {
    const ii = req.body.identifyingInfo;
    ii.primaryDiagnosis =
      ensureMinLen(ii.primaryDiagnosis, 1) || defaults.primaryDiagnosis;
    ii.referringPhysician =
      ensureMinLen(ii.referringPhysician, 1) || defaults.referringPhysician;
    ii.summaryOfNeeds =
      ensureMinLen(ii.summaryOfNeeds, 10) || defaults.summaryOfNeeds;
    req.body.identifyingInfo = ii;
  }

  // 8) Strip truly empty optional section objects
  const stripIfEmpty = (key) => {
    if (key === 'identifyingInfo') return;
    if (req.body[key] && typeof req.body[key] === 'object' && !Array.isArray(req.body[key])) {
      if (Object.keys(req.body[key]).length === 0) delete req.body[key];
    }
  };
  [
    'wheelchairUse',
    'musculoskeletalStatus',
    'functionalSkillLevel',
    'powerMobilityStatus',
    'seatingMeasurements',
    'recommendations'
  ].forEach(stripIfEmpty);

  // 9) Controller-level validation
  const validationResult = validateAssessmentData(req.body);
  if (!validationResult.isValid) {
    return next(new ErrorResponse('Validation failed', 400, validationResult.errors));
  }

  // 10) Create with a single retry on duplicate assessmentNumber
  try {
    const assessment = await Assessment.create(req.body);

    // 11) Check if initial module should be marked as complete
    if (hasCompleteInitialData(assessment)) {
      assessment.markModuleComplete('initial', req.user.id);
      await assessment.save();
      console.log('Initial module marked as complete due to real data');
    } else {
      console.log('Initial module not marked complete - contains filler data');
    }

    await assessment.populate([
      { path: 'patient', select: 'firstName lastName dateOfBirth' },
      { path: 'assessedBy', select: 'firstName lastName title' },
      { path: 'createdBy', select: 'firstName lastName' },
      { path: 'completedModules.completedBy', select: 'firstName lastName' }
    ]);

    const obj = assessment.toObject();
    obj.poweredWheelchairCandidacyScore = assessment.getPoweredWheelchairCandidacyScore();
    obj.recommendedSeatDimensions = assessment.getRecommendedSeatDimensions();

    return res.status(201).json({
      success: true,
      data: obj,
      message: 'Assessment created successfully'
    });
  } catch (error) {
    if (error?.code === 11000 && error?.keyPattern?.assessmentNumber) {
      try {
        const ymd = new Date().toISOString().slice(0, 10).replace(/-/g, '');
        const suffix = new mongoose.Types.ObjectId().toHexString().slice(-8).toUpperCase();
        req.body.assessmentNumber = `ASM-${ymd}-${suffix}`;

        const retry = await Assessment.create(req.body);
        
        if (hasCompleteInitialData(retry)) {
          retry.markModuleComplete('initial', req.user.id);
          await retry.save();
        }

        await retry.populate([
          { path: 'patient', select: 'firstName lastName dateOfBirth' },
          { path: 'assessedBy', select: 'firstName lastName title' },
          { path: 'createdBy', select: 'firstName lastName' },
          { path: 'completedModules.completedBy', select: 'firstName lastName' }
        ]);

        const robj = retry.toObject();
        robj.poweredWheelchairCandidacyScore = retry.getPoweredWheelchairCandidacyScore();
        robj.recommendedSeatDimensions = retry.getRecommendedSeatDimensions();

        return res.status(201).json({
          success: true,
          data: robj,
          message: 'Assessment created successfully'
        });
      } catch (retryErr) {
        console.error('Assessment creation retry error:', retryErr);
      }
    }

    console.error('Assessment creation error:', error);
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map((e) => e.message);
      return next(new ErrorResponse('Validation Error', 400, errors));
    }
    return next(new ErrorResponse('Failed to create assessment', 500));
  }
});

/**
 * @desc    Get all assessments with enhanced filtering and analytics
 * @route   GET /api/assessments
 * @access  Private
 */
exports.getAssessments = asyncHandler(async (req, res, next) => {
  try {
    const filter = {};
    
    // Institution-based filtering
    if (req.user.role !== 'admin' && req.user.institution) {
      filter.institution = req.user.institution;
    }
    
    // Enhanced filtering options
    if (req.query.patient) filter.patient = req.query.patient;
    if (req.query.assessmentType) filter.assessmentType = req.query.assessmentType;
    if (req.query.status) filter.status = req.query.status;
    if (req.query.priority) filter.priority = req.query.priority;
    if (req.query.assessedBy) filter.assessedBy = req.query.assessedBy;
    
    // Date range filtering
    if (req.query.startDate || req.query.endDate) {
      filter.dateOfAssessment = {};
      if (req.query.startDate) {
        filter.dateOfAssessment.$gte = new Date(req.query.startDate);
      }
      if (req.query.endDate) {
        filter.dateOfAssessment.$lte = new Date(req.query.endDate);
      }
    }
    
    // Diagnosis filtering
    if (req.query.diagnosis) {
      filter['identifyingInfo.primaryDiagnosis'] = new RegExp(req.query.diagnosis, 'i');
    }
    
    // Powered wheelchair candidates
    if (req.query.poweredCandidates === 'true') {
      filter.$expr = {
        $gte: [
          {
            $add: [
              { $cond: [{ $eq: ['$powerMobilityStatus.severeUpperExtremityDysfunction', true] }, 1, 0] },
              { $cond: [{ $eq: ['$powerMobilityStatus.propelsLightweightManual', false] }, 1, 0] },
              { $cond: [{ $eq: ['$powerMobilityStatus.sufficientCognitiveSkills', true] }, 1, 0] },
              { $cond: [{ $eq: ['$powerMobilityStatus.sufficientEyeSkills', true] }, 1, 0] },
              { $cond: [{ $eq: ['$powerMobilityStatus.ableToOperateDuringTrials', true] }, 1, 0] },
              { $cond: [{ $eq: ['$powerMobilityStatus.hasAccessibleTransportation', true] }, 1, 0] },
              { $cond: [{ $eq: ['$powerMobilityStatus.facilitatesSocialSkills', true] }, 1, 0] },
              { $cond: [{ $eq: ['$powerMobilityStatus.facilitatesLearningOpportunities', true] }, 1, 0] }
            ]
          },
          5
        ]
      };
    }
    
    // Filter expired assessments
    if (req.query.expired === 'true') {
      filter.expiryDate = { $lt: new Date() };
      filter.status = 'active';
    }
    
    // Filter expiring soon (30 days)
    if (req.query.expiringSoon === 'true') {
      const thirtyDaysFromNow = new Date();
      thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
      filter.expiryDate = { 
        $lte: thirtyDaysFromNow,
        $gte: new Date()
      };
      filter.status = 'active';
    }
    
    // Pagination with enhanced limits
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(200, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const startIndex = (page - 1) * limit;
    
    // Sorting options
    let sortOptions = { dateOfAssessment: -1 };
    if (req.query.sortBy) {
      const sortBy = req.query.sortBy;
      const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;
      sortOptions = { [sortBy]: sortOrder };
    }
    
    const total = await Assessment.countDocuments(filter);
    
    // Enhanced population for comprehensive data
    const assessments = await Assessment.find(filter)
      .populate('patient', 'firstName lastName dateOfBirth gender address phone')
      .populate('assessedBy', 'firstName lastName title department')
      .populate('createdBy', 'firstName lastName')
      .populate('deviceAssignments.device', 'name deviceType manufacturer model')
      .populate('deviceAssignments.assignedBy', 'firstName lastName')
      .sort(sortOptions)
      .skip(startIndex)
      .limit(limit);
    
    // Add computed fields
    const enrichedAssessments = assessments.map(assessment => {
      const assessmentObj = assessment.toObject();
      
      // Add powered wheelchair candidacy score
      assessmentObj.poweredWheelchairCandidacyScore = assessment.getPoweredWheelchairCandidacyScore();
      
      // Add recommended seat dimensions
      assessmentObj.recommendedSeatDimensions = assessment.getRecommendedSeatDimensions();
      
      // Add expiry status
      assessmentObj.isExpired = assessment.isExpired();
      assessmentObj.isExpiringSoon = assessment.isExpiringSoon();
      
      // Calculate completion percentage
      assessmentObj.completionPercentage = calculateCompletionPercentage(assessmentObj);
      
      return assessmentObj;
    });
    
    const pagination = {};
    if (startIndex + limit < total) {
      pagination.next = { page: page + 1, limit };
    }
    if (startIndex > 0) {
      pagination.prev = { page: page - 1, limit };
    }
    
    res.status(200).json({
      success: true,
      count: enrichedAssessments.length,
      pagination,
      total,
      data: enrichedAssessments,
      meta: {
        totalPages: Math.ceil(total / limit),
        currentPage: page,
        hasNextPage: startIndex + limit < total,
        hasPrevPage: startIndex > 0
      }
    });
  } catch (error) {
    console.error('Error in getAssessments:', error);
    return next(new ErrorResponse(`Failed to retrieve assessments: ${error.message}`, 500));
  }
});

/**
 * @desc    Get single assessment with comprehensive details
 * @route   GET /api/assessments/:id
 * @access  Private
 */
exports.getAssessment = asyncHandler(async (req, res, next) => {
  console.log('getAssessment called with:', {
    assessmentId: req.params.id,
    userId: req.user.id,
    userRole: req.user.role,
    userInstitution: req.user.institution
  });

  // Build query based on user role and institution
  let query = { _id: req.params.id };
  
  // Non-admin users must be from the same institution
  if (req.user.role !== 'admin' && req.user.institution) {
    query.institution = req.user.institution;
  }

  console.log('Query being executed:', query);

  const assessment = await Assessment.findOne(query)
    .populate('patient')
    .populate('assessedBy', 'firstName lastName title department email phone')
    .populate('createdBy', 'firstName lastName')
    .populate('deviceAssignments.device')
    .populate('deviceAssignments.assignedBy', 'firstName lastName')
    .populate('deviceAssignments.measurements.measurementSet.recordedBy', 'firstName lastName');

  console.log('Assessment found:', !!assessment);

  if (!assessment) {
    // Try to find the assessment without institution filter for debugging
    const assessmentExists = await Assessment.findById(req.params.id);
    console.log('Assessment exists in DB:', !!assessmentExists);
    
    if (assessmentExists) {
      console.log('Assessment institution:', assessmentExists.institution);
      console.log('User institution:', req.user.institution);
      console.log('Institution match:', assessmentExists.institution?.toString() === req.user.institution?.toString());
      
      // If assessment exists but user can't access it due to institution mismatch
      if (req.user.role !== 'admin' && assessmentExists.institution?.toString() !== req.user.institution?.toString()) {
        return next(new ErrorResponse('Access denied: Assessment belongs to a different institution', 403));
      }
    }
    
    return next(new ErrorResponse('Assessment not found', 404));
  }

  // Additional access check for non-admin users
  if (req.user.role !== 'admin' && req.user.institution) {
    const userInstitution = req.user.institution.toString();
    const assessmentInstitution = assessment.institution?.toString();
    
    if (assessmentInstitution && userInstitution !== assessmentInstitution) {
      console.log('Access denied - institution mismatch:', {
        userInstitution,
        assessmentInstitution
      });
      return next(new ErrorResponse('Access denied: Assessment belongs to a different institution', 403));
    }
  }

  // Add computed fields
  const assessmentObj = assessment.toObject();
  assessmentObj.poweredWheelchairCandidacyScore = assessment.getPoweredWheelchairCandidacyScore();
  assessmentObj.recommendedSeatDimensions = assessment.getRecommendedSeatDimensions();
  assessmentObj.isExpired = assessment.isExpired();
  assessmentObj.isExpiringSoon = assessment.isExpiringSoon();
  assessmentObj.completionPercentage = calculateCompletionPercentage(assessmentObj);

  // Manually populate completedModules.completedBy
  if (assessmentObj.completedModules && assessmentObj.completedModules.length > 0) {
    const User = require('../models/user.model');
    const userIds = [...new Set(assessmentObj.completedModules.map(m => m.completedBy?.toString()).filter(Boolean))];

    if (userIds.length > 0) {
      const users = await User.find({ _id: { $in: userIds } }, 'firstName lastName');
      const userMap = {};
      users.forEach(user => {
        userMap[user._id.toString()] = {
          _id: user._id,
          firstName: user.firstName,
          lastName: user.lastName
        };
      });

      // Replace ObjectIds with user objects
      assessmentObj.completedModules = assessmentObj.completedModules.map(module => ({
        ...module,
        completedBy: userMap[module.completedBy?.toString()] || module.completedBy
      }));

      console.log('📋 Completed Modules Debug (after manual populate):', JSON.stringify(assessmentObj.completedModules, null, 2));
    }
  }

  console.log('Returning assessment successfully');

  res.status(200).json({
    success: true,
    data: assessmentObj
  });
});

/**
 * @desc    Update assessment with completion tracking - FIXED VERSION
 * @route   PUT /api/assessments/:id
 * @access  Private
 */
// Replace the updateAssessment function with this debug version:

exports.updateAssessment = asyncHandler(async (req, res, next) => {
  console.log('\n🚀 === UPDATE ASSESSMENT START ===');
  console.log('updateAssessment called with completion tracking:', {
    assessmentId: req.params.id,
    userId: req.user.id,
    userRole: req.user.role,
    userInstitution: req.user.institution,
    updateData: Object.keys(req.body)
  });

  // Log seating measurements data specifically
  if (req.body.seatingMeasurements) {
    console.log('📏 Backend: Received seating measurements update:', JSON.stringify(req.body.seatingMeasurements, null, 2));
  }

  // Remove fields that shouldn't be updated directly
  console.log('🧹 Cleaning up request body...');
  const originalKeys = Object.keys(req.body);
  delete req.body.institution;
  delete req.body.createdBy;
  delete req.body.createdAt;
  delete req.body.completedModules; // Managed separately
  delete req.body.completionMetadata; // Managed separately
  
  // Allow patient update only for specific roles
  if (req.user.role !== 'admin' && req.user.role !== 'supervisor') {
    delete req.body.patient;
  }
  
  const cleanedKeys = Object.keys(req.body);
  console.log('Keys before cleanup:', originalKeys);
  console.log('Keys after cleanup:', cleanedKeys);

  // Enhanced validation for updates
  console.log(' Starting controller validation...');
  const validationResult = validateAssessmentData(req.body, true);
  
  if (!validationResult.isValid) {
    console.log(' Controller validation failed:', validationResult.errors);
    return next(new ErrorResponse('Validation failed', 400, validationResult.errors));
  }
  console.log(' Controller validation passed');
  
  try {
    // Build query based on user role and institution
    let query = { _id: req.params.id };
    
    // Non-admin users must be from the same institution
    if (req.user.role !== 'admin' && req.user.institution) {
      query.institution = req.user.institution;
    }

    console.log(' Finding assessment with query:', query);

    // Find assessment first to check current state
    const assessment = await Assessment.findOne(query);
    
    if (!assessment) {
      console.log(' Assessment not found with user query');
      
      // Try to find the assessment without institution filter for debugging
      const assessmentExists = await Assessment.findById(req.params.id);
      console.log('Assessment exists in DB (ignoring institution):', !!assessmentExists);
      
      if (assessmentExists) {
        console.log('Assessment institution:', assessmentExists.institution);
        console.log('User institution:', req.user.institution);
        console.log('Institution match:', assessmentExists.institution?.toString() === req.user.institution?.toString());
        
        // If assessment exists but user can't access it due to institution mismatch
        if (req.user.role !== 'admin' && assessmentExists.institution?.toString() !== req.user.institution?.toString()) {
          return next(new ErrorResponse('Access denied: Assessment belongs to a different institution', 403));
        }
      }
      
      return next(new ErrorResponse('Assessment not found', 404));
    }

    console.log(' Assessment found:', assessment._id);

    // Additional access check for non-admin users
    if (req.user.role !== 'admin' && req.user.institution) {
      const userInstitution = req.user.institution.toString();
      const assessmentInstitution = assessment.institution?.toString();
      
      if (assessmentInstitution && userInstitution !== assessmentInstitution) {
        console.log(' Access denied - institution mismatch:', {
          userInstitution,
          assessmentInstitution
        });
        return next(new ErrorResponse('Access denied: Assessment belongs to a different institution', 403));
      }
    }

    // FIXED: Handle seating measurements properly
    if (req.body.seatingMeasurements) {
      console.log('📏 Processing seating measurements...');
      const existingMeasurements = assessment.seatingMeasurements || {};
      console.log('Existing measurements keys:', Object.keys(existingMeasurements));
      
      const incomingMeasurements = cleanSeatingMeasurements(req.body.seatingMeasurements);
      console.log('Cleaned incoming measurements keys:', Object.keys(incomingMeasurements));
      
      // Simple merge - incoming data overwrites existing where provided
      req.body.seatingMeasurements = {
        ...existingMeasurements.toObject ? existingMeasurements.toObject() : existingMeasurements,
        ...incomingMeasurements
      };
      
      console.log('📏 Final merged measurements keys:', Object.keys(req.body.seatingMeasurements));
      console.log('📏 Final merged measurements:', JSON.stringify(req.body.seatingMeasurements, null, 2));
    }

    // Update the assessment data
    console.log('Updating assessment data...');
    const updateKeys = Object.keys(req.body).filter(key => key !== 'seatingMeasurements');
    console.log('Keys to update (excluding seatingMeasurements):', updateKeys);
    
    Object.keys(req.body).forEach(key => {
      if (key !== 'seatingMeasurements') {
        assessment[key] = req.body[key];
        console.log(` Updated ${key}`);
      }
    });

    // Handle seating measurements separately
    if (req.body.seatingMeasurements) {
      console.log('📏 Setting seating measurements on assessment...');
      assessment.seatingMeasurements = req.body.seatingMeasurements;
      console.log(' Seating measurements set');
    }

    assessment.updatedAt = new Date();

    // Check which modules should be marked as completed based on the update
    console.log('🎯 Checking module completion...');
    const moduleCompletionChecks = [
      {
        moduleId: 'initial',
        check: () => hasCompleteInitialData(assessment)
      },
      {
        moduleId: 'ot-assessment',
        check: () => hasCompleteWheelchairUseData(assessment)
      },
      {
        moduleId: 'musculoskeletal',
        check: () => hasCompleteMusculoskeletalData(assessment)
      },
      {
        moduleId: 'functional-skills',
        check: () => hasCompleteFunctionalSkillsData(assessment)
      },
      {
        moduleId: 'power-mobility',
        check: () => hasCompletePowerMobilityData(assessment)
      },
      {
        moduleId: 'measurements',
        check: () => hasCompleteMeasurementsData(assessment)
      },
      {
        moduleId: 'recommendations',
        check: () => hasCompleteRecommendationsData(assessment)
      }
    ];

    // Check each module and mark as complete if criteria met
    moduleCompletionChecks.forEach(({ moduleId, check }) => {
      const isComplete = check();
      const alreadyCompleted = assessment.isModuleCompleted(moduleId);
      console.log(`Module ${moduleId}: complete=${isComplete}, alreadyCompleted=${alreadyCompleted}`);
      
      if (isComplete && !alreadyCompleted) {
        assessment.markModuleComplete(moduleId, req.user.id);
        console.log(` Module ${moduleId} marked as complete`);
      }
    });

    // Save with validation
    console.log('Saving assessment...');
    try {
      await assessment.save({ runValidators: true });
      console.log(' Assessment saved successfully');
    } catch (saveError) {
      console.error(' Mongoose save validation error:', saveError);
      
      if (saveError.name === 'ValidationError') {
        console.log('Mongoose validation error details:', Object.keys(saveError.errors));
        Object.keys(saveError.errors).forEach(path => {
          console.log(`  - ${path}: ${saveError.errors[path].message}`);
        });
        
        const errors = Object.values(saveError.errors).map(err => {
          // Make validation errors more user-friendly
          if (err.path && err.path.includes('seatingMeasurements')) {
            const fieldName = err.path.split('.').pop();
            return `${fieldName}: ${err.message}`;
          }
          return err.message;
        });
        return next(new ErrorResponse('Seating measurements validation failed', 400, errors));
      }
      
      throw saveError;
    }

    // Populate and return
    console.log(' Populating assessment data...');
    await assessment.populate([
      { path: 'patient', select: 'firstName lastName dateOfBirth' },
      { path: 'assessedBy', select: 'firstName lastName title' },
      { path: 'createdBy', select: 'firstName lastName' },
      { path: 'completedModules.completedBy', select: 'firstName lastName' }
    ]);

    const assessmentObj = assessment.toObject();
    assessmentObj.poweredWheelchairCandidacyScore = assessment.getPoweredWheelchairCandidacyScore();
    assessmentObj.recommendedSeatDimensions = assessment.getRecommendedSeatDimensions();

    console.log(' Assessment updated successfully. Completion:', {
      completedModules: assessment.completedModules.length,
      percentage: assessment.completionMetadata.completionPercentage
    });
    console.log('=== UPDATE ASSESSMENT END ===\n');

    res.status(200).json({
      success: true,
      data: assessmentObj,
      message: 'Assessment updated successfully'
    });
  } catch (error) {
    console.error(' Assessment update error:', error);
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => {
        // Enhanced error messaging for seating measurements
        if (err.path && err.path.includes('seatingMeasurements')) {
          const pathParts = err.path.split('.');
          const fieldName = pathParts[pathParts.length - 1];
          const measurementType = pathParts[pathParts.length - 2];
          return `${measurementType} ${fieldName}: ${err.message}`;
        }
        return err.message;
      });
      return next(new ErrorResponse('Validation Error', 400, errors));
    }
    return next(new ErrorResponse('Failed to update assessment', 500));
  }
});

/**
 * @desc    Mark assessment module as completed - SIMPLIFIED VERSION
 * @route   POST /api/assessments/:id/modules/:moduleId/complete
 * @access  Private
 */
exports.markModuleComplete = asyncHandler(async (req, res, next) => {
  const { id: assessmentId, moduleId } = req.params;
  
  // Use moduleId directly (no mapping)
  const validModules = [
    'initial', 
    'ot-assessment',
    'musculoskeletal',
    'functional-skills',
    'power-mobility',
    'measurements',
    'recommendations'
  ];
  
  if (!validModules.includes(moduleId)) {
    return next(new ErrorResponse(`Invalid module ID: ${moduleId}`, 400));
  }

  let query = { _id: assessmentId };
  if (req.user.role !== 'admin' && req.user.institution) {
    query.institution = req.user.institution;
  }

  const assessment = await Assessment.findOne(query);
  
  if (!assessment) {
    return next(new ErrorResponse('Assessment not found', 404));
  }

  // Check if already completed
  if (assessment.isModuleCompleted(moduleId)) {
    return res.status(200).json({
      success: true,
      data: {
        moduleId,
        completed: true,
        alreadyCompleted: true,
        completionPercentage: assessment.completionMetadata.completionPercentage
      },
      message: `Module ${moduleId} was already completed`
    });
  }

  // Mark module as completed
  assessment.markModuleComplete(moduleId, req.user.id);
  await assessment.save();

  res.status(200).json({
    success: true,
    data: {
      moduleId,
      completed: true,
      completedAt: new Date(),
      completionPercentage: assessment.completionMetadata.completionPercentage
    },
    message: `Module ${moduleId} marked as completed`
  });
});

/**
 * @desc    Reset module completion (for testing/admin)
 * @route   DELETE /api/assessments/:id/modules/:moduleId/complete
 * @access  Private (Admin only)
 */
exports.resetModuleCompletion = asyncHandler(async (req, res, next) => {
  if (req.user.role !== 'admin') {
    return next(new ErrorResponse('Access denied. Admin only.', 403));
  }

  const { id: assessmentId, moduleId } = req.params;

  const assessment = await Assessment.findById(assessmentId);
  
  if (!assessment) {
    return next(new ErrorResponse('Assessment not found', 404));
  }

  // Remove module from completed list
  assessment.completedModules = assessment.completedModules.filter(
    module => module.moduleId !== moduleId
  );

  // Update completion metadata
  assessment.updateCompletionMetadata();
  await assessment.save();

  res.status(200).json({
    success: true,
    data: {
      moduleId,
      completed: false,
      completionPercentage: assessment.completionMetadata.completionPercentage
    },
    message: `Module ${moduleId} completion reset`
  });
});

/**
 * @desc    Delete assessment
 * @route   DELETE /api/assessments/:id
 * @access  Private (Admin/Supervisor only)
 */
exports.deleteAssessment = asyncHandler(async (req, res, next) => {
  // Check permissions
  if (req.user.role !== 'admin' && req.user.role !== 'supervisor') {
    return next(new ErrorResponse('Access denied. Insufficient permissions.', 403));
  }

  const assessment = await Assessment.findOne({
    _id: req.params.id,
    institution: req.user.institution
  });

  if (!assessment) {
    return next(new ErrorResponse('Assessment not found', 404));
  }

  // Soft delete by changing status
  assessment.status = 'cancelled';
  assessment.updatedAt = new Date();
  await assessment.save();

  res.status(200).json({
    success: true,
    message: 'Assessment deleted successfully'
  });
});

/**
 * @desc    Get assessment analytics and statistics
 * @route   GET /api/assessments/analytics
 * @access  Private
 */
exports.getAssessmentAnalytics = asyncHandler(async (req, res, next) => {
  const filter = {};
  
  // Institution-based filtering
  if (req.user.role !== 'admin' && req.user.institution) {
    filter.institution = req.user.institution;
  }
  
  // Date range filtering
  if (req.query.startDate || req.query.endDate) {
    filter.dateOfAssessment = {};
    if (req.query.startDate) {
      filter.dateOfAssessment.$gte = new Date(req.query.startDate);
    }
    if (req.query.endDate) {
      filter.dateOfAssessment.$lte = new Date(req.query.endDate);
    }
  }

  try {
    const [
      totalAssessments,
      activeAssessments,
      expiredAssessments,
      expiringSoonAssessments,
      assessmentsByType,
      assessmentsByPriority,
      assessmentsByStatus,
      recentAssessments
    ] = await Promise.all([
      // Total assessments
      Assessment.countDocuments(filter),
      
      // Active assessments
      Assessment.countDocuments({ ...filter, status: 'active' }),
      
      // Expired assessments
      Assessment.countDocuments({
        ...filter,
        status: 'active',
        expiryDate: { $lt: new Date() }
      }),
      
      // Expiring soon (30 days)
      Assessment.countDocuments({
        ...filter,
        status: 'active',
        expiryDate: {
          $gte: new Date(),
          $lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        }
      }),
      
      // Assessments by type
      Assessment.aggregate([
        { $match: filter },
        { $group: { _id: '$assessmentType', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      
      // Assessments by priority
      Assessment.aggregate([
        { $match: filter },
        { $group: { _id: '$priority', count: { $sum: 1 } } }
      ]),
      
      // Assessments by status
      Assessment.aggregate([
        { $match: filter },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      
      // Recent assessments (last 7 days)
      Assessment.find({
        ...filter,
        createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
      })
        .populate('patient', 'firstName lastName')
        .populate('assessedBy', 'firstName lastName')
        .sort({ createdAt: -1 })
        .limit(10)
    ]);

    const analytics = {
      overview: {
        totalAssessments,
        activeAssessments,
        expiredAssessments,
        expiringSoonAssessments,
        completionRate: totalAssessments > 0 ? Math.round((activeAssessments / totalAssessments) * 100) : 0
      },
      breakdowns: {
        byType: assessmentsByType,
        byPriority: assessmentsByPriority,
        byStatus: assessmentsByStatus
      },
      recentActivity: recentAssessments
    };

    res.status(200).json({
      success: true,
      data: analytics
    });
  } catch (error) {
    console.error('Analytics error:', error);
    return next(new ErrorResponse('Failed to generate analytics', 500));
  }
});

/**
 * @desc    Generate assessment report
 * @route   GET /api/assessments/:id/report
 * @access  Private
 */
exports.generateAssessmentReport = asyncHandler(async (req, res, next) => {
  const assessment = await Assessment.findOne({
    _id: req.params.id,
    institution: req.user.institution
  })
    .populate('patient')
    .populate('assessedBy', 'firstName lastName title')
    .populate('createdBy', 'firstName lastName');

  if (!assessment) {
    return next(new ErrorResponse('Assessment not found', 404));
  }

  const reportData = {
    assessment: assessment.toObject(),
    poweredWheelchairCandidacyScore: assessment.getPoweredWheelchairCandidacyScore ? assessment.getPoweredWheelchairCandidacyScore() : 0,
    recommendedSeatDimensions: assessment.getRecommendedSeatDimensions ? assessment.getRecommendedSeatDimensions() : {},
    completionPercentage: assessment.completionMetadata?.completionPercentage || 0,
    generatedAt: new Date(),
    generatedBy: {
      id: req.user.id,
      name: `${req.user.firstName} ${req.user.lastName}`,
      title: req.user.title
    }
  };

  res.status(200).json({
    success: true,
    data: reportData
  });
});

/**
 * @desc    Assign device to assessment
 * @route   POST /api/assessments/:id/devices
 * @access  Private
 */
exports.assignDevice = asyncHandler(async (req, res, next) => {
  const { deviceId, notes } = req.body;

  if (!deviceId) {
    return next(new ErrorResponse('Device ID is required', 400));
  }

  const assessment = await Assessment.findOne({
    _id: req.params.id,
    institution: req.user.institution
  });

  if (!assessment) {
    return next(new ErrorResponse('Assessment not found', 404));
  }

  // Verify device exists and belongs to institution
  const device = await Device.findOne({
    _id: deviceId,
    institution: req.user.institution
  });

  if (!device) {
    return next(new ErrorResponse('Device not found or access denied', 404));
  }

  // Check if device is already assigned
  const existingAssignment = assessment.deviceAssignments.find(
    assignment => assignment.device.toString() === deviceId
  );

  if (existingAssignment) {
    return next(new ErrorResponse('Device is already assigned to this assessment', 400));
  }

  // Add device assignment
  assessment.deviceAssignments.push({
    device: deviceId,
    assignedBy: req.user.id,
    assignedDate: new Date(),
    notes: notes || '',
    status: 'assigned'
  });

  await assessment.save();

  // Populate the new assignment
  await assessment.populate('deviceAssignments.device', 'name deviceType manufacturer model');
  await assessment.populate('deviceAssignments.assignedBy', 'firstName lastName');

  res.status(200).json({
    success: true,
    data: assessment.deviceAssignments,
    message: 'Device assigned successfully'
  });
});

/**
 * @desc    Submit measurements for assessment device
 * @route   POST /api/assessments/:id/devices/:deviceId/measurements
 * @access  Private
 */
exports.submitMeasurements = asyncHandler(async (req, res, next) => {
  const { inputValues, notes } = req.body;

  if (!inputValues || !Array.isArray(inputValues)) {
    return next(new ErrorResponse('Input values array is required', 400));
  }

  const assessment = await Assessment.findOne({
    _id: req.params.id,
    institution: req.user.institution
  });

  if (!assessment) {
    return next(new ErrorResponse('Assessment not found', 404));
  }

  // Find device assignment
  const deviceAssignmentIndex = assessment.deviceAssignments.findIndex(
    assignment => assignment.device.toString() === req.params.deviceId
  );

  if (deviceAssignmentIndex === -1) {
    return next(new ErrorResponse('Device is not assigned to this assessment', 404));
  }

  // Get device details for validation
  const device = await Device.findById(req.params.deviceId);
  if (!device) {
    return next(new ErrorResponse('Device not found', 404));
  }

  // Validate and calculate measurements
  const validationResult = validateInputs(inputValues, device);
  if (!validationResult.isValid) {
    return next(new ErrorResponse('Invalid input values', 400, validationResult.errors));
  }

  const outputValues = calculateOutputs(inputValues, device);
  const formattedOutputs = formatOutputValues(outputValues, device);

  const measurementSet = {
    inputValues,
    outputValues: formattedOutputs,
    recordedBy: req.user.id,
    recordedAt: new Date(),
    notes: notes || ''
  };

  // Add to device assignment measurements
  assessment.deviceAssignments[deviceAssignmentIndex].measurements.push({
    measurementSet
  });

  // Update device assignment status
  assessment.deviceAssignments[deviceAssignmentIndex].status = 'in_progress';

  await assessment.save();

  res.status(201).json({
    success: true,
    data: measurementSet,
    message: 'Measurements submitted successfully'
  });
});

/**
 * @desc    Get measurement history for assessment device
 * @route   GET /api/assessments/:id/devices/:deviceId/measurements
 * @access  Private
 */
exports.getMeasurementHistory = asyncHandler(async (req, res, next) => {
  const assessment = await Assessment.findOne({
    _id: req.params.id,
    institution: req.user.institution
  }).populate('deviceAssignments.measurements.measurementSet.recordedBy', 'firstName lastName title');

  if (!assessment) {
    return next(new ErrorResponse('Assessment not found', 404));
  }

  // Find device assignment
  const deviceAssignment = assessment.deviceAssignments.find(
    assignment => assignment.device.toString() === req.params.deviceId
  );

  if (!deviceAssignment) {
    return next(new ErrorResponse('Device is not assigned to this assessment', 404));
  }

  // Sort measurements by recordedAt in descending order
  const measurements = deviceAssignment.measurements
    .sort((a, b) => new Date(b.measurementSet.recordedAt) - new Date(a.measurementSet.recordedAt))
    .map(m => ({
      ...m.measurementSet,
      id: m._id
    }));

  res.status(200).json({
    success: true,
    count: measurements.length,
    data: measurements
  });
});

module.exports = exports;