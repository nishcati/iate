// src/Pages/assistive/Assessment/InitialAssessmentForm.jsx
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
    Chip,
    Alert,
    Container,
    Paper,
    Divider,
    CircularProgress,
    Snackbar,
    IconButton,
    Autocomplete,
    FormHelperText
} from '@mui/material';
import {
    Person as PersonIcon,
    Assignment as AssignmentIcon,
    Save as SaveIcon,
    ArrowBack as ArrowBackIcon,
    Close as CloseIcon,
    CheckCircle as CheckCircleIcon
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { Stack } from '@mui/material';
// Services
import AssessmentService from '../../services/assessment.service';
import PatientService from '../../services/patient.service';

const InitialAssessmentForm = () => {
    const { id: assessmentId } = useParams();
    const navigate = useNavigate();

    // State management
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [patient, setPatient] = useState(null);
    const [assessment, setAssessment] = useState(null);
    const [errors, setErrors] = useState({});
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: '',
        severity: 'info'
    });

    // Form data state
    const [formData, setFormData] = useState({
        // Basic Information
        assessmentType: 'wheelchair',
        dateOfAssessment: new Date(),
        priority: 'medium',

        // Identifying Information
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
                daysPerWeek: '',
                hours: ''
            },
            therapies: [],
            summaryOfNeeds: '',
            pastSurgeries: []
        }
    });

    // Therapy options
    const therapyTypes = ['OT', 'PT', 'ST', 'Speech', 'Other'];

    // Insurance companies list
    const insuranceCompanies = [
        'Medicare',
        'Medicaid',
        'Aetna',
        'Blue Cross Blue Shield',
        'Cigna',
        'Humana',
        'UnitedHealthcare',
        'Other'
    ];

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

            // Load patient data
            const patientId = typeof assessmentData.patient === 'object'
                ? assessmentData.patient._id || assessmentData.patient.id
                : assessmentData.patient;

            if (patientId) {
                const patientResponse = await PatientService.getPatientById(patientId);
                setPatient(patientResponse.data || patientResponse);
            }

            // Populate form with existing data
            setFormData({
                assessmentType: assessmentData.assessmentType || 'wheelchair',
                dateOfAssessment: assessmentData.dateOfAssessment ? new Date(assessmentData.dateOfAssessment) : new Date(),
                priority: assessmentData.priority || 'medium',
                identifyingInfo: {
                    primaryDiagnosis: assessmentData.identifyingInfo?.primaryDiagnosis || '',
                    dateOfOnset: assessmentData.identifyingInfo?.dateOfOnset ? new Date(assessmentData.identifyingInfo.dateOfOnset) : null,
                    secondaryDiagnosis: assessmentData.identifyingInfo?.secondaryDiagnosis || '',
                    medicaidNumber: assessmentData.identifyingInfo?.medicaidNumber || '',
                    insuranceCompany: assessmentData.identifyingInfo?.insuranceCompany || '',
                    cmsClient: assessmentData.identifyingInfo?.cmsClient || false,
                    apdClient: assessmentData.identifyingInfo?.apdClient || false,
                    referringPhysician: assessmentData.identifyingInfo?.referringPhysician || '',
                    schoolInfo: {
                        name: assessmentData.identifyingInfo?.schoolInfo?.name || '',
                        daysPerWeek: assessmentData.identifyingInfo?.schoolInfo?.daysPerWeek || '',
                        hours: assessmentData.identifyingInfo?.schoolInfo?.hours || ''
                    },
                    therapies: assessmentData.identifyingInfo?.therapies || [],
                    summaryOfNeeds: assessmentData.identifyingInfo?.summaryOfNeeds || '',
                    pastSurgeries: assessmentData.identifyingInfo?.pastSurgeries || []
                }
            });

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

    // Form validation
    const validateForm = () => {
        const newErrors = {};

        // Basic validation
        if (!formData.identifyingInfo.primaryDiagnosis.trim()) {
            newErrors['identifyingInfo.primaryDiagnosis'] = 'Primary diagnosis is required';
        }

        if (!formData.identifyingInfo.referringPhysician.trim()) {
            newErrors['identifyingInfo.referringPhysician'] = 'Referring physician is required';
        }

        if (!formData.identifyingInfo.summaryOfNeeds.trim()) {
            newErrors['identifyingInfo.summaryOfNeeds'] = 'Summary of needs is required';
        } else if (formData.identifyingInfo.summaryOfNeeds.length < 10) {
            newErrors['identifyingInfo.summaryOfNeeds'] = 'Summary must be at least 10 characters';
        }

        // School info validation
        if (formData.identifyingInfo.schoolInfo.daysPerWeek &&
            (formData.identifyingInfo.schoolInfo.daysPerWeek < 1 || formData.identifyingInfo.schoolInfo.daysPerWeek > 7)) {
            newErrors['identifyingInfo.schoolInfo.daysPerWeek'] = 'Days per week must be between 1 and 7';
        }

        if (formData.identifyingInfo.schoolInfo.hours &&
            (formData.identifyingInfo.schoolInfo.hours < 1 || formData.identifyingInfo.schoolInfo.hours > 24)) {
            newErrors['identifyingInfo.schoolInfo.hours'] = 'Hours must be between 1 and 24';
        }

        // Therapy validation
        formData.identifyingInfo.therapies.forEach((therapy, index) => {
            if (therapy.minutesPerWeek && therapy.minutesPerWeek < 0) {
                newErrors[`identifyingInfo.therapies.${index}.minutesPerWeek`] = 'Minutes per week cannot be negative';
            }
        });

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Handle form input changes
    const handleInputChange = (path, value) => {
        setFormData(prev => {
            const newData = { ...prev };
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

    // Handle therapy management
    const addTherapy = () => {
        const newTherapy = {
            type: '',
            site: '',
            minutesPerWeek: ''
        };

        setFormData(prev => ({
            ...prev,
            identifyingInfo: {
                ...prev.identifyingInfo,
                therapies: [...prev.identifyingInfo.therapies, newTherapy]
            }
        }));
    };

    const removeTherapy = (index) => {
        setFormData(prev => ({
            ...prev,
            identifyingInfo: {
                ...prev.identifyingInfo,
                therapies: prev.identifyingInfo.therapies.filter((_, i) => i !== index)
            }
        }));
    };

    const updateTherapy = (index, field, value) => {
        setFormData(prev => ({
            ...prev,
            identifyingInfo: {
                ...prev.identifyingInfo,
                therapies: prev.identifyingInfo.therapies.map((therapy, i) =>
                    i === index ? { ...therapy, [field]: value } : therapy
                )
            }
        }));
    };

    // Handle surgery management
    const addSurgery = (surgery) => {
        if (surgery && !formData.identifyingInfo.pastSurgeries.includes(surgery)) {
            setFormData(prev => ({
                ...prev,
                identifyingInfo: {
                    ...prev.identifyingInfo,
                    pastSurgeries: [...prev.identifyingInfo.pastSurgeries, surgery]
                }
            }));
        }
    };

    const removeSurgery = (index) => {
        setFormData(prev => ({
            ...prev,
            identifyingInfo: {
                ...prev.identifyingInfo,
                pastSurgeries: prev.identifyingInfo.pastSurgeries.filter((_, i) => i !== index)
            }
        }));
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
            const updateData = {
                ...formData,
                identifyingInfo: {
                    ...formData.identifyingInfo,
                    // Filter out empty therapies
                    therapies: formData.identifyingInfo.therapies.filter(therapy =>
                        therapy.type && therapy.type.trim()
                    )
                }
            };

            await AssessmentService.updateAssessment(assessmentId, updateData);

            showSnackbar('Assessment updated successfully!', 'success');

            // Navigate back to assessment dashboard after a delay
            setTimeout(() => {
                navigate('/cp/assessments/new');
            }, 1500);

        } catch (error) {
            console.error('Error saving assessment:', error);
            showSnackbar(error.message || 'Failed to save assessment', 'error');
        } finally {
            setSaving(false);
        }
    };

    const handleBack = () => {
        navigate('/cp/assessments/new');
    };

    if (loading) {
        return (
            <Container maxWidth="lg" sx={{ py: 4 }}>
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
                    <CircularProgress />
                    <Typography sx={{ ml: 2 }}>Loading assessment...</Typography>
                </Box>
            </Container>
        );
    }

    return (
        <LocalizationProvider dateAdapter={AdapterDateFns}>
            <Container maxWidth="lg" sx={{ py: 1 }}>
                {/* Header */}
                <Paper elevation={0} sx={{ p: 1, borderRadius: 3, bgcolor: 'primary.50' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <IconButton onClick={handleBack} sx={{ mr: 2 }}>
                                <ArrowBackIcon />
                            </IconButton>
                            <Box>
                                <Typography variant="h4" fontWeight={600} color="primary.main" gutterBottom>
                                    Initial Assessment Form
                                </Typography>
                                <Typography variant="h6" color="text.secondary">
                                    Basic Information & Patient History
                                </Typography>
                            </Box>
                        </Box>
                        {patient && (
                            <Box sx={{ textAlign: 'right' }}>
                                <Typography variant="h6" fontWeight={600}>
                                    {patient.firstName} {patient.lastName}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    DOB: {patient.dateOfBirth ? new Date(patient.dateOfBirth).toLocaleDateString() : 'N/A'}
                                </Typography>
                            </Box>
                        )}
                    </Box>
                </Paper>

                <form onSubmit={handleSubmit}>
                    <Grid container spacing={3}>
                        {/* Basic Assessment Information */}
                        <Grid item xs={12}>
                            <Card>
                                <CardContent sx={{ p: 2 }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                        <AssignmentIcon sx={{ mr: 2, color: 'primary.main', fontSize: 28 }} />
                                        <Typography variant="h6" fontWeight={600}>
                                            Basic Assessment Information
                                        </Typography>
                                    </Box>

                                    <Grid container spacing={3}>
                                        <Grid item xs={12} md={4}>
                                            <FormControl fullWidth>
                                                <InputLabel>Assessment Type</InputLabel>
                                                <Select
                                                    value={formData.assessmentType}
                                                    onChange={(e) => handleInputChange('assessmentType', e.target.value)}
                                                    label="Assessment Type"
                                                >
                                                    <MenuItem value="wheelchair">Wheelchair</MenuItem>
                                                    <MenuItem value="cp_chair">CP Chair</MenuItem>
                                                    <MenuItem value="walker">Walker</MenuItem>
                                                    <MenuItem value="standing_frame">Standing Frame</MenuItem>
                                                    <MenuItem value="seating_system">Seating System</MenuItem>
                                                    <MenuItem value="other">Other</MenuItem>
                                                </Select>
                                            </FormControl>
                                        </Grid>

                                        <Grid item xs={12} md={4}>
                                            <DatePicker
                                                label="Date of Assessment"
                                                value={formData.dateOfAssessment}
                                                onChange={(date) => handleInputChange('dateOfAssessment', date)}
                                                renderInput={(params) => <TextField {...params} fullWidth />}
                                            />
                                        </Grid>

                                        <Grid item xs={12} md={4}>
                                            <FormControl fullWidth>
                                                <InputLabel>Priority</InputLabel>
                                                <Select
                                                    value={formData.priority}
                                                    onChange={(e) => handleInputChange('priority', e.target.value)}
                                                    label="Priority"
                                                >
                                                    <MenuItem value="low">Low</MenuItem>
                                                    <MenuItem value="medium">Medium</MenuItem>
                                                    <MenuItem value="high">High</MenuItem>
                                                    <MenuItem value="urgent">Urgent</MenuItem>
                                                </Select>
                                            </FormControl>
                                        </Grid>
                                    </Grid>
                                </CardContent>
                            </Card>
                        </Grid>

                        {/* Identifying Information */}
                        <Grid item xs={12}>
                            <Card>
                                <CardContent sx={{ p: 2 }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                        <PersonIcon sx={{ mr: 2, color: 'primary.main', fontSize: 28 }} />
                                        <Typography variant="h6" fontWeight={600}>
                                            Identifying Information
                                        </Typography>
                                    </Box>

                                    <Grid container spacing={1}>
                                        {/* Primary Diagnosis */}
                                        <Grid item xs={12} md={6}>
                                            <TextField
                                                label="Primary Diagnosis *"
                                                value={formData.identifyingInfo.primaryDiagnosis}
                                                onChange={(e) => handleInputChange('identifyingInfo.primaryDiagnosis', e.target.value)}
                                                error={!!errors['identifyingInfo.primaryDiagnosis']}
                                                helperText={errors['identifyingInfo.primaryDiagnosis']}
                                                fullWidth
                                                multiline
                                                rows={2}
                                            />
                                        </Grid>

                                        {/* Date of Onset */}
                                        <Grid item xs={12} md={6}>
                                            <DatePicker
                                                label="Date of Onset"
                                                value={formData.identifyingInfo.dateOfOnset}
                                                onChange={(date) => handleInputChange('identifyingInfo.dateOfOnset', date)}
                                                renderInput={(params) => <TextField {...params} fullWidth />}
                                            />
                                        </Grid>

                                        {/* Secondary Diagnosis */}
                                        <Grid item xs={12}>
                                            <TextField
                                                label="Secondary Diagnosis"
                                                value={formData.identifyingInfo.secondaryDiagnosis}
                                                onChange={(e) => handleInputChange('identifyingInfo.secondaryDiagnosis', e.target.value)}
                                                fullWidth
                                                multiline
                                                rows={2}
                                            />
                                        </Grid>

                                        {/* Insurance Information */}
                                        <Grid item xs={12} md={6}>
                                            <TextField
                                                label="Medicaid Number"
                                                value={formData.identifyingInfo.medicaidNumber}
                                                onChange={(e) => handleInputChange('identifyingInfo.medicaidNumber', e.target.value)}
                                                fullWidth
                                            />
                                        </Grid>

                                        <Grid item xs={12} md={6}>
                                            <Autocomplete
                                                options={insuranceCompanies}
                                                value={formData.identifyingInfo.insuranceCompany}
                                                onChange={(event, newValue) => handleInputChange('identifyingInfo.insuranceCompany', newValue || '')}
                                                renderInput={(params) => (
                                                    <TextField {...params} label="Insurance Company" sx={{ minWidth: "250px" }} />
                                                )}
                                                freeSolo
                                            />
                                        </Grid>

                                        {/* Client Type Checkboxes */}
                                        <Grid item xs={12}>
                                            <FormLabel component="legend">Client Type</FormLabel>
                                            <Box sx={{ mt: 1 }}>
                                                <FormControlLabel
                                                    control={
                                                        <Checkbox
                                                            checked={formData.identifyingInfo.cmsClient}
                                                            onChange={(e) => handleInputChange('identifyingInfo.cmsClient', e.target.checked)}
                                                        />
                                                    }
                                                    label="CMS Client"
                                                />
                                                <FormControlLabel
                                                    control={
                                                        <Checkbox
                                                            checked={formData.identifyingInfo.apdClient}
                                                            onChange={(e) => handleInputChange('identifyingInfo.apdClient', e.target.checked)}
                                                        />
                                                    }
                                                    label="APD Client"
                                                />
                                            </Box>
                                        </Grid>

                                        {/* Referring Physician */}
                                        <Grid item xs={12}>
                                            <TextField
                                                label="Referring Physician *"
                                                value={formData.identifyingInfo.referringPhysician}
                                                onChange={(e) => handleInputChange('identifyingInfo.referringPhysician', e.target.value)}
                                                error={!!errors['identifyingInfo.referringPhysician']}
                                                helperText={errors['identifyingInfo.referringPhysician']}
                                                fullWidth
                                            />
                                        </Grid>

                                        {/* School Information */}
                                        <Grid item xs={12}>
                                            <Divider sx={{ my: 1 }} />
                                            <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                                                School Information
                                            </Typography>
                                        </Grid>

                                        <Grid item xs={12} md={4}>
                                            <TextField
                                                label="School Name"
                                                value={formData.identifyingInfo.schoolInfo.name}
                                                onChange={(e) => handleInputChange('identifyingInfo.schoolInfo.name', e.target.value)}
                                                fullWidth
                                            />
                                        </Grid>

                                        <Grid item xs={12} md={4}>
                                            <TextField
                                                label="Days per Week"
                                                type="number"
                                                value={formData.identifyingInfo.schoolInfo.daysPerWeek}
                                                onChange={(e) => handleInputChange('identifyingInfo.schoolInfo.daysPerWeek', parseInt(e.target.value) || '')}
                                                error={!!errors['identifyingInfo.schoolInfo.daysPerWeek']}
                                                helperText={errors['identifyingInfo.schoolInfo.daysPerWeek']}
                                                fullWidth
                                                inputProps={{ min: 1, max: 7 }}
                                            />
                                        </Grid>

                                        <Grid item xs={12} md={4}>
                                            <TextField
                                                label="Hours per Day"
                                                type="number"
                                                value={formData.identifyingInfo.schoolInfo.hours}
                                                onChange={(e) => handleInputChange('identifyingInfo.schoolInfo.hours', parseInt(e.target.value) || '')}
                                                error={!!errors['identifyingInfo.schoolInfo.hours']}
                                                helperText={errors['identifyingInfo.schoolInfo.hours']}
                                                fullWidth
                                                inputProps={{ min: 1, max: 24 }}
                                            />
                                        </Grid>
                                        <Divider sx={{ my: 2 }} />






                                        <Grid container spacing={2}>
                                            <Grid size={{ xs: 6, md: 8 }}>
                                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                                    <Typography variant="subtitle1" fontWeight={600} sx={{ mr: 2 }}>
                                                        Current Therapies
                                                    </Typography>

                                                    <Button variant="outlined" onClick={addTherapy} size="small">
                                                        Add Therapy
                                                    </Button>
                                                </Box>
                                            </Grid>
                                        </Grid>

                                        {/* Therapies Section - Proper Layout */}
                                        <Grid container item xs={12}>
                                            <Divider sx={{ my: 2 }} />


                                            <Divider sx={{ my: 2 }} />
                                            {/* Therapy cards container - appears below the header */}
                                            <Grid size={12}>
                                                <Box sx={{ width: '100%' }}>
                                                    <Stack spacing={2}>
                                                        {formData.identifyingInfo.therapies.map((therapy, index) => (
                                                            <Card variant="outlined" sx={{ p: 2, width: '150%' }} key={index} >
                                                                <Grid container spacing={1}>
                                                                    {/* First Row: Therapy Type and Site/Location */}
                                                                    <Grid item xs={12} md={4}>
                                                                        <FormControl fullWidth size="small">
                                                                            <InputLabel>Therapy Type</InputLabel>
                                                                            <Select
                                                                                value={therapy.type}
                                                                                onChange={(e) => updateTherapy(index, 'type', e.target.value)}
                                                                                label="Therapy Type"
                                                                            >
                                                                                {therapyTypes.map((type) => (
                                                                                    <MenuItem key={type} value={type}>{type}</MenuItem>
                                                                                ))}
                                                                            </Select>
                                                                        </FormControl>
                                                                    </Grid>

                                                                    <Grid item xs={12} md={3}>
                                                                        <TextField
                                                                            label="Site/Location"
                                                                            value={therapy.site}
                                                                            onChange={(e) => updateTherapy(index, 'site', e.target.value)}
                                                                            fullWidth
                                                                            size="small"
                                                                        />
                                                                    </Grid>

                                                                    {/* Second Row: Minutes per Week and Remove Button */}
                                                                    <Grid item xs={12} md={3}>
                                                                        <TextField
                                                                            label="Minutes per Week"
                                                                            type="number"
                                                                            value={therapy.minutesPerWeek}
                                                                            onChange={(e) =>
                                                                                updateTherapy(index, 'minutesPerWeek', parseInt(e.target.value) || '')
                                                                            }
                                                                            fullWidth
                                                                            size="small"
                                                                            inputProps={{ min: 0 }}
                                                                        />
                                                                    </Grid>

                                                                    <Grid item xs={12} md={2}>
                                                                        <Box sx={{ display: 'flex', alignItems: 'center', height: '100%' }}>
                                                                            <Button
                                                                                variant="outlined"
                                                                                color="error"
                                                                                onClick={() => removeTherapy(index)}
                                                                                size="small"
                                                                                sx={{ height: 'fit-content' }}
                                                                            >
                                                                                Remove Therapy
                                                                            </Button>
                                                                        </Box>
                                                                    </Grid>
                                                                </Grid>
                                                            </Card>
                                                        ))}
                                                    </Stack>

                                                    {/* Show message when no therapies are added */}
                                                    {formData.identifyingInfo.therapies.length === 0 && (
                                                        <Box sx={{
                                                            textAlign: 'center',
                                                            py: 3,
                                                            border: '2px dashed #e0e0e0',
                                                            borderRadius: 2,
                                                            bgcolor: 'grey.50'
                                                        }}>
                                                            <Typography variant="body2" color="text.secondary">
                                                                No therapies added yet. Click "Add Therapy" to add therapy information.
                                                            </Typography>
                                                        </Box>
                                                    )}
                                                </Box>
                                            </Grid>
                                        </Grid>


                                        {/* Summary of Needs */}
                                        <Grid item xs={12}>
                                            <TextField
                                                label="Summary of Needs *"
                                                value={formData.identifyingInfo.summaryOfNeeds}
                                                onChange={(e) => handleInputChange('identifyingInfo.summaryOfNeeds', e.target.value)}
                                                error={!!errors['identifyingInfo.summaryOfNeeds']}
                                                helperText={errors['identifyingInfo.summaryOfNeeds'] || 'Minimum 10 characters required'}
                                                fullWidth
                                                multiline
                                                rows={4}
                                                placeholder="Describe the patient's functional needs, mobility requirements, and goals for the wheelchair assessment..."
                                            />
                                        </Grid>

                                        {/* Past Surgeries */}
                                        <Grid item xs={12}>
                                            <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                                                Past Surgeries
                                            </Typography>

                                            <Autocomplete
                                                multiple
                                                freeSolo
                                                options={[]}
                                                value={formData.identifyingInfo.pastSurgeries}
                                                onChange={(event, newValue) => {
                                                    setFormData(prev => ({
                                                        ...prev,
                                                        identifyingInfo: {
                                                            ...prev.identifyingInfo,
                                                            pastSurgeries: newValue
                                                        }
                                                    }));
                                                }}
                                                renderTags={(value, getTagProps) =>
                                                    value.map((option, index) => (
                                                        <Chip
                                                            variant="outlined"
                                                            label={option}
                                                            {...getTagProps({ index })}
                                                            key={index}
                                                        />
                                                    ))
                                                }
                                                renderInput={(params) => (
                                                    <TextField
                                                        {...params}
                                                        placeholder="Add past surgeries (press Enter to add)"
                                                        helperText="Type surgery name and press Enter to add multiple surgeries"
                                                    />
                                                )}
                                            />
                                        </Grid>
                                    </Grid>
                                </CardContent>
                            </Card>
                        </Grid>

                        {/* Submit Button */}
                        <Grid item xs={12}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Button
                                    variant="outlined"
                                    onClick={handleBack}
                                    size="large"
                                    startIcon={<ArrowBackIcon />}
                                >
                                    Back to Dashboard
                                </Button>

                                <Button
                                    type="submit"
                                    variant="contained"
                                    size="large"
                                    disabled={saving}
                                    startIcon={saving ? <CircularProgress size={20} /> : <SaveIcon />}
                                    sx={{ minWidth: 200 }}
                                >
                                    {saving ? 'Saving...' : 'Save & Continue'}
                                </Button>
                            </Box>
                        </Grid>
                    </Grid>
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

export default InitialAssessmentForm;