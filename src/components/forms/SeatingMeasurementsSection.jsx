// Enhanced SeatingMeasurementsSection.jsx - WITH WORKING ASYMMETRY HIGHLIGHTING

import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    FormControlLabel,
    Switch,
    Grid,
    Divider,
    FormHelperText,
    Chip,
    Alert,
    CircularProgress,
    Container,
    Button,
    Snackbar,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    DialogContentText,
    InputAdornment,
    Tooltip,
    Card,
    AlertTitle,
    Collapse
} from '@mui/material';
import {
    Straighten as MeasureIcon,
    Person as PersonIcon,
    Help as HelpIcon,
    ArrowBack as ArrowBackIcon,
    Save as SaveIcon,
    Close as CloseIcon,
    CheckCircle as CheckIcon,
    Warning as WarningIcon,
    ExpandMore as ExpandMoreIcon,
    ExpandLess as ExpandLessIcon
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';

// Services
import AssessmentService from '../../services/assessment.service';

// ========================================
// STANDARDIZED VALIDATION RULES - MATCHES BACKEND
// ========================================

const VALIDATION_RULES = {
    bilateral: {
        'behindHipsToPoplitealFossa': { min: 0, max: 30, step: 0.25, unit: 'inches' },
        'poplitealFossaToHeel': { min: 0, max: 30, step: 0.25, unit: 'inches' },
        'kneeFlexionAngle': { min: 0, max: 180, step: 1, unit: 'degrees' },
        'sittingSurfaceToAxilla': { min: 0, max: 50, step: 0.25, unit: 'inches' },
        'sittingSurfaceToShoulder': { min: 0, max: 50, step: 0.25, unit: 'inches' },
        'sittingSurfaceToLateralSupport': { min: 0, max: 50, step: 0.25, unit: 'inches' },
        'sittingSurfaceToHangingElbow': { min: 0, max: 50, step: 0.25, unit: 'inches' },
        'depthOfTrunk': { min: 0, max: 30, step: 0.25, unit: 'inches' },
        'heelToToe': { min: 0, max: 20, step: 0.25, unit: 'inches' }
    },
    unilateral: {
        'sittingSurfaceToOcciput': { min: 0, max: 50, step: 0.25, unit: 'inches' },
        'sittingSurfaceToCrownOfHead': { min: 0, max: 50, step: 0.25, unit: 'inches' },
        'widthAcrossShoulders': { min: 0, max: 30, step: 0.25, unit: 'inches' },
        'widthAcrossTrunk': { min: 0, max: 30, step: 0.25, unit: 'inches' },
        'widthAcrossHips': { min: 0, max: 30, step: 0.25, unit: 'inches' },
        'widthAcrossThighs': { min: 0, max: 30, step: 0.25, unit: 'inches' },
        'seatBeltGirth': { min: 0, max: 100, step: 0.25, unit: 'inches' },
        'headCircumference': { min: 0, max: 30, step: 0.25, unit: 'inches' },
        'neckCircumference': { min: 0, max: 30, step: 0.25, unit: 'inches' },
        'height': { min: 0, max: 100, step: 0.25, unit: 'inches' },
        'weight': { min: 0, max: 500, step: 1, unit: 'lbs' }
    }
};

const MODULE_NAME = 'measurements';

// ========================================
// ENHANCED ASYMMETRY DETECTION
// ========================================

const ASYMMETRY_THRESHOLDS = {
    // Maximum acceptable difference between left/right measurements
    'behindHipsToPoplitealFossa': 0.5, // 0.5 inches
    'poplitealFossaToHeel': 0.75, // 0.75 inches
    'kneeFlexionAngle': 5, // 5 degrees
    'sittingSurfaceToAxilla': 1.0, // 1 inch
    'sittingSurfaceToShoulder': 1.0, // 1 inch
    'sittingSurfaceToLateralSupport': 1.0, // 1 inch
    'sittingSurfaceToHangingElbow': 0.75, // 0.75 inches
    'depthOfTrunk': 0.5, // 0.5 inches
    'heelToToe': 0.25 // 0.25 inches
};

const detectAsymmetries = (measurementsData) => {
    console.log(' ASYMMETRY DETECTION: Starting analysis...', measurementsData);
    
    const asymmetries = [];
    const warnings = [];

    Object.keys(VALIDATION_RULES.bilateral).forEach(field => {
        const measurement = measurementsData[field];
        
        if (measurement && measurement.left !== null && measurement.right !== null &&
            measurement.left !== undefined && measurement.right !== undefined &&
            measurement.left !== '' && measurement.right !== '') {
            
            const leftVal = parseFloat(measurement.left);
            const rightVal = parseFloat(measurement.right);
            
            if (!isNaN(leftVal) && !isNaN(rightVal)) {
                const difference = Math.abs(leftVal - rightVal);
                const threshold = ASYMMETRY_THRESHOLDS[field] || 0.5;
                
                console.log(`📏 ${field}: L=${leftVal}, R=${rightVal}, Diff=${difference.toFixed(2)}, Threshold=${threshold}`);
                
                if (difference > threshold) {
                    const fieldLabel = field.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
                    asymmetries.push({
                        field,
                        fieldLabel,
                        leftValue: leftVal,
                        rightValue: rightVal,
                        difference: difference.toFixed(2),
                        threshold,
                        severity: difference > (threshold * 2) ? 'high' : 'medium'
                    });
                    
                    console.log(`⚠️ ASYMMETRY DETECTED: ${fieldLabel} - ${difference.toFixed(2)} difference (threshold: ${threshold})`);
                }
            }
        }
    });

    // Additional warnings for missing paired measurements
    Object.keys(VALIDATION_RULES.bilateral).forEach(field => {
        const measurement = measurementsData[field];
        
        if (measurement) {
            const hasLeft = measurement.left !== null && measurement.left !== undefined && measurement.left !== '';
            const hasRight = measurement.right !== null && measurement.right !== undefined && measurement.right !== '';
            
            if (hasLeft && !hasRight) {
                warnings.push(`${field.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}: Missing right side measurement`);
            } else if (!hasLeft && hasRight) {
                warnings.push(`${field.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}: Missing left side measurement`);
            }
        }
    });

    console.log(`🎯 ASYMMETRY DETECTION COMPLETE: Found ${asymmetries.length} asymmetries, ${warnings.length} warnings`);
    
    return { asymmetries, warnings };
};

// ========================================
// VALIDATION UTILITY FUNCTIONS
// ========================================

const getValidationRule = (fieldName, isBilateral = false) => {
    const rules = isBilateral ? VALIDATION_RULES.bilateral : VALIDATION_RULES.unilateral;
    return rules[fieldName] || { min: 0, max: 100, step: 0.25, unit: 'inches' };
};

const validateMeasurementValue = (value, fieldName, side = null) => {
    if (value === null || value === undefined || value === '') {
        return { isValid: true, cleanValue: null, errorMessage: null };
    }
    
    const numValue = parseFloat(value);
    if (isNaN(numValue)) {
        return { 
            isValid: false, 
            cleanValue: value, 
            errorMessage: `${fieldName}${side ? ` (${side})` : ''} must be a valid number` 
        };
    }
    
    const rule = getValidationRule(fieldName, !!side);
    
    if (numValue < rule.min || numValue > rule.max) {
        return { 
            isValid: false, 
            cleanValue: numValue, 
            errorMessage: `${fieldName}${side ? ` (${side})` : ''} must be between ${rule.min}-${rule.max} ${rule.unit}` 
        };
    }
    
    return { isValid: true, cleanValue: numValue, errorMessage: null };
};

// ========================================
// UTILITY FUNCTIONS
// ========================================

const deepMerge = (target, source) => {
    const result = { ...target };
    for (const key in source) {
        if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
            result[key] = deepMerge(result[key] || {}, source[key]);
        } else {
            result[key] = source[key];
        }
    }
    return result;
};

const getDefaultFormData = () => ({
    seatingMeasurements: {
        // Bilateral measurements (9 fields)
        behindHipsToPoplitealFossa: { left: null, right: null },
        poplitealFossaToHeel: { left: null, right: null },
        kneeFlexionAngle: { left: null, right: null },
        sittingSurfaceToAxilla: { left: null, right: null },
        sittingSurfaceToShoulder: { left: null, right: null },
        sittingSurfaceToLateralSupport: { left: null, right: null },
        sittingSurfaceToHangingElbow: { left: null, right: null },
        depthOfTrunk: { left: null, right: null },
        heelToToe: { left: null, right: null },
        
        // Unilateral measurements (11 fields)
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
        
        // Measurement conditions
        measurementUnit: 'inches',
        measuredWithBraces: false,
        measuredWithShoes: false,
        measuredWithJacket: false,
        
        // Notes and validation
        measurementNotes: 'Regular Assessment',
        measuredBy: '',
        measurementDate: new Date().toISOString().split('T')[0]
    }
});

// ========================================
// MAIN COMPONENT
// ========================================

const SeatingMeasurementsSection = () => {
    const { id: assessmentId } = useParams();
    const navigate = useNavigate();

    // State management
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [assessment, setAssessment] = useState(null);
    const [errors, setErrors] = useState({});
    const [asymmetryData, setAsymmetryData] = useState({ asymmetries: [], warnings: [] });
    const [showAsymmetryDetails, setShowAsymmetryDetails] = useState(false);
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: '',
        severity: 'info'
    });
    const [backDialog, setBackDialog] = useState({
        open: false,
        savingAndCompleting: false
    });

    const [formData, setFormData] = useState(getDefaultFormData());
    const [measurementCompleteness, setMeasurementCompleteness] = useState(0);

    // ========================================
    // EFFECT HOOKS
    // ========================================

    useEffect(() => {
        if (assessmentId) {
            loadAssessmentData();
        } else {
            console.log('🚀 No assessmentId provided, initializing with defaults');
            setFormData(getDefaultFormData());
        }
    }, [assessmentId]);

    // Calculate measurement completeness AND asymmetry detection
    useEffect(() => {
        console.log(' RECALCULATING METRICS: Completeness & Asymmetry Detection');
        
        const measurements = formData.seatingMeasurements;
        const totalFields = 20; // 9 bilateral + 11 unilateral = 20 total important measurement fields
        let filledFields = 0;

        // Count bilateral measurements (9 fields)
        Object.keys(VALIDATION_RULES.bilateral).forEach(field => {
            if (measurements[field]?.left && measurements[field]?.right) {
                filledFields++;
            }
        });

        // Count unilateral measurements (11 fields)
        Object.keys(VALIDATION_RULES.unilateral).forEach(field => {
            if (measurements[field] && measurements[field] !== 0) {
                filledFields++;
            }
        });

        const completeness = Math.round((filledFields / totalFields) * 100);
        setMeasurementCompleteness(completeness);
        
        // Detect asymmetries
        const asymmetryResults = detectAsymmetries(measurements);
        setAsymmetryData(asymmetryResults);
        
        console.log(`📈 METRICS UPDATE: ${completeness}% complete, ${asymmetryResults.asymmetries.length} asymmetries, ${asymmetryResults.warnings.length} warnings`);
        
    }, [formData.seatingMeasurements]);

    // ========================================
    // DATA LOADING
    // ========================================

    const loadAssessmentData = async () => {
        setLoading(true);
        try {
            console.log('📥 LOADING ASSESSMENT DATA for ID:', assessmentId);
            const response = await AssessmentService.getAssessmentById(assessmentId);
            const assessmentData = response.data || response;

            console.log(' Loaded assessment data:', assessmentData);
            setAssessment(assessmentData);

            if (assessmentData.seatingMeasurements) {
                console.log('🔀 Merging seating measurements data:', assessmentData.seatingMeasurements);
                setFormData(prev => ({
                    ...prev,
                    seatingMeasurements: deepMerge(
                        prev.seatingMeasurements,
                        assessmentData.seatingMeasurements
                    )
                }));
            } else {
                console.log('⚠️ No seating measurements data found, using defaults');
                setFormData(getDefaultFormData());
            }
        } catch (error) {
            console.error(' Error loading assessment:', error);
            showSnackbar('Failed to load assessment data', 'error');
        } finally {
            setLoading(false);
        }
    };

    // ========================================
    // INPUT HANDLING WITH ENHANCED VALIDATION
    // ========================================

    const handleInputChange = (path, value) => {
        if (!formData || typeof formData !== 'object') {
            console.warn('⚠️ FormData not initialized, skipping input change');
            return;
        }
    
        console.log(` INPUT CHANGE: ${path} = ${value}`);
        
        setFormData(prev => {
            if (!prev || typeof prev !== 'object') {
                prev = getDefaultFormData();
            }
    
            const newData = JSON.parse(JSON.stringify(prev)); // Deep clone
            const keys = path.split('.');
            let current = newData;
    
            for (let i = 0; i < keys.length - 1; i++) {
                if (!current[keys[i]]) {
                    current[keys[i]] = {};
                }
                current = current[keys[i]];
            }
    
            current[keys[keys.length - 1]] = value;
            return newData;
        });
    
        // Clear error for this field
        if (errors[path]) {
            setErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[path];
                return newErrors;
            });
        }
    
        // Auto-save after a short delay
        autoSave();
    };

    // ENHANCED handleNestedFieldChange with standardized validation
    const handleNestedFieldChange = (section, field, value) => {
        if (!formData || typeof formData !== 'object') {
            console.warn('⚠️ FormData not initialized, skipping nested field change');
            return;
        }
        
        console.log(`🔧 NESTED FIELD CHANGE: ${section}.${field} = ${value}`);
        
        // Validate the input value using standardized rules
        const validation = validateMeasurementValue(value, section, field);
        
        // Update form data with the validated value
        handleInputChange(`seatingMeasurements.${section}.${field}`, validation.cleanValue);
        
        // Update error state
        const errorKey = `seatingMeasurements.${section}.${field}`;
        setErrors(prev => {
            const newErrors = { ...prev };
            if (validation.isValid) {
                delete newErrors[errorKey];
            } else {
                newErrors[errorKey] = validation.errorMessage;
            }
            return newErrors;
        });
    };

    // ENHANCED handleFieldChange with standardized validation
    const handleFieldChange = (field, value) => {
        if (!formData || typeof formData !== 'object') {
            console.warn('⚠️ FormData not initialized, skipping field change');
            return;
        }
        
        console.log(`🎯 FIELD CHANGE: ${field} = ${value}`);
        
        // Handle non-numeric fields
        if (['measurementUnit', 'measurementNotes', 'measuredBy', 'measurementDate'].includes(field)) {
            handleInputChange(`seatingMeasurements.${field}`, value);
            return;
        }
        
        // Handle boolean fields
        if (['measuredWithBraces', 'measuredWithShoes', 'measuredWithJacket'].includes(field)) {
            handleInputChange(`seatingMeasurements.${field}`, Boolean(value));
            return;
        }
        
        // Validate numeric fields using standardized rules
        const validation = validateMeasurementValue(value, field);
        
        // Update form data with the validated value
        handleInputChange(`seatingMeasurements.${field}`, validation.cleanValue);
        
        // Update error state
        const errorKey = `seatingMeasurements.${field}`;
        setErrors(prev => {
            const newErrors = { ...prev };
            if (validation.isValid) {
                delete newErrors[errorKey];
            } else {
                newErrors[errorKey] = validation.errorMessage;
            }
            return newErrors;
        });
    };

    // ========================================
    // ENHANCED DATA CLEANING AND SAVING
    // ========================================

    // ENHANCED data cleaning function
    const cleanSeatingMeasurementsData = (measurements) => {
        if (!measurements) return {};
        
        console.log('🧹 CLEANING MEASUREMENTS DATA:', measurements);
        
        const cleaned = { ...measurements };
        
        // Clean bilateral measurements using standardized rules
        Object.keys(VALIDATION_RULES.bilateral).forEach(field => {
            if (cleaned[field]) {
                const cleanedBilateral = {};
                
                // Clean left value
                if (cleaned[field].left !== null && cleaned[field].left !== undefined && cleaned[field].left !== '') {
                    const validation = validateMeasurementValue(cleaned[field].left, field, 'left');
                    if (validation.isValid && validation.cleanValue !== null) {
                        cleanedBilateral.left = validation.cleanValue;
                    }
                }
                
                // Clean right value
                if (cleaned[field].right !== null && cleaned[field].right !== undefined && cleaned[field].right !== '') {
                    const validation = validateMeasurementValue(cleaned[field].right, field, 'right');
                    if (validation.isValid && validation.cleanValue !== null) {
                        cleanedBilateral.right = validation.cleanValue;
                    }
                }
                
                // Only keep if we have at least one valid value
                if (Object.keys(cleanedBilateral).length > 0) {
                    cleaned[field] = cleanedBilateral;
                } else {
                    delete cleaned[field];
                }
            }
        });
        
        // Clean unilateral measurements using standardized rules
        Object.keys(VALIDATION_RULES.unilateral).forEach(field => {
            if (cleaned[field] !== null && cleaned[field] !== undefined && cleaned[field] !== '') {
                const validation = validateMeasurementValue(cleaned[field], field);
                if (validation.isValid && validation.cleanValue !== null) {
                    cleaned[field] = validation.cleanValue;
                } else {
                    delete cleaned[field];
                }
            } else {
                delete cleaned[field];
            }
        });
        
        // Clean string fields
        ['measurementNotes', 'measuredBy'].forEach(field => {
            if (cleaned[field] && typeof cleaned[field] === 'string') {
                cleaned[field] = cleaned[field].trim();
                if (cleaned[field] === '') {
                    delete cleaned[field];
                }
            }
        });
        
        // Ensure measurement unit is valid
        if (!cleaned.measurementUnit || !['inches', 'cm'].includes(cleaned.measurementUnit)) {
            cleaned.measurementUnit = 'inches';
        }
        
        // Ensure boolean fields are proper booleans
        cleaned.measuredWithBraces = Boolean(cleaned.measuredWithBraces);
        cleaned.measuredWithShoes = Boolean(cleaned.measuredWithShoes);
        cleaned.measuredWithJacket = Boolean(cleaned.measuredWithJacket);
        
        console.log('✨ CLEANED MEASUREMENTS DATA:', cleaned);
        
        return cleaned;
    };

    // Auto-save functionality with debouncing
    const autoSaveTimeout = React.useRef(null);
    const autoSave = () => {
        if (!formData || typeof formData !== 'object' || !assessmentId) {
            console.log('⏸️ Skipping auto-save: formData not ready or no assessmentId');
            return;
        }

        if (autoSaveTimeout.current) {
            clearTimeout(autoSaveTimeout.current);
        }
        autoSaveTimeout.current = setTimeout(() => {
            console.log('🔄 AUTO-SAVE TRIGGERED');
            handleSave(false, false); // false = silent save, false = don't check module completion
        }, 2000); // 2 second delay
    };

    // ENHANCED save function - NOW ALLOWS SAVING WITH WARNINGS
    const handleSave = async (showSuccessMessage = true, checkCompletion = true) => {
        setSaving(true);
        console.log(`SAVE INITIATED: showMessage=${showSuccessMessage}, checkCompletion=${checkCompletion}`);
        
        try {
            if (!formData || typeof formData !== 'object') {
                console.warn('⚠️ FormData not properly initialized for saving');
                setFormData(getDefaultFormData());
                return;
            }

            // 🚨 CHANGED: NO LONGER BLOCK SAVING ON VALIDATION ERRORS
            const hasErrors = Object.keys(errors).length > 0;
            if (hasErrors) {
                console.warn(`⚠️ SAVING WITH ${Object.keys(errors).length} VALIDATION ERRORS (allowing save):`, errors);
                if (showSuccessMessage) {
                    showSnackbar('Saved with validation warnings - please review highlighted fields', 'warning');
                }
            }

            // Clean the data before sending - remove any invalid values
            const cleanedData = {
                ...formData,
                seatingMeasurements: cleanSeatingMeasurementsData(formData.seatingMeasurements)
            };

            console.log('📤 SENDING CLEANED DATA TO SERVER:', cleanedData.seatingMeasurements);
            
            const response = await AssessmentService.updateAssessment(assessmentId, cleanedData);
            
            console.log(' SAVE RESPONSE:', response);
            
            if (response.data) {
                setAssessment(response.data);
            }

            if (showSuccessMessage && !hasErrors) {
                showSnackbar('Seating measurements assessment saved successfully!', 'success');
            }

            if (checkCompletion) {
                await checkAndMarkModuleComplete();
            }

        } catch (error) {
            console.error(' ERROR SAVING SEATING MEASUREMENTS:', error);
            
            let errorMessage = 'Failed to save seating measurements data';
            if (error.response?.data?.message) {
                errorMessage = error.response.data.message;
            } else if (error.response?.data?.errors) {
                // Handle validation errors array from backend
                errorMessage = error.response.data.errors.join(', ');
            } else if (error.message) {
                errorMessage = error.message;
            }
            
            showSnackbar(errorMessage, 'error');
        } finally {
            setSaving(false);
        }
    };

    // FIXED module completion function - now uses 'measurements'
    const checkAndMarkModuleComplete = async () => {
        try {
            if (!formData || !formData.seatingMeasurements) {
                console.log('📋 Form data not available for completion check');
                return;
            }

            const measurementsData = formData.seatingMeasurements;
            let isComplete = false;

            // Consider complete if at least basic measurements are filled
            if (
                measurementsData.widthAcrossHips ||
                measurementsData.height ||
                measurementsData.weight ||
                (measurementsData.behindHipsToPoplitealFossa?.left && measurementsData.behindHipsToPoplitealFossa?.right) ||
                measurementCompleteness >= 30 // Or if 30% of measurements are complete
            ) {
                isComplete = true;
            }

            console.log('🎯 MODULE COMPLETION CHECK:', { isComplete, completeness: measurementCompleteness });

            if (isComplete) {
                console.log(' Marking seating measurements module as complete...');
                
                try {
                    await AssessmentService.markModuleComplete(assessmentId, MODULE_NAME);
                    console.log('🏆 Module marked as complete');
                    showSnackbar('Seating measurements module completed!', 'success');
                } catch (moduleError) {
                    console.warn('⚠️ Failed to explicitly mark module complete, but it may be auto-marked by backend:', moduleError);
                }
            }
        } catch (error) {
            console.error(' Error checking module completion:', error);
        }
    };

    // ========================================
    // UI HELPER FUNCTIONS
    // ========================================

    const showSnackbar = (message, severity = 'info') => {
        console.log(`📢 SNACKBAR: ${severity.toUpperCase()} - ${message}`);
        setSnackbar({ open: true, message, severity });
    };

    const hideSnackbar = () => {
        setSnackbar(prev => ({ ...prev, open: false }));
    };

    const handleBack = () => {
        console.log('🔙 Back button clicked');
        setBackDialog({ open: true, savingAndCompleting: false });
    };

    const handleBackDialogClose = () => {
        console.log(' Dialog close requested');
        setBackDialog({ open: false, savingAndCompleting: false });
    };

    const handleBackWithoutSaving = () => {
        console.log('⚡ Going back without saving');
        setBackDialog({ open: false, savingAndCompleting: false });
        navigate(`/cp/assessments/${assessmentId}`);
    };

    const handleSaveProgressAndComplete = async () => {
        console.log('💾 Save and complete requested');
        setBackDialog(prev => ({ ...prev, savingAndCompleting: true }));
        try {
            await handleSave(true, true);
            navigate(`/cp/assessments/${assessmentId}`);
        } catch (error) {
            console.error(' Error saving progress:', error);
        } finally {
            setBackDialog({ open: false, savingAndCompleting: false });
        }
    };

    // ========================================
    // FIXED HELPER FUNCTIONS FOR FIELD STYLING
    // ========================================

    const getFieldStyling = (fieldName, side = null) => {
        console.log(`🎨 Getting field styling for: ${fieldName}${side ? `.${side}` : ''}`);
        
        const errorKey = side ? `seatingMeasurements.${fieldName}.${side}` : `seatingMeasurements.${fieldName}`;
        const hasError = !!errors[errorKey];
        
        // Check if this field has asymmetry issues
        const hasAsymmetry = asymmetryData.asymmetries.some(asym => asym.field === fieldName);
        
        console.log(`🎨 Field styling: ${fieldName}${side ? `.${side}` : ''} - hasError: ${hasError}, hasAsymmetry: ${hasAsymmetry}`);
        
        if (hasAsymmetry) {
            console.log(`⚠️ ASYMMETRY HIGHLIGHTING APPLIED TO: ${fieldName}${side ? `.${side}` : ''}`);
        }
        
        return {
            hasError,
            hasAsymmetry,
            sx: {
                '& .MuiOutlinedInput-root': {
                    // Error styling takes precedence
                    ...(hasError && {
                        '& fieldset': {
                            borderColor: 'error.main',
                            borderWidth: '2px',
                            borderStyle: 'solid'
                        },
                        '&:hover fieldset': {
                            borderColor: 'error.main',
                        },
                        '&.Mui-focused fieldset': {
                            borderColor: 'error.main',
                        }
                    }),
                    // Asymmetry styling when no error
                    ...(hasAsymmetry && !hasError && {
                        '& fieldset': {
                            borderColor: 'warning.main',
                            borderWidth: '2px',
                            borderStyle: 'dashed',
                            backgroundColor: 'warning.50'
                        },
                        '&:hover fieldset': {
                            borderColor: 'warning.dark',
                            backgroundColor: 'warning.100'
                        },
                        '&.Mui-focused fieldset': {
                            borderColor: 'warning.dark',
                            backgroundColor: 'warning.100'
                        }
                    })
                },
                // Add background color for asymmetry
                ...(hasAsymmetry && !hasError && {
                    backgroundColor: 'warning.50',
                    borderRadius: 1
                })
            }
        };
    };

    // ========================================
    // DATA HELPERS
    // ========================================

    const measurementsData = React.useMemo(() => {
        if (!formData || typeof formData !== 'object') {
            return getDefaultFormData().seatingMeasurements;
        }
        return formData.seatingMeasurements || getDefaultFormData().seatingMeasurements;
    }, [formData]);

    // ENHANCED bilateral measurements with correct validation rules
    const bilateralMeasurements = Object.keys(VALIDATION_RULES.bilateral).map(key => ({
        key,
        label: key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()),
        description: getBilateralDescription(key),
        ...getValidationRule(key, true)
    }));

    // ENHANCED unilateral measurements with correct validation rules
    const unilateralMeasurements = Object.keys(VALIDATION_RULES.unilateral).map(key => ({
        key,
        label: key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()),
        description: getUnilateralDescription(key),
        ...getValidationRule(key, false)
    }));

    function getBilateralDescription(key) {
        const descriptions = {
            'behindHipsToPoplitealFossa': 'For seat depth - subtract 0.5" to 1.0"',
            'poplitealFossaToHeel': 'For footrest height adjustment',
            'kneeFlexionAngle': 'In degrees (°)',
            'sittingSurfaceToAxilla': 'For back height determination',
            'sittingSurfaceToShoulder': 'For lateral support positioning',
            'sittingSurfaceToLateralSupport': 'For lateral trunk support height',
            'sittingSurfaceToHangingElbow': 'For armrest height',
            'depthOfTrunk': 'For lateral support depth',
            'heelToToe': 'For footplate size'
        };
        return descriptions[key] || 'Bilateral measurement';
    }

    function getUnilateralDescription(key) {
        const descriptions = {
            'sittingSurfaceToOcciput': 'For headrest positioning',
            'sittingSurfaceToCrownOfHead': 'For maximum back height',
            'widthAcrossShoulders': 'For back width sizing',
            'widthAcrossTrunk': 'For lateral support spacing',
            'widthAcrossHips': 'For seat width determination',
            'widthAcrossThighs': 'For lateral thigh support spacing',
            'seatBeltGirth': 'For positioning belt sizing',
            'headCircumference': 'For headrest sizing',
            'neckCircumference': 'For cervical support',
            'height': 'Overall body height',
            'weight': 'Body weight for wheelchair capacity'
        };
        return descriptions[key] || 'Single measurement';
    }

    // ========================================
    // RENDER GUARDS
    // ========================================

    if (loading) {
        return (
            <Container maxWidth="lg" sx={{ py: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '200px' }}>
                    <CircularProgress />
                    <Typography sx={{ ml: 2 }}>Loading seating measurements assessment...</Typography>
                </Box>
            </Container>
        );
    }

    if (!assessmentId) {
        return (
            <Container maxWidth="lg" sx={{ py: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '200px' }}>
                    <Alert severity="error">
                        Assessment ID is required but not provided.
                    </Alert>
                </Box>
            </Container>
        );
    }

    // ========================================
    // RENDER COMPONENT
    // ========================================

    return (
        <Container maxWidth="lg" sx={{ py: 2 }}>
            {/* Header */}
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <IconButton
                        onClick={handleBack}
                        sx={{
                            mr: 2,
                            border: '1px solid',
                            borderColor: 'grey.300',
                            '&:hover': {
                                bgcolor: 'grey.50'
                            }
                        }}
                    >
                        <ArrowBackIcon />
                    </IconButton>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <MeasureIcon sx={{ fontSize: 28, color: 'primary.main', mr: 1.5 }} />
                        <Box>
                            <Typography variant="h5" fontWeight={600} color="text.primary">
                                Seating Measurements Assessment
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Comprehensive body measurements for wheelchair seating
                            </Typography>
                        </Box>
                    </Box>
                </Box>

                <Button
                    variant="contained"
                    onClick={() => handleSave(true, true)}
                    disabled={saving}
                    startIcon={saving ? <CircularProgress size={16} /> : <SaveIcon />}
                    sx={{
                        bgcolor: 'text.primary',
                        color: 'white',
                        textTransform: 'none',
                        fontWeight: 600,
                        borderRadius: 2,
                        px: 2,
                        '&:hover': {
                            bgcolor: 'text.secondary'
                        },
                        '&:disabled': {
                            bgcolor: 'grey.300'
                        }
                    }}
                >
                    {saving ? 'Saving...' : 'Save Progress'}
                </Button>
            </Box>

            {/* 🚨 PROMINENT ASYMMETRY WARNING ALERT */}
            {(asymmetryData.asymmetries.length > 0 || asymmetryData.warnings.length > 0) && (
                <Alert 
                    severity="warning" 
                    sx={{ 
                        mb: 3, 
                        borderRadius: 2,
                        border: '2px solid',
                        borderColor: 'warning.main',
                        bgcolor: 'warning.50'
                    }}
                    action={
                        <IconButton
                            color="inherit"
                            size="small"
                            onClick={() => setShowAsymmetryDetails(!showAsymmetryDetails)}
                        >
                            {showAsymmetryDetails ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                        </IconButton>
                    }
                >
                    <AlertTitle sx={{ fontWeight: 700, display: 'flex', alignItems: 'center' }}>
                        <WarningIcon sx={{ mr: 1 }} />
                        Measurement Asymmetries Detected ({asymmetryData.asymmetries.length} issues)
                    </AlertTitle>
                    <Typography variant="body2" fontWeight={600}>
                        Significant differences found between left and right measurements. Review highlighted fields below.
                    </Typography>
                    
                    <Collapse in={showAsymmetryDetails}>
                        <Box sx={{ mt: 2, p: 2, bgcolor: 'warning.100', borderRadius: 1 }}>
                            {asymmetryData.asymmetries.map((asym, index) => (
                                <Typography key={index} variant="body2" sx={{ mb: 1 }}>
                                    • <strong>{asym.fieldLabel}</strong>: L={asym.leftValue}" vs R={asym.rightValue}" 
                                    (diff: {asym.difference}", threshold: {asym.threshold}")
                                    {asym.severity === 'high' && <Chip size="small" label="HIGH" color="error" sx={{ ml: 1 }} />}
                                </Typography>
                            ))}
                            {asymmetryData.warnings.map((warning, index) => (
                                <Typography key={index} variant="body2" sx={{ mb: 1, color: 'warning.dark' }}>
                                    • {warning}
                                </Typography>
                            ))}
                        </Box>
                    </Collapse>
                </Alert>
            )}

            {/* Measurement Instructions */}
            <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
                <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                    Important Measurement Instructions:
                </Typography>
                <Typography variant="body2" component="div">
                    • Child must be wearing braces, shoes, body jacket, etc., during ALL measurements<br/>
                    • Measurements should be taken with patient in optimal sitting position<br/>
                    • Measure each side individually - do not assume symmetry<br/>
                    • Record measurements to nearest 0.25 inch or 0.5 cm
                </Typography>
            </Alert>

            {/* Progress and Configuration */}
            <Card sx={{ bgcolor: 'primary.50', p: 2, borderRadius: 2, mb: 3 }}>
                <Grid container spacing={3} alignItems="center">
                    <Grid item xs={12} md={3}>
                        <Typography variant="body2" fontWeight={600} gutterBottom>
                            Measurement Progress:
                        </Typography>
                        <Chip
                            label={`${measurementCompleteness}% Complete`}
                            color={measurementCompleteness >= 80 ? 'success' : measurementCompleteness >= 50 ? 'warning' : 'error'}
                            variant="filled"
                        />
                        {asymmetryData.asymmetries.length > 0 && (
                            <Chip
                                label={`${asymmetryData.asymmetries.length} Asymmetries`}
                                color="warning"
                                variant="outlined"
                                size="small"
                                sx={{ ml: 1 }}
                            />
                        )}
                    </Grid>
                    <Grid item xs={12} md={3}>
                        <FormControl size="small" fullWidth>
                            <InputLabel>Measurement Unit</InputLabel>
                            <Select
                                value={measurementsData.measurementUnit || 'inches'}
                                onChange={(e) => handleFieldChange('measurementUnit', e.target.value)}
                                label="Measurement Unit"
                            >
                                <MenuItem value="inches">Inches</MenuItem>
                                <MenuItem value="cm">Centimeters</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <Typography variant="body2" fontWeight={600} gutterBottom>
                            Measurement Conditions:
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                            <FormControlLabel
                                control={
                                    <Switch
                                        checked={measurementsData.measuredWithBraces || false}
                                        onChange={(e) => handleFieldChange('measuredWithBraces', e.target.checked)}
                                        size="small"
                                    />
                                }
                                label="Braces"
                            />
                            <FormControlLabel
                                control={
                                    <Switch
                                        checked={measurementsData.measuredWithShoes || false}
                                        onChange={(e) => handleFieldChange('measuredWithShoes', e.target.checked)}
                                        size="small"
                                    />
                                }
                                label="Shoes"
                            />
                            <FormControlLabel
                                control={
                                    <Switch
                                        checked={measurementsData.measuredWithJacket || false}
                                        onChange={(e) => handleFieldChange('measuredWithJacket', e.target.checked)}
                                        size="small"
                                    />
                                }
                                label="Body Jacket"
                            />
                        </Box>
                    </Grid>
                </Grid>
            </Card>

            {/* Bilateral Measurements Section - FIXED HIGHLIGHTING */}
            <Card sx={{ mb: 4, p: 2 }}>
                <Typography variant="h6" fontWeight={600} sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                    <PersonIcon sx={{ mr: 1, color: 'primary.main' }} />
                    Bilateral Measurements (Left & Right)
                </Typography>
                
                <Grid container spacing={3}>
                    {bilateralMeasurements.map((measurement) => {
                        const leftStyling = getFieldStyling(measurement.key, 'left');
                        const rightStyling = getFieldStyling(measurement.key, 'right');
                        const hasAsymmetry = asymmetryData.asymmetries.some(asym => asym.field === measurement.key);
                        
                        return (
                            <Grid item xs={12} md={6} key={measurement.key} >
                                <Box sx={{ 
                                    border: '2px solid', 
                                    borderColor: hasAsymmetry ? 'warning.main' : 'grey.200', 
                                    borderRadius: 2, 
                                    p: 2, 
                                    width:'100%',
                                    bgcolor: hasAsymmetry ? 'warning.50' : 'white',
                                    ...(hasAsymmetry && {
                                        boxShadow: '0 2px 8px rgba(255, 152, 0, 0.2)'
                                    })
                                }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                        <Typography variant="body2" fontWeight={600}>
                                            {measurement.label}
                                        </Typography>
                                        <Tooltip title={measurement.description}>
                                            <IconButton size="small">
                                                <HelpIcon fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                        {hasAsymmetry && (
                                            <Chip 
                                                icon={<WarningIcon />}
                                                label="ASYMMETRY" 
                                                color="warning" 
                                                size="small"
                                                sx={{ ml: 'auto', fontWeight: 'bold' }} 
                                            />
                                        )}
                                        {!hasAsymmetry && measurementsData[measurement.key]?.left && measurementsData[measurement.key]?.right && (
                                            <CheckIcon sx={{ color: 'success.main', ml: 'auto', fontSize: 16 }} />
                                        )}
                                    </Box>
                                    <Typography variant="caption" color="text.secondary" gutterBottom display="block">
                                        {measurement.description}
                                    </Typography>
                                    <Grid container spacing={1} sx={{ mt: 0.5 }}>
                                        <Grid item xs={6}>
                                            <TextField
                                                size="small"
                                                type="number"
                                                label="Left"
                                                value={measurementsData[measurement.key]?.left || ''}
                                                onChange={(e) => handleNestedFieldChange(measurement.key, 'left', e.target.value)}
                                                inputProps={{ 
                                                    step: measurement.step,
                                                    min: measurement.min,
                                                    max: measurement.max
                                                }}
                                                InputProps={{
                                                    endAdornment: <InputAdornment position="end">{measurement.unit}</InputAdornment>
                                                }}
                                                error={leftStyling.hasError}
                                                helperText={leftStyling.hasError ? errors[`seatingMeasurements.${measurement.key}.left`] : 
                                                           hasAsymmetry ? 'Check asymmetry' : ''}
                                                fullWidth
                                                sx={{
                                                    ...leftStyling.sx,
                                                    ...(hasAsymmetry && !leftStyling.hasError && {
                                                        '& .MuiOutlinedInput-root': {
                                                            backgroundColor: 'warning.50',
                                                            '& fieldset': {
                                                                borderColor: 'warning.main',
                                                                borderWidth: '2px',
                                                                borderStyle: 'dashed'
                                                            }
                                                        }
                                                    })
                                                }}
                                            />
                                        </Grid>
                                        <Grid item xs={6}>
                                            <TextField
                                                size="small"
                                                type="number"
                                                label="Right"
                                                value={measurementsData[measurement.key]?.right || ''}
                                                onChange={(e) => handleNestedFieldChange(measurement.key, 'right', e.target.value)}
                                                inputProps={{ 
                                                    step: measurement.step,
                                                    min: measurement.min,
                                                    max: measurement.max
                                                                                                   }}
                                                InputProps={{
                                                    endAdornment: <InputAdornment position="end">{measurement.unit}</InputAdornment>
                                                }}
                                                error={rightStyling.hasError}
                                                helperText={rightStyling.hasError ? errors[`seatingMeasurements.${measurement.key}.right`] : 
                                                           hasAsymmetry ? 'Check asymmetry' : ''}
                                                fullWidth
                                                sx={{
                                                    ...rightStyling.sx,
                                                    ...(hasAsymmetry && !rightStyling.hasError && {
                                                        '& .MuiOutlinedInput-root': {
                                                            backgroundColor: 'warning.50',
                                                            '& fieldset': {
                                                                borderColor: 'warning.main',
                                                                borderWidth: '2px',
                                                                borderStyle: 'dashed'
                                                            }
                                                        }
                                                    })
                                                }}
                                            />
                                        </Grid>
                                    </Grid>
                                </Box>
                            </Grid>
                        );
                    })}
                </Grid>
            </Card>

            <Divider sx={{ my: 4 }} />

            {/* Unilateral Measurements Section */}
            <Card sx={{ mb: 4, p: 2 }}>
                <Typography variant="h6" fontWeight={600} sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                    <MeasureIcon sx={{ mr: 1, color: 'primary.main' }} />
                    Single Measurements
                </Typography>
                
                <Grid container spacing={3}>
                    {unilateralMeasurements.map((measurement) => {
                        const styling = getFieldStyling(measurement.key);
                        
                        return (
                            <Grid item xs={12} md={4} lg={3} key={measurement.key}>
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
                                    <Typography variant="body2" fontWeight={500}>
                                        {measurement.label}
                                    </Typography>
                                    <Tooltip title={measurement.description}>
                                        <IconButton size="small">
                                            <HelpIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                </Box>
                                <TextField
                                    fullWidth
                                    size="small"
                                    type="number"
                                    value={measurementsData[measurement.key] || ''}
                                    onChange={(e) => handleFieldChange(measurement.key, e.target.value)}
                                    placeholder={`Enter ${measurement.label.toLowerCase()}`}
                                    inputProps={{ 
                                        step: measurement.step,
                                        min: measurement.min,
                                        max: measurement.max
                                    }}
                                    InputProps={{
                                        endAdornment: <InputAdornment position="end">{measurement.unit}</InputAdornment>
                                    }}
                                    error={styling.hasError}
                                    helperText={styling.hasError ? errors[`seatingMeasurements.${measurement.key}`] : ''}
                                    sx={styling.sx}
                                />
                            </Grid>
                        );
                    })}
                </Grid>
            </Card>

            <Divider sx={{ my: 4 }} />

            {/* Calculated Recommendations */}
            <Card sx={{ mb: 4, p: 2 }}>
                <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
                    Calculated Seat Dimensions
                </Typography>
                
                <Box sx={{ bgcolor: 'background.default', p: 2, borderRadius: 1, border: '1px solid', borderColor: 'grey.200' }}>
                    <Grid container spacing={3}>
                        <Grid item xs={12} md={4}>
                            <Typography variant="body2">
                                <strong>Recommended Seat Width:</strong>{' '}
                                {measurementsData.widthAcrossHips ? 
                                    `${(measurementsData.widthAcrossHips + 1.5).toFixed(1)} ${measurementsData.measurementUnit}` : 
                                    'Measure hip width first'
                                }
                            </Typography>
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <Typography variant="body2">
                                <strong>Recommended Seat Depth:</strong>{' '}
                                {measurementsData.behindHipsToPoplitealFossa?.left ? 
                                    `${(measurementsData.behindHipsToPoplitealFossa.left - 0.75).toFixed(1)} ${measurementsData.measurementUnit}` : 
                                    'Measure thigh length first'
                                }
                            </Typography>
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <Typography variant="body2">
                                <strong>Recommended Back Height:</strong>{' '}
                                {measurementsData.sittingSurfaceToShoulder?.left ? 
                                    `${measurementsData.sittingSurfaceToShoulder.left.toFixed(1)} ${measurementsData.measurementUnit}` : 
                                    'Measure to shoulder first'
                                }
                            </Typography>
                        </Grid>
                    </Grid>
                </Box>
            </Card>

            {/* Documentation */}
            <Card sx={{ mb: 4, p: 2 }}>
                <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
                    Documentation & Notes
                </Typography>
                
                <Grid container spacing={3}>
                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            size="small"
                            label="Measured By"
                            value={measurementsData.measuredBy || ''}
                            onChange={(e) => handleFieldChange('measuredBy', e.target.value)}
                            placeholder="Name of person taking measurements"
                        />
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            size="small"
                            type="date"
                            label="Measurement Date"
                            value={measurementsData.measurementDate || ''}
                            onChange={(e) => handleFieldChange('measurementDate', e.target.value)}
                            InputLabelProps={{ shrink: true }}
                        />
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                            {measurementCompleteness >= 80 ? 
                                'Measurements sufficient for wheelchair specification.' : 
                                'Additional measurements needed for complete specification.'
                            }
                        </Typography>
                    </Grid>
                    <Grid item xs={12}>
                        <TextField
                            fullWidth
                            multiline
                            rows={4}
                            label="Special Considerations & Notes"
                            value={measurementsData.measurementNotes || ''}
                            onChange={(e) => handleFieldChange('measurementNotes', e.target.value)}
                            placeholder="Document any special considerations, asymmetries, growth allowances, equipment worn during measurement, etc."
                        />
                    </Grid>
                </Grid>
            </Card>

            {/* Back Confirmation Dialog */}
            <Dialog
                open={backDialog.open}
                onClose={handleBackDialogClose}
                aria-labelledby="back-dialog-title"
                aria-describedby="back-dialog-description"
            >
                <DialogTitle id="back-dialog-title">
                    Save Progress Before Leaving?
                </DialogTitle>
                <DialogContent>
                    <DialogContentText id="back-dialog-description">
                        You have unsaved changes in this seating measurements assessment. Would you like to save your progress and mark this module as complete before going back to the assessment dashboard?
                    </DialogContentText>
                </DialogContent>
                <DialogActions sx={{ p: 2, gap: 1 }}>
                    <Button 
                        onClick={handleBackWithoutSaving} 
                        color="inherit"
                        variant="outlined"
                    >
                        Go Back Without Saving
                    </Button>
                    <Button 
                        onClick={handleSaveProgressAndComplete}
                        variant="contained"
                        disabled={backDialog.savingAndCompleting}
                        startIcon={backDialog.savingAndCompleting ? <CircularProgress size={16} /> : <SaveIcon />}
                        sx={{
                            bgcolor: 'primary.main',
                            '&:disabled': {
                                bgcolor: 'grey.300'
                            }
                        }}
                    >
                        {backDialog.savingAndCompleting ? 'Saving...' : 'Save Progress & Complete'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Snackbar for notifications */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={hideSnackbar}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
            >
                <Alert
                    onClose={hideSnackbar}
                    severity={snackbar.severity}
                    variant="filled"
                    sx={{ width: '100%' }}
                    action={
                        <IconButton
                            size="small"
                            aria-label="close"
                            color="inherit"
                            onClick={hideSnackbar}
                        >
                            <CloseIcon fontSize="small" />
                        </IconButton>
                    }
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Container>
    );
};

export default SeatingMeasurementsSection;