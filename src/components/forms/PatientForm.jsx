// src/components/patients/PatientForm.jsx
import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Button, 
  TextField, 
  Grid, 
  FormControl, 
  InputLabel, 
  Select, 
  MenuItem, 
  Typography,
  CircularProgress,
  Container,
  Paper,
  Alert,
  Divider,
  InputAdornment,
  useTheme,
  Skeleton,
  alpha
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';

// Services
import PatientService from '../../services/patient.service';
import InstitutionService from '../../services/institution.service';

// Icons
import SaveIcon from '@mui/icons-material/Save';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PersonIcon from '@mui/icons-material/Person';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import WcIcon from '@mui/icons-material/Wc';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import FamilyRestroomIcon from '@mui/icons-material/FamilyRestroom';
import MedicalInformationIcon from '@mui/icons-material/MedicalInformation';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import NotesIcon from '@mui/icons-material/Notes';
import PersonSearchIcon from '@mui/icons-material/PersonSearch';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import AssignmentIcon from '@mui/icons-material/Assignment';
import BusinessIcon from '@mui/icons-material/Business';
import BadgeIcon from '@mui/icons-material/Badge';
import AccessTimeIcon from '@mui/icons-material/AccessTime';

const PatientForm = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);
  console.log(`PatientForm loaded in ${isEditMode ? 'edit' : 'create'} mode with ID: ${id}`);
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    dateOfBirth: null,
    gender: '',
    // Clinical Information
    diagnosis: '',
    referredBy: '',
    caseNo: '',
    validity: '',
    clinic: '',
    medicalNotes: '',
    // Contact Information
    contactInfo: {
      name: '',
      phone: '',
      email: '',
      relationship: '',
      address: ''
    },
    // Medical History
    medicalHistory: {
      chronicConditions: [],
      allergies: [],
      medications: [],
      generalNotes: ''
    },
    institution: '',
    primaryCareProvider: ''
  });
  
  const [formErrors, setFormErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(isEditMode);
  const [error, setError] = useState(null);
  const [institutions, setInstitutions] = useState([]);
  const [successMessage, setSuccessMessage] = useState('');

  // Fetch institutions on component mount
  useEffect(() => {
    const fetchInstitutions = async () => {
      try {
        const institutionsResponse = await InstitutionService.getAllInstitutions();
        
        if (institutionsResponse.data && institutionsResponse.data.data && Array.isArray(institutionsResponse.data.data)) {
          setInstitutions(institutionsResponse.data.data);
        } else if (institutionsResponse.data && Array.isArray(institutionsResponse.data)) {
          setInstitutions(institutionsResponse.data);
        } else if (Array.isArray(institutionsResponse)) {
          setInstitutions(institutionsResponse);
        } else {
          setInstitutions([]);
        }
      } catch (err) {
        console.error('Error fetching institutions:', err);
        setError(t('general.fetchError', 'Failed to load institutions. Please refresh the page.'));
      }
    };

    fetchInstitutions();
  }, [t]);

  // Fetch patient data if editing
  useEffect(() => {
    if (isEditMode) {
      const fetchPatientData = async () => {
        setIsInitialLoading(true);
        try {
          const response = await PatientService.getPatientById(id);
          const patientData = response.data || response;
          
          setFormData({
            firstName: patientData.firstName || '',
            lastName: patientData.lastName || '',
            dateOfBirth: patientData.dateOfBirth ? new Date(patientData.dateOfBirth) : null,
            gender: patientData.gender || '',
            // Clinical Information
            diagnosis: patientData.diagnosis || '',
            referredBy: patientData.referredBy || '',
            caseNo: patientData.caseNo || '',
            validity: patientData.validity || '',
            clinic: patientData.clinic || '',
            medicalNotes: patientData.medicalNotes || '',
            // Contact Information
            contactInfo: {
              name: patientData.contactInfo?.name || '',
              phone: patientData.contactInfo?.phone || '',
              email: patientData.contactInfo?.email || '',
              relationship: patientData.contactInfo?.relationship || '',
              address: patientData.contactInfo?.address || ''
            },
            // Medical History
            medicalHistory: {
              chronicConditions: patientData.medicalHistory?.chronicConditions || [],
              allergies: patientData.medicalHistory?.allergies || [],
              medications: patientData.medicalHistory?.medications || [],
              generalNotes: patientData.medicalHistory?.generalNotes || ''
            },
            institution: patientData.institution?._id || patientData.institution || '',
            primaryCareProvider: patientData.primaryCareProvider || ''
          });
        } catch (err) {
          console.error('Error fetching patient:', err);
          setError(err.message || t('patients.fetchError', 'Failed to load patient details. Please try again.'));
        } finally {
          setIsInitialLoading(false);
        }
      };

      fetchPatientData();
    }
  }, [id, isEditMode, t]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
    
    // Clear error when user starts typing
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleArrayChange = (field, value) => {
    const values = value.split(',').map(item => item.trim()).filter(item => item);
    setFormData(prev => ({
      ...prev,
      medicalHistory: {
        ...prev.medicalHistory,
        [field]: values
      }
    }));
  };
  
  const handleDateChange = (date) => {
    setFormData(prev => ({ ...prev, dateOfBirth: date }));
    if (formErrors.dateOfBirth) {
      setFormErrors(prev => ({ ...prev, dateOfBirth: '' }));
    }
  };

  const validate = () => {
    const errors = {};
    let isValid = true;
    
    // Required field validations
    if (!formData.firstName.trim()) {
      errors.firstName = t('validation.required', 'Required');
      isValid = false;
    }
    
    if (!formData.lastName.trim()) {
      errors.lastName = t('validation.required', 'Required');
      isValid = false;
    }
    
    if (!formData.dateOfBirth) {
      errors.dateOfBirth = t('validation.required', 'Required');
      isValid = false;
    } else {
      // Check if date is not in the future
      const today = new Date();
      if (formData.dateOfBirth > today) {
        errors.dateOfBirth = t('validation.futureDate', 'Date cannot be in the future');
        isValid = false;
      }
    }
    
    if (!formData.gender) {
      errors.gender = t('validation.required', 'Required');
      isValid = false;
    }
    
    if (!formData.contactInfo.name.trim()) {
      errors['contactInfo.name'] = t('validation.required', 'Required');
      isValid = false;
    }
    
    if (!formData.contactInfo.phone.trim()) {
      errors['contactInfo.phone'] = t('validation.required', 'Required');
      isValid = false;
    } else if (!/^\+?[\d\s()-]{8,}$/.test(formData.contactInfo.phone)) {
      errors['contactInfo.phone'] = t('validation.invalidPhone', 'Please enter a valid phone number');
      isValid = false;
    }
    
    // Email validation (optional but must be valid if provided)
    if (formData.contactInfo.email.trim() && !/\S+@\S+\.\S+/.test(formData.contactInfo.email)) {
      errors['contactInfo.email'] = t('validation.invalidEmail', 'Please enter a valid email address');
      isValid = false;
    }
    
    if (!formData.institution) {
      errors.institution = t('validation.required', 'Required');
      isValid = false;
    }
    
    setFormErrors(errors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validate()) {
      return;
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      let response;
      if (isEditMode) {
        response = await PatientService.updatePatient(id, formData);
        setSuccessMessage(t('patients.updateSuccess', 'Patient updated successfully'));
      } else {
        response = await PatientService.createPatient(formData);
        setSuccessMessage(t('patients.createSuccess', 'Patient created successfully'));
      }
      
      // Navigate to patient details page
      const patientId = isEditMode ? id : (response.data?.id || response.data?._id || response.id || response._id);
      
      setTimeout(() => {
        navigate(`/cp/patients/${patientId}`);
      }, 1500);
      
    } catch (err) {
      console.error('Error saving patient:', err);
      setError(err.message || t('patients.saveError', 'Failed to save patient. Please try again.'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    navigate(isEditMode ? `/cp/patients/${id}` : '/cp/patients');
  };

  // Show loading skeleton while fetching patient data in edit mode
  if (isInitialLoading) {
    return (
      <Container maxWidth="lg" sx={{ py: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <Skeleton variant="rectangular" width={80} height={40} sx={{ mr: 2 }} />
          <Skeleton variant="text" width={200} height={40} />
        </Box>
        <Paper elevation={1} sx={{ p: 3 }}>
          <Grid container spacing={2}>
            {[...Array(12)].map((_, index) => (
              <Grid item xs={12} sm={6} key={index}>
                <Skeleton variant="rectangular" height={56} />
              </Grid>
            ))}
          </Grid>
        </Paper>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 2 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Button
          onClick={handleCancel}
          startIcon={<ArrowBackIcon />}
          sx={{ 
            mr: 2, 
            fontWeight: 600, 
            color: theme.palette.primary.main, 
            textTransform: 'none',
            '&:hover': {
              backgroundColor: alpha(theme.palette.primary.main, 0.1)
            }
          }}
        >
          {t('common.back', 'Back')}
        </Button>
        <Typography 
          variant="h5" 
          fontWeight={600}
          sx={{
            color: theme.palette.text.primary
          }}
        >
          {isEditMode ? t('patients.editPatient', 'Edit Patient') : t('patients.addNewPatient', 'Add New Patient')}
        </Typography>
      </Box>
      
      {/* Alerts */}
      {error && (
        <Alert 
          severity="error" 
          sx={{ mb: 2, borderRadius: 2 }} 
          onClose={() => setError(null)}
        >
          {error}
        </Alert>
      )}
      
      {successMessage && (
        <Alert 
          severity="success" 
          sx={{ mb: 2, borderRadius: 2 }} 
          onClose={() => setSuccessMessage('')}
        >
          {successMessage}
        </Alert>
      )}
      
      {/* Form */}
      <Paper 
        elevation={0} 
        sx={{ 
          p: 4,
          borderRadius: 3,
          border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
          boxShadow: `0 4px 20px ${alpha(theme.palette.common.black, 0.05)}`
        }}
      >
        <Box component="form" onSubmit={handleSubmit} noValidate>
          <Grid container spacing={3}>
            {/* Personal Information Section */}
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <PersonIcon sx={{ mr: 2, color: theme.palette.primary.main }} />
                <Typography variant="h6" fontWeight={600} color="primary.main">
                  {t('patients.personalInfo', 'Personal Information')}
                </Typography>
              </Box>
              <Divider sx={{ mb: 3 }} />
            </Grid>
            
            <Grid item xs={12} sm={4}>
              <TextField
                required
                fullWidth
                size="small"
                name="firstName"
                label={t('patients.firstName', 'First Name')}
                value={formData.firstName}
                onChange={handleChange}
                error={!!formErrors.firstName}
                helperText={formErrors.firstName}
                disabled={isLoading}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonIcon color={formErrors.firstName ? "error" : "action"} />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
            
            <Grid item xs={12} sm={4}>
              <TextField
                required
                fullWidth
                size="small"
                name="lastName"
                label={t('patients.lastName', 'Last Name')}
                value={formData.lastName}
                onChange={handleChange}
                error={!!formErrors.lastName}
                helperText={formErrors.lastName}
                disabled={isLoading}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonIcon color={formErrors.lastName ? "error" : "action"} />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
            
            <Grid item xs={12} sm={4}>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label={t('patients.dateOfBirth', 'Date of Birth') + ' *'}
                  value={formData.dateOfBirth}
                  onChange={handleDateChange}
                  maxDate={new Date()}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      required
                      fullWidth
                      size="small"
                      error={!!formErrors.dateOfBirth}
                      helperText={formErrors.dateOfBirth}
                      disabled={isLoading}
                      InputProps={{
                        ...params.InputProps,
                        startAdornment: (
                          <InputAdornment position="start">
                            <CalendarMonthIcon color={formErrors.dateOfBirth ? "error" : "action"} />
                          </InputAdornment>
                        )
                      }}
                    />
                  )}
                />
              </LocalizationProvider>
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small" required error={!!formErrors.gender}>
                <InputLabel>{t('patients.gender', 'Gender')}</InputLabel>
                <Select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  label={t('patients.gender', 'Gender')}
                  disabled={isLoading}
                  startAdornment={
                    <InputAdornment position="start">
                      <WcIcon color={formErrors.gender ? "error" : "action"} />
                    </InputAdornment>
                  }
                >
                  <MenuItem value="male">{t('patients.genderMale', 'Male')}</MenuItem>
                  <MenuItem value="female">{t('patients.genderFemale', 'Female')}</MenuItem>
                  <MenuItem value="other">{t('patients.genderOther', 'Other')}</MenuItem>
                </Select>
                {formErrors.gender && (
                  <Typography color="error" variant="caption" sx={{ ml: 2, mt: 0.5 }}>
                    {formErrors.gender}
                  </Typography>
                )}
              </FormControl>
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small" required error={!!formErrors.institution}>
                <InputLabel>{t('patients.institution', 'Institution')}</InputLabel>
                <Select
                  name="institution"
                  value={formData.institution}
                  onChange={handleChange}
                  label={t('patients.institution', 'Institution')}
                  disabled={isLoading}
                  startAdornment={
                    <InputAdornment position="start">
                      <LocalHospitalIcon color={formErrors.institution ? "error" : "action"} />
                    </InputAdornment>
                  }
                >
                  {institutions.length === 0 ? (
                    <MenuItem disabled>
                      <em>{t('patients.noInstitutions', 'No institutions available')}</em>
                    </MenuItem>
                  ) : (
                    institutions.map((institution) => (
                      <MenuItem key={institution.id || institution._id} value={institution.id || institution._id}>
                        {institution.name}
                      </MenuItem>
                    ))
                  )}
                </Select>
                {formErrors.institution && (
                  <Typography color="error" variant="caption" sx={{ ml: 2, mt: 0.5 }}>
                    {formErrors.institution}
                  </Typography>
                )}
              </FormControl>
            </Grid>

            {/* Clinical Information Section */}
            <Grid item xs={12} sx={{ mt: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <AssignmentIcon sx={{ mr: 2, color: theme.palette.success.main }} />
                <Typography variant="h6" fontWeight={600} color="success.main">
                  {t('patients.clinicalInfo', 'Clinical Information')}
                </Typography>
              </Box>
              <Divider sx={{ mb: 3 }} />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                size="small"
                name="diagnosis"
                label={t('patients.diagnosis', 'Diagnosis')}
                value={formData.diagnosis}
                onChange={handleChange}
                disabled={isLoading}
                placeholder="e.g., Cerebral Palsy, Autism, etc."
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <MedicalInformationIcon color="action" />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                size="small"
                name="referredBy"
                label={t('patients.referredBy', 'Referred By')}
                value={formData.referredBy}
                onChange={handleChange}
                disabled={isLoading}
                placeholder="Doctor or professional name"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonSearchIcon color="action" />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                size="small"
                name="caseNo"
                label={t('patients.caseNo', 'Case Number')}
                value={formData.caseNo}
                onChange={handleChange}
                disabled={isLoading}
                placeholder="e.g., 44567"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <BadgeIcon color="action" />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                size="small"
                name="validity"
                label={t('patients.validity', 'Validity Period')}
                value={formData.validity}
                onChange={handleChange}
                disabled={isLoading}
                placeholder="e.g., 6 months, 1 year"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <AccessTimeIcon color="action" />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                size="small"
                name="clinic"
                label={t('patients.clinic', 'Clinic/Department')}
                value={formData.clinic}
                onChange={handleChange}
                disabled={isLoading}
                placeholder="e.g., NISH, Physiotherapy"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <BusinessIcon color="action" />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                size="small"
                name="medicalNotes"
                label={t('patients.medicalNotes', 'Medical Notes')}
                value={formData.medicalNotes}
                onChange={handleChange}
                disabled={isLoading}
                multiline
                rows={2}
                placeholder="Additional clinical notes or observations"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start" sx={{ alignSelf: 'flex-start', mt: 1 }}>
                      <NotesIcon color="action" />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                size="small"
                name="primaryCareProvider"
                label={t('patients.primaryCareProvider', 'Primary Care Provider')}
                value={formData.primaryCareProvider}
                onChange={handleChange}
                error={!!formErrors.primaryCareProvider}
                helperText={formErrors.primaryCareProvider}
                disabled={isLoading}
                placeholder="Dr. John Smith"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonSearchIcon color={formErrors.primaryCareProvider ? "error" : "action"} />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
            
            {/* Emergency Contact Section */}
            <Grid item xs={12} sx={{ mt: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <FamilyRestroomIcon sx={{ mr: 2, color: theme.palette.secondary.main }} />
                <Typography variant="h6" fontWeight={600} color="secondary.main">
                  {t('patients.contactInfo', 'Emergency Contact')}
                </Typography>
              </Box>
              <Divider sx={{ mb: 3 }} />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                required
                fullWidth
                size="small"
                name="contactInfo.name"
                label={t('patients.contactName', 'Contact Name')}
                value={formData.contactInfo.name}
                onChange={handleChange}
                error={!!formErrors['contactInfo.name']}
                helperText={formErrors['contactInfo.name']}
                disabled={isLoading}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonIcon color={formErrors['contactInfo.name'] ? "error" : "action"} />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                required
                fullWidth
                size="small"
                name="contactInfo.phone"
                label={t('patients.contactPhone', 'Contact Phone')}
                value={formData.contactInfo.phone}
                onChange={handleChange}
                error={!!formErrors['contactInfo.phone']}
                helperText={formErrors['contactInfo.phone']}
                disabled={isLoading}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PhoneIcon color={formErrors['contactInfo.phone'] ? "error" : "action"} />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                size="small"
                name="contactInfo.email"
                label={t('patients.contactEmail', 'Contact Email')}
                value={formData.contactInfo.email}
                onChange={handleChange}
                error={!!formErrors['contactInfo.email']}
                helperText={formErrors['contactInfo.email']}
                disabled={isLoading}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailIcon color={formErrors['contactInfo.email'] ? "error" : "action"} />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                size="small"
                name="contactInfo.relationship"
                label={t('patients.relationship', 'Relationship')}
                value={formData.contactInfo.relationship}
                onChange={handleChange}
                disabled={isLoading}
                placeholder="Parent, Spouse, Sibling, etc."
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <FamilyRestroomIcon color="action" />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                size="small"
                name="contactInfo.address"
                label={t('patients.contactAddress', 'Contact Address')}
                value={formData.contactInfo.address}
                onChange={handleChange}
                disabled={isLoading}
                multiline
                rows={2}
                placeholder="Street address, city, state, postal code"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start" sx={{ alignSelf: 'flex-start', mt: 1 }}>
                      <LocationOnIcon color="action" />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
            
            {/* Medical History Section */}
            <Grid item xs={12} sx={{ mt: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <MedicalInformationIcon sx={{ mr: 2, color: theme.palette.info.main }} />
                <Typography variant="h6" fontWeight={600} color="info.main">
                  {t('patients.medicalHistory', 'Medical History')}
                </Typography>
              </Box>
              <Divider sx={{ mb: 3 }} />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                size="small"
                label={t('patients.chronicConditions', 'Chronic Conditions')}
                value={formData.medicalHistory.chronicConditions.join(', ')}
                onChange={(e) => handleArrayChange('chronicConditions', e.target.value)}
                disabled={isLoading}
                placeholder="Diabetes, Hypertension, etc. (comma-separated)"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <MedicalInformationIcon color="action" />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                size="small"
                label={t('patients.allergies', 'Allergies')}
                value={formData.medicalHistory.allergies.join(', ')}
                onChange={(e) => handleArrayChange('allergies', e.target.value)}
                disabled={isLoading}
                placeholder="Penicillin, Latex, etc. (comma-separated)"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <MedicalInformationIcon color="action" />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                size="small"
                label={t('patients.medications', 'Current Medications')}
                value={formData.medicalHistory.medications.join(', ')}
                onChange={(e) => handleArrayChange('medications', e.target.value)}
                disabled={isLoading}
                placeholder="Aspirin 100mg, Metformin 500mg, etc. (comma-separated)"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <MedicalInformationIcon color="action" />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                size="small"
                name="medicalHistory.generalNotes"
                label={t('patients.generalNotes', 'General Medical Notes')}
                multiline
                rows={3}
                value={formData.medicalHistory.generalNotes}
                onChange={handleChange}
                disabled={isLoading}
                placeholder="Enter relevant medical information, previous surgeries, family history, etc."
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start" sx={{ alignSelf: 'flex-start', mt: 1 }}>
                      <NotesIcon color="action" />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
          </Grid>
          
          {/* Action Buttons */}
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'flex-end', 
            gap: 2, 
            mt: 4,
            pt: 3,
            borderTop: `1px solid ${alpha(theme.palette.divider, 0.1)}`
          }}>
            <Button
              variant="outlined"
              onClick={handleCancel}
              disabled={isLoading}
              sx={{ 
                borderRadius: 2,
                px: 3,
                py: 1,
                fontWeight: 600,
                textTransform: 'none'
              }}
            >
              {t('common.cancel', 'Cancel')}
            </Button>
            
            <Button
              type="submit"
              variant="contained"
              startIcon={isLoading ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
              disabled={isLoading}
              sx={{ 
                borderRadius: 2,
                px: 3,
                py: 1,
                fontWeight: 600,
                textTransform: 'none',
                boxShadow: `0 4px 14px ${alpha(theme.palette.primary.main, 0.4)}`
              }}
            >
              {isLoading 
                ? (isEditMode ? t('common.updating', 'Updating...') : t('common.saving', 'Saving...'))
                : (isEditMode ? t('common.update', 'Update Patient') : t('common.save', 'Create Patient'))
              }
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  );
};

export default PatientForm;