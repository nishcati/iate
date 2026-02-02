// src/Pages/assistive/Assessment/PowerMobilityAssessmentForm.jsx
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
    CircularProgress,
    Snackbar,
    IconButton,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Switch,
    Slider,
    Chip,
    FormGroup
} from '@mui/material';
import {
    ArrowBack as ArrowBackIcon,
    Save as SaveIcon,
    ExpandMore as ExpandMoreIcon,
    ElectricScooter as ElectricScooterIcon,
    Accessible as AccessibleIcon,
    Visibility as VisibilityIcon,
    Psychology as PsychologyIcon,
    Settings as SettingsIcon,
    Close as CloseIcon,
    DirectionsCar as DirectionsCarIcon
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
    powerMobilityStatus: {
        // A. Current Mobility Status
        currentMobility: {
            primaryMobility: '',
            independenceLevel: '',
            mobilityHistory: '',
            currentLimitations: '',
            fallRisk: {
                assessed: false,
                level: '',
                precautions: ''
            },
            customModifications: {
                currentEquipmentModifications: {
                    needed: false,
                    justification: ''
                }
            }
        },

        // B. Physical Assessment
        physicalAssessment: {
            upperExtremityFunction: {
                dominantHand: '',
                strengthGrip: {
                    left: '',
                    right: ''
                },
                rangeOfMotion: {
                    shoulder: { left: '', right: '' },
                    elbow: { left: '', right: '' },
                    wrist: { left: '', right: '' }
                },
                coordination: '',
                tremor: {
                    present: false,
                    severity: '',
                    affectedAreas: []
                }
            },
            lowerExtremityFunction: {
                weightBearing: '',
                transfers: '',
                balance: {
                    sitting: '',
                    standing: ''
                }
            },
            endurance: {
                level: '',
                fatigueFactors: ''
            },
            customModifications: {
                physicalAdaptations: {
                    needed: false,
                    justification: ''
                }
            }
        },

        // C. Cognitive & Perceptual Assessment
        cognitiveAssessment: {
            cognitiveFunction: {
                attention: '',
                memory: '',
                problemSolving: '',
                executiveFunction: '',
                overallScore: ''
            },
            safetyAwareness: {
                level: '',
                riskAssessment: '',
                judgmentCapacity: ''
            },
            learningCapacity: {
                instructionFollowing: '',
                retentionAbility: '',
                adaptationSkills: ''
            },
            perceptualSkills: {
                spatialAwareness: '',
                depthPerception: '',
                bodyScheme: ''
            },
            customModifications: {
                cognitiveSupports: {
                    needed: false,
                    justification: ''
                }
            }
        },

        // D. Vision & Visual Perception
        visionAssessment: {
            visualAcuity: {
                distance: '',
                near: '',
                corrected: false
            },
            visualField: {
                status: '',
                deficits: ''
            },
            eyeMovements: {
                tracking: '',
                saccades: '',
                convergence: ''
            },
            visualPerception: {
                formConstancy: '',
                figureGround: '',
                visualMotor: ''
            },
            customModifications: {
                visualAids: {
                    needed: false,
                    justification: ''
                }
            }
        },

        // E. Access Method Assessment
        accessAssessment: {
            trialMethods: {
                standardJoystick: {
                    tried: false,
                    performance: '',
                    notes: ''
                },
                miniJoystick: {
                    tried: false,
                    performance: '',
                    notes: ''
                },
                switchAccess: {
                    tried: false,
                    performance: '',
                    notes: ''
                },
                headArray: {
                    tried: false,
                    performance: '',
                    notes: ''
                },
                sipPuff: {
                    tried: false,
                    performance: '',
                    notes: ''
                },
                eyeGaze: {
                    tried: false,
                    performance: '',
                    notes: ''
                }
            },
            recommendedAccess: {
                primary: '',
                backup: '',
                mounting: '',
                position: ''
            },
            customModifications: {
                accessAdaptations: {
                    needed: false,
                    justification: ''
                }
            }
        },

        // F. Environmental Assessment
        environmentalAssessment: {
            homeEnvironment: {
                entryways: '',
                doorways: '',
                flooring: '',
                furniture: '',
                bathroom: '',
                bedroom: ''
            },
            communityEnvironment: {
                transportation: '',
                publicSpaces: '',
                workplace: '',
                recreation: ''
            },
            barriers: {
                physical: [],
                attitudinal: [],
                financial: []
            },
            customModifications: {
                environmentalMods: {
                    needed: false,
                    justification: ''
                }
            }
        },

        // G. Training & Education Needs
        trainingNeeds: {
            basicSkills: {
                powerOnOff: false,
                directionControl: false,
                speedControl: false,
                stopping: false,
                maneuvering: false
            },
            advancedSkills: {
                outdoorNavigation: false,
                elevatorUse: false,
                rampNavigation: false,
                transferSkills: false,
                troubleshooting: false
            },
            safetyTraining: {
                collisionAvoidance: false,
                weatherConsiderations: false,
                emergencyProcedures: false,
                maintenanceBasics: false
            },
            caregiverTraining: {
                needed: false,
                areas: []
            },
            customModifications: {
                specializedTraining: {
                    needed: false,
                    justification: ''
                }
            }
        },

        // H. Equipment Recommendations
        equipmentRecommendations: {
            chairType: '',
            driveConfiguration: '',
            seatingSystem: '',
            electronics: {
                programmableController: false,
                powerSeating: false,
                lights: false,
                horn: false,
                speedSettings: false
            },
            accessories: {
                cupHolder: false,
                bagHolder: false,
                weatherProtection: false,
                antiTip: false,
                rearViewMirror: false
            },
            funding: {
                primarySource: '',
                secondarySource: '',
                timeline: '',
                barriers: ''
            },
            customModifications: {
                specialEquipment: {
                    needed: false,
                    justification: ''
                }
            }
        }
    }
});

const PowerMobilityAssessmentForm = () => {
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
            if (assessmentData.powerMobilityStatus) {
                setFormData(prev => ({
                    ...prev,
                    powerMobilityStatus: deepMerge(
                        prev.powerMobilityStatus,
                        assessmentData.powerMobilityStatus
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

    // Handle array changes (for checkboxes with multiple values)
    const handleArrayChange = (path, value, checked) => {
        const currentArray = safeGet(formData, path, []);
        let newArray;
        
        if (checked) {
            newArray = [...currentArray, value];
        } else {
            newArray = currentArray.filter(item => item !== value);
        }
        
        handleInputChange(path, newArray);
    };

    // Form validation
    const validateForm = () => {
        const newErrors = {};

        // Check for required justifications
        const validateJustifications = (section, sectionData) => {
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
        validateJustifications('currentMobility', formData.powerMobilityStatus?.currentMobility);
        validateJustifications('physicalAssessment', formData.powerMobilityStatus?.physicalAssessment);
        validateJustifications('cognitiveAssessment', formData.powerMobilityStatus?.cognitiveAssessment);
        validateJustifications('visionAssessment', formData.powerMobilityStatus?.visionAssessment);
        validateJustifications('accessAssessment', formData.powerMobilityStatus?.accessAssessment);
        validateJustifications('environmentalAssessment', formData.powerMobilityStatus?.environmentalAssessment);
        validateJustifications('trainingNeeds', formData.powerMobilityStatus?.trainingNeeds);
        validateJustifications('equipmentRecommendations', formData.powerMobilityStatus?.equipmentRecommendations);

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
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
            showSnackbar('Power mobility assessment updated successfully!', 'success');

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
                                                    `powerMobilityStatus.${section}.customModifications.${key}.needed`,
                                                    e.target.checked
                                                )}
                                            />
                                        }
                                        label={key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                                    />
                                    {mod?.needed && (
                                        <TextField
                                            fullWidth
                                            label="Medical Justification *"
                                            multiline
                                            rows={2}
                                            value={mod?.justification || ''}
                                            onChange={(e) => handleInputChange(
                                                `powerMobilityStatus.${section}.customModifications.${key}.justification`,
                                                e.target.value
                                            )}
                                            error={!!errors[`${section}.customModifications.${key}.justification`]}
                                            helperText={errors[`${section}.customModifications.${key}.justification`]}
                                            sx={{ mt: 1 }}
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
                    <Typography sx={{ ml: 2 }}>Loading power mobility assessment...</Typography>
                </Box>
            </Container>
        );
    }

    return (
        <LocalizationProvider dateAdapter={AdapterDateFns}>
            <Container maxWidth="lg" sx={{ py: 1 }}>
                {/* Header */}
                <Paper elevation={0} sx={{ p: 1, borderRadius: 3, bgcolor: 'info.50' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <IconButton onClick={handleBack} sx={{ mr: 1 }}>
                                <ArrowBackIcon />
                            </IconButton>
                            <Box>
                                <Typography variant="h5" fontWeight={600} color="info.main">
                                    Power Mobility Assessment
                                </Typography>
                                <Typography variant="subtitle1" color="text.secondary">
                                    Comprehensive Evaluation for Powered Mobility
                                </Typography>
                            </Box>
                        </Box>
                        <ElectricScooterIcon sx={{ fontSize: 48, color: 'info.main', opacity: 0.7 }} />
                    </Box>
                </Paper>

                <form onSubmit={handleSubmit}>
                    {/* A. Current Mobility Status */}
                    <Accordion defaultExpanded sx={{ mt: 1 }}>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                            <Typography variant="h6" fontWeight={600}>
                                <AccessibleIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                                A. Current Mobility Status
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails sx={{ p: 1 }}>
                            <Grid container spacing={2}>
                                <Grid item xs={12} md={6}>
                                    <FormControl fullWidth>
                                        <InputLabel>Primary Mobility Method</InputLabel>
                                        <Select
                                            value={safeGet(formData, 'powerMobilityStatus.currentMobility.primaryMobility')}
                                            onChange={(e) => handleInputChange('powerMobilityStatus.currentMobility.primaryMobility', e.target.value)}
                                            label="Primary Mobility Method"
                                        >
                                            <MenuItem value="manual-wheelchair">Manual Wheelchair</MenuItem>
                                            <MenuItem value="walker">Walker</MenuItem>
                                            <MenuItem value="cane">Cane/Crutches</MenuItem>
                                            <MenuItem value="ambulation">Ambulation</MenuItem>
                                            <MenuItem value="bed-bound">Bed Bound</MenuItem>
                                            <MenuItem value="power-wheelchair">Power Wheelchair</MenuItem>
                                            <MenuItem value="scooter">Scooter</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <FormControl fullWidth>
                                        <InputLabel>Independence Level</InputLabel>
                                        <Select
                                            value={safeGet(formData, 'powerMobilityStatus.currentMobility.independenceLevel')}
                                            onChange={(e) => handleInputChange('powerMobilityStatus.currentMobility.independenceLevel', e.target.value)}
                                            label="Independence Level"
                                        >
                                            <MenuItem value="independent">Independent</MenuItem>
                                            <MenuItem value="minimal-assist">Minimal Assist</MenuItem>
                                            <MenuItem value="moderate-assist">Moderate Assist</MenuItem>
                                            <MenuItem value="maximal-assist">Maximal Assist</MenuItem>
                                            <MenuItem value="dependent">Dependent</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Grid>

                                <Grid item xs={12}>
                                    <TextField
                                        fullWidth
                                        label="Mobility History"
                                        value={safeGet(formData, 'powerMobilityStatus.currentMobility.mobilityHistory')}
                                        onChange={(e) => handleInputChange('powerMobilityStatus.currentMobility.mobilityHistory', e.target.value)}
                                        multiline
                                        rows={2}
                                        placeholder="Previous mobility devices, progression, timeline..."
                                    />
                                </Grid>

                                <Grid item xs={12}>
                                    <TextField
                                        fullWidth
                                        label="Current Limitations"
                                        value={safeGet(formData, 'powerMobilityStatus.currentMobility.currentLimitations')}
                                        onChange={(e) => handleInputChange('powerMobilityStatus.currentMobility.currentLimitations', e.target.value)}
                                        multiline
                                        rows={2}
                                        placeholder="Distance, endurance, safety concerns..."
                                    />
                                </Grid>

                                {/* Fall Risk Assessment */}
                                <Grid item xs={12}>
                                    <Typography variant="subtitle1" fontWeight={600}>
                                        Fall Risk Assessment
                                    </Typography>
                                </Grid>

                                <Grid item xs={12}>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={safeGet(formData, 'powerMobilityStatus.currentMobility.fallRisk.assessed', false)}
                                                onChange={(e) => handleInputChange('powerMobilityStatus.currentMobility.fallRisk.assessed', e.target.checked)}
                                            />
                                        }
                                        label="Fall Risk Assessed"
                                    />
                                </Grid>

                                {safeGet(formData, 'powerMobilityStatus.currentMobility.fallRisk.assessed') && (
                                    <>
                                        <Grid item xs={12} md={6}>
                                            <FormControl fullWidth>
                                                <InputLabel>Fall Risk Level</InputLabel>
                                                <Select
                                                    value={safeGet(formData, 'powerMobilityStatus.currentMobility.fallRisk.level')}
                                                    onChange={(e) => handleInputChange('powerMobilityStatus.currentMobility.fallRisk.level', e.target.value)}
                                                    label="Fall Risk Level"
                                                >
                                                    <MenuItem value="low">Low Risk</MenuItem>
                                                    <MenuItem value="moderate">Moderate Risk</MenuItem>
                                                    <MenuItem value="high">High Risk</MenuItem>
                                                </Select>
                                            </FormControl>
                                        </Grid>
                                        <Grid item xs={12} md={6}>
                                            <TextField
                                                fullWidth
                                                label="Fall Precautions"
                                                value={safeGet(formData, 'powerMobilityStatus.currentMobility.fallRisk.precautions')}
                                                onChange={(e) => handleInputChange('powerMobilityStatus.currentMobility.fallRisk.precautions', e.target.value)}
                                                placeholder="Specific precautions needed..."
                                            />
                                        </Grid>
                                    </>
                                )}
                            </Grid>

                            <CustomModificationSection 
                                section="currentMobility"
                                title="Current Mobility"
                                modifications={safeGet(formData, 'powerMobilityStatus.currentMobility.customModifications', {})}
                            />
                        </AccordionDetails>
                    </Accordion>

                    {/* B. Physical Assessment */}
                    <Accordion sx={{ mt: 1 }}>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                            <Typography variant="h6" fontWeight={600}>
                                <DirectionsCarIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                                B. Physical Assessment
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails sx={{ p: 1 }}>
                            <Grid container spacing={2}>
                                {/* Upper Extremity Function */}
                                <Grid item xs={12}>
                                    <Typography variant="subtitle1" fontWeight={600}>
                                        Upper Extremity Function
                                    </Typography>
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <FormControl fullWidth>
                                        <InputLabel>Dominant Hand</InputLabel>
                                        <Select
                                            value={safeGet(formData, 'powerMobilityStatus.physicalAssessment.upperExtremityFunction.dominantHand')}
                                            onChange={(e) => handleInputChange('powerMobilityStatus.physicalAssessment.upperExtremityFunction.dominantHand', e.target.value)}
                                            label="Dominant Hand"
                                        >
                                            <MenuItem value="right">Right</MenuItem>
                                            <MenuItem value="left">Left</MenuItem>
                                            <MenuItem value="mixed">Mixed</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Coordination Assessment"
                                        value={safeGet(formData, 'powerMobilityStatus.physicalAssessment.upperExtremityFunction.coordination')}
                                        onChange={(e) => handleInputChange('powerMobilityStatus.physicalAssessment.upperExtremityFunction.coordination', e.target.value)}
                                        placeholder="Fine motor, gross motor coordination..."
                                    />
                                </Grid>

                                {/* Strength/Grip */}
                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Left Grip Strength"
                                        value={safeGet(formData, 'powerMobilityStatus.physicalAssessment.upperExtremityFunction.strengthGrip.left')}
                                        onChange={(e) => handleInputChange('powerMobilityStatus.physicalAssessment.upperExtremityFunction.strengthGrip.left', e.target.value)}
                                        placeholder="e.g., 3/5, Weak, Normal..."
                                    />
                                </Grid>
                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Right Grip Strength"
                                        value={safeGet(formData, 'powerMobilityStatus.physicalAssessment.upperExtremityFunction.strengthGrip.right')}
                                        onChange={(e) => handleInputChange('powerMobilityStatus.physicalAssessment.upperExtremityFunction.strengthGrip.right', e.target.value)}
                                        placeholder="e.g., 3/5, Weak, Normal..."
                                    />
                                </Grid>

                                {/* Tremor Assessment */}
                                <Grid item xs={12}>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={safeGet(formData, 'powerMobilityStatus.physicalAssessment.upperExtremityFunction.tremor.present', false)}
                                                onChange={(e) => handleInputChange('powerMobilityStatus.physicalAssessment.upperExtremityFunction.tremor.present', e.target.checked)}
                                            />
                                        }
                                        label="Tremor Present"
                                    />
                                </Grid>

                                {safeGet(formData, 'powerMobilityStatus.physicalAssessment.upperExtremityFunction.tremor.present') && (
                                    <>
                                        <Grid item xs={12} md={6}>
                                            <FormControl fullWidth>
                                                <InputLabel>Tremor Severity</InputLabel>
                                                <Select
                                                    value={safeGet(formData, 'powerMobilityStatus.physicalAssessment.upperExtremityFunction.tremor.severity')}
                                                    onChange={(e) => handleInputChange('powerMobilityStatus.physicalAssessment.upperExtremityFunction.tremor.severity', e.target.value)}
                                                    label="Tremor Severity"
                                                >
                                                    <MenuItem value="mild">Mild</MenuItem>
                                                    <MenuItem value="moderate">Moderate</MenuItem>
                                                    <MenuItem value="severe">Severe</MenuItem>
                                                </Select>
                                            </FormControl>
                                        </Grid>
                                        <Grid item xs={12} md={6}>
                                            <FormControl fullWidth>
                                                <FormLabel>Affected Areas</FormLabel>
                                                <FormGroup row>
                                                    {['hands', 'arms', 'head', 'voice'].map((area) => (
                                                        <FormControlLabel
                                                            key={area}
                                                            control={
                                                                <Checkbox
                                                                    checked={safeGet(formData, 'powerMobilityStatus.physicalAssessment.upperExtremityFunction.tremor.affectedAreas', []).includes(area)}
                                                                    onChange={(e) => handleArrayChange('powerMobilityStatus.physicalAssessment.upperExtremityFunction.tremor.affectedAreas', area, e.target.checked)}
                                                                />
                                                            }
                                                            label={area.charAt(0).toUpperCase() + area.slice(1)}
                                                        />
                                                    ))}
                                                </FormGroup>
                                            </FormControl>
                                        </Grid>
                                    </>
                                )}

                                {/* Lower Extremity Function */}
                                <Grid item xs={12}>
                                    <Typography variant="subtitle1" fontWeight={600}>
                                        Lower Extremity & Balance
                                    </Typography>
                                </Grid>

                                <Grid item xs={12} md={4}>
                                    <TextField
                                        fullWidth
                                        label="Weight Bearing Status"
                                        value={safeGet(formData, 'powerMobilityStatus.physicalAssessment.lowerExtremityFunction.weightBearing')}
                                        onChange={(e) => handleInputChange('powerMobilityStatus.physicalAssessment.lowerExtremityFunction.weightBearing', e.target.value)}
                                        placeholder="Full, Partial, Non-weight bearing..."
                                    />
                                </Grid>

                                <Grid item xs={12} md={4}>
                                    <TextField
                                        fullWidth
                                        label="Transfer Ability"
                                        value={safeGet(formData, 'powerMobilityStatus.physicalAssessment.lowerExtremityFunction.transfers')}
                                        onChange={(e) => handleInputChange('powerMobilityStatus.physicalAssessment.lowerExtremityFunction.transfers', e.target.value)}
                                        placeholder="Independent, Assist level..."
                                    />
                                </Grid>

                                <Grid item xs={12} md={4}>
                                    <TextField
                                        fullWidth
                                        label="Sitting Balance"
                                        value={safeGet(formData, 'powerMobilityStatus.physicalAssessment.lowerExtremityFunction.balance.sitting')}
                                        onChange={(e) => handleInputChange('powerMobilityStatus.physicalAssessment.lowerExtremityFunction.balance.sitting', e.target.value)}
                                        placeholder="Good, Fair, Poor..."
                                    />
                                </Grid>

                                {/* Endurance */}
                                <Grid item xs={12}>
                                    <Typography variant="subtitle1" fontWeight={600}>
                                        Endurance Assessment
                                    </Typography>
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <FormControl fullWidth>
                                        <InputLabel>Endurance Level</InputLabel>
                                        <Select
                                            value={safeGet(formData, 'powerMobilityStatus.physicalAssessment.endurance.level')}
                                            onChange={(e) => handleInputChange('powerMobilityStatus.physicalAssessment.endurance.level', e.target.value)}
                                            label="Endurance Level"
                                        >
                                            <MenuItem value="excellent">Excellent</MenuItem>
                                            <MenuItem value="good">Good</MenuItem>
                                            <MenuItem value="fair">Fair</MenuItem>
                                            <MenuItem value="poor">Poor</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Fatigue Factors"
                                        value={safeGet(formData, 'powerMobilityStatus.physicalAssessment.endurance.fatigueFactors')}
                                        onChange={(e) => handleInputChange('powerMobilityStatus.physicalAssessment.endurance.fatigueFactors', e.target.value)}
                                        placeholder="Time of day, activity level, medications..."
                                    />
                                </Grid>
                            </Grid>

                            <CustomModificationSection 
                                section="physicalAssessment"
                                title="Physical Assessment"
                                modifications={safeGet(formData, 'powerMobilityStatus.physicalAssessment.customModifications', {})}
                            />
                        </AccordionDetails>
                    </Accordion>

                    {/* C. Cognitive & Perceptual Assessment */}
                    <Accordion sx={{ mt: 1 }}>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                            <Typography variant="h6" fontWeight={600}>
                                <PsychologyIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                                C. Cognitive & Perceptual Assessment
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails sx={{ p: 1 }}>
                            <Grid container spacing={2}>
                                {/* Cognitive Function */}
                                <Grid item xs={12}>
                                    <Typography variant="subtitle1" fontWeight={600}>
                                        Cognitive Function
                                    </Typography>
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Attention/Concentration"
                                        value={safeGet(formData, 'powerMobilityStatus.cognitiveAssessment.cognitiveFunction.attention')}
                                        onChange={(e) => handleInputChange('powerMobilityStatus.cognitiveAssessment.cognitiveFunction.attention', e.target.value)}
                                        placeholder="Sustained, divided attention ability..."
                                    />
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Memory Function"
                                        value={safeGet(formData, 'powerMobilityStatus.cognitiveAssessment.cognitiveFunction.memory')}
                                        onChange={(e) => handleInputChange('powerMobilityStatus.cognitiveAssessment.cognitiveFunction.memory', e.target.value)}
                                        placeholder="Short-term, long-term, working memory..."
                                    />
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Problem Solving"
                                        value={safeGet(formData, 'powerMobilityStatus.cognitiveAssessment.cognitiveFunction.problemSolving')}
                                        onChange={(e) => handleInputChange('powerMobilityStatus.cognitiveAssessment.cognitiveFunction.problemSolving', e.target.value)}
                                        placeholder="Ability to solve novel problems..."
                                    />
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Executive Function"
                                        value={safeGet(formData, 'powerMobilityStatus.cognitiveAssessment.cognitiveFunction.executiveFunction')}
                                        onChange={(e) => handleInputChange('powerMobilityStatus.cognitiveAssessment.cognitiveFunction.executiveFunction', e.target.value)}
                                        placeholder="Planning, organization, decision making..."
                                    />
                                </Grid>

                                {/* Safety Awareness */}
                                <Grid item xs={12}>
                                    <Typography variant="subtitle1" fontWeight={600}>
                                        Safety Awareness & Judgment
                                    </Typography>
                                </Grid>

                                <Grid item xs={12} md={4}>
                                    <FormControl fullWidth>
                                        <InputLabel>Safety Awareness Level</InputLabel>
                                        <Select
                                            value={safeGet(formData, 'powerMobilityStatus.cognitiveAssessment.safetyAwareness.level')}
                                            onChange={(e) => handleInputChange('powerMobilityStatus.cognitiveAssessment.safetyAwareness.level', e.target.value)}
                                            label="Safety Awareness Level"
                                        >
                                            <MenuItem value="excellent">Excellent</MenuItem>
                                            <MenuItem value="good">Good</MenuItem>
                                            <MenuItem value="fair">Fair</MenuItem>
                                            <MenuItem value="poor">Poor</MenuItem>
                                            <MenuItem value="unsafe">Unsafe</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Grid>

                                <Grid item xs={12} md={8}>
                                    <TextField
                                        fullWidth
                                        label="Risk Assessment Ability"
                                        value={safeGet(formData, 'powerMobilityStatus.cognitiveAssessment.safetyAwareness.riskAssessment')}
                                        onChange={(e) => handleInputChange('powerMobilityStatus.cognitiveAssessment.safetyAwareness.riskAssessment', e.target.value)}
                                        placeholder="Can identify and respond to hazards..."
                                    />
                                </Grid>

                                {/* Learning Capacity */}
                                <Grid item xs={12}>
                                    <Typography variant="subtitle1" fontWeight={600}>
                                        Learning Capacity
                                    </Typography>
                                </Grid>

                                <Grid item xs={12} md={4}>
                                    <TextField
                                        fullWidth
                                        label="Instruction Following"
                                        value={safeGet(formData, 'powerMobilityStatus.cognitiveAssessment.learningCapacity.instructionFollowing')}
                                        onChange={(e) => handleInputChange('powerMobilityStatus.cognitiveAssessment.learningCapacity.instructionFollowing', e.target.value)}
                                        placeholder="1-step, multi-step instructions..."
                                    />
                                </Grid>

                                <Grid item xs={12} md={4}>
                                    <TextField
                                        fullWidth
                                        label="Retention Ability"
                                        value={safeGet(formData, 'powerMobilityStatus.cognitiveAssessment.learningCapacity.retentionAbility')}
                                        onChange={(e) => handleInputChange('powerMobilityStatus.cognitiveAssessment.learningCapacity.retentionAbility', e.target.value)}
                                        placeholder="Retention from session to session..."
                                    />
                                </Grid>

                                <Grid item xs={12} md={4}>
                                    <TextField
                                        fullWidth
                                        label="Adaptation Skills"
                                        value={safeGet(formData, 'powerMobilityStatus.cognitiveAssessment.learningCapacity.adaptationSkills')}
                                        onChange={(e) => handleInputChange('powerMobilityStatus.cognitiveAssessment.learningCapacity.adaptationSkills', e.target.value)}
                                        placeholder="Adapting to new environments..."
                                    />
                                </Grid>
                            </Grid>

                            <CustomModificationSection 
                                section="cognitiveAssessment"
                                title="Cognitive Assessment"
                                modifications={safeGet(formData, 'powerMobilityStatus.cognitiveAssessment.customModifications', {})}
                            />
                        </AccordionDetails>
                    </Accordion>

                    {/* D. Vision & Visual Perception */}
                    <Accordion sx={{ mt: 1 }}>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                            <Typography variant="h6" fontWeight={600}>
                                <VisibilityIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                                D. Vision & Visual Perception
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails sx={{ p: 1 }}>
                            <Grid container spacing={2}>
                                {/* Visual Acuity */}
                                <Grid item xs={12}>
                                    <Typography variant="subtitle1" fontWeight={600}>
                                        Visual Acuity
                                    </Typography>
                                </Grid>

                                <Grid item xs={12} md={4}>
                                    <TextField
                                        fullWidth
                                        label="Distance Vision"
                                        value={safeGet(formData, 'powerMobilityStatus.visionAssessment.visualAcuity.distance')}
                                        onChange={(e) => handleInputChange('powerMobilityStatus.visionAssessment.visualAcuity.distance', e.target.value)}
                                        placeholder="20/20, 20/40, etc."
                                    />
                                </Grid>

                                <Grid item xs={12} md={4}>
                                    <TextField
                                        fullWidth
                                        label="Near Vision"
                                        value={safeGet(formData, 'powerMobilityStatus.visionAssessment.visualAcuity.near')}
                                        onChange={(e) => handleInputChange('powerMobilityStatus.visionAssessment.visualAcuity.near', e.target.value)}
                                        placeholder="20/20, 20/40, etc."
                                    />
                                </Grid>

                                <Grid item xs={12} md={4}>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={safeGet(formData, 'powerMobilityStatus.visionAssessment.visualAcuity.corrected', false)}
                                                onChange={(e) => handleInputChange('powerMobilityStatus.visionAssessment.visualAcuity.corrected', e.target.checked)}
                                            />
                                        }
                                        label="Corrected Vision (glasses/contacts)"
                                    />
                                </Grid>

                                {/* Visual Field */}
                                <Grid item xs={12}>
                                    <Typography variant="subtitle1" fontWeight={600}>
                                        Visual Field & Eye Movements
                                    </Typography>
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <FormControl fullWidth>
                                        <InputLabel>Visual Field Status</InputLabel>
                                        <Select
                                            value={safeGet(formData, 'powerMobilityStatus.visionAssessment.visualField.status')}
                                            onChange={(e) => handleInputChange('powerMobilityStatus.visionAssessment.visualField.status', e.target.value)}
                                            label="Visual Field Status"
                                        >
                                            <MenuItem value="full">Full Fields</MenuItem>
                                            <MenuItem value="left-deficit">Left Field Deficit</MenuItem>
                                            <MenuItem value="right-deficit">Right Field Deficit</MenuItem>
                                            <MenuItem value="bilateral-deficit">Bilateral Deficit</MenuItem>
                                            <MenuItem value="central-deficit">Central Deficit</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Visual Field Deficits"
                                        value={safeGet(formData, 'powerMobilityStatus.visionAssessment.visualField.deficits')}
                                        onChange={(e) => handleInputChange('powerMobilityStatus.visionAssessment.visualField.deficits', e.target.value)}
                                        placeholder="Describe specific field cuts or deficits..."
                                    />
                                </Grid>

                                <Grid item xs={12} md={4}>
                                    <TextField
                                        fullWidth
                                        label="Eye Tracking"
                                        value={safeGet(formData, 'powerMobilityStatus.visionAssessment.eyeMovements.tracking')}
                                        onChange={(e) => handleInputChange('powerMobilityStatus.visionAssessment.eyeMovements.tracking', e.target.value)}
                                        placeholder="Smooth, jerky, limited..."
                                    />
                                </Grid>

                                <Grid item xs={12} md={4}>
                                    <TextField
                                        fullWidth
                                        label="Saccadic Movements"
                                        value={safeGet(formData, 'powerMobilityStatus.visionAssessment.eyeMovements.saccades')}
                                        onChange={(e) => handleInputChange('powerMobilityStatus.visionAssessment.eyeMovements.saccades', e.target.value)}
                                        placeholder="Quick eye movements..."
                                    />
                                </Grid>

                                <Grid item xs={12} md={4}>
                                    <TextField
                                        fullWidth
                                        label="Convergence"
                                        value={safeGet(formData, 'powerMobilityStatus.visionAssessment.eyeMovements.convergence')}
                                        onChange={(e) => handleInputChange('powerMobilityStatus.visionAssessment.eyeMovements.convergence', e.target.value)}
                                        placeholder="Near point convergence..."
                                    />
                                </Grid>

                                {/* Visual Perception */}
                                <Grid item xs={12}>
                                    <Typography variant="subtitle1" fontWeight={600}>
                                        Visual Perceptual Skills
                                    </Typography>
                                </Grid>

                                <Grid item xs={12} md={4}>
                                    <TextField
                                        fullWidth
                                        label="Form Constancy"
                                        value={safeGet(formData, 'powerMobilityStatus.visionAssessment.visualPerception.formConstancy')}
                                        onChange={(e) => handleInputChange('powerMobilityStatus.visionAssessment.visualPerception.formConstancy', e.target.value)}
                                        placeholder="Recognizing objects in different orientations..."
                                    />
                                </Grid>

                                <Grid item xs={12} md={4}>
                                    <TextField
                                        fullWidth
                                        label="Figure-Ground"
                                        value={safeGet(formData, 'powerMobilityStatus.visionAssessment.visualPerception.figureGround')}
                                        onChange={(e) => handleInputChange('powerMobilityStatus.visionAssessment.visualPerception.figureGround', e.target.value)}
                                        placeholder="Picking out objects from background..."
                                    />
                                </Grid>

                                <Grid item xs={12} md={4}>
                                    <TextField
                                        fullWidth
                                        label="Visual-Motor Integration"
                                        value={safeGet(formData, 'powerMobilityStatus.visionAssessment.visualPerception.visualMotor')}
                                        onChange={(e) => handleInputChange('powerMobilityStatus.visionAssessment.visualPerception.visualMotor', e.target.value)}
                                        placeholder="Coordinating vision with movement..."
                                    />
                                </Grid>
                            </Grid>

                            <CustomModificationSection 
                                section="visionAssessment"
                                title="Vision Assessment"
                                modifications={safeGet(formData, 'powerMobilityStatus.visionAssessment.customModifications', {})}
                            />
                        </AccordionDetails>
                    </Accordion>

                    {/* E. Access Method Assessment */}
                    <Accordion sx={{ mt: 1 }}>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                            <Typography variant="h6" fontWeight={600}>
                                <SettingsIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                                E. Access Method Assessment
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails sx={{ p: 1 }}>
                            <Grid container spacing={2}>
                                <Grid item xs={12}>
                                    <Typography variant="subtitle1" fontWeight={600}>
                                        Trial Methods & Performance
                                    </Typography>
                                </Grid>

                                {/* Standard Joystick */}
                                <Grid item xs={12}>
                                    <Card variant="outlined">
                                        <CardContent sx={{ p: 1 }}>
                                            <FormControlLabel
                                                control={
                                                    <Checkbox
                                                        checked={safeGet(formData, 'powerMobilityStatus.accessAssessment.trialMethods.standardJoystick.tried', false)}
                                                        onChange={(e) => handleInputChange('powerMobilityStatus.accessAssessment.trialMethods.standardJoystick.tried', e.target.checked)}
                                                    />
                                                }
                                                label="Standard Joystick Trialed"
                                            />
                                            {safeGet(formData, 'powerMobilityStatus.accessAssessment.trialMethods.standardJoystick.tried') && (
                                                <Grid container spacing={1} sx={{ mt: 1 }}>
                                                    <Grid item xs={12} md={6}>
                                                        <FormControl fullWidth>
                                                            <InputLabel>Performance</InputLabel>
                                                            <Select
                                                                value={safeGet(formData, 'powerMobilityStatus.accessAssessment.trialMethods.standardJoystick.performance')}
                                                                onChange={(e) => handleInputChange('powerMobilityStatus.accessAssessment.trialMethods.standardJoystick.performance', e.target.value)}
                                                                label="Performance"
                                                            >
                                                                <MenuItem value="excellent">Excellent</MenuItem>
                                                                <MenuItem value="good">Good</MenuItem>
                                                                <MenuItem value="fair">Fair</MenuItem>
                                                                <MenuItem value="poor">Poor</MenuItem>
                                                                <MenuItem value="unable">Unable</MenuItem>
                                                            </Select>
                                                        </FormControl>
                                                    </Grid>
                                                    <Grid item xs={12} md={6}>
                                                        <TextField
                                                            fullWidth
                                                            label="Notes"
                                                            value={safeGet(formData, 'powerMobilityStatus.accessAssessment.trialMethods.standardJoystick.notes')}
                                                            onChange={(e) => handleInputChange('powerMobilityStatus.accessAssessment.trialMethods.standardJoystick.notes', e.target.value)}
                                                            placeholder="Specific observations..."
                                                        />
                                                    </Grid>
                                                </Grid>
                                            )}
                                        </CardContent>
                                    </Card>
                                </Grid>

                                {/* Mini Joystick */}
                                <Grid item xs={12}>
                                    <Card variant="outlined">
                                        <CardContent sx={{ p: 1 }}>
                                            <FormControlLabel
                                                control={
                                                    <Checkbox
                                                        checked={safeGet(formData, 'powerMobilityStatus.accessAssessment.trialMethods.miniJoystick.tried', false)}
                                                        onChange={(e) => handleInputChange('powerMobilityStatus.accessAssessment.trialMethods.miniJoystick.tried', e.target.checked)}
                                                    />
                                                }
                                                label="Mini Joystick Trialed"
                                            />
                                            {safeGet(formData, 'powerMobilityStatus.accessAssessment.trialMethods.miniJoystick.tried') && (
                                                <Grid container spacing={1} sx={{ mt: 1 }}>
                                                    <Grid item xs={12} md={6}>
                                                        <FormControl fullWidth>
                                                            <InputLabel>Performance</InputLabel>
                                                            <Select
                                                                value={safeGet(formData, 'powerMobilityStatus.accessAssessment.trialMethods.miniJoystick.performance')}
                                                                onChange={(e) => handleInputChange('powerMobilityStatus.accessAssessment.trialMethods.miniJoystick.performance', e.target.value)}
                                                                label="Performance"
                                                            >
                                                                <MenuItem value="excellent">Excellent</MenuItem>
                                                                <MenuItem value="good">Good</MenuItem>
                                                                <MenuItem value="fair">Fair</MenuItem>
                                                                <MenuItem value="poor">Poor</MenuItem>
                                                                <MenuItem value="unable">Unable</MenuItem>
                                                            </Select>
                                                        </FormControl>
                                                    </Grid>
                                                    <Grid item xs={12} md={6}>
                                                        <TextField
                                                            fullWidth
                                                            label="Notes"
                                                            value={safeGet(formData, 'powerMobilityStatus.accessAssessment.trialMethods.miniJoystick.notes')}
                                                            onChange={(e) => handleInputChange('powerMobilityStatus.accessAssessment.trialMethods.miniJoystick.notes', e.target.value)}
                                                            placeholder="Specific observations..."
                                                        />
                                                    </Grid>
                                                </Grid>
                                            )}
                                        </CardContent>
                                    </Card>
                                </Grid>

                                {/* Switch Access */}
                                <Grid item xs={12}>
                                    <Card variant="outlined">
                                        <CardContent sx={{ p: 1 }}>
                                            <FormControlLabel
                                                control={
                                                    <Checkbox
                                                        checked={safeGet(formData, 'powerMobilityStatus.accessAssessment.trialMethods.switchAccess.tried', false)}
                                                        onChange={(e) => handleInputChange('powerMobilityStatus.accessAssessment.trialMethods.switchAccess.tried', e.target.checked)}
                                                    />
                                                }
                                                label="Switch Access Trialed"
                                            />
                                            {safeGet(formData, 'powerMobilityStatus.accessAssessment.trialMethods.switchAccess.tried') && (
                                                <Grid container spacing={1} sx={{ mt: 1 }}>
                                                    <Grid item xs={12} md={6}>
                                                        <FormControl fullWidth>
                                                            <InputLabel>Performance</InputLabel>
                                                            <Select
                                                                value={safeGet(formData, 'powerMobilityStatus.accessAssessment.trialMethods.switchAccess.performance')}
                                                                onChange={(e) => handleInputChange('powerMobilityStatus.accessAssessment.trialMethods.switchAccess.performance', e.target.value)}
                                                                label="Performance"
                                                            >
                                                                <MenuItem value="excellent">Excellent</MenuItem>
                                                                <MenuItem value="good">Good</MenuItem>
                                                                <MenuItem value="fair">Fair</MenuItem>
                                                                <MenuItem value="poor">Poor</MenuItem>
                                                                <MenuItem value="unable">Unable</MenuItem>
                                                            </Select>
                                                        </FormControl>
                                                    </Grid>
                                                    <Grid item xs={12} md={6}>
                                                        <TextField
                                                            fullWidth
                                                            label="Notes"
                                                            value={safeGet(formData, 'powerMobilityStatus.accessAssessment.trialMethods.switchAccess.notes')}
                                                            onChange={(e) => handleInputChange('powerMobilityStatus.accessAssessment.trialMethods.switchAccess.notes', e.target.value)}
                                                            placeholder="Switch type, placement, performance..."
                                                        />
                                                    </Grid>
                                                </Grid>
                                            )}
                                        </CardContent>
                                    </Card>
                                </Grid>

                                {/* Head Array */}
                                <Grid item xs={12}>
                                    <Card variant="outlined">
                                        <CardContent sx={{ p: 1 }}>
                                            <FormControlLabel
                                                control={
                                                    <Checkbox
                                                        checked={safeGet(formData, 'powerMobilityStatus.accessAssessment.trialMethods.headArray.tried', false)}
                                                        onChange={(e) => handleInputChange('powerMobilityStatus.accessAssessment.trialMethods.headArray.tried', e.target.checked)}
                                                    />
                                                }
                                                label="Head Array Trialed"
                                            />
                                            {safeGet(formData, 'powerMobilityStatus.accessAssessment.trialMethods.headArray.tried') && (
                                                <Grid container spacing={1} sx={{ mt: 1 }}>
                                                    <Grid item xs={12} md={6}>
                                                        <FormControl fullWidth>
                                                            <InputLabel>Performance</InputLabel>
                                                            <Select
                                                                value={safeGet(formData, 'powerMobilityStatus.accessAssessment.trialMethods.headArray.performance')}
                                                                onChange={(e) => handleInputChange('powerMobilityStatus.accessAssessment.trialMethods.headArray.performance', e.target.value)}
                                                                label="Performance"
                                                            >
                                                                <MenuItem value="excellent">Excellent</MenuItem>
                                                                <MenuItem value="good">Good</MenuItem>
                                                                <MenuItem value="fair">Fair</MenuItem>
                                                                <MenuItem value="poor">Poor</MenuItem>
                                                                <MenuItem value="unable">Unable</MenuItem>
                                                            </Select>
                                                        </FormControl>
                                                    </Grid>
                                                    <Grid item xs={12} md={6}>
                                                        <TextField
                                                            fullWidth
                                                            label="Notes"
                                                            value={safeGet(formData, 'powerMobilityStatus.accessAssessment.trialMethods.headArray.notes')}
                                                            onChange={(e) => handleInputChange('powerMobilityStatus.accessAssessment.trialMethods.headArray.notes', e.target.value)}
                                                            placeholder="Head control, positioning..."
                                                        />
                                                    </Grid>
                                                </Grid>
                                            )}
                                        </CardContent>
                                    </Card>
                                </Grid>

                                {/* Recommended Access Method */}
                                <Grid item xs={12}>
                                    <Typography variant="subtitle1" fontWeight={600}>
                                        Recommended Access Method
                                    </Typography>
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <FormControl fullWidth>
                                        <InputLabel>Primary Access Method</InputLabel>
                                        <Select
                                            value={safeGet(formData, 'powerMobilityStatus.accessAssessment.recommendedAccess.primary')}
                                            onChange={(e) => handleInputChange('powerMobilityStatus.accessAssessment.recommendedAccess.primary', e.target.value)}
                                            label="Primary Access Method"
                                        >
                                            <MenuItem value="standard-joystick">Standard Joystick</MenuItem>
                                            <MenuItem value="mini-joystick">Mini Joystick</MenuItem>
                                            <MenuItem value="switch-access">Switch Access</MenuItem>
                                            <MenuItem value="head-array">Head Array</MenuItem>
                                            <MenuItem value="sip-puff">Sip & Puff</MenuItem>
                                            <MenuItem value="eye-gaze">Eye Gaze</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <FormControl fullWidth>
                                        <InputLabel>Backup Access Method</InputLabel>
                                        <Select
                                            value={safeGet(formData, 'powerMobilityStatus.accessAssessment.recommendedAccess.backup')}
                                            onChange={(e) => handleInputChange('powerMobilityStatus.accessAssessment.recommendedAccess.backup', e.target.value)}
                                            label="Backup Access Method"
                                        >
                                            <MenuItem value="">None</MenuItem>
                                            <MenuItem value="attendant-control">Attendant Control</MenuItem>
                                            <MenuItem value="secondary-switch">Secondary Switch</MenuItem>
                                            <MenuItem value="emergency-stop">Emergency Stop Only</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Mounting Requirements"
                                        value={safeGet(formData, 'powerMobilityStatus.accessAssessment.recommendedAccess.mounting')}
                                        onChange={(e) => handleInputChange('powerMobilityStatus.accessAssessment.recommendedAccess.mounting', e.target.value)}
                                        placeholder="Swing-away, removable, fixed..."
                                    />
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Positioning Requirements"
                                        value={safeGet(formData, 'powerMobilityStatus.accessAssessment.recommendedAccess.position')}
                                        onChange={(e) => handleInputChange('powerMobilityStatus.accessAssessment.recommendedAccess.position', e.target.value)}
                                        placeholder="Left, right, center positioning..."
                                    />
                                </Grid>
                            </Grid>

                            <CustomModificationSection 
                                section="accessAssessment"
                                title="Access Assessment"
                                modifications={safeGet(formData, 'powerMobilityStatus.accessAssessment.customModifications', {})}
                            />
                        </AccordionDetails>
                    </Accordion>

                    {/* F. Environmental Assessment */}
                    <Accordion sx={{ mt: 1 }}>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                            <Typography variant="h6" fontWeight={600}>
                                F. Environmental Assessment
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails sx={{ p: 1 }}>
                            <Grid container spacing={2}>
                                {/* Home Environment */}
                                <Grid item xs={12}>
                                    <Typography variant="subtitle1" fontWeight={600}>
                                        Home Environment
                                    </Typography>
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Entryways & Access"
                                        value={safeGet(formData, 'powerMobilityStatus.environmentalAssessment.homeEnvironment.entryways')}
                                        onChange={(e) => handleInputChange('powerMobilityStatus.environmentalAssessment.homeEnvironment.entryways', e.target.value)}
                                        placeholder="Ramps, stairs, door width..."
                                    />
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Internal Doorways"
                                        value={safeGet(formData, 'powerMobilityStatus.environmentalAssessment.homeEnvironment.doorways')}
                                        onChange={(e) => handleInputChange('powerMobilityStatus.environmentalAssessment.homeEnvironment.doorways', e.target.value)}
                                        placeholder="Width measurements, thresholds..."
                                    />
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Flooring Types"
                                        value={safeGet(formData, 'powerMobilityStatus.environmentalAssessment.homeEnvironment.flooring')}
                                        onChange={(e) => handleInputChange('powerMobilityStatus.environmentalAssessment.homeEnvironment.flooring', e.target.value)}
                                        placeholder="Carpet, hardwood, tile, rugs..."
                                    />
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Furniture & Space"
                                        value={safeGet(formData, 'powerMobilityStatus.environmentalAssessment.homeEnvironment.furniture')}
                                        onChange={(e) => handleInputChange('powerMobilityStatus.environmentalAssessment.homeEnvironment.furniture', e.target.value)}
                                        placeholder="Turning radius, maneuvering space..."
                                    />
                                </Grid>

                                {/* Community Environment */}
                                <Grid item xs={12}>
                                    <Typography variant="subtitle1" fontWeight={600}>
                                        Community Environment
                                    </Typography>
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Transportation"
                                        value={safeGet(formData, 'powerMobilityStatus.environmentalAssessment.communityEnvironment.transportation')}
                                        onChange={(e) => handleInputChange('powerMobilityStatus.environmentalAssessment.communityEnvironment.transportation', e.target.value)}
                                        placeholder="Vehicle access, public transit..."
                                    />
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Public Spaces"
                                        value={safeGet(formData, 'powerMobilityStatus.environmentalAssessment.communityEnvironment.publicSpaces')}
                                        onChange={(e) => handleInputChange('powerMobilityStatus.environmentalAssessment.communityEnvironment.publicSpaces', e.target.value)}
                                        placeholder="Stores, restaurants, sidewalks..."
                                    />
                                </Grid>

                                {/* Barriers */}
                                <Grid item xs={12}>
                                    <Typography variant="subtitle1" fontWeight={600}>
                                        Identified Barriers
                                    </Typography>
                                </Grid>

                                <Grid item xs={12} md={4}>
                                    <FormControl fullWidth>
                                        <FormLabel>Physical Barriers</FormLabel>
                                        <FormGroup>
                                            {['stairs', 'narrow-doors', 'high-thresholds', 'uneven-surfaces', 'limited-turning-space'].map((barrier) => (
                                                <FormControlLabel
                                                    key={barrier}
                                                    control={
                                                        <Checkbox
                                                            checked={safeGet(formData, 'powerMobilityStatus.environmentalAssessment.barriers.physical', []).includes(barrier)}
                                                            onChange={(e) => handleArrayChange('powerMobilityStatus.environmentalAssessment.barriers.physical', barrier, e.target.checked)}
                                                        />
                                                    }
                                                    label={barrier.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                                />
                                            ))}
                                        </FormGroup>
                                    </FormControl>
                                </Grid>

                                <Grid item xs={12} md={4}>
                                    <FormControl fullWidth>
                                        <FormLabel>Attitudinal Barriers</FormLabel>
                                        <FormGroup>
                                            {['family-resistance', 'public-attitudes', 'staff-concerns', 'independence-fears'].map((barrier) => (
                                                <FormControlLabel
                                                    key={barrier}
                                                    control={
                                                        <Checkbox
                                                            checked={safeGet(formData, 'powerMobilityStatus.environmentalAssessment.barriers.attitudinal', []).includes(barrier)}
                                                            onChange={(e) => handleArrayChange('powerMobilityStatus.environmentalAssessment.barriers.attitudinal', barrier, e.target.checked)}
                                                        />
                                                    }
                                                    label={barrier.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                                />
                                            ))}
                                        </FormGroup>
                                    </FormControl>
                                </Grid>

                                <Grid item xs={12} md={4}>
                                    <FormControl fullWidth>
                                        <FormLabel>Financial Barriers</FormLabel>
                                        <FormGroup>
                                            {['insurance-coverage', 'copay-costs', 'maintenance-costs', 'home-modifications'].map((barrier) => (
                                                <FormControlLabel
                                                    key={barrier}
                                                    control={
                                                        <Checkbox
                                                            checked={safeGet(formData, 'powerMobilityStatus.environmentalAssessment.barriers.financial', []).includes(barrier)}
                                                            onChange={(e) => handleArrayChange('powerMobilityStatus.environmentalAssessment.barriers.financial', barrier, e.target.checked)}
                                                        />
                                                    }
                                                    label={barrier.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                                />
                                            ))}
                                        </FormGroup>
                                    </FormControl>
                                </Grid>
                            </Grid>

                            <CustomModificationSection 
                                section="environmentalAssessment"
                                title="Environmental Assessment"
                                modifications={safeGet(formData, 'powerMobilityStatus.environmentalAssessment.customModifications', {})}
                            />
                        </AccordionDetails>
                    </Accordion>

                    {/* G. Training & Education Needs */}
                    <Accordion sx={{ mt: 1 }}>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                            <Typography variant="h6" fontWeight={600}>
                                G. Training & Education Needs
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails sx={{ p: 1 }}>
                            <Grid container spacing={2}>
                                {/* Basic Skills */}
                                <Grid item xs={12} md={4}>
                                    <Typography variant="subtitle1" fontWeight={600}>
                                        Basic Operation Skills
                                    </Typography>
                                    <FormGroup>
                                        {Object.entries(safeGet(formData, 'powerMobilityStatus.trainingNeeds.basicSkills', {})).map(([skill, checked]) => (
                                            <FormControlLabel
                                                key={skill}
                                                control={
                                                    <Checkbox
                                                        checked={checked || false}
                                                        onChange={(e) => handleInputChange(`powerMobilityStatus.trainingNeeds.basicSkills.${skill}`, e.target.checked)}
                                                    />
                                                }
                                                label={skill.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                                            />
                                        ))}
                                    </FormGroup>
                                </Grid>

                                {/* Advanced Skills */}
                                <Grid item xs={12} md={4}>
                                    <Typography variant="subtitle1" fontWeight={600}>
                                        Advanced Skills
                                    </Typography>
                                    <FormGroup>
                                        {Object.entries(safeGet(formData, 'powerMobilityStatus.trainingNeeds.advancedSkills', {})).map(([skill, checked]) => (
                                            <FormControlLabel
                                                key={skill}
                                                control={
                                                    <Checkbox
                                                        checked={checked || false}
                                                        onChange={(e) => handleInputChange(`powerMobilityStatus.trainingNeeds.advancedSkills.${skill}`, e.target.checked)}
                                                    />
                                                }
                                                label={skill.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                                            />
                                        ))}
                                    </FormGroup>
                                </Grid>

                                {/* Safety Training */}
                                <Grid item xs={12} md={4}>
                                    <Typography variant="subtitle1" fontWeight={600}>
                                        Safety Training
                                    </Typography>
                                    <FormGroup>
                                        {Object.entries(safeGet(formData, 'powerMobilityStatus.trainingNeeds.safetyTraining', {})).map(([skill, checked]) => (
                                            <FormControlLabel
                                                key={skill}
                                                control={
                                                    <Checkbox
                                                        checked={checked || false}
                                                        onChange={(e) => handleInputChange(`powerMobilityStatus.trainingNeeds.safetyTraining.${skill}`, e.target.checked)}
                                                    />
                                                }
                                                label={skill.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                                            />
                                        ))}
                                    </FormGroup>
                                </Grid>

                                {/* Caregiver Training */}
                                <Grid item xs={12}>
                                    <Typography variant="subtitle1" fontWeight={600}>
                                        Caregiver Training
                                    </Typography>
                                </Grid>

                                <Grid item xs={12}>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={safeGet(formData, 'powerMobilityStatus.trainingNeeds.caregiverTraining.needed', false)}
                                                onChange={(e) => handleInputChange('powerMobilityStatus.trainingNeeds.caregiverTraining.needed', e.target.checked)}
                                            />
                                        }
                                        label="Caregiver Training Needed"
                                    />
                                </Grid>

                                {safeGet(formData, 'powerMobilityStatus.trainingNeeds.caregiverTraining.needed') && (
                                    <Grid item xs={12}>
                                        <FormControl fullWidth>
                                            <FormLabel>Training Areas for Caregivers</FormLabel>
                                            <FormGroup row>
                                                {['transfers', 'charging', 'troubleshooting', 'emergency-procedures', 'maintenance', 'transportation'].map((area) => (
                                                    <FormControlLabel
                                                        key={area}
                                                        control={
                                                            <Checkbox
                                                                checked={safeGet(formData, 'powerMobilityStatus.trainingNeeds.caregiverTraining.areas', []).includes(area)}
                                                                onChange={(e) => handleArrayChange('powerMobilityStatus.trainingNeeds.caregiverTraining.areas', area, e.target.checked)}
                                                            />
                                                        }
                                                        label={area.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                                    />
                                                ))}
                                            </FormGroup>
                                        </FormControl>
                                    </Grid>
                                )}
                            </Grid>

                            <CustomModificationSection 
                                section="trainingNeeds"
                                title="Training Needs"
                                modifications={safeGet(formData, 'powerMobilityStatus.trainingNeeds.customModifications', {})}
                            />
                        </AccordionDetails>
                    </Accordion>

                    {/* H. Equipment Recommendations */}
                    <Accordion sx={{ mt: 1 }}>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                            <Typography variant="h6" fontWeight={600}>
                                H. Equipment Recommendations
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails sx={{ p: 1 }}>
                            <Grid container spacing={2}>
                                {/* Basic Equipment */}
                                <Grid item xs={12} md={6}>
                                    <FormControl fullWidth>
                                        <InputLabel>Recommended Chair Type</InputLabel>
                                        <Select
                                            value={safeGet(formData, 'powerMobilityStatus.equipmentRecommendations.chairType')}
                                            onChange={(e) => handleInputChange('powerMobilityStatus.equipmentRecommendations.chairType', e.target.value)}
                                            label="Recommended Chair Type"
                                        >
                                            <MenuItem value="power-wheelchair">Power Wheelchair</MenuItem>
                                            <MenuItem value="power-scooter">Power Scooter</MenuItem>
                                            <MenuItem value="standing-wheelchair">Standing Power Wheelchair</MenuItem>
                                            <MenuItem value="pediatric-chair">Pediatric Power Chair</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <FormControl fullWidth>
                                        <InputLabel>Drive Configuration</InputLabel>
                                        <Select
                                            value={safeGet(formData, 'powerMobilityStatus.equipmentRecommendations.driveConfiguration')}
                                            onChange={(e) => handleInputChange('powerMobilityStatus.equipmentRecommendations.driveConfiguration', e.target.value)}
                                            label="Drive Configuration"
                                        >
                                            <MenuItem value="rear-wheel">Rear Wheel Drive</MenuItem>
                                            <MenuItem value="mid-wheel">Mid Wheel Drive</MenuItem>
                                            <MenuItem value="front-wheel">Front Wheel Drive</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Grid>

                                <Grid item xs={12}>
                                    <TextField
                                        fullWidth
                                        label="Seating System Requirements"
                                        value={safeGet(formData, 'powerMobilityStatus.equipmentRecommendations.seatingSystem')}
                                        onChange={(e) => handleInputChange('powerMobilityStatus.equipmentRecommendations.seatingSystem', e.target.value)}
                                        multiline
                                        rows={2}
                                        placeholder="Cushions, back support, positioning needs..."
                                    />
                                </Grid>

                                {/* Electronics & Features */}
                                <Grid item xs={12}>
                                    <Typography variant="subtitle1" fontWeight={600}>
                                        Electronics & Features
                                    </Typography>
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <FormControl fullWidth>
                                        <FormLabel>Electronic Features</FormLabel>
                                        <FormGroup>
                                            {Object.entries(safeGet(formData, 'powerMobilityStatus.equipmentRecommendations.electronics', {})).map(([feature, checked]) => (
                                                <FormControlLabel
                                                    key={feature}
                                                    control={
                                                        <Checkbox
                                                            checked={checked || false}
                                                            onChange={(e) => handleInputChange(`powerMobilityStatus.equipmentRecommendations.electronics.${feature}`, e.target.checked)}
                                                        />
                                                    }
                                                    label={feature.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                                                />
                                            ))}
                                        </FormGroup>
                                    </FormControl>
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <FormControl fullWidth>
                                        <FormLabel>Accessories</FormLabel>
                                        <FormGroup>
                                            {Object.entries(safeGet(formData, 'powerMobilityStatus.equipmentRecommendations.accessories', {})).map(([accessory, checked]) => (
                                                <FormControlLabel
                                                    key={accessory}
                                                    control={
                                                        <Checkbox
                                                            checked={checked || false}
                                                            onChange={(e) => handleInputChange(`powerMobilityStatus.equipmentRecommendations.accessories.${accessory}`, e.target.checked)}
                                                        />
                                                    }
                                                    label={accessory.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                                                />
                                            ))}
                                        </FormGroup>
                                    </FormControl>
                                </Grid>

                                {/* Funding */}
                                <Grid item xs={12}>
                                    <Typography variant="subtitle1" fontWeight={600}>
                                        Funding Information
                                    </Typography>
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <FormControl fullWidth>
                                        <InputLabel>Primary Funding Source</InputLabel>
                                        <Select
                                            value={safeGet(formData, 'powerMobilityStatus.equipmentRecommendations.funding.primarySource')}
                                            onChange={(e) => handleInputChange('powerMobilityStatus.equipmentRecommendations.funding.primarySource', e.target.value)}
                                            label="Primary Funding Source"
                                        >
                                            <MenuItem value="medicare">Medicare</MenuItem>
                                            <MenuItem value="medicaid">Medicaid</MenuItem>
                                            <MenuItem value="private-insurance">Private Insurance</MenuItem>
                                            <MenuItem value="veterans-affairs">Veterans Affairs</MenuItem>
                                            <MenuItem value="workers-comp">Workers Compensation</MenuItem>
                                            <MenuItem value="private-pay">Private Pay</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Expected Timeline"
                                        value={safeGet(formData, 'powerMobilityStatus.equipmentRecommendations.funding.timeline')}
                                        onChange={(e) => handleInputChange('powerMobilityStatus.equipmentRecommendations.funding.timeline', e.target.value)}
                                        placeholder="Expected delivery timeframe..."
                                    />
                                </Grid>

                                <Grid item xs={12}>
                                    <TextField
                                        fullWidth
                                        label="Funding Barriers"
                                        value={safeGet(formData, 'powerMobilityStatus.equipmentRecommendations.funding.barriers')}
                                        onChange={(e) => handleInputChange('powerMobilityStatus.equipmentRecommendations.funding.barriers', e.target.value)}
                                        multiline
                                        rows={2}
                                        placeholder="Prior authorization, coverage limitations..."
                                    />
                                </Grid>
                            </Grid>

                            <CustomModificationSection 
                                section="equipmentRecommendations"
                                title="Equipment Recommendations"
                                modifications={safeGet(formData, 'powerMobilityStatus.equipmentRecommendations.customModifications', {})}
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
                            {saving ? 'Saving...' : 'Save Power Mobility Assessment'}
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

export default PowerMobilityAssessmentForm;