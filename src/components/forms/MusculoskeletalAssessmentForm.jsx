// src/Pages/assistive/Assessment/MusculoskeletalAssessmentForm.jsx
import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Grid,
    Card,
    CardContent,
    TextField,
    Button,
    FormControl,
    FormLabel,
    RadioGroup,
    FormControlLabel,
    Radio,
    Checkbox,
    Select,
    MenuItem,
    InputLabel,
    Alert,
    Container,
    Paper,
    Divider,
    CircularProgress,
    Snackbar,
    IconButton,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    FormHelperText,
    Slider,
    Switch
} from '@mui/material';
import {
    ArrowBack as ArrowBackIcon,
    Save as SaveIcon,
    CheckCircle as CheckCircleIcon,
    Warning as WarningIcon,
    ExpandMore as ExpandMoreIcon,
    Accessibility as AccessibilityIcon,
    FitnessCenter as FitnessCenterIcon,
    Psychology as PsychologyIcon,
    Close as CloseIcon
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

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
    musculoskeletalStatus: {
        // A. Pelvis/Hip
        pelvisHip: {
            pelvicTilt: {
                type: 'neutral',
                description: ''
            },
            pelvicObliquity: {
                present: false,
                higherSide: '',
                forwardSide: ''
            },
            thighLength: {
                left: '',
                right: ''
            },
            windsweptLowerExtremities: {
                direction: 'none'
            },
            hipDislocation: {
                present: false,
                side: ''
            },
            customModifications: {
                solidSeat: {
                    needed: false,
                    justification: ''
                },
                hipPositioners: {
                    needed: false,
                    justification: ''
                },
                splitLengthSeat: {
                    needed: false,
                    justification: ''
                },
                positioningBelt: {
                    needed: false,
                    justification: ''
                }
            }
        },

        // B. Skin
        skin: {
            sensoryImpairment: {
                present: false,
                location: ''
            },
            skinBreakdown: {
                history: false,
                location: ''
            },
            currentPressureRelief: '',
            customModifications: {
                specializedCushion: {
                    needed: false,
                    justification: ''
                }
            }
        },

        // C. Trunk/Head
        trunkHead: {
            spinalDeformities: {
                kyphosis: {
                    present: false,
                    fixed: false,
                    correctable: false
                },
                lordosis: {
                    present: false,
                    fixed: false,
                    correctable: false
                },
                scoliosis: {
                    present: false,
                    fixed: false,
                    correctable: false,
                    cCurveLocation: '',
                    sCurveLocation: ''
                }
            },
            postureInSitting: '',
            postureWhenTired: {
                changes: false,
                description: ''
            },
            headControl: {
                erectPercentage: '80-100',
                nonErectPosition: ''
            },
            customModifications: {
                solidBack: {
                    needed: false,
                    justification: ''
                },
                lateralTrunkSupports: {
                    needed: false,
                    justification: ''
                },
                tiltInSpace: {
                    needed: false,
                    justification: ''
                },
                harnessSystem: {
                    needed: false,
                    justification: ''
                },
                headControlSystem: {
                    needed: false,
                    justification: ''
                }
            }
        },

        // D. Lower Extremities
        lowerExtremities: {
            tone: {
                left: '',
                right: ''
            },
            rangeOfMotion: {
                hip: {
                    left: '',
                    right: ''
                },
                knee: {
                    left: '',
                    right: ''
                },
                ankle: {
                    left: '',
                    right: ''
                }
            },
            lowerLegLength: {
                left: '',
                right: ''
            },
            patternsLimitingMovement: '',
            customModifications: {
                medialKneeSupport: {
                    needed: false,
                    justification: ''
                },
                lateralKneeSupport: {
                    needed: false,
                    justification: ''
                },
                footrestsAndStraps: {
                    needed: false,
                    justification: ''
                }
            }
        },

        // E. Upper Extremities
        upperExtremities: {
            tone: {
                left: '',
                right: ''
            },
            rangeOfMotion: {
                shoulder: {
                    left: '',
                    right: ''
                },
                elbow: {
                    left: '',
                    right: ''
                },
                wrist: {
                    left: '',
                    right: ''
                }
            },
            patternsLimitingMovement: '',
            customModifications: {
                upperExtremitySupportSurface: {
                    needed: false,
                    justification: ''
                },
                elbowBlocks: {
                    needed: false,
                    justification: ''
                },
                armRestType: {
                    needed: false,
                    justification: ''
                }
            }
        }
    }
});

const MusculoskeletalAssessmentForm = () => {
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

    // Form data state - Initialize with default structure
    const [formData, setFormData] = useState(getDefaultFormData());

    // Load assessment data on component mount
    useEffect(() => {
        if (assessmentId) {
            loadAssessmentData();
        }
    }, [assessmentId]);

    const loadAssessmentData = async () => {
        setLoading(true);
        try {
            const response = await AssessmentService.getAssessmentById(assessmentId);
            const assessmentData = response.data || response;
            setAssessment(assessmentData);

            // Deep merge existing data with default structure
            if (assessmentData.musculoskeletalStatus) {
                setFormData(prev => ({
                    ...prev,
                    musculoskeletalStatus: deepMerge(
                        prev.musculoskeletalStatus,
                        assessmentData.musculoskeletalStatus
                    )
                }));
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

    // Form validation
    const validateForm = () => {
        const newErrors = {};

        // Check for required justifications
        const validateJustifications = (section, sectionName, sectionData) => {
            if (sectionData?.customModifications) {
                Object.entries(sectionData.customModifications).forEach(([key, mod]) => {
                    if (mod?.needed && (!mod?.justification || mod.justification.trim().length < 10)) {
                        newErrors[`${section}.customModifications.${key}.justification`] = 
                            `Medical justification required for ${key} (minimum 10 characters)`;
                    }
                });
            }
        };

        // Validate each section
        validateJustifications('pelvisHip', 'Pelvis/Hip', formData.musculoskeletalStatus?.pelvisHip);
        validateJustifications('skin', 'Skin', formData.musculoskeletalStatus?.skin);
        validateJustifications('trunkHead', 'Trunk/Head', formData.musculoskeletalStatus?.trunkHead);
        validateJustifications('lowerExtremities', 'Lower Extremities', formData.musculoskeletalStatus?.lowerExtremities);
        validateJustifications('upperExtremities', 'Upper Extremities', formData.musculoskeletalStatus?.upperExtremities);

        // Validate measurements
        const validateMeasurement = (value, min, max, fieldName) => {
            if (value !== '' && value !== null && value !== undefined) {
                const numValue = parseFloat(value);
                if (isNaN(numValue) || numValue < min || numValue > max) {
                    newErrors[fieldName] = `${fieldName} must be between ${min} and ${max}`;
                }
            }
        };

        // Validate thigh lengths
        validateMeasurement(safeGet(formData, 'musculoskeletalStatus.pelvisHip.thighLength.left'), 0, 50, 'Left Thigh Length');
        validateMeasurement(safeGet(formData, 'musculoskeletalStatus.pelvisHip.thighLength.right'), 0, 50, 'Right Thigh Length');

        // Validate leg lengths
        validateMeasurement(safeGet(formData, 'musculoskeletalStatus.lowerExtremities.lowerLegLength.left'), 0, 50, 'Left Leg Length');
        validateMeasurement(safeGet(formData, 'musculoskeletalStatus.lowerExtremities.lowerLegLength.right'), 0, 50, 'Right Leg Length');

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Handle form input changes
    const handleInputChange = (path, value) => {
        setFormData(prev => {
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
    };

    // Handle form submission
    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!validateForm()) {
            showSnackbar('Please correct the errors in the form', 'error');
            return;
        }

        setSaving(true);
        try {
            await AssessmentService.updateAssessment(assessmentId, formData);
            showSnackbar('Musculoskeletal assessment updated successfully!', 'success');

            // Navigate back to assessment detail
            setTimeout(() => {
                navigate(`/cp/assessments/${assessmentId}`);
            }, 1500);
        } catch (error) {
            console.error('Error saving assessment:', error);
            showSnackbar(error.message || 'Failed to save assessment', 'error');
        } finally {
            setSaving(false);
        }
    };

    const handleBack = () => {
        navigate(`/cp/assessments/${assessmentId}`);
    };

    // Custom modification component
    const CustomModificationSection = ({ section, title, modifications }) => {
        if (!modifications) return null;
        
        return (
            <Card variant="outlined" sx={{ mt: 1 }}>
                <CardContent sx={{ p: 1 }}>
                    <Typography variant="h6" color="primary">
                        Custom Modifications - {title}
                    </Typography>
                    <Grid container spacing={1}>
                        {Object.entries(modifications).map(([key, mod]) => (
                            <Grid item xs={12} key={key}>
                                <Box sx={{ p: 1, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
                                    <FormControlLabel
                                        control={
                                            <Switch
                                                checked={mod?.needed || false}
                                                onChange={(e) => handleInputChange(
                                                    `musculoskeletalStatus.${section}.customModifications.${key}.needed`,
                                                    e.target.checked
                                                )}
                                            />
                                        }
                                        label={key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                                    />
                                    {mod?.needed && (
                                        <TextField
                                            
                                            label="Medical Justification *"
                                            multiline
                                            rows={2}
                                            value={mod?.justification || ''}
                                            onChange={(e) => handleInputChange(
                                                `musculoskeletalStatus.${section}.customModifications.${key}.justification`,
                                                e.target.value
                                            )}
                                            error={!!errors[`${section}.customModifications.${key}.justification`]}
                                            helperText={errors[`${section}.customModifications.${key}.justification`]}
                                            sx={{ mt: 1 , width: '100%'}}
                                            placeholder="Provide detailed medical justification for this modification..."
                                        />
                                    )}
                                </Box>
                            </Grid>
                        ))}
                    </Grid>
                </CardContent>
            </Card>
        );
    };

    if (loading) {
        return (
            <Container maxWidth="lg" sx={{ py: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '200px' }}>
                    <CircularProgress />
                    <Typography sx={{ ml: 2 }}>Loading musculoskeletal assessment...</Typography>
                </Box>
            </Container>
        );
    }

    return (
        <LocalizationProvider dateAdapter={AdapterDateFns}>
            <Container maxWidth="lg" sx={{ py: 1 }}>
                {/* Header */}
                <Paper elevation={0} sx={{ p: 1, borderRadius: 3, bgcolor: 'warning.50' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <IconButton onClick={handleBack} sx={{ mr: 1 }}>
                                <ArrowBackIcon />
                            </IconButton>
                            <Box>
                                <Typography variant="h5" fontWeight={600} color="warning.main">
                                    Musculoskeletal Assessment
                                </Typography>
                                <Typography variant="subtitle1" color="text.secondary">
                                    Physical Status & Positioning Analysis
                                </Typography>
                            </Box>
                        </Box>
                        <FitnessCenterIcon sx={{ fontSize: 48, color: 'warning.main', opacity: 0.7 }} />
                    </Box>
                </Paper>

                <form onSubmit={handleSubmit}>
                    {/* A. Pelvis/Hip Section */}
                    <Accordion defaultExpanded sx={{ mt: 1 }}>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                            <Typography variant="h6" fontWeight={600}>
                                A. Pelvis & Hip Assessment
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails sx={{ p: 1 }}>
                            <Grid container spacing={2}>
                                {/* Pelvic Tilt */}
                                <Grid item xs={12} md={6}>
                                    <FormControl fullWidth>
                                        <FormLabel>Pelvic Tilt</FormLabel>
                                        <RadioGroup
                                            value={safeGet(formData, 'musculoskeletalStatus.pelvisHip.pelvicTilt.type', 'neutral')}
                                            onChange={(e) => handleInputChange('musculoskeletalStatus.pelvisHip.pelvicTilt.type', e.target.value)}
                                        >
                                            <FormControlLabel value="neutral" control={<Radio />} label="Neutral" />
                                            <FormControlLabel value="anterior" control={<Radio />} label="Anterior" />
                                            <FormControlLabel value="posterior" control={<Radio />} label="Posterior" />
                                        </RadioGroup>
                                    </FormControl>
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Pelvic Tilt Description"
                                        multiline
                                        rows={2}
                                        value={safeGet(formData, 'musculoskeletalStatus.pelvisHip.pelvicTilt.description')}
                                        onChange={(e) => handleInputChange('musculoskeletalStatus.pelvisHip.pelvicTilt.description', e.target.value)}
                                    />
                                </Grid>

                                {/* Pelvic Obliquity */}
                                <Grid item xs={12}>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={safeGet(formData, 'musculoskeletalStatus.pelvisHip.pelvicObliquity.present', false)}
                                                onChange={(e) => handleInputChange('musculoskeletalStatus.pelvisHip.pelvicObliquity.present', e.target.checked)}
                                            />
                                        }
                                        label="Pelvic Obliquity Present"
                                    />
                                </Grid>

                                {safeGet(formData, 'musculoskeletalStatus.pelvisHip.pelvicObliquity.present') && (
                                    <>
                                        <Grid item xs={12} md={6}>
                                            <FormControl fullWidth>
                                                <InputLabel>Higher Side</InputLabel>
                                                <Select
                                                    value={safeGet(formData, 'musculoskeletalStatus.pelvisHip.pelvicObliquity.higherSide')}
                                                    onChange={(e) => handleInputChange('musculoskeletalStatus.pelvisHip.pelvicObliquity.higherSide', e.target.value)}
                                                    label="Higher Side"
                                                >
                                                    <MenuItem value="left">Left</MenuItem>
                                                    <MenuItem value="right">Right</MenuItem>
                                                </Select>
                                            </FormControl>
                                        </Grid>
                                        <Grid item xs={12} md={6}>
                                            <FormControl fullWidth>
                                                <InputLabel>Forward Side</InputLabel>
                                                <Select
                                                    value={safeGet(formData, 'musculoskeletalStatus.pelvisHip.pelvicObliquity.forwardSide')}
                                                    onChange={(e) => handleInputChange('musculoskeletalStatus.pelvisHip.pelvicObliquity.forwardSide', e.target.value)}
                                                    label="Forward Side"
                                                >
                                                    <MenuItem value="left">Left</MenuItem>
                                                    <MenuItem value="right">Right</MenuItem>
                                                </Select>
                                            </FormControl>
                                        </Grid>
                                    </>
                                )}

                                {/* Thigh Length */}
                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Left Thigh Length (inches)"
                                        type="number"
                                        value={safeGet(formData, 'musculoskeletalStatus.pelvisHip.thighLength.left')}
                                        onChange={(e) => handleInputChange('musculoskeletalStatus.pelvisHip.thighLength.left', e.target.value)}
                                        inputProps={{ min: 0, max: 50, step: 0.1 }}
                                    />
                                </Grid>
                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Right Thigh Length (inches)"
                                        type="number"
                                        value={safeGet(formData, 'musculoskeletalStatus.pelvisHip.thighLength.right')}
                                        onChange={(e) => handleInputChange('musculoskeletalStatus.pelvisHip.thighLength.right', e.target.value)}
                                        inputProps={{ min: 0, max: 50, step: 0.1 }}
                                    />
                                </Grid>

                                {/* Windswept Lower Extremities */}
                                <Grid item xs={12}>
                                    <FormControl fullWidth>
                                        <FormLabel>Windswept Lower Extremities</FormLabel>
                                        <RadioGroup
                                            value={safeGet(formData, 'musculoskeletalStatus.pelvisHip.windsweptLowerExtremities.direction', 'none')}
                                            onChange={(e) => handleInputChange('musculoskeletalStatus.pelvisHip.windsweptLowerExtremities.direction', e.target.value)}
                                        >
                                            <FormControlLabel value="none" control={<Radio />} label="None" />
                                            <FormControlLabel value="left" control={<Radio />} label="To the Left" />
                                            <FormControlLabel value="right" control={<Radio />} label="To the Right" />
                                        </RadioGroup>
                                    </FormControl>
                                </Grid>

                                {/* Hip Dislocation */}
                                <Grid item xs={12}>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={safeGet(formData, 'musculoskeletalStatus.pelvisHip.hipDislocation.present', false)}
                                                onChange={(e) => handleInputChange('musculoskeletalStatus.pelvisHip.hipDislocation.present', e.target.checked)}
                                            />
                                        }
                                        label="Hip Dislocation Present"
                                    />
                                </Grid>

                                {safeGet(formData, 'musculoskeletalStatus.pelvisHip.hipDislocation.present') && (
                                    <Grid item xs={12} md={6}>
                                        <FormControl fullWidth>
                                            <InputLabel>Affected Side</InputLabel>
                                            <Select
                                                value={safeGet(formData, 'musculoskeletalStatus.pelvisHip.hipDislocation.side')}
                                                onChange={(e) => handleInputChange('musculoskeletalStatus.pelvisHip.hipDislocation.side', e.target.value)}
                                                label="Affected Side"
                                            >
                                                <MenuItem value="left">Left</MenuItem>
                                                <MenuItem value="right">Right</MenuItem>
                                                <MenuItem value="bilateral">Bilateral</MenuItem>
                                            </Select>
                                        </FormControl>
                                    </Grid>
                                )}
                            </Grid>

                            <CustomModificationSection 
                                section="pelvisHip"
                                title="Pelvis/Hip"
                                modifications={safeGet(formData, 'musculoskeletalStatus.pelvisHip.customModifications', {})}
                            />
                        </AccordionDetails>
                    </Accordion>

                    {/* B. Skin Section */}
                    <Accordion sx={{ mt: 1 }}>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                            <Typography variant="h6" fontWeight={600}>
                                B. Skin Assessment
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails sx={{ p: 1 }}>
                            <Grid container spacing={2}>
                                {/* Sensory Impairment */}
                                <Grid item xs={12}>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={safeGet(formData, 'musculoskeletalStatus.skin.sensoryImpairment.present', false)}
                                                onChange={(e) => handleInputChange('musculoskeletalStatus.skin.sensoryImpairment.present', e.target.checked)}
                                            />
                                        }
                                        label="Sensory Impairment Present"
                                    />
                                </Grid>

                                {safeGet(formData, 'musculoskeletalStatus.skin.sensoryImpairment.present') && (
                                    <Grid item xs={12}>
                                        <TextField
                                            fullWidth
                                            label="Sensory Impairment Location"
                                            value={safeGet(formData, 'musculoskeletalStatus.skin.sensoryImpairment.location')}
                                            onChange={(e) => handleInputChange('musculoskeletalStatus.skin.sensoryImpairment.location', e.target.value)}
                                            multiline
                                            rows={2}
                                        />
                                    </Grid>
                                )}

                                {/* Skin Breakdown History */}
                                <Grid item xs={12}>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={safeGet(formData, 'musculoskeletalStatus.skin.skinBreakdown.history', false)}
                                                onChange={(e) => handleInputChange('musculoskeletalStatus.skin.skinBreakdown.history', e.target.checked)}
                                            />
                                        }
                                        label="History of Skin Breakdown"
                                    />
                                </Grid>

                                {safeGet(formData, 'musculoskeletalStatus.skin.skinBreakdown.history') && (
                                    <Grid item xs={12}>
                                        <TextField
                                            fullWidth
                                            label="Skin Breakdown Location & Details"
                                            value={safeGet(formData, 'musculoskeletalStatus.skin.skinBreakdown.location')}
                                            onChange={(e) => handleInputChange('musculoskeletalStatus.skin.skinBreakdown.location', e.target.value)}
                                            multiline
                                            rows={2}
                                        />
                                    </Grid>
                                )}

                                {/* Current Pressure Relief */}
                                <Grid item xs={12}>
                                    <TextField
                                        fullWidth
                                        label="Current Pressure Relief Methods"
                                        value={safeGet(formData, 'musculoskeletalStatus.skin.currentPressureRelief')}
                                        onChange={(e) => handleInputChange('musculoskeletalStatus.skin.currentPressureRelief', e.target.value)}
                                        multiline
                                        rows={2}
                                        placeholder="Describe current pressure relief techniques, equipment, or methods used..."
                                    />
                                </Grid>
                            </Grid>

                            <CustomModificationSection 
                                section="skin"
                                title="Skin"
                                modifications={safeGet(formData, 'musculoskeletalStatus.skin.customModifications', {})}
                            />
                        </AccordionDetails>
                    </Accordion>

                    {/* C. Trunk/Head Section */}
                    <Accordion sx={{ mt: 1 }}>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                            <Typography variant="h6" fontWeight={600}>
                                C. Trunk & Head Assessment
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails sx={{ p: 1 }}>
                            <Grid container spacing={2}>
                                {/* Spinal Deformities */}
                                <Grid item xs={12}>
                                    <Typography variant="subtitle1" fontWeight={600}>
                                        Spinal Deformities
                                    </Typography>
                                </Grid>

                                {/* Kyphosis */}
                                <Grid item xs={12} md={4}>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={safeGet(formData, 'musculoskeletalStatus.trunkHead.spinalDeformities.kyphosis.present', false)}
                                                onChange={(e) => handleInputChange('musculoskeletalStatus.trunkHead.spinalDeformities.kyphosis.present', e.target.checked)}
                                            />
                                        }
                                        label="Kyphosis Present"
                                    />
                                    {safeGet(formData, 'musculoskeletalStatus.trunkHead.spinalDeformities.kyphosis.present') && (
                                        <Box sx={{ ml: 2 }}>
                                            <FormControlLabel
                                                control={
                                                    <Checkbox
                                                        checked={safeGet(formData, 'musculoskeletalStatus.trunkHead.spinalDeformities.kyphosis.fixed', false)}
                                                        onChange={(e) => handleInputChange('musculoskeletalStatus.trunkHead.spinalDeformities.kyphosis.fixed', e.target.checked)}
                                                    />
                                                }
                                                label="Fixed"
                                            />
                                            <FormControlLabel
                                                control={
                                                    <Checkbox
                                                        checked={safeGet(formData, 'musculoskeletalStatus.trunkHead.spinalDeformities.kyphosis.correctable', false)}
                                                        onChange={(e) => handleInputChange('musculoskeletalStatus.trunkHead.spinalDeformities.kyphosis.correctable', e.target.checked)}
                                                    />
                                                }
                                                label="Correctable"
                                            />
                                        </Box>
                                    )}
                                </Grid>

                                {/* Lordosis */}
                                <Grid item xs={12} md={4}>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={safeGet(formData, 'musculoskeletalStatus.trunkHead.spinalDeformities.lordosis.present', false)}
                                                onChange={(e) => handleInputChange('musculoskeletalStatus.trunkHead.spinalDeformities.lordosis.present', e.target.checked)}
                                            />
                                        }
                                        label="Lordosis Present"
                                    />
                                    {safeGet(formData, 'musculoskeletalStatus.trunkHead.spinalDeformities.lordosis.present') && (
                                        <Box sx={{ ml: 2 }}>
                                            <FormControlLabel
                                                control={
                                                    <Checkbox
                                                        checked={safeGet(formData, 'musculoskeletalStatus.trunkHead.spinalDeformities.lordosis.fixed', false)}
                                                        onChange={(e) => handleInputChange('musculoskeletalStatus.trunkHead.spinalDeformities.lordosis.fixed', e.target.checked)}
                                                    />
                                                }
                                                label="Fixed"
                                            />
                                            <FormControlLabel
                                                control={
                                                    <Checkbox
                                                        checked={safeGet(formData, 'musculoskeletalStatus.trunkHead.spinalDeformities.lordosis.correctable', false)}
                                                        onChange={(e) => handleInputChange('musculoskeletalStatus.trunkHead.spinalDeformities.lordosis.correctable', e.target.checked)}
                                                    />
                                                }
                                                label="Correctable"
                                            />
                                        </Box>
                                    )}
                                </Grid>

                                {/* Scoliosis */}
                                <Grid item xs={12} md={4}>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={safeGet(formData, 'musculoskeletalStatus.trunkHead.spinalDeformities.scoliosis.present', false)}
                                                onChange={(e) => handleInputChange('musculoskeletalStatus.trunkHead.spinalDeformities.scoliosis.present', e.target.checked)}
                                            />
                                        }
                                        label="Scoliosis Present"
                                    />
                                    {safeGet(formData, 'musculoskeletalStatus.trunkHead.spinalDeformities.scoliosis.present') && (
                                        <Box sx={{ ml: 2, mt: 1 }}>
                                            <FormControlLabel
                                                control={
                                                    <Checkbox
                                                        checked={safeGet(formData, 'musculoskeletalStatus.trunkHead.spinalDeformities.scoliosis.fixed', false)}
                                                        onChange={(e) => handleInputChange('musculoskeletalStatus.trunkHead.spinalDeformities.scoliosis.fixed', e.target.checked)}
                                                    />
                                                }
                                                label="Fixed"
                                            />
                                            <FormControlLabel
                                                control={
                                                    <Checkbox
                                                        checked={safeGet(formData, 'musculoskeletalStatus.trunkHead.spinalDeformities.scoliosis.correctable', false)}
                                                        onChange={(e) => handleInputChange('musculoskeletalStatus.trunkHead.spinalDeformities.scoliosis.correctable', e.target.checked)}
                                                    />
                                                }
                                                label="Correctable"
                                            />
                                            <TextField
                                                fullWidth
                                                label="C-Curve Location"
                                                value={safeGet(formData, 'musculoskeletalStatus.trunkHead.spinalDeformities.scoliosis.cCurveLocation')}
                                                onChange={(e) => handleInputChange('musculoskeletalStatus.trunkHead.spinalDeformities.scoliosis.cCurveLocation', e.target.value)}
                                                sx={{ mt: 1 }}
                                                size="small"
                                            />
                                            <TextField
                                                fullWidth
                                                label="S-Curve Location"
                                                value={safeGet(formData, 'musculoskeletalStatus.trunkHead.spinalDeformities.scoliosis.sCurveLocation')}
                                                onChange={(e) => handleInputChange('musculoskeletalStatus.trunkHead.spinalDeformities.scoliosis.sCurveLocation', e.target.value)}
                                                sx={{ mt: 1 }}
                                                size="small"
                                            />
                                        </Box>
                                    )}
                                </Grid>

                                {/* Posture in Sitting */}
                                <Grid item xs={12}>
                                    <TextField
                                        fullWidth
                                        label="Posture in Sitting"
                                        value={safeGet(formData, 'musculoskeletalStatus.trunkHead.postureInSitting')}
                                        onChange={(e) => handleInputChange('musculoskeletalStatus.trunkHead.postureInSitting', e.target.value)}
                                        multiline
                                        rows={2}
                                        placeholder="Describe the patient's typical posture when sitting..."
                                    />
                                </Grid>

                                {/* Posture When Tired */}
                                <Grid item xs={12}>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={safeGet(formData, 'musculoskeletalStatus.trunkHead.postureWhenTired.changes', false)}
                                                onChange={(e) => handleInputChange('musculoskeletalStatus.trunkHead.postureWhenTired.changes', e.target.checked)}
                                            />
                                        }
                                        label="Posture Changes When Tired"
                                    />
                                </Grid>

                                {safeGet(formData, 'musculoskeletalStatus.trunkHead.postureWhenTired.changes') && (
                                    <Grid item xs={12}>
                                        <TextField
                                            fullWidth
                                            label="Description of Posture Changes"
                                            value={safeGet(formData, 'musculoskeletalStatus.trunkHead.postureWhenTired.description')}
                                            onChange={(e) => handleInputChange('musculoskeletalStatus.trunkHead.postureWhenTired.description', e.target.value)}
                                            multiline
                                            rows={2}
                                        />
                                    </Grid>
                                )}

                                {/* Head Control */}
                                <Grid item xs={12} md={6}>
                                    <FormControl fullWidth>
                                        <InputLabel>Head Control (Erect Percentage)</InputLabel>
                                        <Select
                                            value={safeGet(formData, 'musculoskeletalStatus.trunkHead.headControl.erectPercentage', '80-100')}
                                            onChange={(e) => handleInputChange('musculoskeletalStatus.trunkHead.headControl.erectPercentage', e.target.value)}
                                            label="Head Control (Erect Percentage)"
                                        >
                                            <MenuItem value="80-100">80-100%</MenuItem>
                                            <MenuItem value="50-79">50-79%</MenuItem>
                                            <MenuItem value="0-49">0-49%</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <FormControl fullWidth>
                                        <InputLabel>Non-Erect Position</InputLabel>
                                        <Select
                                            value={safeGet(formData, 'musculoskeletalStatus.trunkHead.headControl.nonErectPosition')}
                                            onChange={(e) => handleInputChange('musculoskeletalStatus.trunkHead.headControl.nonErectPosition', e.target.value)}
                                            label="Non-Erect Position"
                                        >
                                            <MenuItem value="">None</MenuItem>
                                            <MenuItem value="left">Left</MenuItem>
                                            <MenuItem value="right">Right</MenuItem>
                                            <MenuItem value="forward">Forward</MenuItem>
                                            <MenuItem value="hyperextended">Hyperextended</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Grid>
                            </Grid>

                            <CustomModificationSection 
                                section="trunkHead"
                                title="Trunk/Head"
                                modifications={safeGet(formData, 'musculoskeletalStatus.trunkHead.customModifications', {})}
                            />
                        </AccordionDetails>
                    </Accordion>

                    {/* D. Lower Extremities Section */}
                    <Accordion sx={{ mt: 1 }}>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                            <Typography variant="h6" fontWeight={600}>
                                D. Lower Extremities Assessment
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails sx={{ p: 1 }}>
                            <Grid container spacing={2}>
                                {/* Tone */}
                                <Grid item xs={12}>
                                    <Typography variant="subtitle1" fontWeight={600}>
                                        Muscle Tone
                                    </Typography>
                                </Grid>
                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Left Lower Extremity Tone"
                                        value={safeGet(formData, 'musculoskeletalStatus.lowerExtremities.tone.left')}
                                        onChange={(e) => handleInputChange('musculoskeletalStatus.lowerExtremities.tone.left', e.target.value)}
                                        placeholder="e.g., Normal, Hypotonic, Hypertonic, Spastic..."
                                    />
                                </Grid>
                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Right Lower Extremity Tone"
                                        value={safeGet(formData, 'musculoskeletalStatus.lowerExtremities.tone.right')}
                                        onChange={(e) => handleInputChange('musculoskeletalStatus.lowerExtremities.tone.right', e.target.value)}
                                        placeholder="e.g., Normal, Hypotonic, Hypertonic, Spastic..."
                                    />
                                </Grid>

                                {/* Range of Motion */}
                                <Grid item xs={12}>
                                    <Typography variant="subtitle1" fontWeight={600}>
                                        Range of Motion
                                    </Typography>
                                </Grid>

                                {/* Hip ROM */}
                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Left Hip ROM"
                                        value={safeGet(formData, 'musculoskeletalStatus.lowerExtremities.rangeOfMotion.hip.left')}
                                        onChange={(e) => handleInputChange('musculoskeletalStatus.lowerExtremities.rangeOfMotion.hip.left', e.target.value)}
                                        placeholder="e.g., WNL, Limited flexion, Contracture..."
                                    />
                                </Grid>
                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Right Hip ROM"
                                        value={safeGet(formData, 'musculoskeletalStatus.lowerExtremities.rangeOfMotion.hip.right')}
                                        onChange={(e) => handleInputChange('musculoskeletalStatus.lowerExtremities.rangeOfMotion.hip.right', e.target.value)}
                                        placeholder="e.g., WNL, Limited flexion, Contracture..."
                                    />
                                </Grid>

                                {/* Knee ROM */}
                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Left Knee ROM"
                                        value={safeGet(formData, 'musculoskeletalStatus.lowerExtremities.rangeOfMotion.knee.left')}
                                        onChange={(e) => handleInputChange('musculoskeletalStatus.lowerExtremities.rangeOfMotion.knee.left', e.target.value)}
                                        placeholder="e.g., WNL, Limited extension, Flexion contracture..."
                                    />
                                </Grid>
                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Right Knee ROM"
                                        value={safeGet(formData, 'musculoskeletalStatus.lowerExtremities.rangeOfMotion.knee.right')}
                                        onChange={(e) => handleInputChange('musculoskeletalStatus.lowerExtremities.rangeOfMotion.knee.right', e.target.value)}
                                        placeholder="e.g., WNL, Limited extension, Flexion contracture..."
                                    />
                                </Grid>

                                {/* Ankle ROM */}
                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Left Ankle ROM"
                                        value={safeGet(formData, 'musculoskeletalStatus.lowerExtremities.rangeOfMotion.ankle.left')}
                                        onChange={(e) => handleInputChange('musculoskeletalStatus.lowerExtremities.rangeOfMotion.ankle.left', e.target.value)}
                                        placeholder="e.g., WNL, Plantarflexion contracture, Limited dorsiflexion..."
                                    />
                                </Grid>
                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Right Ankle ROM"
                                        value={safeGet(formData, 'musculoskeletalStatus.lowerExtremities.rangeOfMotion.ankle.right')}
                                        onChange={(e) => handleInputChange('musculoskeletalStatus.lowerExtremities.rangeOfMotion.ankle.right', e.target.value)}
                                        placeholder="e.g., WNL, Plantarflexion contracture, Limited dorsiflexion..."
                                    />
                                </Grid>

                                {/* Lower Leg Length */}
                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Left Lower Leg Length (inches)"
                                        type="number"
                                        value={safeGet(formData, 'musculoskeletalStatus.lowerExtremities.lowerLegLength.left')}
                                        onChange={(e) => handleInputChange('musculoskeletalStatus.lowerExtremities.lowerLegLength.left', e.target.value)}
                                        inputProps={{ min: 0, max: 50, step: 0.1 }}
                                    />
                                </Grid>
                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Right Lower Leg Length (inches)"
                                        type="number"
                                        value={safeGet(formData, 'musculoskeletalStatus.lowerExtremities.lowerLegLength.right')}
                                        onChange={(e) => handleInputChange('musculoskeletalStatus.lowerExtremities.lowerLegLength.right', e.target.value)}
                                        inputProps={{ min: 0, max: 50, step: 0.1 }}
                                    />
                                </Grid>

                                {/* Patterns Limiting Movement */}
                                <Grid item xs={12}>
                                    <TextField
                                        fullWidth
                                        label="Patterns Limiting Movement"
                                        value={safeGet(formData, 'musculoskeletalStatus.lowerExtremities.patternsLimitingMovement')}
                                        onChange={(e) => handleInputChange('musculoskeletalStatus.lowerExtremities.patternsLimitingMovement', e.target.value)}
                                        multiline
                                        rows={2}
                                        placeholder="Describe any patterns that limit movement in the lower extremities..."
                                    />
                                </Grid>
                            </Grid>

                            <CustomModificationSection 
                                section="lowerExtremities"
                                title="Lower Extremities"
                                modifications={safeGet(formData, 'musculoskeletalStatus.lowerExtremities.customModifications', {})}
                            />
                        </AccordionDetails>
                    </Accordion>

                    {/* E. Upper Extremities Section */}
                    <Accordion sx={{ mt: 1 }}>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                            <Typography variant="h6" fontWeight={600}>
                                E. Upper Extremities Assessment
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails sx={{ p: 1 }}>
                            <Grid container spacing={2}>
                                {/* Tone */}
                                <Grid item xs={12}>
                                    <Typography variant="subtitle1" fontWeight={600}>
                                        Muscle Tone
                                    </Typography>
                                </Grid>
                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Left Upper Extremity Tone"
                                        value={safeGet(formData, 'musculoskeletalStatus.upperExtremities.tone.left')}
                                        onChange={(e) => handleInputChange('musculoskeletalStatus.upperExtremities.tone.left', e.target.value)}
                                        placeholder="e.g., Normal, Hypotonic, Hypertonic, Spastic..."
                                    />
                                </Grid>
                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Right Upper Extremity Tone"
                                        value={safeGet(formData, 'musculoskeletalStatus.upperExtremities.tone.right')}
                                        onChange={(e) => handleInputChange('musculoskeletalStatus.upperExtremities.tone.right', e.target.value)}
                                        placeholder="e.g., Normal, Hypotonic, Hypertonic, Spastic..."
                                    />
                                </Grid>

                                {/* Range of Motion */}
                                <Grid item xs={12}>
                                    <Typography variant="subtitle1" fontWeight={600}>
                                        Range of Motion
                                    </Typography>
                                </Grid>

                                {/* Shoulder ROM */}
                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Left Shoulder ROM"
                                        value={safeGet(formData, 'musculoskeletalStatus.upperExtremities.rangeOfMotion.shoulder.left')}
                                        onChange={(e) => handleInputChange('musculoskeletalStatus.upperExtremities.rangeOfMotion.shoulder.left', e.target.value)}
                                        placeholder="e.g., WNL, Limited abduction, Internal rotation contracture..."
                                    />
                                </Grid>
                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Right Shoulder ROM"
                                        value={safeGet(formData, 'musculoskeletalStatus.upperExtremities.rangeOfMotion.shoulder.right')}
                                        onChange={(e) => handleInputChange('musculoskeletalStatus.upperExtremities.rangeOfMotion.shoulder.right', e.target.value)}
                                        placeholder="e.g., WNL, Limited abduction, Internal rotation contracture..."
                                    />
                                </Grid>

                                {/* Elbow ROM */}
                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Left Elbow ROM"
                                        value={safeGet(formData, 'musculoskeletalStatus.upperExtremities.rangeOfMotion.elbow.left')}
                                        onChange={(e) => handleInputChange('musculoskeletalStatus.upperExtremities.rangeOfMotion.elbow.left', e.target.value)}
                                        placeholder="e.g., WNL, Flexion contracture, Limited extension..."
                                    />
                                </Grid>
                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Right Elbow ROM"
                                        value={safeGet(formData, 'musculoskeletalStatus.upperExtremities.rangeOfMotion.elbow.right')}
                                        onChange={(e) => handleInputChange('musculoskeletalStatus.upperExtremities.rangeOfMotion.elbow.right', e.target.value)}
                                        placeholder="e.g., WNL, Flexion contracture, Limited extension..."
                                    />
                                </Grid>

                                {/* Wrist ROM */}
                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Left Wrist ROM"
                                        value={safeGet(formData, 'musculoskeletalStatus.upperExtremities.rangeOfMotion.wrist.left')}
                                        onChange={(e) => handleInputChange('musculoskeletalStatus.upperExtremities.rangeOfMotion.wrist.left', e.target.value)}
                                        placeholder="e.g., WNL, Flexion contracture, Limited extension..."
                                    />
                                </Grid>
                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Right Wrist ROM"
                                        value={safeGet(formData, 'musculoskeletalStatus.upperExtremities.rangeOfMotion.wrist.right')}
                                        onChange={(e) => handleInputChange('musculoskeletalStatus.upperExtremities.rangeOfMotion.wrist.right', e.target.value)}
                                        placeholder="e.g., WNL, Flexion contracture, Limited extension..."
                                    />
                                </Grid>

                                {/* Patterns Limiting Movement */}
                                <Grid item xs={12}>
                                    <TextField
                                        fullWidth
                                        label="Patterns Limiting Movement"
                                        value={safeGet(formData, 'musculoskeletalStatus.upperExtremities.patternsLimitingMovement')}
                                        onChange={(e) => handleInputChange('musculoskeletalStatus.upperExtremities.patternsLimitingMovement', e.target.value)}
                                        multiline
                                        rows={2}
                                        placeholder="Describe any patterns that limit movement in the upper extremities..."
                                    />
                                </Grid>
                            </Grid>

                            <CustomModificationSection 
                                section="upperExtremities"
                                title="Upper Extremities"
                                modifications={safeGet(formData, 'musculoskeletalStatus.upperExtremities.customModifications', {})}
                            />
                        </AccordionDetails>
                    </Accordion>

                    {/* Submit Button */}
                    <Box sx={{ mt: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Button
                            variant="outlined"
                            onClick={handleBack}
                            size="large"
                            startIcon={<ArrowBackIcon />}
                        >
                            Back to Assessment
                        </Button>

                        <Button
                            type="submit"
                            variant="contained"
                            size="large"
                            disabled={saving}
                            startIcon={saving ? <CircularProgress size={20} /> : <SaveIcon />}
                            sx={{ minWidth: 200 }}
                        >
                            {saving ? 'Saving...' : 'Save Musculoskeletal Assessment'}
                        </Button>
                    </Box>
                </form>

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

export default MusculoskeletalAssessmentForm;