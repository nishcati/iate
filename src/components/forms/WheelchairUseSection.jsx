// src/components/assessments/sections/WheelchairUseSection.jsx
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
    Checkbox,
    Grid,
    Paper,
    Divider,
    FormHelperText,
    Slider,
    InputAdornment,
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
    DialogContentText
} from '@mui/material';
import {
    Accessible as AccessibleIcon,
    Home as HomeIcon,
    School as SchoolIcon,
    DirectionsBus as TransportIcon,
    Settings as SettingsIcon,
    Schedule as ScheduleIcon,
    Warning as WarningIcon,
    ArrowBack as ArrowBackIcon,
    Save as SaveIcon,
    Close as CloseIcon
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { useNavigate, useParams } from 'react-router-dom';

// Services
import AssessmentService from '../../services/assessment.service';

// Utility function for deep merging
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

// Default form data structure
const getDefaultFormData = () => ({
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
    }
});

const WheelchairUseSection = () => {
    const { id: assessmentId } = useParams();
    const navigate = useNavigate();

    // State management
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [assessment, setAssessment] = useState(null);
    const [errors, setErrors] = useState({});
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: '',
        severity: 'info'
    });
    const [backDialog, setBackDialog] = useState({
        open: false,
        savingAndCompleting: false
    });

    // Form data state - Initialize with default structure
    const [formData, setFormData] = useState(getDefaultFormData());

    // Load assessment data on component mount
    useEffect(() => {
        if (assessmentId) {
            loadAssessmentData();
        } else {
            // If no assessmentId, initialize with defaults
            console.log('No assessmentId provided, initializing with defaults');
            setFormData(getDefaultFormData());
        }
    }, [assessmentId]);

    const loadAssessmentData = async () => {
        setLoading(true);
        try {
            const response = await AssessmentService.getAssessmentById(assessmentId);
            const assessmentData = response.data || response;

            console.log('Loaded assessment data:', assessmentData);

            setAssessment(assessmentData);

            // Deep merge existing data with default structure
            if (assessmentData.wheelchairUse) {
                console.log('Merging wheelchair use data:', assessmentData.wheelchairUse);
                setFormData(prev => ({
                    ...prev,
                    wheelchairUse: deepMerge(
                        prev.wheelchairUse,
                        assessmentData.wheelchairUse
                    )
                }));
            } else {
                console.log('No wheelchair use data found, using defaults');
                setFormData(getDefaultFormData());
            }
        } catch (error) {
            console.error('Error loading assessment:', error);
            showSnackbar('Failed to load assessment data', 'error');
        } finally {
            setLoading(false);
        }
    };

    const showSnackbar = (message, severity = 'info') => {
        setSnackbar({ open: true, message, severity });
    };

    const hideSnackbar = () => {
        setSnackbar(prev => ({ ...prev, open: false }));
    };

    // Safe getter function with optional chaining
    const safeGet = (obj, path, defaultValue = '') => {
        try {
            return path.split('.').reduce((current, key) => current?.[key], obj) ?? defaultValue;
        } catch (error) {
            console.warn(`Failed to get path ${path}:`, error);
            return defaultValue;
        }
    };

    // Handle form input changes
    const handleInputChange = (path, value) => {
        // Ensure formData exists before trying to modify it
        if (!formData || typeof formData !== 'object') {
            console.warn('FormData not initialized, skipping input change');
            return;
        }

        setFormData(prev => {
            // Ensure prev exists and is an object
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

    // Auto-save functionality with debouncing
    const autoSaveTimeout = React.useRef(null);
    const autoSave = () => {
        // Only auto-save if formData is properly initialized
        if (!formData || typeof formData !== 'object' || !assessmentId) {
            console.log('Skipping auto-save: formData not ready or no assessmentId');
            return;
        }

        if (autoSaveTimeout.current) {
            clearTimeout(autoSaveTimeout.current);
        }
        autoSaveTimeout.current = setTimeout(() => {
            handleSave(false, false); // false = silent save, false = don't check module completion
        }, 2000); // 2 second delay
    };

    // Enhanced save function
    const handleSave = async (showSuccessMessage = true, checkCompletion = true) => {
        setSaving(true);
        try {
            // Ensure formData is properly structured before saving
            if (!formData || typeof formData !== 'object') {
                console.warn('FormData not properly initialized for saving');
                setFormData(getDefaultFormData());
                return;
            }

            console.log('Saving wheelchair use data:', formData.wheelchairUse);
            
            // Update assessment with current form data
            const response = await AssessmentService.updateAssessment(assessmentId, formData);
            
            console.log('Save response:', response);
            
            // Update local assessment state with the response
            if (response.data) {
                setAssessment(response.data);
            }

            if (showSuccessMessage) {
                showSnackbar('Wheelchair use assessment saved successfully!', 'success');
            }

            // Only check if we should mark the module as complete when explicitly requested
            if (checkCompletion) {
                await checkAndMarkModuleComplete();
            }

        } catch (error) {
            console.error('Error saving wheelchair use data:', error);
            
            // Extract error message
            let errorMessage = 'Failed to save wheelchair use data';
            if (error.response?.data?.message) {
                errorMessage = error.response.data.message;
            } else if (error.message) {
                errorMessage = error.message;
            }
            
            showSnackbar(errorMessage, 'error');
        } finally {
            setSaving(false);
        }
    };

    // Function to check if wheelchair use module should be marked complete
    const checkAndMarkModuleComplete = async () => {
        try {
            // Ensure formData and wheelchairUse exist before checking completion
            if (!formData || !formData.wheelchairUse) {
                console.log('Form data not available for completion check');
                return;
            }

            // Check completion criteria
            const wheelchairData = formData.wheelchairUse;
            let isComplete = false;

            // Consider complete if:
            // 1. Usage locations are specified with hours > 0
            // 2. OR transportation method is specified
            // 3. OR current wheelchair description is provided
            if (
                (wheelchairData.usageLocations?.home || wheelchairData.usageLocations?.school) &&
                wheelchairData.usageLocations?.hoursPerDay > 0
            ) {
                isComplete = true;
            } else if (
                wheelchairData.transportation?.method && 
                wheelchairData.transportation.method !== ''
            ) {
                isComplete = true;
            } else if (
                wheelchairData.currentWheelchair?.description &&
                wheelchairData.currentWheelchair.description.trim().length > 0
            ) {
                isComplete = true;
            }

            console.log('Wheelchair use module completion check:', { isComplete });

            if (isComplete) {
                console.log('Marking wheelchair use module as complete...');
                
                try {
                    // Use 'ot-assessment' to match the dashboard module ID
                    await AssessmentService.markModuleComplete(assessmentId, 'ot-assessment');
                    console.log('Wheelchair use module marked as complete');
                    showSnackbar('Wheelchair use module completed!', 'success');
                } catch (moduleError) {
                    console.warn('Failed to explicitly mark module complete, but it may be auto-marked by backend:', moduleError);
                }
            }
        } catch (error) {
            console.error('Error checking module completion:', error);
        }
    };

    const handleBack = () => {
        console.log('Back button clicked'); // Debug log
        setBackDialog({ open: true, savingAndCompleting: false });
    };

    const handleBackDialogClose = () => {
        console.log('Dialog close requested'); // Debug log
        setBackDialog({ open: false, savingAndCompleting: false });
    };

    const handleBackWithoutSaving = () => {
        console.log('Going back without saving'); // Debug log
        setBackDialog({ open: false, savingAndCompleting: false });
        navigate(`/cp/assessments/${assessmentId}`);
    };

    const handleSaveProgressAndComplete = async () => {
        console.log('Save and complete requested'); // Debug log
        setBackDialog(prev => ({ ...prev, savingAndCompleting: true }));
        try {
            await handleSave(true, true); // Save with success message and module completion check
            navigate(`/cp/assessments/${assessmentId}`);
        } catch (error) {
            console.error('Error saving progress:', error);
            // Error handling is already done in handleSave
        } finally {
            setBackDialog({ open: false, savingAndCompleting: false });
        }
    };

    // Safely access wheelchairData with comprehensive defaults and null safety
    const wheelchairData = React.useMemo(() => {
        // Ensure formData exists and has the expected structure
        if (!formData || typeof formData !== 'object') {
            return {
                usageLocations: { home: false, school: false, hoursPerDay: 0 },
                homeAccessibility: { accessible: false, modificationsNeeded: '' },
                transportation: { method: '', schoolBus: false },
                currentWheelchair: {
                    description: '', vendor: '', purchaseDate: null, seatingSystemDescription: '',
                    frameRenovatable: { possible: false, description: '' },
                    seatingSystemReusable: { possible: false, components: [], whyNot: '' }
                }
            };
        }

        const data = formData.wheelchairUse || {};
        return {
            usageLocations: {
                home: data.usageLocations?.home || false,
                school: data.usageLocations?.school || false,
                hoursPerDay: data.usageLocations?.hoursPerDay || 0
            },
            homeAccessibility: {
                accessible: data.homeAccessibility?.accessible || false,
                modificationsNeeded: data.homeAccessibility?.modificationsNeeded || ''
            },
            transportation: {
                method: data.transportation?.method || '',
                schoolBus: data.transportation?.schoolBus || false
            },
            currentWheelchair: {
                description: data.currentWheelchair?.description || '',
                vendor: data.currentWheelchair?.vendor || '',
                purchaseDate: data.currentWheelchair?.purchaseDate || null,
                seatingSystemDescription: data.currentWheelchair?.seatingSystemDescription || '',
                frameRenovatable: {
                    possible: data.currentWheelchair?.frameRenovatable?.possible || false,
                    description: data.currentWheelchair?.frameRenovatable?.description || ''
                },
                seatingSystemReusable: {
                    possible: data.currentWheelchair?.seatingSystemReusable?.possible || false,
                    components: data.currentWheelchair?.seatingSystemReusable?.components || [],
                    whyNot: data.currentWheelchair?.seatingSystemReusable?.whyNot || ''
                }
            }
        };
    }, [formData]);

    // Handle nested field changes using the new input change system
    const handleNestedFieldChange = (section, field, value) => {
        if (!formData || typeof formData !== 'object') {
            console.warn('FormData not initialized, skipping nested field change');
            return;
        }
        handleInputChange(`wheelchairUse.${section}.${field}`, value);
    };

    // Handle deeply nested field changes
    const handleDeepNestedFieldChange = (section, subsection, field, value) => {
        if (!formData || typeof formData !== 'object') {
            console.warn('FormData not initialized, skipping deep nested field change');
            return;
        }
        handleInputChange(`wheelchairUse.${section}.${subsection}.${field}`, value);
    };

    // Vendor options
    const vendorOptions = [
        'Sunrise Medical',
        'Invacare', 
        'Pride Mobility',
        'Permobil',
        'TiLite',
        'Quickie',
        'Ki Mobility',
        'Quantum',
        'Drive Medical',
        'Karman Healthcare',
        'Other'
    ];

    // Transportation methods
    const transportationMethods = [
        'Personal Vehicle',
        'School Bus',
        'Medical Transport', 
        'Public Transportation',
        'Walking/Manual Push',
        'Rideshare/Taxi',
        'Family/Caregiver Transport',
        'Other'
    ];

    // Reusable components list
    const seatingComponents = [
        'Seat Cushion',
        'Back Cushion',
        'Headrest',
        'Lateral Supports',
        'Positioning Belt',
        'Footrests',
        'Armrests',
        'Anti-tippers',
        'Lap Tray',
        'Other Accessories'
    ];

    // Calculate usage metrics with safe defaults
    const totalUsageHours = wheelchairData?.usageLocations?.hoursPerDay || 0;
    const isHighUsage = totalUsageHours >= 12;
    const isMediumUsage = totalUsageHours >= 6 && totalUsageHours < 12;

    if (loading) {
        return (
            <Container maxWidth="lg" sx={{ py: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '200px' }}>
                    <CircularProgress />
                    <Typography sx={{ ml: 2 }}>Loading wheelchair use assessment...</Typography>
                </Box>
            </Container>
        );
    }

    // Check if assessmentId exists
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

    return (
        <LocalizationProvider dateAdapter={AdapterDateFns}>
            <Container maxWidth="lg" sx={{ py: 1 }}>
                {/* Header */}
                <Box sx={{ pb: 2, borderBottom: '1px solid', borderColor: 'grey.200' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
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
                                <AccessibleIcon sx={{ fontSize: 28, color: 'primary.main', mr: 1.5 }} />
                                <Box>
                                    <Typography variant="h5" fontWeight={600} color="text.primary">
                                        Wheelchair Use Assessment
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Evaluate current wheelchair usage patterns and environment requirements
                                    </Typography>
                                </Box>
                            </Box>
                        </Box>

                        <Button
                            variant="contained"
                            onClick={() => handleSave(true, true)} // Save with success message and module completion check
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
                </Box>

                <Grid container spacing={2} sx={{ mt: 0.5 }}>
                    {/* Row 1: Usage Locations & Environment/Transportation */}
                    {/* Usage Locations & Frequency */}
                    <Grid item xs={12} md={6}>
                        <Paper 
                            elevation={0} 
                            sx={{ 
                                p: 2, 
                                border: '1px solid', 
                                borderColor: 'grey.200',
                                borderRadius: 2,
                                height: 500,
                                width: '100%'
                            }}
                        >
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
                                <ScheduleIcon sx={{ fontSize: 18, color: 'primary.main', mr: 1 }} />
                                <Typography variant="subtitle1" fontWeight={600}>
                                    Usage Locations & Frequency
                                </Typography>
                            </Box>

                            <Box sx={{ mb: 2 }}>
                                <Typography variant="subtitle2" gutterBottom>
                                    Primary Usage Locations
                                </Typography>
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={wheelchairData.usageLocations?.home || false}
                                                onChange={(e) => handleNestedFieldChange('usageLocations', 'home', e.target.checked)}
                                                color="primary"
                                            />
                                        }
                                        label={
                                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                                <HomeIcon sx={{ fontSize: 16, mr: 1 }} />
                                                Home Environment
                                            </Box>
                                        }
                                    />
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={wheelchairData.usageLocations?.school || false}
                                                onChange={(e) => handleNestedFieldChange('usageLocations', 'school', e.target.checked)}
                                                color="primary"
                                            />
                                        }
                                        label={
                                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                                <SchoolIcon sx={{ fontSize: 16, mr: 1 }} />
                                                School/Educational Setting
                                            </Box>
                                        }
                                    />
                                </Box>
                                {errors.usageLocation && (
                                    <FormHelperText error sx={{ mt: 0.5 }}>
                                        {errors.usageLocation}
                                    </FormHelperText>
                                )}
                            </Box>

                            <Box>
                                <Typography variant="subtitle2" gutterBottom>
                                    Daily Usage Hours: {totalUsageHours} hours
                                </Typography>
                                <Slider
                                    value={totalUsageHours}
                                    onChange={(e, value) => handleNestedFieldChange('usageLocations', 'hoursPerDay', value)}
                                    min={0}
                                    max={24}
                                    step={0.5}
                                    marks={[
                                        { value: 0, label: '0h' },
                                        { value: 6, label: '6h' },
                                        { value: 12, label: '12h' },
                                        { value: 18, label: '18h' },
                                        { value: 24, label: '24h' }
                                    ]}
                                    valueLabelDisplay="auto"
                                    sx={{ mt: 1.5 }}
                                />
                                <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
                                    <Chip 
                                        label={isHighUsage ? "High Usage (12+ hrs)" : isMediumUsage ? "Medium Usage (6-12 hrs)" : "Low Usage (<6 hrs)"}
                                        color={isHighUsage ? "error" : isMediumUsage ? "warning" : "success"}
                                        size="small"
                                    />
                                </Box>
                            </Box>

                            {isHighUsage && (
                                <Alert severity="info" sx={{ mt: 1.5 }}>
                                    <Typography variant="body2">
                                        High daily usage indicates need for premium comfort features and pressure relief considerations.
                                    </Typography>
                                </Alert>
                            )}
                        </Paper>
                    </Grid>

                    {/* Combined Home Environment & Transportation Assessment */}
                    <Grid item xs={12} md={6}>
                        <Paper 
                            elevation={0} 
                            sx={{ 
                                p: 2, 
                                border: '1px solid', 
                                borderColor: 'grey.200',
                                borderRadius: 2,
                                height: 500
                            }}
                        >
                            {/* Home Environment Section */}
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
                                <HomeIcon sx={{ fontSize: 18, color: 'primary.main', mr: 1 }} />
                                <Typography variant="subtitle1" fontWeight={600}>
                                    Home Environment & Transportation
                                </Typography>
                            </Box>

                            <Box sx={{ mb: 2 }}>
                                <Typography variant="subtitle2" gutterBottom color="primary.main">
                                    Home Accessibility
                                </Typography>
                                <FormControlLabel
                                    control={
                                        <Checkbox
                                            checked={wheelchairData.homeAccessibility?.accessible || false}
                                            onChange={(e) => handleNestedFieldChange('homeAccessibility', 'accessible', e.target.checked)}
                                            color="primary"
                                        />
                                    }
                                    label="Home is Currently Wheelchair Accessible"
                                />
                                <TextField
                                    fullWidth
                                    label="Accessibility Modifications Needed"
                                    value={wheelchairData.homeAccessibility?.modificationsNeeded || ''}
                                    onChange={(e) => handleNestedFieldChange('homeAccessibility', 'modificationsNeeded', e.target.value)}
                                    multiline
                                    rows={2}
                                    placeholder="Describe ramps, door widening, bathroom modifications, etc..."
                                    sx={{
                                        mt: 1,
                                        '& .MuiOutlinedInput-root': {
                                            borderRadius: 2
                                        }
                                    }}
                                />
                            </Box>

                            <Divider sx={{ my: 2 }} />

                            {/* Transportation Section */}
                            <Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
                                    <TransportIcon sx={{ fontSize: 18, color: 'primary.main', mr: 1 }} />
                                    <Typography variant="subtitle2" fontWeight={600} color="primary.main">
                                        Transportation
                                    </Typography>
                                </Box>

                                <Box sx={{ mb: 1.5 }}>
                                    <FormControl fullWidth>
                                        <InputLabel>Primary Transportation Method</InputLabel>
                                        <Select
                                            value={wheelchairData.transportation?.method || ''}
                                            label="Primary Transportation Method"
                                            onChange={(e) => handleNestedFieldChange('transportation', 'method', e.target.value)}
                                        >
                                            <MenuItem value="">
                                                <em>Select transportation method</em>
                                            </MenuItem>
                                            {transportationMethods.map((method) => (
                                                <MenuItem key={method} value={method}>
                                                    {method}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>
                                </Box>

                                <FormControlLabel
                                    control={
                                        <Checkbox
                                            checked={wheelchairData.transportation?.schoolBus || false}
                                            onChange={(e) => handleNestedFieldChange('transportation', 'schoolBus', e.target.checked)}
                                            color="primary"
                                        />
                                    }
                                    label="Uses School Bus Transportation"
                                />
                                <Typography variant="body2" color="text.secondary" sx={{ ml: 4, fontSize: '0.75rem' }}>
                                    Indicates need for wheelchair securement compatibility
                                </Typography>
                            </Box>
                        </Paper>
                    </Grid>

                    {/* Row 2: Current Wheelchair & Frame/Seating Assessment */}
                    {/* Current Wheelchair Information */}
                    <Grid item xs={12} md={6}>
                        <Paper 
                            elevation={0} 
                            sx={{ 
                                p: 2, 
                                border: '1px solid', 
                                borderColor: 'grey.200',
                                borderRadius: 2,
                                height: 500
                            }}
                        >
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
                                <SettingsIcon sx={{ fontSize: 18, color: 'primary.main', mr: 1 }} />
                                <Typography variant="subtitle1" fontWeight={600}>
                                    Current Wheelchair Information
                                </Typography>
                            </Box>

                            <Grid container spacing={2}>
                                <Grid item xs={12}>
                                    <TextField
                                        fullWidth
                                        label="Current Wheelchair Description"
                                        value={wheelchairData.currentWheelchair?.description || ''}
                                        onChange={(e) => handleNestedFieldChange('currentWheelchair', 'description', e.target.value)}
                                        multiline
                                        rows={2}
                                        placeholder="Describe make, model, features, condition..."
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                borderRadius: 2
                                            }
                                        }}
                                    />
                                </Grid>

                                <Grid item xs={12}>
                                    <FormControl fullWidth>
                                        <InputLabel>Vendor/Manufacturer</InputLabel>
                                        <Select
                                            value={wheelchairData.currentWheelchair?.vendor || ''}
                                            label="Vendor/Manufacturer"
                                            onChange={(e) => handleNestedFieldChange('currentWheelchair', 'vendor', e.target.value)}
                                        >
                                            <MenuItem value="">
                                                <em>Select vendor</em>
                                            </MenuItem>
                                            {vendorOptions.map((vendor) => (
                                                <MenuItem key={vendor} value={vendor}>
                                                    {vendor}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <DatePicker
                                        label="Purchase/Acquisition Date"
                                        value={wheelchairData.currentWheelchair?.purchaseDate ? new Date(wheelchairData.currentWheelchair.purchaseDate) : null}
                                        onChange={(newValue) => handleNestedFieldChange('currentWheelchair', 'purchaseDate', newValue)}
                                        slotProps={{
                                            textField: {
                                                fullWidth: true,
                                                sx: {
                                                    '& .MuiOutlinedInput-root': {
                                                        borderRadius: 2
                                                    }
                                                }
                                            }
                                        }}
                                    />
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Current Seating System"
                                        value={wheelchairData.currentWheelchair?.seatingSystemDescription || ''}
                                        onChange={(e) => handleNestedFieldChange('currentWheelchair', 'seatingSystemDescription', e.target.value)}
                                        placeholder="Describe cushions, back support, positioning aids..."
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                borderRadius: 2
                                            }
                                        }}
                                    />
                                </Grid>
                            </Grid>
                        </Paper>
                    </Grid>

                    {/* Combined Frame Renovation & Seating System Reusability */}
                    <Grid item xs={12} md={6}>
                        <Paper 
                            elevation={0} 
                            sx={{ 
                                p: 2, 
                                border: '1px solid', 
                                borderColor: 'grey.200',
                                borderRadius: 2,
                                height: 500
                            }}
                        >
                            {/* Frame Renovation Section */}
                            <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1.5 }}>
                                Frame Renovation & Seating Reusability
                            </Typography>

                            <Box sx={{ mb: 2 }}>
                                <Typography variant="subtitle2" gutterBottom color="primary.main">
                                    Frame Renovation Potential
                                </Typography>
                                <FormControlLabel
                                    control={
                                        <Checkbox
                                            checked={wheelchairData.currentWheelchair?.frameRenovatable?.possible || false}
                                            onChange={(e) => handleDeepNestedFieldChange('currentWheelchair', 'frameRenovatable', 'possible', e.target.checked)}
                                            color="primary"
                                        />
                                    }
                                    label="Current Frame Can Be Renovated"
                                />
                                <TextField
                                    fullWidth
                                    label="Renovation Description & Feasibility"
                                    value={wheelchairData.currentWheelchair?.frameRenovatable?.description || ''}
                                    onChange={(e) => handleDeepNestedFieldChange('currentWheelchair', 'frameRenovatable', 'description', e.target.value)}
                                    multiline
                                    rows={2}
                                    placeholder="Describe what renovations are possible and cost-effectiveness..."
                                    disabled={!wheelchairData.currentWheelchair?.frameRenovatable?.possible}
                                    sx={{
                                        mt: 1,
                                        '& .MuiOutlinedInput-root': {
                                            borderRadius: 2
                                        }
                                    }}
                                />
                            </Box>

                            <Divider sx={{ my: 2 }} />

                            {/* Seating System Reusability Section */}
                            <Box>
                                <Typography variant="subtitle2" fontWeight={600} color="primary.main" sx={{ mb: 1.5 }}>
                                    Seating System Reusability
                                </Typography>

                                <Box sx={{ mb: 1.5 }}>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={wheelchairData.currentWheelchair?.seatingSystemReusable?.possible || false}
                                                onChange={(e) => handleDeepNestedFieldChange('currentWheelchair', 'seatingSystemReusable', 'possible', e.target.checked)}
                                                color="primary"
                                            />
                                        }
                                        label="Seating Components Can Be Reused"
                                    />
                                </Box>

                                {wheelchairData.currentWheelchair?.seatingSystemReusable?.possible ? (
                                    <Box>
                                        <Typography variant="caption" display="block" gutterBottom>
                                            Reusable Components
                                        </Typography>
                                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 1 }}>
                                            {seatingComponents.map((component) => {
                                                const isSelected = wheelchairData.currentWheelchair?.seatingSystemReusable?.components?.includes(component) || false;
                                                return (
                                                    <Chip
                                                        key={component}
                                                        label={component}
                                                        onClick={() => {
                                                            const currentComponents = wheelchairData.currentWheelchair?.seatingSystemReusable?.components || [];
                                                            const newComponents = isSelected 
                                                                ? currentComponents.filter(item => item !== component)
                                                                : [...currentComponents, component];
                                                            
                                                            handleDeepNestedFieldChange('currentWheelchair', 'seatingSystemReusable', 'components', newComponents);
                                                        }}
                                                        color={isSelected ? 'primary' : 'default'}
                                                        variant={isSelected ? 'filled' : 'outlined'}
                                                        size="small"
                                                        sx={{ fontSize: '0.7rem' }}
                                                    />
                                                );
                                            })}
                                        </Box>
                                    </Box>
                                ) : (
                                    <TextField
                                        fullWidth
                                        label="Why Components Cannot Be Reused"
                                        value={wheelchairData.currentWheelchair?.seatingSystemReusable?.whyNot || ''}
                                        onChange={(e) => handleDeepNestedFieldChange('currentWheelchair', 'seatingSystemReusable', 'whyNot', e.target.value)}
                                        multiline
                                        rows={2}
                                        placeholder="Explain why seating components cannot be reused (wear, incompatibility, sizing, etc.)..."
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                borderRadius: 2
                                            }
                                        }}
                                    />
                                )}
                            </Box>
                        </Paper>
                    </Grid>

                    {/* Usage Summary */}
                    {(wheelchairData.usageLocations?.home || wheelchairData.usageLocations?.school) && (
                        <Grid item xs={12}>
                            <Paper 
                                elevation={0} 
                                sx={{ 
                                    p: 1.5, 
                                    bgcolor: 'primary.50',
                                    border: '1px solid', 
                                    borderColor: 'primary.200',
                                    borderRadius: 2
                                }}
                            >
                                <Typography variant="subtitle2" fontWeight={600} color="primary.main" sx={{ mb: 0.5 }}>
                                    Usage Assessment Summary
                                </Typography>
                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                    {wheelchairData.usageLocations?.home && (
                                        <Chip
                                            icon={<HomeIcon />}
                                            label="Home Use"
                                            size="small"
                                            color="primary"
                                            variant="outlined"
                                        />
                                    )}
                                    {wheelchairData.usageLocations?.school && (
                                        <Chip
                                            icon={<SchoolIcon />}
                                            label="School Use"
                                            size="small"
                                            color="primary"
                                            variant="outlined"
                                        />
                                    )}
                                    {wheelchairData.transportation?.schoolBus && (
                                        <Chip
                                            icon={<TransportIcon />}
                                            label="School Bus Transport"
                                            size="small"
                                            color="secondary"
                                            variant="outlined"
                                        />
                                    )}
                                    <Chip
                                        label={`${totalUsageHours}h Daily Usage`}
                                        size="small"
                                        color={isHighUsage ? "error" : isMediumUsage ? "warning" : "success"}
                                        variant="outlined"
                                    />
                                </Box>
                            </Paper>
                        </Grid>
                    )}
                </Grid>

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
                            You have unsaved changes in this wheelchair assessment. Would you like to save your progress and mark this module as complete before going back to the assessment dashboard?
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
        </LocalizationProvider>
    );
};

export default WheelchairUseSection;