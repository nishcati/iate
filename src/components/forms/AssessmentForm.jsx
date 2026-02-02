// src/components/assessments/AssessmentForm.jsx
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  Box,
  Button,
  Stepper,
  Step,
  StepLabel,
  Typography,
  Container,
  Paper,
  Alert,
  LinearProgress,
  useTheme,
  Fab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Chip,
  Tooltip
} from '@mui/material';
import {
  Save as SaveIcon,
  ArrowBack as ArrowBackIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  AutoAwesome as AutoAwesomeIcon
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { debounce } from 'lodash';

// Import section components
import IdentifyingInformationSection from './sections/IdentifyingInformationSection';
import WheelchairUseSection from './sections/WheelchairUseSection';
import MusculoskeletalStatusSection from './sections/MusculoskeletalStatusSection';
import FunctionalSkillLevelSection from './sections/FunctionalSkillLevelSection';
import PoweredWheelchairSection from './sections/PoweredWheelchairSection';
import SeatingMeasurementsSection from './sections/SeatingMeasurementsSection';
import RecommendationsSection from './sections/RecommendationsSection';

// Services
import AssessmentService from '../../services/assessment.service';

const steps = [
  'Identifying Information',
  'Wheelchair Use',
  'Musculoskeletal Status',
  'Functional Skills',
  'Powered Wheelchair',
  'Measurements',
  'Recommendations'
];

// Define createEmptyAssessment function with proper data types
const createEmptyAssessment = (patientId = '') => ({
  patient: patientId,
  assessmentType: 'wheelchair',
  dateOfAssessment: new Date().toISOString(),
  expiryDate: null,
  
  identifyingInfo: {
    primaryDiagnosis: '',
    dateOfOnset: null,
    secondaryDiagnosis: '',
    medicaidNumber: '',
    insuranceCompany: '',
    cmsClient: false,
    apdClient: false,
    referringPhysician: '',
    schoolInfo: {
      name: '',
      daysPerWeek: null,
      hours: null
    },
    therapies: [],
    summaryOfNeeds: '',
    pastSurgeries: []
  },
  
  wheelchairUse: {
    usageLocations: {
      home: false,
      school: false,
      hoursPerDay: 0
    },
    homeAccessibility: {
      accessible: false,
      modificationsNeeded: ''
    },
    transportation: {
      method: '',
      schoolBus: false
    },
    currentWheelchair: {
      description: '',
      vendor: '',
      purchaseDate: null,
      seatingSystemDescription: '',
      frameRenovatable: {
        possible: false,
        description: ''
      },
      seatingSystemReusable: {
        possible: false,
        components: [],
        whyNot: ''
      }
    }
  },
  
  musculoskeletalStatus: {
    pelvisHip: {
      pelvicTilt: { type: 'neutral', description: '' },
      pelvicObliquity: { present: false, higherSide: '', forwardSide: '' },
      thighLength: { left: null, right: null },
      windsweptLowerExtremities: { direction: 'none' },
      hipDislocation: { present: false, side: '' },
      customModifications: {
        solidSeat: { needed: false, justification: '' },
        hipPositioners: { needed: false, justification: '' },
        splitLengthSeat: { needed: false, justification: '' },
        positioningBelt: { needed: false, justification: '' }
      }
    },
    skin: {
      sensoryImpairment: { present: false, location: '' },
      skinBreakdown: { history: false, location: '' },
      currentPressureRelief: '',
      customModifications: {
        specializedCushion: { needed: false, justification: '' }
      }
    },
    trunkHead: {
      spinalDeformities: {
        kyphosis: { present: false, fixed: false, correctable: false },
        lordosis: { present: false, fixed: false, correctable: false },
        scoliosis: { present: false, fixed: false, correctable: false, cCurveLocation: '', sCurveLocation: '' }
      },
      postureInSitting: '',
      postureWhenTired: { changes: false, description: '' },
      headControl: { erectPercentage: '80-100', nonErectPosition: '' },
      customModifications: {
        solidBack: { needed: false, justification: '' },
        lateralTrunkSupports: { needed: false, justification: '' },
        tiltInSpace: { needed: false, justification: '' },
        harnessSystem: { needed: false, justification: '' },
        headControlSystem: { needed: false, justification: '' }
      }
    },
    lowerExtremities: {
      tone: { left: '', right: '' },
      rangeOfMotion: {
        hip: { left: '', right: '' },
        knee: { left: '', right: '' },
        ankle: { left: '', right: '' }
      },
      lowerLegLength: { left: null, right: null },
      patternsLimitingMovement: '',
      customModifications: {
        medialKneeSupport: { needed: false, justification: '' },
        lateralKneeSupport: { needed: false, justification: '' },
        footrestsAndStraps: { needed: false, justification: '' }
      }
    },
    upperExtremities: {
      tone: { left: '', right: '' },
      rangeOfMotion: {
        shoulder: { left: '', right: '' },
        elbow: { left: '', right: '' },
        wrist: { left: '', right: '' }
      },
      patternsLimitingMovement: '',
      customModifications: {
        upperExtremitySupportSurface: { needed: false, justification: '' },
        elbowBlocks: { needed: false, justification: '' },
        armRestType: { needed: false, justification: '' }
      }
    }
  },
  
  functionalSkillLevel: {
    sitting: { floor: 'I', bench: 'I' },
    transfers: { level: 'I', description: '' },
    selfCare: { feeding: 'I', dressing: 'I', hygiene: 'I', toileting: 'I' },
    ambulatory: {
      status: false,
      conditions: { exercise: false, household: false, community: false },
      assistiveDevice: { used: false, description: '' }
    },
    wheelchairControl: {
      dependent: false,
      independent: false,
      selfPropelManual: false,
      selfPropelPower: false,
      distances: 'short'
    },
    developmentalStatus: { grossMotor: '', fineMotor: '' },
    equipmentSpecs: {
      frameType: '', frameJustification: '',
      wheelRimType: '', wheelRimJustification: '',
      wheelType: '', wheelJustification: '',
      casterType: '', casterJustification: '',
      antiTippers: false, antiTipperJustification: '',
      transitOption: false, transitJustification: '',
      extensionHandles: false, extensionHandleJustification: '',
      otherEquipment: ''
    }
  },
  
  powerMobilityStatus: {
    severeUpperExtremityDysfunction: false,
    propelsLightweightManual: false,
    sufficientCognitiveSkills: false,
    sufficientEyeSkills: false,
    ableToOperateDuringTrials: false,
    hasAccessibleTransportation: false,
    facilitatesSocialSkills: false,
    facilitatesLearningOpportunities: false,
    controlSwitchRecommendation: '',
    controlledBy: '',
    trialDescription: '',
    environmentalConsiderations: '',
    trainingRequirements: '',
    clinicalRecommendations: ''
  },
  
  seatingMeasurements: {
    behindHipsToPoplitealFossa: { left: null, right: null },
    poplitealFossaToHeel: { left: null, right: null },
    kneeFlexionAngle: { left: null, right: null },
    sittingSurfaceToAxilla: { left: null, right: null },
    sittingSurfaceToShoulder: { left: null, right: null },
    sittingSurfaceToLateralSupport: { left: null, right: null },
    sittingSurfaceToHangingElbow: { left: null, right: null },
    depthOfTrunk: { left: null, right: null },
    heelToToe: { left: null, right: null },
    sittingSurfaceToOcciput: null,
    sittingSurfaceToCrownOfHead: null,
    widthAcrossShoulders: null,
    widthAcrossTrunk: null,
    widthAcrossHips: null,
    widthAcrossThighs: null,
    seatBeltGirth: null,
    headCircumference: null,
    neckCircumference: null,
    height: null,
    weight: null,
    measurementNotes: '',
    measuredWithBraces: false,
    measuredWithShoes: false,
    measuredWithJacket: false,
    measuredBy: '',
    measurementDate: ''
  },
  
  recommendations: {
    framesConsidered: [],
    recommendedFrame: {
      style: '', armRests: '', footrestHangers: '', footplates: '',
      rearWheels: '', frontCasters: '', brakes: '', brakeExtensions: '',
      backHeight: '', seatWidth: '', seatDepth: '',
      tiltInSpace: '', recline: '',
      antiTippers: false, transitOption: false, extensionHandles: false,
      powerChair: false, batteryType: '', joystickMount: '',
      joystickHandle: '', programmableBy: '', computerAACMount: ''
    },
    customModifications: {
      solidSeat: {
        removable: false, fixed: false, splitLength: '', hardware: '',
        thickness: '', foamType: '', cover: '', color: '', justification: ''
      },
      solidBack: {
        removable: false, fixed: false, style: '', hardware: '',
        thickness: '', foamType: '', cover: '', color: '', justification: ''
      }
    },
    additionalModifications: ''
  },
  
  // Legacy compatibility fields
  diagnosis: '',
  referredBy: '',
  caseNo: '',
  clinic: '',
  assessmentNotes: '',
  functionalRequirements: {
    mobility: '', seating: '', positioning: '', transfers: '', environment: '', goals: []
  },
  status: 'active',
  priority: 'medium',
  followUpRequired: false,
  followUpDate: null,
  deviceAssignments: []
});

// Data cleanup function to ensure proper data types before sending to API
const cleanAssessmentData = (data) => {
  const cleaned = { ...data };
  
  // Ensure patient is a string ID, not an object
  if (typeof cleaned.patient === 'object' && cleaned.patient !== null) {
    cleaned.patient = cleaned.patient._id || cleaned.patient.id || '';
  }
  
  // Ensure dates are proper ISO strings or null
  if (cleaned.dateOfAssessment && !(cleaned.dateOfAssessment instanceof Date)) {
    cleaned.dateOfAssessment = new Date(cleaned.dateOfAssessment).toISOString();
  } else if (cleaned.dateOfAssessment instanceof Date) {
    cleaned.dateOfAssessment = cleaned.dateOfAssessment.toISOString();
  }
  
  if (cleaned.expiryDate && !(cleaned.expiryDate instanceof Date)) {
    cleaned.expiryDate = new Date(cleaned.expiryDate).toISOString();
  } else if (cleaned.expiryDate instanceof Date) {
    cleaned.expiryDate = cleaned.expiryDate.toISOString();
  }
  
  // Clean nested date fields
  if (cleaned.identifyingInfo?.dateOfOnset) {
    if (cleaned.identifyingInfo.dateOfOnset instanceof Date) {
      cleaned.identifyingInfo.dateOfOnset = cleaned.identifyingInfo.dateOfOnset.toISOString();
    } else if (typeof cleaned.identifyingInfo.dateOfOnset === 'string') {
      cleaned.identifyingInfo.dateOfOnset = new Date(cleaned.identifyingInfo.dateOfOnset).toISOString();
    }
  }
  
  if (cleaned.wheelchairUse?.currentWheelchair?.purchaseDate) {
    if (cleaned.wheelchairUse.currentWheelchair.purchaseDate instanceof Date) {
      cleaned.wheelchairUse.currentWheelchair.purchaseDate = cleaned.wheelchairUse.currentWheelchair.purchaseDate.toISOString();
    } else if (typeof cleaned.wheelchairUse.currentWheelchair.purchaseDate === 'string') {
      cleaned.wheelchairUse.currentWheelchair.purchaseDate = new Date(cleaned.wheelchairUse.currentWheelchair.purchaseDate).toISOString();
    }
  }
  
  // Ensure required fields are not empty
  if (!cleaned.patient) {
    throw new Error('Patient selection is required');
  }
  
  if (!cleaned.identifyingInfo?.primaryDiagnosis) {
    throw new Error('Primary diagnosis is required');
  }
  
  if (!cleaned.identifyingInfo?.referringPhysician) {
    throw new Error('Referring physician is required');
  }
  
  if (!cleaned.identifyingInfo?.summaryOfNeeds) {
    throw new Error('Summary of needs is required');
  }
  
  // Remove any undefined values to prevent validation issues
  const removeUndefined = (obj) => {
    if (obj === null || obj === undefined) return null;
    if (typeof obj !== 'object') return obj;
    if (Array.isArray(obj)) return obj.map(removeUndefined);
    
    const cleaned = {};
    Object.keys(obj).forEach(key => {
      const value = removeUndefined(obj[key]);
      if (value !== undefined) {
        cleaned[key] = value;
      }
    });
    return cleaned;
  };
  
  return removeUndefined(cleaned);
};

const AssessmentForm = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const patientIdFromQuery = searchParams.get('patient');
  
  // Initialize form data first
  const initialFormData = useMemo(() => {
    return createEmptyAssessment(patientIdFromQuery || '');
  }, [patientIdFromQuery]);

  // Basic state
  const [activeStep, setActiveStep] = useState(0);
  const [isLoading, setIsLoading] = useState(!!id);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [autoSaveStatus, setAutoSaveStatus] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  const [unsavedChanges, setUnsavedChanges] = useState(false);
  const [showExitDialog, setShowExitDialog] = useState(false);
  const [formData, setFormData] = useState(initialFormData);

  // Refs to prevent infinite loops
  const isInitialized = useRef(false);
  const isSaving = useRef(false);
  const formDataRef = useRef(initialFormData);
  const completionPercentage = useRef(0);

  // Update formDataRef whenever formData changes
  useEffect(() => {
    if (formData) {
      formDataRef.current = formData;
    }
  }, [formData]);

  // Load existing assessment - only runs once
  useEffect(() => {
    let mounted = true;

    const loadAssessment = async () => {
      if (!id || isInitialized.current) return;

      try {
        setIsLoading(true);
        const response = await AssessmentService.getAssessmentById(id);
        
        if (mounted && response.data) {
          const loadedData = {
            ...initialFormData,
            ...response.data,
            // Safely merge nested objects
            identifyingInfo: {
              ...initialFormData.identifyingInfo,
              ...(response.data.identifyingInfo || {})
            },
            wheelchairUse: {
              ...initialFormData.wheelchairUse,
              ...(response.data.wheelchairUse || {})
            },
            musculoskeletalStatus: {
              ...initialFormData.musculoskeletalStatus,
              ...(response.data.musculoskeletalStatus || {})
            },
            functionalSkillLevel: {
              ...initialFormData.functionalSkillLevel,
              ...(response.data.functionalSkillLevel || {})
            },
            powerMobilityStatus: {
              ...initialFormData.powerMobilityStatus,
              ...(response.data.powerMobilityStatus || {})
            },
            seatingMeasurements: {
              ...initialFormData.seatingMeasurements,
              ...(response.data.seatingMeasurements || {})
            },
            recommendations: {
              ...initialFormData.recommendations,
              ...(response.data.recommendations || {})
            }
          };

          setFormData(loadedData);
          isInitialized.current = true;
        }
      } catch (err) {
        if (mounted) {
          console.error('Error loading assessment:', err);
          setError('Failed to load assessment. Please try again.');
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    loadAssessment();

    return () => {
      mounted = false;
    };
  }, [id, initialFormData]);

  // Mark as initialized for new assessments
  useEffect(() => {
    if (!id) {
      isInitialized.current = true;
      setIsLoading(false);
    }
  }, [id]);

  // Auto-save debounced function
  const debouncedAutoSave = useMemo(() => {
    return debounce(async (data) => {
      if (id && data && data.patient && !isSaving.current && isInitialized.current) {
        try {
          isSaving.current = true;
          setAutoSaveStatus('saving');
          
          const cleanedData = cleanAssessmentData(data);
          await AssessmentService.updateAssessment(id, cleanedData);
          
          setAutoSaveStatus('saved');
          setUnsavedChanges(false);
          
          setTimeout(() => setAutoSaveStatus(''), 2000);
        } catch (error) {
          console.error('Auto-save failed:', error);
          setAutoSaveStatus('error');
        } finally {
          isSaving.current = false;
        }
      }
    }, 3000);
  }, [id]);

  // Auto-save trigger
  useEffect(() => {
    if (isInitialized.current && formData && formData.patient && !isSaving.current) {
      setUnsavedChanges(true);
      debouncedAutoSave(formData);
    }
  }, [formData, debouncedAutoSave]);

  // Calculate expiry date (safe for string/Date values)
  useEffect(() => {
    if (formData && formData.dateOfAssessment && isInitialized.current && !isSaving.current) {
      const newExpiry = new Date(formData.dateOfAssessment);
      if (!isNaN(newExpiry)) {
        newExpiry.setMonth(newExpiry.getMonth() + 6);
        const newExpiryTime = newExpiry.getTime();
        const currentExpiryTime = formData.expiryDate ? new Date(formData.expiryDate).getTime() : null;

        if (currentExpiryTime !== newExpiryTime) {
          setFormData(prev => ({ ...prev, expiryDate: newExpiry }));
        }
      }
    }
  }, [formData?.dateOfAssessment]);

  // Calculate completion percentage
  useEffect(() => {
    if (!isInitialized.current || !formData) return;

    let totalFields = 0;
    let filledFields = 0;
    
    const countFields = (obj) => {
      if (!obj || typeof obj !== 'object') return;
      
      Object.values(obj).forEach(value => {
        if (value && typeof value === 'object' && !Array.isArray(value) && !(value instanceof Date)) {
          countFields(value);
        } else {
          totalFields++;
          if (value !== '' && value !== null && value !== false && value !== 0 && 
              !(Array.isArray(value) && value.length === 0)) {
            filledFields++;
          }
        }
      });
    };
    
    const essentialSections = ['identifyingInfo', 'wheelchairUse', 'functionalSkillLevel', 'seatingMeasurements', 'recommendations'];
    essentialSections.forEach(section => {
      if (formData[section]) {
        countFields(formData[section]);
      }
    });
    
    const newPercentage = totalFields > 0 ? Math.round((filledFields / totalFields) * 100) : 0;
    completionPercentage.current = Math.min(newPercentage, 100);
  }, [formData]);

  // Navigation handlers
  const handleNext = useCallback(() => {
    setActiveStep(prev => prev + 1);
  }, []);

  const handleBack = useCallback(() => {
    setActiveStep(prev => prev - 1);
  }, []);

  const handleStepClick = useCallback((step) => {
    setActiveStep(step);
  }, []);

  // Form update handler
  const updateFormData = useCallback((section, data) => {
    if (isSaving.current) return;
    
    setFormData(prevData => {
      // Special handling for patient field to ensure it's always a string
      if (section === 'patient') {
        return {
          ...prevData,
          patient: typeof data === 'string' ? data : (data?._id || data?.id || '')
        };
      }
      
      return {
        ...prevData,
        [section]: {
          ...prevData[section],
          ...data
        }
      };
    });
  }, []);

  /**
   * PURE validation (no setState)
   */
  const getStepErrors = useCallback((data, step) => {
    const errors = {};
    const d = data || {};

    switch (step) {
      case 0: {
        if (!d.patient) errors.patient = 'Patient selection is required';
        if (!d.identifyingInfo?.primaryDiagnosis) errors.primaryDiagnosis = 'Primary diagnosis is required';
        if (!d.identifyingInfo?.referringPhysician) errors.referringPhysician = 'Referring physician is required';
        if (!d.identifyingInfo?.summaryOfNeeds) errors.summaryOfNeeds = 'Summary of needs is required';
        break;
      }
      case 1: {
        const loc = d.wheelchairUse?.usageLocations;
        if (!loc?.home && !loc?.school) {
          errors.usageLocation = 'Please specify where the wheelchair is used';
        }
        break;
      }
      case 5: {
        if (!d.seatingMeasurements?.widthAcrossHips) {
          errors.hipWidth = 'Hip width measurement is required';
        }
        break;
      }
      case 6: {
        if (!d.recommendations?.framesConsidered?.length) {
          errors.framesConsidered = 'At least one frame must be considered';
        }
        break;
      }
      default:
        break;
    }

    return errors;
  }, []);

  // Memoized validity for current step (safe to use in render)
  const stepErrors = useMemo(() => getStepErrors(formData, activeStep), [formData, activeStep, getStepErrors]);
  const isStepValid = useMemo(() => Object.keys(stepErrors).length === 0, [stepErrors]);

  // Submit handler
  const handleSubmit = useCallback(async () => {
    const currentData = formDataRef.current;
    const errors = getStepErrors(currentData, activeStep);

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      setError('Please complete all required fields before saving.');
      return;
    }

    setIsLoading(true);
    setError(null);
    isSaving.current = true;
    
    try {
      const cleanedData = cleanAssessmentData(currentData);
      
      if (id) {
        await AssessmentService.updateAssessment(id, cleanedData);
        setSuccessMessage('Assessment updated successfully');
      } else {
        const response = await AssessmentService.createAssessment(cleanedData);
        setSuccessMessage('Assessment created successfully');
        setTimeout(() => {
          navigate(`/cp/assessments/${response.data?.id || response.data?._id}`);
        }, 1500);
      }
      
      setUnsavedChanges(false);
    } catch (err) {
      console.error('Error saving assessment:', err);
      setError(err?.message || 'Failed to save assessment. Please try again.');
    } finally {
      setIsLoading(false);
      isSaving.current = false;
    }
  }, [getStepErrors, activeStep, id, navigate]);

  // Exit handlers
  const handleExit = useCallback(() => {
    if (unsavedChanges) {
      setShowExitDialog(true);
    } else {
      const patientId = formData?.patient;
      navigate(patientId ? `/cp/patients/${patientId}` : '/cp/assessments');
    }
  }, [unsavedChanges, navigate, formData?.patient]);

  const confirmExit = useCallback(() => {
    setShowExitDialog(false);
    const patientId = formData?.patient;
    navigate(patientId ? `/cp/patients/${patientId}` : '/cp/assessments');
  }, [navigate, formData?.patient]);

  // Next with validation (sets errors only on click)
  const handleNextValidated = useCallback(() => {
    const currentData = formDataRef.current;
    const errors = getStepErrors(currentData, activeStep);
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      setError('Please complete the required fields to continue.');
      return;
    }
    setValidationErrors({});
    setError(null);
    handleNext();
  }, [getStepErrors, activeStep, handleNext]);

  // Cleanup
  useEffect(() => {
    return () => {
      debouncedAutoSave.cancel();
    };
  }, [debouncedAutoSave]);

  // Show loading initially
  if (isLoading && !isInitialized.current) {
    return (
      <Container maxWidth="xl" sx={{ py: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
          <CircularProgress size={40} />
          <Typography sx={{ ml: 2 }}>Loading assessment...</Typography>
        </Box>
      </Container>
    );
  }

  // Safety check for formData
  if (!formData) {
    return (
      <Container maxWidth="xl" sx={{ py: 2 }}>
        <Alert severity="error">
          Failed to initialize assessment form. Please refresh the page.
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 2 }}>
      {/* Auto-save Status */}
      {autoSaveStatus && (
        <Fab
          size="small"
          sx={{
            position: 'fixed',
            bottom: 80,
            right: 16,
            zIndex: 1000,
            bgcolor: autoSaveStatus === 'saved' ? 'success.main' : 
                     autoSaveStatus === 'saving' ? 'warning.main' : 'error.main'
          }}
        >
          {autoSaveStatus === 'saving' ? (
            <CircularProgress size={20} color="inherit" />
          ) : autoSaveStatus === 'saved' ? (
            <CheckCircleIcon />
          ) : (
            <WarningIcon />
          )}
        </Fab>
      )}

      {/* Header */}
      <Paper elevation={0} sx={{ p: 3, mb: 3, borderRadius: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Button
              onClick={handleExit}
              startIcon={<ArrowBackIcon />}
              sx={{ mr: 2, fontWeight: 600, color: theme.palette.primary.main, textTransform: 'none' }}
            >
              Back
            </Button>
            <Box>
              <Typography variant="h5" fontWeight={600}>
                {id ? 'Edit Assessment' : 'New Assessment'}
              </Typography>
              {formData.patient && (
                <Typography variant="body2" color="text.secondary">
                  Assessment in progress • Auto-saving enabled
                </Typography>
              )}
            </Box>
          </Box>
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Tooltip title={`${completionPercentage.current}% of essential fields completed`}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  {completionPercentage.current}% Complete
                </Typography>
                <Box sx={{ width: 100 }}>
                  <LinearProgress 
                    variant="determinate" 
                    value={completionPercentage.current}
                    sx={{ height: 8, borderRadius: 4 }}
                    color={completionPercentage.current >= 80 ? 'success' : completionPercentage.current >= 50 ? 'warning' : 'error'}
                  />
                </Box>
              </Box>
            </Tooltip>
            
            {completionPercentage.current >= 80 && (
              <Chip 
                icon={<AutoAwesomeIcon />} 
                label="Ready for Review" 
                color="success" 
                size="small" 
              />
            )}
          </Box>
        </Box>

        <Stepper activeStep={activeStep} alternativeLabel>
          {steps.map((label, index) => (
            <Step key={label} completed={index < activeStep}>
              <StepLabel 
                onClick={() => handleStepClick(index)}
                sx={{ 
                  cursor: 'pointer',
                  '& .MuiStepLabel-label': { fontSize: '0.875rem' }
                }}
              >
                {label}
              </StepLabel>
            </Step>
          ))}
        </Stepper>
      </Paper>

      {/* Alerts */}
      {error && (
        <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}
      
      {successMessage && (
        <Alert severity="success" sx={{ mb: 2, borderRadius: 2 }} onClose={() => setSuccessMessage('')}>
          {successMessage}
        </Alert>
      )}

      {Object.keys(validationErrors).length > 0 && (
        <Alert severity="warning" sx={{ mb: 2, borderRadius: 2 }}>
          <Typography variant="subtitle2" fontWeight={600} gutterBottom>
            Please complete the following required fields:
          </Typography>
          {Object.values(validationErrors).map((error, index) => (
            <Typography key={index} variant="body2">• {error}</Typography>
          ))}
        </Alert>
      )}

      {/* Content */}
      <Paper elevation={0} sx={{ borderRadius: 3, mb: 3 }}>
        {isInitialized.current ? (
          (() => {
            const commonProps = { formData, updateFormData, isLoading, validationErrors };
            switch (activeStep) {
              case 0: return <IdentifyingInformationSection {...commonProps} />;
              case 1: return <WheelchairUseSection {...commonProps} />;
              case 2: return <MusculoskeletalStatusSection {...commonProps} />;
              case 3: return <FunctionalSkillLevelSection {...commonProps} />;
              case 4: return <PoweredWheelchairSection {...commonProps} />;
              case 5: return <SeatingMeasurementsSection {...commonProps} />;
              case 6: return <RecommendationsSection {...commonProps} />;
              default: return null;
            }
          })()
        ) : (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <CircularProgress />
          </Box>
        )}
      </Paper>

      {/* Navigation */}
      <Paper elevation={0} sx={{ p: 2, borderRadius: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Button
            disabled={activeStep === 0}
            onClick={handleBack}
            variant="outlined"
            size="large"
          >
            Back
          </Button>
          
          <Box sx={{ display: 'flex', gap: 1 }}>
            {activeStep === steps.length - 1 ? (
              <Button
                onClick={handleSubmit}
                variant="contained"
                disabled={isLoading}
                size="large"
                startIcon={isLoading ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
              >
                {isLoading ? 'Saving...' : (id ? 'Update Assessment' : 'Save Assessment')}
              </Button>
            ) : (
              <Button
                onClick={handleNextValidated}
                variant="contained"
                size="large"
                disabled={!isStepValid}
              >
                Next
              </Button>
            )}
          </Box>
        </Box>
      </Paper>

      {/* Exit Dialog */}
      <Dialog open={showExitDialog} onClose={() => setShowExitDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Unsaved Changes</DialogTitle>
        <DialogContent>
          <Typography>
            You have unsaved changes. Are you sure you want to exit? All unsaved progress will be lost.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowExitDialog(false)}>Continue Editing</Button>
          <Button onClick={confirmExit} color="error" variant="contained">Exit Without Saving</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default AssessmentForm;