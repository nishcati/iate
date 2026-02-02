// src/components/assessments/sections/FunctionalSkillsSection.jsx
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
    Switch,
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
    FormGroup,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    InputAdornment
} from '@mui/material';
import {
    Psychology as SkillsIcon,
    SelfImprovement as SittingIcon,
    Restaurant as EatingIcon,
    Checkroom as DressingIcon,
    Wc as ToiletIcon,
    Bathtub as HygieneIcon,
    DirectionsWalk as WalkIcon,
    Accessible as WheelchairIcon,
    Psychology as MotorIcon,
    Build as BuildIcon,
    ArrowBack as ArrowBackIcon,
    Save as SaveIcon,
    Close as CloseIcon,
    CheckCircle as IndependentIcon,
    Help as AssistedIcon,
    SupportAgent as DependentIcon,
    ExpandMore as ExpandMoreIcon,
    Toys as DevelopmentIcon
} from '@mui/icons-material';
import MoveDownIcon from '@mui/icons-material/MoveDown';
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
    functionalSkillLevel: {
        sitting: {
            floor: '',
            bench: ''
        },
        transfers: {
            level: '',
            description: ''
        },
        selfCare: {
            feeding: '',
            dressing: '',
            hygiene: '',
            toileting: ''
        },
        ambulatory: {
            status: false,
            conditions: {
                exercise: false,
                household: false,
                community: false
            },
            assistiveDevice: {
                used: false,
                description: ''
            }
        },
        wheelchairControl: {
            dependent: false,
            independent: false,
            selfPropelManual: false,
            selfPropelPower: false,
            distances: ''
        },
        developmentalStatus: {
            grossMotor: '',
            fineMotor: ''
        },
        equipmentSpecs: {
            frameType: '',
            frameJustification: '',
            wheelRimType: '',
            wheelRimJustification: '',
            wheelType: '',
            wheelJustification: '',
            casterType: '',
            casterJustification: '',
            antiTippers: false,
            antiTipperJustification: '',
            transitOption: false,
            transitJustification: '',
            extensionHandles: false,
            extensionHandleJustification: '',
            otherEquipment: ''
        }
    }
});

const FunctionalSkillsSection = () => {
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
            if (assessmentData.functionalSkillLevel) {
                console.log('Merging functional skill level data:', assessmentData.functionalSkillLevel);
                setFormData(prev => ({
                    ...prev,
                    functionalSkillLevel: deepMerge(
                        prev.functionalSkillLevel,
                        assessmentData.functionalSkillLevel
                    )
                }));
            } else {
                console.log('No functional skill level data found, using defaults');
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

    // Handle form input changes
    const handleInputChange = (path, value) => {
        if (!formData || typeof formData !== 'object') {
            console.warn('FormData not initialized, skipping input change');
            return;
        }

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

    // Auto-save functionality with debouncing
    const autoSaveTimeout = React.useRef(null);
    const autoSave = () => {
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
            if (!formData || typeof formData !== 'object') {
                console.warn('FormData not properly initialized for saving');
                setFormData(getDefaultFormData());
                return;
            }

            console.log('Saving functional skill level data:', formData.functionalSkillLevel);
            
            const response = await AssessmentService.updateAssessment(assessmentId, formData);
            
            console.log('Save response:', response);
            
            if (response.data) {
                setAssessment(response.data);
            }

            if (showSuccessMessage) {
                showSnackbar('Functional skills assessment saved successfully!', 'success');
            }

            if (checkCompletion) {
                await checkAndMarkModuleComplete();
            }

        } catch (error) {
            console.error('Error saving functional skill level data:', error);
            
            let errorMessage = 'Failed to save functional skills data';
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

    // Function to check if functional skills module should be marked complete
    const checkAndMarkModuleComplete = async () => {
        try {
            if (!formData || !formData.functionalSkillLevel) {
                console.log('Form data not available for completion check');
                return;
            }

            const skillsData = formData.functionalSkillLevel;
            let isComplete = false;

            // Consider complete if at least one main section has data
            if (
                (skillsData.sitting?.floor || skillsData.sitting?.bench) ||
                skillsData.transfers?.level ||
                (skillsData.selfCare?.feeding || skillsData.selfCare?.dressing || 
                 skillsData.selfCare?.hygiene || skillsData.selfCare?.toileting) ||
                skillsData.ambulatory?.status !== undefined ||
                (skillsData.wheelchairControl?.dependent || skillsData.wheelchairControl?.independent) ||
                (skillsData.developmentalStatus?.grossMotor || skillsData.developmentalStatus?.fineMotor)
            ) {
                isComplete = true;
            }

            console.log('Functional skills module completion check:', { isComplete });

            if (isComplete) {
                console.log('Marking functional skills module as complete...');
                
                try {
                    await AssessmentService.markModuleComplete(assessmentId, 'functional-skills');
                    console.log('Functional skills module marked as complete');
                    showSnackbar('Functional skills module completed!', 'success');
                } catch (moduleError) {
                    console.warn('Failed to explicitly mark module complete, but it may be auto-marked by backend:', moduleError);
                }
            }
        } catch (error) {
            console.error('Error checking module completion:', error);
        }
    };

    const handleBack = () => {
        console.log('Back button clicked');
        setBackDialog({ open: true, savingAndCompleting: false });
    };

    const handleBackDialogClose = () => {
        console.log('Dialog close requested');
        setBackDialog({ open: false, savingAndCompleting: false });
    };

    const handleBackWithoutSaving = () => {
        console.log('Going back without saving');
        setBackDialog({ open: false, savingAndCompleting: false });
        navigate(`/cp/assessments/${assessmentId}`);
    };

    const handleSaveProgressAndComplete = async () => {
        console.log('Save and complete requested');
        setBackDialog(prev => ({ ...prev, savingAndCompleting: true }));
        try {
            await handleSave(true, true);
            navigate(`/cp/assessments/${assessmentId}`);
        } catch (error) {
            console.error('Error saving progress:', error);
        } finally {
            setBackDialog({ open: false, savingAndCompleting: false });
        }
    };

    // Safely access functional skills data
    const skillsData = React.useMemo(() => {
        if (!formData || typeof formData !== 'object') {
            return getDefaultFormData().functionalSkillLevel;
        }
        return formData.functionalSkillLevel || getDefaultFormData().functionalSkillLevel;
    }, [formData]);

    // Handle nested field changes
    const handleNestedFieldChange = (section, field, value) => {
        if (!formData || typeof formData !== 'object') {
            console.warn('FormData not initialized, skipping nested field change');
            return;
        }
        handleInputChange(`functionalSkillLevel.${section}.${field}`, value);
    };

    // Handle deeply nested field changes
    const handleDeepNestedFieldChange = (section, subsection, field, value) => {
        if (!formData || typeof formData !== 'object') {
            console.warn('FormData not initialized, skipping deep nested field change');
            return;
        }
        handleInputChange(`functionalSkillLevel.${section}.${subsection}.${field}`, value);
    };

    // Functional level options
    const functionalLevels = [
        { value: 'I', label: 'Independent', icon: <IndependentIcon />, color: 'success' },
        { value: 'A', label: 'Assisted', icon: <AssistedIcon />, color: 'warning' },
        { value: 'D', label: 'Dependent', icon: <DependentIcon />, color: 'error' }
    ];

    const distanceOptions = ['Long', 'Short'];

    const frameTypes = [
        'Standard Manual', 'Lightweight Manual', 'Ultralight Manual', 'Heavy Duty Manual',
        'Power Wheelchair', 'Tilt-in-Space', 'Standing Frame', 'Transport Chair'
    ];

    const wheelRimTypes = [
        'Standard Push Rims', 'Coated Push Rims', 'Projection Push Rims',
        'Ergonomic Push Rims', 'One-Arm Drive', 'Power Assist'
    ];

    const wheelTypes = [
        'Pneumatic (Air-filled)', 'Solid/Foam-filled', 'Mag Wheels',
        'Spoke Wheels', 'Quick Release', 'Anti-tip Wheels'
    ];

    const casterTypes = [
        'Pneumatic Casters', 'Solid Casters', 'Frog Leg Casters',
        'Fixed Casters', 'Swivel Casters'
    ];

    // Render functional level selector
    const renderFunctionalLevelSelector = (value, onChange, label) => (
        <FormControl sx={{minWidth:"230px"}} size="small">
            <InputLabel >{label}:</InputLabel>
            <Select
                value={value || ''}
                onChange={(e) => onChange(e.target.value)}
                label={label}
                renderValue={(selected) => {
                    const level = functionalLevels.find(l => l.value === selected);
                    if (!level) return '';
                    return (
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            {level.icon}
                            <Typography sx={{ ml: 1 }}>{level.label}</Typography>
                        </Box>
                    );
                }}
            >
                {functionalLevels.map((level) => (
                    <MenuItem key={level.value} value={level.value}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            {level.icon}
                            <Typography sx={{ ml: 1 }}>{level.label} ({level.value})</Typography>
                        </Box>
                    </MenuItem>
                ))}
            </Select>
        </FormControl>
    );

    if (loading) {
        return (
            <Container maxWidth="lg" sx={{ py: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '200px' }}>
                    <CircularProgress />
                    <Typography sx={{ ml: 2 }}>Loading functional skills assessment...</Typography>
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

    return (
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
                            <SkillsIcon sx={{ fontSize: 28, color: 'primary.main', mr: 1.5 }} />
                            <Box>
                                <Typography variant="h5" fontWeight={600} color="text.primary">
                                    Functional Skills Assessment
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    Evaluate functional abilities and developmental status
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
            </Box>

            {/* Coding System Reference */}
            <Alert 
                severity="info" 
                sx={{ borderRadius: 2, mt: 2 }}
            >
                <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                    Functional Level Codes:
                </Typography>
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                    {functionalLevels.map((level) => (
                        <Chip
                            key={level.value}
                            icon={level.icon}
                            label={`${level.value} = ${level.label}`}
                            color={level.color}
                            variant="outlined"
                            size="small"
                        />
                    ))}
                </Box>
            </Alert>

            <Grid container spacing={2} sx={{ mt: 0.5 }}>
                {/* Row 1: Sitting & Transfer Abilities + Self Care Activities */}
                <Grid item xs={12} md={6}>
                    <Paper 
                        elevation={0} 
                        sx={{ 
                            p: 2, 
                            border: '1px solid', 
                            borderColor: 'grey.200',
                            borderRadius: 2,
                            height: 500, width: '100%'
                        }}
                    >
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
                            <SittingIcon sx={{ fontSize: 18, color: 'primary.main', mr: 1 }} />
                            <Typography variant="subtitle1" fontWeight={600}>
                                Sitting & Transfer Abilities
                            </Typography>
                        </Box>

                        <Box sx={{ mb: 2 }}>
                            <Typography variant="subtitle2" gutterBottom color="primary.main">
                                Sitting Abilities
                            </Typography>
                            <Grid container spacing={2}>
                                <Grid item xs={12} md={6}>
                                    {renderFunctionalLevelSelector(
                                        skillsData.sitting?.floor,
                                        (value) => handleNestedFieldChange('sitting', 'floor', value),
                                        'Floor Sitting'
                                    )}
                                </Grid>
                                <Grid item xs={12} md={6}>
                                    {renderFunctionalLevelSelector(
                                        skillsData.sitting?.bench,
                                        (value) => handleNestedFieldChange('sitting', 'bench', value),
                                        'Bench Sitting'
                                    )}
                                </Grid>
                            </Grid>
                        </Box>

                        <Divider sx={{ my: 2 }} />

                        <Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
                                <MoveDownIcon sx={{ fontSize: 18, color: 'primary.main', mr: 1 }} />
                                <Typography variant="subtitle2" fontWeight={600} color="primary.main">
                                    Transfer Abilities
                                </Typography>
                            </Box>
                            <Grid container spacing={2}>
                                <Grid item xs={12}>
                                    {renderFunctionalLevelSelector(
                                        skillsData.transfers?.level,
                                        (value) => handleNestedFieldChange('transfers', 'level', value),
                                        'Transfer Level'
                                    )}
                                </Grid>
                                <Grid item xs={12}>
                                    <TextField
                                        fullWidth
                                        size="small"
                                        label="Transfer Description"
                                        value={skillsData.transfers?.description || ''}
                                        onChange={(e) => handleNestedFieldChange('transfers', 'description', e.target.value)}
                                        placeholder="Methods, assistance needed..."
                                        multiline
                                        rows={3}
                                    />
                                </Grid>
                            </Grid>
                        </Box>
                    </Paper>
                </Grid>

                <Grid item xs={12} md={6}>
                    <Paper 
                        elevation={0} 
                        sx={{ 
                            p: 2, 
                            border: '1px solid', 
                            borderColor: 'grey.200',
                            borderRadius: 2,
                            height: 500, width: '100%'
                        }}
                    >
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
                            <EatingIcon sx={{ fontSize: 18, color: 'primary.main', mr: 1 }} />
                            <Typography variant="subtitle1" fontWeight={600}>
                                Self Care Activities
                            </Typography>
                        </Box>

                        <Grid container spacing={2} direction='column'>
                            <Grid item xs={12} md={6}>
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1, mr:2 }}>
                                    <EatingIcon sx={{ mr: 1, fontSize: 16 }} />
                                    <Typography variant="body2">Feeding</Typography>
                                </Box>
                                {renderFunctionalLevelSelector(
                                    skillsData.selfCare?.feeding,
                                    (value) => handleNestedFieldChange('selfCare', 'feeding', value),
                                    'Feeding Level'
                                )}
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1, mr:2 }}>
                                    <DressingIcon sx={{ mr: 1, fontSize: 16 }} />
                                    <Typography variant="body2">Dressing</Typography>
                                </Box>
                                {renderFunctionalLevelSelector(
                                    skillsData.selfCare?.dressing,
                                    (value) => handleNestedFieldChange('selfCare', 'dressing', value),
                                    'Dressing Level'
                                )}
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1, mr:2 }}>
                                    <HygieneIcon sx={{ mr: 1, fontSize: 16 }} />
                                    <Typography variant="body2">Hygiene</Typography>
                                </Box>
                                {renderFunctionalLevelSelector(
                                    skillsData.selfCare?.hygiene,
                                    (value) => handleNestedFieldChange('selfCare', 'hygiene', value),
                                    'Hygiene Level'
                                )}
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1, mr:2 }}>
                                    <ToiletIcon sx={{ mr: 1, fontSize: 16 }} />
                                    <Typography variant="body2">Toileting</Typography>
                                </Box>
                                {renderFunctionalLevelSelector(
                                    skillsData.selfCare?.toileting,
                                    (value) => handleNestedFieldChange('selfCare', 'toileting', value),
                                    'Toileting Level'
                                )}
                            </Grid>
                        </Grid>
                    </Paper>
                </Grid>

                {/* Row 2: Ambulatory Status & Wheelchair Control */}
                <Grid item xs={12} md={6}>
                    <Paper 
                        elevation={0} 
                        sx={{ 
                            p: 2, 
                            border: '1px solid', 
                            borderColor: 'grey.200',
                            borderRadius: 2,
                            height: 500, width: '100%'
                        }}
                    >
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
                            <WalkIcon sx={{ fontSize: 18, color: 'primary.main', mr: 1 }} />
                            <Typography variant="subtitle1" fontWeight={600}>
                                Ambulatory Status
                            </Typography>
                        </Box>

                        <Box sx={{ mb: 2 }}>
                            <FormControlLabel
                                control={
                                    <Switch
                                        checked={skillsData.ambulatory?.status || false}
                                        onChange={(e) => handleNestedFieldChange('ambulatory', 'status', e.target.checked)}
                                    />
                                }
                                label={
                                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                        <Typography variant="body2">
                                            Is the student ambulatory?
                                        </Typography>
                                        <Chip 
                                            label={skillsData.ambulatory?.status ? 'Yes' : 'No'} 
                                            color={skillsData.ambulatory?.status ? 'success' : 'default'}
                                            size="small"
                                            sx={{ ml: 1 }}
                                        />
                                    </Box>
                                }
                            />
                        </Box>

                        {skillsData.ambulatory?.status && (
                            <>
                                <Box sx={{ mb: 2 }}>
                                    <Typography variant="body2" fontWeight={600} gutterBottom>
                                        Ambulatory Conditions:
                                    </Typography>
                                    <FormGroup>
                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    checked={skillsData.ambulatory?.conditions?.exercise || false}
                                                    onChange={(e) => handleDeepNestedFieldChange('ambulatory', 'conditions', 'exercise', e.target.checked)}
                                                />
                                            }
                                            label="Exercise"
                                        />
                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    checked={skillsData.ambulatory?.conditions?.household || false}
                                                    onChange={(e) => handleDeepNestedFieldChange('ambulatory', 'conditions', 'household', e.target.checked)}
                                                />
                                            }
                                            label="Household"
                                        />
                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    checked={skillsData.ambulatory?.conditions?.community || false}
                                                    onChange={(e) => handleDeepNestedFieldChange('ambulatory', 'conditions', 'community', e.target.checked)}
                                                />
                                            }
                                            label="Community"
                                        />
                                    </FormGroup>
                                </Box>

                                <Box>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={skillsData.ambulatory?.assistiveDevice?.used || false}
                                                onChange={(e) => handleDeepNestedFieldChange('ambulatory', 'assistiveDevice', 'used', e.target.checked)}
                                            />
                                        }
                                        label="Uses Assistive Device"
                                    />
                                    {skillsData.ambulatory?.assistiveDevice?.used && (
                                        <TextField
                                            fullWidth
                                            size="small"
                                            label="Describe Assistive Device"
                                            value={skillsData.ambulatory?.assistiveDevice?.description || ''}
                                            onChange={(e) => handleDeepNestedFieldChange('ambulatory', 'assistiveDevice', 'description', e.target.value)}
                                            placeholder="Describe the assistive device..."
                                            multiline
                                            rows={2}
                                            sx={{ mt: 1 }}
                                        />
                                    )}
                                </Box>
                            </>
                        )}
                    </Paper>
                </Grid>

                <Grid item xs={12} md={6}>
                    <Paper 
                        elevation={0} 
                        sx={{ 
                            p: 2, 
                            border: '1px solid', 
                            borderColor: 'grey.200',
                            borderRadius: 2,
                            height: 500, width: '100%'
                        }}
                    >
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
                            <WheelchairIcon sx={{ fontSize: 18, color: 'primary.main', mr: 1 }} />
                            <Typography variant="subtitle1" fontWeight={600}>
                                Wheelchair Control & Development
                            </Typography>
                        </Box>

                        <Box sx={{ mb: 2 }}>
                            <Typography variant="body2" fontWeight={600} gutterBottom color="primary.main">
                                Wheelchair Control
                            </Typography>
                            <Grid container spacing={2}>
                                <Grid item xs={12} md={6}>
                                    <Typography variant="body2" gutterBottom>Control Type:</Typography>
                                    <FormGroup>
                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    checked={skillsData.wheelchairControl?.dependent || false}
                                                    onChange={(e) => handleNestedFieldChange('wheelchairControl', 'dependent', e.target.checked)}
                                                />
                                            }
                                            label="Dependent"
                                        />
                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    checked={skillsData.wheelchairControl?.independent || false}
                                                    onChange={(e) => handleNestedFieldChange('wheelchairControl', 'independent', e.target.checked)}
                                                />
                                            }
                                            label="Independent"
                                        />
                                    </FormGroup>
                                </Grid>
                                
                                <Grid item xs={12} md={6}>
                                    <Typography variant="body2" gutterBottom>Propulsion:</Typography>
                                    <FormGroup>
                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    checked={skillsData.wheelchairControl?.selfPropelManual || false}
                                                    onChange={(e) => handleNestedFieldChange('wheelchairControl', 'selfPropelManual', e.target.checked)}
                                                />
                                            }
                                            label="Manual"
                                        />
                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    checked={skillsData.wheelchairControl?.selfPropelPower || false}
                                                    onChange={(e) => handleNestedFieldChange('wheelchairControl', 'selfPropelPower', e.target.checked)}
                                                />
                                            }
                                            label="Power"
                                        />
                                    </FormGroup>
                                </Grid>

                                <Grid item xs={12}>
                                    <FormControl fullWidth size="small">
                                        <InputLabel>Distance Capabilities</InputLabel>
                                        <Select
                                            value={skillsData.wheelchairControl?.distances || ''}
                                            onChange={(e) => handleNestedFieldChange('wheelchairControl', 'distances', e.target.value)}
                                            label="Distance Capabilities"
                                        >
                                            {distanceOptions.map((distance) => (
                                                <MenuItem key={distance} value={distance.toLowerCase()}>
                                                    {distance}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>
                                </Grid>
                            </Grid>
                        </Box>

                        <Divider sx={{ my: 1.5 }} />

                        <Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
                                <DevelopmentIcon sx={{ fontSize: 18, color: 'primary.main', mr: 1 }} />
                                <Typography variant="body2" fontWeight={600} color="primary.main">
                                    Motor Development
                                </Typography>
                            </Box>
                            <Grid container spacing={2}>
                                <Grid item xs={12}>
                                    <TextField
                                        fullWidth
                                        size="small"
                                        label="Gross Motor Ability"
                                        value={skillsData.developmentalStatus?.grossMotor || ''}
                                        onChange={(e) => handleNestedFieldChange('developmentalStatus', 'grossMotor', e.target.value)}
                                        placeholder="Balance, coordination, strength..."
                                    />
                                </Grid>
                                <Grid item xs={12}>
                                    <TextField
                                        fullWidth
                                        size="small"
                                        label="Fine Motor Ability"
                                        value={skillsData.developmentalStatus?.fineMotor || ''}
                                        onChange={(e) => handleNestedFieldChange('developmentalStatus', 'fineMotor', e.target.value)}
                                        placeholder="Hand function, manipulation..."
                                    />
                                </Grid>
                            </Grid>
                        </Box>
                    </Paper>
                </Grid>

                {/* Row 3: Equipment Frame & Wheels + Safety Features */}
                <Grid item xs={12} md={6}>
                    <Paper 
                        elevation={0} 
                        sx={{ 
                            p: 2, 
                            border: '1px solid', 
                            borderColor: 'grey.200',
                            borderRadius: 2,
                            height: 500, width: '100%'
                        }}
                    >
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
                            <BuildIcon sx={{ fontSize: 18, color: 'primary.main', mr: 1 }} />
                            <Typography variant="subtitle1" fontWeight={600}>
                                Equipment Frame & Wheels
                            </Typography>
                        </Box>

                        <Grid container spacing={2}>
                            {/* Frame Type */}
                            <Grid item xs={12}>
                                <FormControl fullWidth size="small">
                                    <InputLabel>Type of Frame</InputLabel>
                                    <Select
                                        value={skillsData.equipmentSpecs?.frameType || ''}
                                        onChange={(e) => handleNestedFieldChange('equipmentSpecs', 'frameType', e.target.value)}
                                        label="Type of Frame"
                                    >
                                        {frameTypes.map((type) => (
                                            <MenuItem key={type} value={type}>
                                                {type}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>

                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    size="small"
                                    label="Frame Medical Justification"
                                    value={skillsData.equipmentSpecs?.frameJustification || ''}
                                    onChange={(e) => handleNestedFieldChange('equipmentSpecs', 'frameJustification', e.target.value)}
                                    placeholder="Medical necessity for frame type..."
                                    multiline
                                    rows={2}
                                />
                            </Grid>

                            {/* Wheel Rims */}
                            <Grid item xs={12}>
                                <FormControl fullWidth size="small">
                                    <InputLabel>Type of Wheel Rims</InputLabel>
                                    <Select
                                        value={skillsData.equipmentSpecs?.wheelRimType || ''}
                                        onChange={(e) => handleNestedFieldChange('equipmentSpecs', 'wheelRimType', e.target.value)}
                                        label="Type of Wheel Rims"
                                    >
                                        {wheelRimTypes.map((type) => (
                                            <MenuItem key={type} value={type}>
                                                {type}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>

                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    size="small"
                                    label="Wheel Rim Medical Justification"
                                    value={skillsData.equipmentSpecs?.wheelRimJustification || ''}
                                    onChange={(e) => handleNestedFieldChange('equipmentSpecs', 'wheelRimJustification', e.target.value)}
                                    placeholder="Medical necessity for wheel rim type..."
                                    multiline
                                    rows={2}
                                />
                            </Grid>
                        </Grid>
                    </Paper>
                </Grid>

                <Grid item xs={12} md={6}>
                    <Paper 
                        elevation={0} 
                        sx={{ 
                            p: 2, 
                            border: '1px solid', 
                            borderColor: 'grey.200',
                            borderRadius: 2,
                            height: 500, width: '100%'
                        }}
                    >
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
                            <BuildIcon sx={{ fontSize: 18, color: 'primary.main', mr: 1 }} />
                            <Typography variant="subtitle1" fontWeight={600}>
                                Safety Features & Other Equipment
                            </Typography>
                        </Box>

                        <Typography variant="body2" fontWeight={600} gutterBottom>
                            Safety Features:
                        </Typography>

                        <Grid container spacing={2}>
                            <Grid item xs={12}>
                                <FormControlLabel
                                    control={
                                        <Checkbox
                                            checked={skillsData.equipmentSpecs?.antiTippers || false}
                                            onChange={(e) => handleNestedFieldChange('equipmentSpecs', 'antiTippers', e.target.checked)}
                                        />
                                    }
                                    label="Anti-Tippers"
                                />
                                {skillsData.equipmentSpecs?.antiTippers && (
                                    <TextField
                                        fullWidth
                                        size="small"
                                        label="Anti-Tipper Justification"
                                        value={skillsData.equipmentSpecs?.antiTipperJustification || ''}
                                        onChange={(e) => handleNestedFieldChange('equipmentSpecs', 'antiTipperJustification', e.target.value)}
                                        sx={{ mt: 1 }}
                                    />
                                )}
                            </Grid>

                            <Grid item xs={12}>
                                <FormControlLabel
                                    control={
                                        <Checkbox
                                            checked={skillsData.equipmentSpecs?.transitOption || false}
                                            onChange={(e) => handleNestedFieldChange('equipmentSpecs', 'transitOption', e.target.checked)}
                                        />
                                    }
                                    label="Transit Option"
                                />
                                {skillsData.equipmentSpecs?.transitOption && (
                                    <TextField
                                        fullWidth
                                        size="small"
                                        label="Transit Option Justification"
                                        value={skillsData.equipmentSpecs?.transitJustification || ''}
                                        onChange={(e) => handleNestedFieldChange('equipmentSpecs', 'transitJustification', e.target.value)}
                                        sx={{ mt: 1 }}
                                    />
                                )}
                            </Grid>

                            <Grid item xs={12}>
                                <FormControlLabel
                                    control={
                                        <Checkbox
                                            checked={skillsData.equipmentSpecs?.extensionHandles || false}
                                            onChange={(e) => handleNestedFieldChange('equipmentSpecs', 'extensionHandles', e.target.checked)}
                                        />
                                    }
                                    label="Extension Handles"
                                />
                                {skillsData.equipmentSpecs?.extensionHandles && (
                                    <TextField
                                        fullWidth
                                        size="small"
                                        label="Extension Handle Justification"
                                        value={skillsData.equipmentSpecs?.extensionHandleJustification || ''}
                                        onChange={(e) => handleNestedFieldChange('equipmentSpecs', 'extensionHandleJustification', e.target.value)}
                                        sx={{ mt: 1 }}
                                    />
                                )}
                            </Grid>

                            {/* Other Equipment */}
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    size="small"
                                    label="Other Equipment & Justification"
                                    value={skillsData.equipmentSpecs?.otherEquipment || ''}
                                    onChange={(e) => handleNestedFieldChange('equipmentSpecs', 'otherEquipment', e.target.value)}
                                    placeholder="Other equipment needs..."
                                    multiline
                                    rows={2}
                                />
                            </Grid>
                        </Grid>
                    </Paper>
                </Grid>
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
                        You have unsaved changes in this functional skills assessment. Would you like to save your progress and mark this module as complete before going back to the assessment dashboard?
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

export default FunctionalSkillsSection;