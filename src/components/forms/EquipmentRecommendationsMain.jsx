// src/Pages/assistive/Assessment/EquipmentRecommendationsMain.jsx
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
    Build as BuildIcon,
    Close as CloseIcon
} from '@mui/icons-material';
import BeenhereIcon from '@mui/icons-material/Beenhere';
import { useNavigate, useParams } from 'react-router-dom';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

// Section Components
import FrameConsiderationsSection from '../forms/recommendedEquipments/FrameConsiderationsSection';
import RecommendedFrameSection from '../forms/recommendedEquipments/RecommendedFrameSection';
import CustomModificationsSection from '../forms/recommendedEquipments/CustomModificationsSection';
import SeatingSystemSection from '../forms/recommendedEquipments/SeatingSystemSection';
import AccessoriesSection from '../forms/recommendedEquipments/AccessoriesSection';
import FundingAnalysisSection from '../forms/recommendedEquipments/FundingAnalysisSection';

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
    recommendations: {
        framesConsidered: [],
        recommendedFrame: {
            style: '',
            armRests: '',
            footrestHangers: '',
            footplates: '',
            rearWheels: '',
            frontCasters: '',
            brakes: '',
            brakeExtensions: '',
            backHeight: '',
            seatWidth: '',
            seatDepth: '',
            tiltInSpace: '',
            recline: '',
            antiTippers: false,
            transitOption: false,
            extensionHandles: false,
            powerChair: false,
            batteryType: '',
            joystickMount: '',
            joystickHandle: '',
            programmableBy: '',
            computerAACMount: ''
        },
        customModifications: {
            solidSeat: {
                removable: false,
                fixed: false,
                splitLength: '',
                hardware: '',
                foamType: '',
                thickness: '',
                cover: '',
                color: '',
                justification: ''
            },
            solidBack: {
                removable: false,
                fixed: false,
                style: '',
                hardware: '',
                foamType: '',
                thickness: '',
                cover: '',
                color: '',
                justification: ''
            },
            positioningBelt: {
                type: '',
                width: '',
                padded: false,
                justification: ''
            },
            lateralTrunkSupports: {
                type: '',
                padSize: '',
                style: '',
                justification: ''
            },
            hipPositioners: {
                type: '',
                padSize: '',
                justification: ''
            },
            headrest: {
                type: '',
                description: '',
                justification: ''
            },
            armRestPads: {
                type: '',
                size: '',
                justification: ''
            },
            footrestOptions: {
                type: '',
                size: '',
                justification: ''
            }
        },
        seatingSystem: {
            cushionType: '',
            cushionMaterial: '',
            backSupportType: '',
            backSupportMaterial: '',
            lateralSupports: false,
            headSupport: false,
            positioning: {
                pelvicBelt: false,
                chestHarness: false,
                lateralHipSupports: false
            }
        },
        accessories: {
            mobility: {
                antiTippers: false,
                wheelLocks: false,
                gradeAids: false,
                curb: false
            },
            positioning: {
                lapTray: false,
                cupHolder: false,
                bagHolder: false,
                umbrella: false
            },
            comfort: {
                armrestPads: false,
                calfPads: false,
                seatCushion: false,
                backCushion: false
            },
            safety: {
                seatBelt: false,
                reflectors: false,
                lights: false,
                horn: false
            }
        },
        fundingAnalysis: {
            totalEstimatedCost: '',
            primaryInsurance: {
                provider: '',
                coverage: '',
                deductible: '',
                copay: '',
                priorAuthRequired: false
            },
            secondaryInsurance: {
                provider: '',
                coverage: '',
                deductible: '',
                copay: ''
            },
            alternativeFunding: {
                sources: [],
                notes: ''
            },
            timeline: {
                orderProcessing: '',
                manufacturing: '',
                delivery: '',
                totalEstimated: ''
            },
            costJustification: ''
        },
        additionalModifications: '',
        clinicalJustification: '',
        deliveryInstructions: ''
    }
});

// Section definitions with completion checking
const sections = [
    {
        id: 'framesConsidered',
        title: 'Frame Considerations',
        description: 'Evaluate and compare different wheelchair frame options',
        component: FrameConsiderationsSection,
        icon: '🔧',
        checkCompletion: (data) => {
            const frames = data.recommendations?.framesConsidered;
            return !!(frames && frames.length > 0 && frames.some(frame => frame.basicFrame && frame.basicFrame.trim() !== ''));
        }
    },
    {
        id: 'recommendedFrame',
        title: 'Recommended Frame',
        description: 'Specify the recommended wheelchair frame specifications',
        component: RecommendedFrameSection,
        icon: '⚙️',
        checkCompletion: (data) => {
            const frame = data.recommendations?.recommendedFrame;
            return !!(frame?.style || frame?.armRests || frame?.footrestHangers);
        }
    },
    {
        id: 'customModifications',
        title: 'Custom Modifications',
        description: 'Define custom modifications and positioning components',
        component: CustomModificationsSection,
        icon: '🛠️',
        checkCompletion: (data) => {
            const mods = data.recommendations?.customModifications;
            return !!(mods?.solidSeat?.removable || mods?.solidSeat?.fixed || 
                     mods?.solidBack?.removable || mods?.solidBack?.fixed ||
                     Object.values(mods || {}).some(mod => mod?.justification && mod.justification.trim() !== ''));
        }
    },
    {
        id: 'seatingSystem',
        title: 'Seating System',
        description: 'Specify cushions, back support, and positioning elements',
        component: SeatingSystemSection,
        icon: '🪑',
        checkCompletion: (data) => {
            const seating = data.recommendations?.seatingSystem;
            return !!(seating?.cushionType || seating?.backSupportType || 
                     Object.values(seating?.positioning || {}).some(pos => pos === true));
        }
    },
    {
        id: 'accessories',
        title: 'Accessories & Add-ons',
        description: 'Select mobility, comfort, and safety accessories',
        component: AccessoriesSection,
        icon: '📦',
        checkCompletion: (data) => {
            const accessories = data.recommendations?.accessories;
            return !!(accessories && Object.values(accessories).some(category => 
                Object.values(category || {}).some(item => item === true)));
        }
    },
    {
        id: 'fundingAnalysis',
        title: 'Funding & Cost Analysis',
        description: 'Insurance analysis, cost breakdown, and funding timeline',
        component: FundingAnalysisSection,
        icon: '💰',
        checkCompletion: (data) => {
            const funding = data.recommendations?.fundingAnalysis;
            return !!(funding?.totalEstimatedCost || funding?.primaryInsurance?.provider ||
                     funding?.timeline?.totalEstimated);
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

const EquipmentRecommendationsMain = () => {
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
            if (assessmentData.recommendations) {
                console.log('Merging recommendations data:', assessmentData.recommendations);
                setFormData(prev => ({
                    ...prev,
                    recommendations: deepMerge(
                        prev.recommendations,
                        assessmentData.recommendations
                    )
                }));
            } else {
                console.log('No recommendations found, using defaults');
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

    // Enhanced section save function
    const handleSectionSave = async (sectionId) => {
        setSaving(sectionId);
        try {
            console.log(`Saving section ${sectionId} with data:`, formData.recommendations);
            
            // Update assessment with current form data
            const response = await AssessmentService.updateAssessment(assessmentId, formData);
            
            console.log('Section save response:', response);
            
            // Update local assessment state with the response
            if (response.data) {
                setAssessment(response.data);
            }

            showSnackbar(`${sections.find(s => s.id === sectionId)?.title} saved successfully!`, 'success');
            
            // Close modal after successful save
            closeSectionModal();

            // Check if we should mark the recommendations module as complete
            await checkAndMarkModuleComplete();

        } catch (error) {
            console.error('Error saving section:', error);
            
            // Extract error message
            let errorMessage = 'Failed to save section';
            if (error.response?.data?.message) {
                errorMessage = error.response.data.message;
            } else if (error.message) {
                errorMessage = error.message;
            }
            
            showSnackbar(errorMessage, 'error');
        } finally {
            setSaving(null);
        }
    };

    // Function to check if recommendations module should be marked complete
    const checkAndMarkModuleComplete = async () => {
        try {
            // Count completed sections
            const completedSections = sections.filter(section => section.checkCompletion(formData)).length;
            console.log(`Equipment recommendations sections completed: ${completedSections}/${sections.length}`);

            // If at least 4 out of 6 sections are complete, mark the module as complete
            if (completedSections >= 4) {
                console.log('Marking recommendations module as complete...');
                
                try {
                    await AssessmentService.markModuleComplete(assessmentId, 'recommendations');
                    console.log('Recommendations module marked as complete');
                    showSnackbar('Equipment recommendations module completed!', 'success');
                } catch (moduleError) {
                    console.warn('Failed to explicitly mark module complete, but it may be auto-marked by backend:', moduleError);
                }
            }
        } catch (error) {
            console.error('Error checking module completion:', error);
        }
    };

    // Enhanced complete assessment function
    const handleCompleteAssessment = async () => {
        setSaving('complete');
        try {
            console.log('Completing equipment recommendations with data:', formData.recommendations);
            
            // First, save the current form data
            const response = await AssessmentService.updateAssessment(assessmentId, formData);
            console.log('Assessment update response:', response);

            // Then, explicitly mark the recommendations module as complete
            try {
                await AssessmentService.markModuleComplete(assessmentId, 'recommendations');
                console.log('Recommendations module explicitly marked as complete');
            } catch (moduleError) {
                console.warn('Failed to explicitly mark module complete, but it may be auto-marked by backend:', moduleError);
            }

            showSnackbar('Equipment recommendations completed successfully!', 'success');

            // Navigate back to assessment detail after delay
            setTimeout(() => {
                navigate(`/cp/assessments/${assessmentId}`);
            }, 1500);

        } catch (error) {
            console.error('Error completing assessment:', error);
            
            // Extract error message
            let errorMessage = 'Failed to complete equipment recommendations';
            if (error.response?.data?.message) {
                errorMessage = error.response.data.message;
            } else if (error.message) {
                errorMessage = error.message;
            }
            
            showSnackbar(errorMessage, 'error');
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
                    <Typography sx={{ ml: 2 }}>Loading equipment recommendations...</Typography>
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
                                    Equipment Recommendations
                                </Typography>
                                <Typography variant="body1" color="text.secondary">
                                    Complete each section to finalize equipment specifications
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
                                <BuildIcon sx={{ fontSize: 24, color: 'text.secondary' }} />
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
                                    Equipment Assessment Progress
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
                                {saving === 'complete' ? 'Saving...' : 'Save Progress & Complete'}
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
                                    <Grid item xs={12} sm={6} md={4} lg={4} key={section.id}>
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
                                                        color: 'success.main',
                                                        zIndex: 1
                                                    }}
                                                />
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
                                                        fontSize: '0.8rem',
                                                        '&:hover': {
                                                            bgcolor: isCompleted ? 'success.dark' : 'primary.dark',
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

export default EquipmentRecommendationsMain;