// src/Pages/assistive/Assessment/PowerMobilityAssessmentMain.jsx
import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Button,
    Alert,
    Container,
    CircularProgress,
    Snackbar,
    IconButton,
    Grid,
    Card,
    CardContent,
    LinearProgress,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions
} from '@mui/material';
import {
    ArrowBack as ArrowBackIcon,
    Save as SaveIcon,
    ElectricScooter as ElectricScooterIcon,
    Close as CloseIcon
} from '@mui/icons-material';
import BeenhereIcon from '@mui/icons-material/Beenhere';
import { useNavigate, useParams } from 'react-router-dom';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

// Section Components
import CurrentMobilitySection from '../forms/power-mobility/CurrentMobilitySection';
import PhysicalAssessmentSection from '../forms/power-mobility/PhysicalAssessmentSection';
import CognitiveAssessmentSection from '../forms/power-mobility/CognitiveAssessmentSection';
import VisionAssessmentSection from '../forms/power-mobility/VisionAssessmentSection';
import AccessMethodSection from '../forms/power-mobility/AccessMethodSection';
import EnvironmentalAssessmentSection from '../forms/power-mobility/EnvironmentalAssessmentSection';
import TrainingNeedsSection from '../forms/power-mobility/TrainingNeedsSection';
import EquipmentRecommendationsSection from '../forms/power-mobility/EquipmentRecommendationsSection';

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
        currentMobility: {
            primaryMobility: '',
            independenceLevel: '',
            mobilityHistory: '',
            currentLimitations: '',
            fallRisk: {
                assessed: false,
                level: '',
                precautions: ''
            }
        },
        physicalAssessment: {
            upperExtremityFunction: {
                dominantHand: '',
                strengthGrip: { left: '', right: '' },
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
                balance: { sitting: '', standing: '' }
            },
            endurance: {
                level: '',
                fatigueFactors: ''
            }
        },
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
            }
        },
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
            }
        },
        accessAssessment: {
            trialMethods: {
                standardJoystick: { tried: false, performance: '', notes: '' },
                miniJoystick: { tried: false, performance: '', notes: '' },
                switchAccess: { tried: false, performance: '', notes: '' },
                headArray: { tried: false, performance: '', notes: '' },
                sipPuff: { tried: false, performance: '', notes: '' },
                eyeGaze: { tried: false, performance: '', notes: '' }
            },
            recommendedAccess: {
                primary: '',
                backup: '',
                mounting: '',
                position: ''
            }
        },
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
            }
        },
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
            }
        },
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
                estimatedCost: '',
                barriers: ''
            }
        }
    }
});

// Section definitions with completion checking
const sections = [
    {
        id: 'currentMobility',
        title: 'Current Mobility Status',
        description: 'Patient\'s current mobility and transportation status',
        component: CurrentMobilitySection,
        icon: '🚶‍♂️',
        checkCompletion: (data) => {
            const mobility = data.powerMobilityStatus?.currentMobility;
            return !!(mobility?.primaryMobility && mobility.primaryMobility !== '');
        }
    },
    {
        id: 'physicalAssessment',
        title: 'Physical Assessment',
        description: 'Upper and lower extremity function evaluation',
        component: PhysicalAssessmentSection,
        icon: '💪',
        checkCompletion: (data) => {
            const physical = data.powerMobilityStatus?.physicalAssessment;
            return !!(physical?.upperExtremityFunction?.dominantHand || physical?.endurance?.level);
        }
    },
    {
        id: 'cognitiveAssessment',
        title: 'Cognitive Assessment',
        description: 'Cognitive function and safety awareness evaluation',
        component: CognitiveAssessmentSection,
        icon: '🧠',
        checkCompletion: (data) => {
            const cognitive = data.powerMobilityStatus?.cognitiveAssessment;
            return !!(cognitive?.cognitiveFunction?.attention || cognitive?.safetyAwareness?.level);
        }
    },
    {
        id: 'visionAssessment',
        title: 'Vision Assessment',
        description: 'Visual acuity and perception evaluation',
        component: VisionAssessmentSection,
        icon: '👁️',
        checkCompletion: (data) => {
            const vision = data.powerMobilityStatus?.visionAssessment;
            return !!(vision?.visualAcuity?.distance || vision?.visualField?.status);
        }
    },
    {
        id: 'accessAssessment',
        title: 'Access Method Assessment',
        description: 'Control methods and access evaluation',
        component: AccessMethodSection,
        icon: '🎮',
        checkCompletion: (data) => {
            const access = data.powerMobilityStatus?.accessAssessment;
            return !!(access?.recommendedAccess?.primary ||
                Object.values(access?.trialMethods || {}).some(method => method.tried));
        }
    },
    {
        id: 'environmentalAssessment',
        title: 'Environmental Assessment',
        description: 'Home and community environment evaluation',
        component: EnvironmentalAssessmentSection,
        icon: '🏠',
        checkCompletion: (data) => {
            const env = data.powerMobilityStatus?.environmentalAssessment;
            return !!(env?.homeEnvironment?.entryways || env?.barriers?.physical?.length > 0);
        }
    },
    {
        id: 'trainingNeeds',
        title: 'Training Needs',
        description: 'Basic and advanced skill training requirements',
        component: TrainingNeedsSection,
        icon: '📚',
        checkCompletion: (data) => {
            const training = data.powerMobilityStatus?.trainingNeeds;
            return !!(Object.values(training?.basicSkills || {}).some(skill => skill === true) ||
                Object.values(training?.advancedSkills || {}).some(skill => skill === true));
        }
    },
    {
        id: 'equipmentRecommendations',
        title: 'Recommended Equipment',
        description: 'Chair type and funding recommendations',
        component: EquipmentRecommendationsSection,
        icon: '⚙️',
        checkCompletion: (data) => {
            const equipment = data.powerMobilityStatus?.equipmentRecommendations;
            return !!(equipment?.chairType || equipment?.funding?.primarySource);
        }
    }
];

// Section Modal Component
const SectionModal = ({
    section,
    open,
    onClose,
    formData,
    handleInputChange,
    handleArrayChange,
    safeGet,
    errors,
    onSave,
    saving
}) => {
    const SectionComponent = section?.component;
    const isCompleted = section?.checkCompletion(formData);

    if (!section) return null;

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="lg"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: 2,
                    maxHeight: '90vh',
                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)'
                }
            }}
        >
            <DialogTitle sx={{
                p: 3,
                borderBottom: '1px solid',
                borderColor: 'grey.200',
                bgcolor: 'white'
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Box
                            sx={{
                                width: 32,
                                height: 32,
                                borderRadius: 1.5,
                                bgcolor: 'grey.100',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                mr: 2,
                                fontSize: '1rem'
                            }}
                        >
                            {section.icon}
                        </Box>
                        <Box>
                            <Typography variant="h6" fontWeight={600}>
                                {section.title}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                {section.description}
                            </Typography>
                        </Box>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {isCompleted && (
                            <Box
                                sx={{
                                    width: 8,
                                    height: 8,
                                    borderRadius: '50%',
                                    bgcolor: 'success.main'
                                }}
                            />
                        )}
                        <IconButton onClick={onClose} size="small">
                            <CloseIcon />
                        </IconButton>
                    </Box>
                </Box>
            </DialogTitle>

            <DialogContent sx={{ p: 3 }}>
                {SectionComponent && (
                    <SectionComponent
                        formData={formData}
                        handleInputChange={handleInputChange}
                        handleArrayChange={handleArrayChange}
                        safeGet={safeGet}
                        errors={errors}
                    />
                )}
            </DialogContent>

            <DialogActions sx={{ p: 3, pt: 0, gap: 1, borderTop: '1px solid', borderColor: 'grey.200' }}>
                <Button
                    variant="outlined"
                    onClick={onClose}
                    sx={{
                        textTransform: 'none',
                        fontWeight: 500,
                        borderColor: 'grey.300',
                        color: 'text.primary',
                        '&:hover': {
                            borderColor: 'text.primary',
                            bgcolor: 'grey.50'
                        }
                    }}
                >
                    Cancel
                </Button>
                <Button
                    variant="contained"
                    onClick={() => onSave(section.id)}
                    disabled={saving === section.id}
                    startIcon={saving === section.id ? <CircularProgress size={16} /> : <SaveIcon />}
                    sx={{
                        textTransform: 'none',
                        fontWeight: 600,
                        bgcolor: 'text.primary',
                        '&:hover': {
                            bgcolor: 'text.secondary'
                        },
                        '&:disabled': {
                            bgcolor: 'grey.300'
                        }
                    }}
                >
                    {saving === section.id ? 'Saving...' : 'Save Changes'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

const PowerMobilityAssessmentMain = () => {
    const { id: assessmentId } = useParams();
    const navigate = useNavigate();

    // State management
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(null);
    const [assessment, setAssessment] = useState(null);
    const [errors, setErrors] = useState({});
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: '',
        severity: 'info'
    });
    const [selectedSection, setSelectedSection] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);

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

            console.log('Loaded assessment data:', assessmentData);

            setAssessment(assessmentData);

            // Deep merge existing data with default structure
            if (assessmentData.powerMobilityStatus) {
                console.log('Merging powerMobilityStatus data:', assessmentData.powerMobilityStatus);
                setFormData(prev => ({
                    ...prev,
                    powerMobilityStatus: deepMerge(
                        prev.powerMobilityStatus,
                        assessmentData.powerMobilityStatus
                    )
                }));
            } else {
                console.log('No powerMobilityStatus found, using defaults');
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

    // Handle section modal open
    const openSectionModal = (sectionId) => {
        const section = sections.find(s => s.id === sectionId);
        setSelectedSection(section);
        setModalOpen(true);
    };

    const closeSectionModal = () => {
        setModalOpen(false);
        setSelectedSection(null);
    };

    // Handle individual section save
    const handleSectionSave = async (sectionId) => {
        setSaving(sectionId);
        try {
            await AssessmentService.updateAssessment(assessmentId, formData);
            showSnackbar(`${sections.find(s => s.id === sectionId)?.title} saved successfully!`, 'success');
            closeSectionModal();
        } catch (error) {
            console.error('Error saving section:', error);
            showSnackbar(error.message || 'Failed to save section', 'error');
        } finally {
            setSaving(null);
        }
    };

    // Handle complete assessment save
    const handleCompleteAssessment = async () => {
        setSaving('complete');
        try {
            await AssessmentService.updateAssessment(assessmentId, formData);
            showSnackbar('Power mobility assessment completed successfully!', 'success');

            // Navigate back to assessment detail after delay
            setTimeout(() => {
                navigate(`/cp/assessments/${assessmentId}`);
            }, 1500);
        } catch (error) {
            console.error('Error completing assessment:', error);
            showSnackbar(error.message || 'Failed to complete assessment', 'error');
        } finally {
            setSaving(null);
        }
    };

    const handleBack = () => {
        navigate(`/cp/assessments/${assessmentId}`);
    };

    // Calculate overall completion
    const completedSections = sections.filter(section => section.checkCompletion(formData)).length;
    const completionPercentage = Math.round((completedSections / sections.length) * 100);

    if (loading) {
        return (
            <Container maxWidth="lg" sx={{ py: 4 }}>
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '200px' }}>
                    <CircularProgress />
                    <Typography sx={{ ml: 2 }}>Loading power mobility assessment...</Typography>
                </Box>
            </Container>
        );
    }

    return (
        <LocalizationProvider dateAdapter={AdapterDateFns}>
            <Container maxWidth="lg" sx={{ py: 3, height: '100vh', overflow: 'hidden' }}>
                {/* Header */}
                <Box sx={{ mb: 4, pb: 3, borderBottom: '1px solid', borderColor: 'grey.200' }}>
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
                            <Box>
                                <Typography variant="h4" fontWeight={600} color="text.primary" sx={{ mb: 0.5 }}>
                                    Power Mobility Assessment
                                </Typography>
                                <Typography variant="body1" color="text.secondary">
                                    Complete each section to finalize the assessment
                                </Typography>
                            </Box>
                        </Box>

                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Typography variant="h6" fontWeight={600} color="text.primary">
                                {completionPercentage}% Complete
                            </Typography>
                            <Box
                                sx={{
                                    width: 48,
                                    height: 48,
                                    borderRadius: '8px',
                                    bgcolor: 'grey.100',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    border: '1px solid',
                                    borderColor: 'grey.300'
                                }}
                            >
                                <ElectricScooterIcon sx={{ fontSize: 24, color: 'text.secondary' }} />
                            </Box>
                        </Box>
                    </Box>
                </Box>

                {/* Assessment Sections Grid */}
                <Box sx={{ height: '150vh', overflow: 'auto', pb: 2 }}>
                    {/* Progress Overview */}
                    <Box sx={{ mb: 4 }}>
                        {/* Progress Header */}
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                            <Box>
                                <Typography variant="h6" fontWeight={600} color="text.primary">
                                    Assessment Progress
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    {completedSections} of {sections.length} sections completed
                                </Typography>
                            </Box>

                            <Button
                                variant="contained"
                                onClick={handleCompleteAssessment}
                                disabled={saving === 'complete'}
                                startIcon={saving === 'complete' ? <CircularProgress size={16} /> : <SaveIcon />}
                                sx={{
                                    bgcolor: 'text.primary',
                                    color: 'white',
                                    textTransform: 'none',
                                    fontWeight: 600,
                                    borderRadius: 2,
                                    px: 3,
                                    '&:hover': {
                                        bgcolor: 'text.secondary'
                                    },
                                    '&:disabled': {
                                        bgcolor: 'grey.300'
                                    }
                                }}
                            >
                                {saving === 'complete' ? 'Saving...' : 'Save Progress'}
                            </Button>
                        </Box>

                        {/* Progress Bar */}
                        <Box sx={{ mb: 4 }}>
                            <LinearProgress
                                variant="determinate"
                                value={completionPercentage}
                                sx={{
                                    height: 8,
                                    borderRadius: 4,
                                    bgcolor: 'grey.200',
                                    '& .MuiLinearProgress-bar': {
                                        borderRadius: 4,
                                        bgcolor: 'text.primary'
                                    }
                                }}
                            />
                        </Box>

                        {/* Section Cards Grid */}
                        <Grid container spacing={2}>
                            {sections.map((section) => {
                                const isCompleted = section.checkCompletion(formData);
                                return (
                                    <Grid item xs={12} sm={6} md={4} lg={3} key={section.id}>
                                        <Card
                                            sx={{
                                                height: 200,
                                                borderRadius: 2,
                                                border: '1px solid',
                                                borderColor: 'grey.200',
                                                boxShadow: 'none',
                                                cursor: 'pointer',
                                                transition: 'all 0.2s ease',
                                                position: 'relative',
                                                bgcolor: 'white',
                                                '&:hover': {
                                                    borderColor: 'text.primary',
                                                    transform: 'translateY(-2px)',
                                                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
                                                }
                                            }}
                                        >
                                            {/* Status Indicator */}
                                            {isCompleted && (
                                                
                                                <BeenhereIcon
                                                    sx={{
                                                        position: 'absolute',
                                                        top: 12,
                                                        right: 12,
                                                        width: 30,
                                                        height: 30,
                                                        //borderRadius: '50%',
                                                        color: 'success.main',
                                                        zIndex: 1
                                                    }} />
                                            )}

                                            <CardContent sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
                                                {/* Icon */}
                                                <Box
                                                    sx={{
                                                        width: 40,
                                                        height: 40,
                                                        borderRadius: 2,
                                                        bgcolor: isCompleted ? 'success.50' : 'grey.100',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        mb: 2,
                                                        fontSize: '1.2rem'
                                                    }}
                                                >
                                                    {section.icon}
                                                </Box>

                                                {/* Content */}
                                                <Box sx={{ flex: 1 }}>
                                                    <Typography
                                                        variant="subtitle1"
                                                        fontWeight={600}
                                                        sx={{
                                                            mb: 1,
                                                            color: 'text.primary',
                                                            lineHeight: 1.3,
                                                            fontSize: '0.95rem'
                                                        }}
                                                    >
                                                        {section.title}
                                                    </Typography>

                                                    <Typography
                                                        variant="body2"
                                                        color="text.secondary"
                                                        sx={{
                                                            mb: 2,
                                                            lineHeight: 1.4,
                                                            fontSize: '0.8rem'
                                                        }}
                                                    >
                                                        {section.description}
                                                    </Typography>
                                                </Box>

                                                {/* Action Button */}
                                                <Button
                                                    variant="contained"
                                                    fullWidth
                                                    size="small"
                                                    onClick={() => openSectionModal(section.id)}
                                                    sx={{
                                                        textTransform: 'none',
                                                        fontWeight: 500,
                                                        borderRadius: 1.5,
                                                        bgcolor: isCompleted ? 'success.main' : 'primary.main',
                                                        color: 'white',
                                                        borderColor: isCompleted ? 'success.main' : 'grey.300',
                                                        // color: isCompleted ? 'success.main' : 'text.primary',
                                                        fontSize: '0.8rem',
                                                        '&:hover': {
                                                            borderColor: isCompleted ? 'success.dark' : 'text.primary',
                                                            bgcolor: isCompleted ? 'success.light' : 'primary.main',
                                                        },
                                                    }}
                                                >
                                                    {isCompleted ? 'Review' : 'Complete'}
                                                </Button>

                                            </CardContent>
                                        </Card>
                                    </Grid>
                                );
                            })}
                        </Grid>
                    </Box>
                </Box>

                {/* Section Modal */}
                <SectionModal
                    section={selectedSection}
                    open={modalOpen}
                    onClose={closeSectionModal}
                    formData={formData}
                    handleInputChange={handleInputChange}
                    handleArrayChange={handleArrayChange}
                    safeGet={safeGet}
                    errors={errors}
                    onSave={handleSectionSave}
                    saving={saving}
                />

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

export default PowerMobilityAssessmentMain;