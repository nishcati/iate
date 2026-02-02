// src/Pages/assistive/forms/measurements/SeatingMeasurementsForm.jsx
import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    TextField,
    Grid,
    Paper,
    Alert,
    Button,
    FormControlLabel,
    Checkbox,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Chip,
    CircularProgress,
    Card,
    CardContent,
    AlertTitle
} from '@mui/material';
import {
    Straighten as MeasureIcon,
    Warning as WarningIcon,
    Save as SaveIcon,
    Info as InfoIcon,
    Error as ErrorIcon
} from '@mui/icons-material';

const SeatingMeasurementsForm = ({ 
    formData, 
    handleInputChange, 
    safeGet,
    onSaveProgress,
    isSaving = false,
    showSuccessMessage,
    showErrorMessage
}) => {
    const [validationErrors, setValidationErrors] = useState({});
    const [hasChanges, setHasChanges] = useState(false);
    
    const measurements = safeGet(formData, 'seatingMeasurements', {});

    // Bilateral fields that need asymmetry checking
    const bilateralFields = [
        { key: 'behindHipsToPoplitealFossa', label: 'Behind Hips to Popliteal Fossa' },
        { key: 'poplitealFossaToHeel', label: 'Popliteal Fossa to Heel' },
        { key: 'kneeFlexionAngle', label: 'Knee Flexion Angle' },
        { key: 'sittingSurfaceToAxilla', label: 'Sitting Surface to Axilla' },
        { key: 'sittingSurfaceToShoulder', label: 'Sitting Surface to Shoulder' },
        { key: 'sittingSurfaceToLateralSupport', label: 'Sitting Surface to Lateral Support' },
        { key: 'sittingSurfaceToHangingElbow', label: 'Sitting Surface to Hanging Elbow' },
        { key: 'depthOfTrunk', label: 'Depth of Trunk' },
        { key: 'heelToToe', label: 'Heel to Toe' }
    ];

    // Validate bilateral measurements for asymmetry - FIXED VERSION
    const validateAsymmetry = (fieldKey, leftValue, rightValue) => {
        console.log(` Checking asymmetry for ${fieldKey}:`, { left: leftValue, right: rightValue });
        
        if (!leftValue || !rightValue || leftValue === '' || rightValue === '') {
            console.log(`⚪ ${fieldKey}: One side missing, no asymmetry check`);
            return null; // No validation if one side is missing
        }

        const left = Number(leftValue);
        const right = Number(rightValue);
        
        if (isNaN(left) || isNaN(right)) {
            console.log(`⚪ ${fieldKey}: Invalid numbers`);
            return null;
        }

        if (left === 0 && right === 0) {
            console.log(`⚪ ${fieldKey}: Both values are zero`);
            return null; // No asymmetry check for zero values
        }

        const difference = Math.abs(left - right);
        const average = (left + right) / 2;
        
        if (average === 0) {
            console.log(`⚪ ${fieldKey}: Average is zero`);
            return null; // Avoid division by zero
        }
        
        const percentDifference = (difference / average) * 100;
        console.log(` ${fieldKey}: ${percentDifference.toFixed(1)}% difference`);

        if (percentDifference > 30) {
            const error = {
                type: 'asymmetry',
                message: `${percentDifference.toFixed(1)}% asymmetry detected. Please verify measurements.`,
                severity: 'warning',
                percentDifference: percentDifference.toFixed(1)
            };
            console.log(`⚠️ ${fieldKey}: Asymmetry warning created:`, error);
            return error;
        }

        console.log(` ${fieldKey}: Asymmetry check passed`);
        return null;
    };

    // Validate all measurements - FIXED VERSION
    const validateMeasurements = () => {
        console.log(' Starting validation of all measurements...');
        const errors = {};

        bilateralFields.forEach(field => {
            const fieldData = measurements[field.key];
            console.log(`Checking field ${field.key}:`, fieldData);
            
            if (fieldData && typeof fieldData === 'object') {
                const asymmetryError = validateAsymmetry(field.key, fieldData.left, fieldData.right);
                if (asymmetryError) {
                    errors[field.key] = asymmetryError;
                    console.log(` Added asymmetry error for ${field.key}:`, asymmetryError);
                }
            }
        });

        console.log('Validation complete. Total errors:', Object.keys(errors).length);
        console.log('All errors:', errors);
        setValidationErrors(errors);
        
        // Only block save for actual ERRORS, not warnings
        const blockingErrors = Object.keys(errors).filter(key => errors[key].severity === 'error');
        console.log('Blocking errors:', blockingErrors.length);
        
        return blockingErrors.length === 0; // Allow save with warnings
    };

    // Handle input changes with validation - FIXED
    const handleMeasurementChange = (field, value) => {
        console.log(` Measurement changed: ${field} = ${value}`);
        handleInputChange(`seatingMeasurements.${field}`, value);
        setHasChanges(true);
        
        // Validate immediately for better UX
        setTimeout(() => {
            console.log('⏱️ Running delayed validation...');
            validateMeasurements();
        }, 300);
    };

    // Handle bilateral field changes - FIXED
    const handleBilateralChange = (fieldKey, side, value) => {
        console.log(` Bilateral change: ${fieldKey}.${side} = ${value}`);
        const currentField = measurements[fieldKey] || {};
        const updatedField = { ...currentField, [side]: value };
        handleMeasurementChange(fieldKey, updatedField);
    };

    // Save progress handler - FIXED TO ALWAYS ALLOW SAVING
    const handleSaveProgress = async () => {
        console.log('Save progress clicked');
        console.log('Current validation errors:', validationErrors);
        console.log('Has changes:', hasChanges);
        
        // Always allow saving - warnings don't block
        try {
            console.log('📤 Calling onSaveProgress...');
            await onSaveProgress();
            setHasChanges(false);
            console.log(' Save successful');
            
            if (showSuccessMessage) {
                showSuccessMessage('Seating measurements saved successfully!');
            }
        } catch (error) {
            console.error(' Save failed:', error);
            if (showErrorMessage) {
                showErrorMessage('Failed to save measurements: ' + error.message);
            }
        }
    };

    // Run initial validation
    useEffect(() => {
        console.log('🚀 Component mounted, running initial validation');
        validateMeasurements();
    }, []);

    // Check validation status
    const hasValidationErrors = Object.keys(validationErrors).length > 0;
    const warningCount = Object.keys(validationErrors).length;

    console.log('🎯 Render state:', {
        hasValidationErrors,
        warningCount,
        hasChanges,
        isSaving,
        validationErrors
    });

    return (
        <Box sx={{ p: 3, maxWidth: 1200, mx: 'auto' }}>
            {/* Debug Info */}
            <Alert severity="info" sx={{ mb: 2 }}>
                <Typography variant="body2">
                    <strong>Debug Info:</strong> Warnings: {warningCount}, Changes: {hasChanges ? 'Yes' : 'No'}, Saving: {isSaving ? 'Yes' : 'No'}
                </Typography>
            </Alert>

            {/* Header */}
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <MeasureIcon sx={{ fontSize: 32, color: 'primary.main', mr: 2 }} />
                    <Box>
                        <Typography variant="h5" fontWeight={600} color="text.primary">
                            Seating Measurements
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Record bilateral measurements for wheelchair fitting assessment
                        </Typography>
                    </Box>
                </Box>
                
                {/* Save Progress Button - ALWAYS ENABLED WHEN CHANGES EXIST */}
                <Button
                    variant="contained"
                    size="large"
                    startIcon={isSaving ? <CircularProgress size={20} /> : <SaveIcon />}
                    onClick={handleSaveProgress}
                    disabled={!hasChanges || isSaving}
                    color={hasChanges ? "success" : "primary"}
                    sx={{ minWidth: 160 }}
                >
                    {isSaving ? 'Saving...' : hasChanges ? 'Save Progress' : 'Saved'}
                </Button>
            </Box>

            {/* Validation Warnings Display - ALWAYS SHOW IF EXISTS */}
            {hasValidationErrors && (
                <Alert 
                    severity="warning" 
                    sx={{ mb: 3 }}
                    icon={<WarningIcon />}
                >
                    <AlertTitle>
                        ⚠️ Asymmetry Warnings Detected ({warningCount})
                    </AlertTitle>
                    <Typography variant="body2" sx={{ mb: 2 }}>
                        The following measurements show significant asymmetry. You can still save, but please verify these values:
                    </Typography>
                    
                    {/* Show each warning */}
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        {Object.entries(validationErrors).map(([fieldKey, error]) => {
                            const field = bilateralFields.find(f => f.key === fieldKey);
                            return (
                                <Chip
                                    key={fieldKey}
                                    label={`${field?.label}: ${error.message}`}
                                    color="warning"
                                    variant="outlined"
                                    size="small"
                                    icon={<WarningIcon />}
                                />
                            );
                        })}
                    </Box>
                </Alert>
            )}

            {/* Guidelines */}
            <Alert severity="info" sx={{ mb: 3 }}>
                <AlertTitle>📏 Measurement Guidelines</AlertTitle>
                <Typography variant="body2" component="div">
                    <Box component="ul" sx={{ m: 0, pl: 2 }}>
                        <li>Bilateral measurements are checked for asymmetry (&gt;30% difference = warning)</li>
                        <li>Warnings don't prevent saving - they're just notifications</li>
                        <li>You can provide measurements for one side only if needed</li>
                        <li>Click "Save Progress" to save your measurements manually</li>
                    </Box>
                </Typography>
            </Alert>

            {/* Measurement Settings */}
            <Card sx={{ mb: 3 }}>
                <CardContent>
                    <Typography variant="h6" fontWeight={600} gutterBottom>
                        Measurement Settings
                    </Typography>
                    
                    <Grid container spacing={3}>
                        <Grid item xs={12} md={3}>
                            <FormControl fullWidth>
                                <InputLabel>Unit</InputLabel>
                                <Select
                                    value={measurements.measurementUnit || 'inches'}
                                    label="Unit"
                                    onChange={(e) => handleMeasurementChange('measurementUnit', e.target.value)}
                                >
                                    <MenuItem value="inches">Inches</MenuItem>
                                    <MenuItem value="cm">Centimeters</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                        
                        <Grid item xs={12} md={9}>
                            <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                                Measurement Conditions
                            </Typography>
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                                <FormControlLabel
                                    control={
                                        <Checkbox
                                            checked={measurements.measuredWithBraces || false}
                                            onChange={(e) => handleMeasurementChange('measuredWithBraces', e.target.checked)}
                                        />
                                    }
                                    label="Measured with braces"
                                />
                                <FormControlLabel
                                    control={
                                        <Checkbox
                                            checked={measurements.measuredWithShoes || false}
                                            onChange={(e) => handleMeasurementChange('measuredWithShoes', e.target.checked)}
                                        />
                                    }
                                    label="Measured with shoes"
                                />
                                <FormControlLabel
                                    control={
                                        <Checkbox
                                            checked={measurements.measuredWithJacket || false}
                                            onChange={(e) => handleMeasurementChange('measuredWithJacket', e.target.checked)}
                                        />
                                    }
                                    label="Measured with jacket"
                                />
                            </Box>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>

            {/* Bilateral Measurements */}
            <Card sx={{ mb: 3 }}>
                <CardContent>
                    <Typography variant="h6" fontWeight={600} gutterBottom>
                        Bilateral Measurements
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                        Record measurements for both sides. Asymmetry warnings will appear for differences &gt;30%.
                    </Typography>

                    <Grid container spacing={3}>
                        {bilateralFields.map((field) => {
                            const fieldData = measurements[field.key] || {};
                            const hasError = validationErrors[field.key];
                            
                            return (
                                <Grid item xs={12} key={field.key}>
                                    <Paper 
                                        elevation={0}
                                        sx={{ 
                                            p: 3, 
                                            border: '2px solid', 
                                            borderColor: hasError ? 'warning.main' : 'grey.300',
                                            borderRadius: 2,
                                            bgcolor: hasError ? 'warning.50' : 'transparent'
                                        }}
                                    >
                                        <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                                            {field.label}
                                            {hasError && (
                                                <Chip 
                                                    label={`⚠️ ${hasError.percentDifference}% difference`}
                                                    color="warning"
                                                    size="small"
                                                    sx={{ ml: 2 }}
                                                />
                                            )}
                                        </Typography>
                                        
                                        {/* Show asymmetry warning prominently */}
                                        {hasError && (
                                            <Alert severity="warning" sx={{ mb: 2 }}>
                                                <Typography variant="body2">
                                                    <strong>Asymmetry Detected:</strong> {hasError.message}
                                                </Typography>
                                            </Alert>
                                        )}
                                        
                                        <Grid container spacing={2}>
                                            <Grid item xs={6}>
                                                <TextField
                                                    fullWidth
                                                    label={`Left (${measurements.measurementUnit || 'inches'})`}
                                                    type="number"
                                                    value={fieldData.left || ''}
                                                    onChange={(e) => handleBilateralChange(field.key, 'left', e.target.value)}
                                                    inputProps={{ step: 0.1, min: 0 }}
                                                    sx={{
                                                        '& .MuiOutlinedInput-root': {
                                                            borderColor: hasError ? 'warning.main' : undefined
                                                        }
                                                    }}
                                                />
                                            </Grid>
                                            <Grid item xs={6}>
                                                <TextField
                                                    fullWidth
                                                    label={`Right (${measurements.measurementUnit || 'inches'})`}
                                                    type="number"
                                                    value={fieldData.right || ''}
                                                    onChange={(e) => handleBilateralChange(field.key, 'right', e.target.value)}
                                                    inputProps={{ step: 0.1, min: 0 }}
                                                    sx={{
                                                        '& .MuiOutlinedInput-root': {
                                                            borderColor: hasError ? 'warning.main' : undefined
                                                        }
                                                    }}
                                                />
                                            </Grid>
                                        </Grid>
                                    </Paper>
                                </Grid>
                            );
                        })}
                    </Grid>
                </CardContent>
            </Card>

            {/* Documentation */}
            <Card sx={{ mb: 3 }}>
                <CardContent>
                    <Typography variant="h6" fontWeight={600} gutterBottom>
                        Documentation
                    </Typography>
                    
                    <Grid container spacing={3}>
                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth
                                label="Measured By"
                                value={measurements.measuredBy || ''}
                                onChange={(e) => handleMeasurementChange('measuredBy', e.target.value)}
                                placeholder="Enter name"
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth
                                label="Measurement Date"
                                type="date"
                                value={measurements.measurementDate ? measurements.measurementDate.split('T')[0] : ''}
                                onChange={(e) => handleMeasurementChange('measurementDate', e.target.value)}
                                InputLabelProps={{ shrink: true }}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                multiline
                                rows={3}
                                label="Measurement Notes"
                                placeholder="Add any additional notes..."
                                value={measurements.measurementNotes || ''}
                                onChange={(e) => handleMeasurementChange('measurementNotes', e.target.value)}
                            />
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>

            {/* Changes Indicator */}
            {hasChanges && (
                <Alert severity="info">
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Typography variant="body2">
                            You have unsaved changes. 
                            {hasValidationErrors && ' Warnings detected but you can still save.'}
                        </Typography>
                        <Button
                            variant="contained"
                            size="small"
                            onClick={handleSaveProgress}
                            disabled={isSaving}
                            color="success"
                        >
                            Save Now
                        </Button>
                    </Box>
                </Alert>
            )}
        </Box>
    );
};

export default SeatingMeasurementsForm;