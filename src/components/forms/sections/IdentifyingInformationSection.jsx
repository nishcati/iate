// src/components/assessments/sections/IdentifyingInformationSection.jsx
import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Checkbox,
  Switch,
  Card,
  CardContent,
  Divider,
  Button,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Autocomplete,
  InputAdornment,
  Alert,
  Accordion,
  AccordionSummary,
  AccordionDetails
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Person as PersonIcon,
  School as SchoolIcon,
  LocalHospital as MedicalIcon,
  Phone as PhoneIcon,
  Home as HomeIcon,
  CalendarMonth as CalendarIcon,
  Notes as NotesIcon,
  ExpandMore as ExpandMoreIcon
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { useTheme } from '@mui/material/styles';

// Services (you'll need to import these)
import PatientService from '../../../services/patient.service';
import UserService from '../../../services/user.service';

const IdentifyingInformationSection = ({ formData, updateFormData, isLoading, validationErrors }) => {
  const theme = useTheme();
  
  // Local state for dropdowns and autocomplete
  const [patients, setPatients] = useState([]);
  const [physicians, setPhysicians] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [therapyTypes] = useState(['OT', 'PT', 'ST', 'Speech', 'Other']);
  
  // Fetch patients and physicians on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [patientsResponse, physiciansResponse] = await Promise.all([
          PatientService.getPatients({ }),
          UserService.getUsers({ role: 'physician' }) // Adjust based on your user structure
        ]);
        
        setPatients(patientsResponse.data || []);
        setPhysicians(physiciansResponse.data || []);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };
    
    fetchData();
  }, []);

  // Auto-populate patient data when patient is selected
  useEffect(() => {
    if (formData.patient && patients.length > 0) {
      const patient = patients.find(p => p._id === formData.patient || p.id === formData.patient);
      if (patient) {
        setSelectedPatient(patient);
      }
    }
  }, [formData.patient, patients]);

  const handleInputChange = (field, value) => {
    const updatedIdentifyingInfo = {
      ...formData.identifyingInfo,
      [field]: value
    };
    updateFormData('identifyingInfo', updatedIdentifyingInfo);
  };

  const handleNestedInputChange = (section, field, value) => {
    const updatedIdentifyingInfo = {
      ...formData.identifyingInfo,
      [section]: {
        ...formData.identifyingInfo[section],
        [field]: value
      }
    };
    updateFormData('identifyingInfo', updatedIdentifyingInfo);
  };

  const handlePatientChange = (event, newValue) => {
    if (newValue) {
      setSelectedPatient(newValue);
      // FIXED: Ensure we're setting the patient ID as a string, not the entire object
      const patientId = newValue._id || newValue.id;
      updateFormData('patient', patientId);
    } else {
      setSelectedPatient(null);
      updateFormData('patient', '');
    }
  };

  const addTherapy = () => {
    const newTherapy = {
      type: '',
      site: '',
      minutesPerWeek: null
    };
    
    const updatedTherapies = [...(formData.identifyingInfo.therapies || []), newTherapy];
    handleInputChange('therapies', updatedTherapies);
  };

  const updateTherapy = (index, field, value) => {
    const updatedTherapies = (formData.identifyingInfo.therapies || []).map((therapy, i) => 
      i === index ? { ...therapy, [field]: value } : therapy
    );
    handleInputChange('therapies', updatedTherapies);
  };

  const removeTherapy = (index) => {
    const updatedTherapies = (formData.identifyingInfo.therapies || []).filter((_, i) => i !== index);
    handleInputChange('therapies', updatedTherapies);
  };

  const addSurgery = () => {
    const updatedSurgeries = [...(formData.identifyingInfo.pastSurgeries || []), ''];
    handleInputChange('pastSurgeries', updatedSurgeries);
  };

  const updateSurgery = (index, value) => {
    const updatedSurgeries = (formData.identifyingInfo.pastSurgeries || []).map((surgery, i) => 
      i === index ? value : surgery
    );
    handleInputChange('pastSurgeries', updatedSurgeries);
  };

  const removeSurgery = (index) => {
    const updatedSurgeries = (formData.identifyingInfo.pastSurgeries || []).filter((_, i) => i !== index);
    handleInputChange('pastSurgeries', updatedSurgeries);
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom fontWeight={600} color="primary">
        I. Identifying Information
      </Typography>
      
      {/* Patient Selection */}
      <Card sx={{ mb: 3, border: `2px solid ${theme.palette.primary.main}` }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <PersonIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
            <Typography variant="h6" fontWeight={600}>
              Patient Information
            </Typography>
          </Box>
          
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Autocomplete
                value={selectedPatient}
                onChange={handlePatientChange}
                options={patients}
                getOptionLabel={(option) => {
                  if (!option) return '';
                  const dob = option.dateOfBirth ? new Date(option.dateOfBirth).toLocaleDateString() : 'N/A';
                  return `${option.firstName || ''} ${option.lastName || ''} - DOB: ${dob}`;
                }}
                isOptionEqualToValue={(option, value) => {
                  if (!option || !value) return false;
                  return (option._id || option.id) === (value._id || value.id);
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    required
                    sx={{minWidth:'450px'}}
                    label="Select Patient"
                    placeholder="Search by name or date of birth..."
                    error={!!validationErrors.patient || !formData.patient}
                    helperText={validationErrors.patient || (!formData.patient ? 'Patient selection is required' : '')}
                    disabled={isLoading}
                    InputProps={{
                      ...params.InputProps,
                      startAdornment: (
                        <InputAdornment position="start">
                          <PersonIcon color={(!formData.patient || validationErrors.patient) ? "error" : "action"} />
                        </InputAdornment>
                      )
                    }}
                  />
                )}
                disabled={isLoading}
                loading={patients.length === 0}
                noOptionsText="No patients found. Please add a patient first."
              />
            </Grid>

            {/* Display selected patient info */}
            {selectedPatient && (
              <Grid item xs={12}>
                <Alert severity="info" sx={{ borderRadius: 2 }}>
                  <Typography variant="subtitle2" fontWeight={600}>
                    Selected Patient: {selectedPatient.firstName} {selectedPatient.lastName}
                  </Typography>
                  <Typography variant="body2">
                    DOB: {selectedPatient.dateOfBirth ? new Date(selectedPatient.dateOfBirth).toLocaleDateString() : 'N/A'} | 
                    Age: {selectedPatient.dateOfBirth ? Math.floor((new Date() - new Date(selectedPatient.dateOfBirth)) / (365.25 * 24 * 60 * 60 * 1000)) : 'N/A'} years |
                    Gender: {selectedPatient.gender || 'Not specified'}
                  </Typography>
                  {selectedPatient.address && (
                    <Typography variant="body2">
                      Address: {selectedPatient.address.street}, {selectedPatient.address.city}, {selectedPatient.address.state} {selectedPatient.address.zipCode}
                    </Typography>
                  )}
                </Alert>
              </Grid>
            )}
          </Grid>
        </CardContent>
      </Card>

      {/* Medical Information */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <MedicalIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
            <Typography variant="h6" fontWeight={600}>
              Medical Information
            </Typography>
          </Box>
          
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                required
                fullWidth
                label="Primary Diagnosis"
                value={formData.identifyingInfo.primaryDiagnosis || ''}
                onChange={(e) => handleInputChange('primaryDiagnosis', e.target.value)}
                disabled={isLoading}
                error={!!validationErrors.primaryDiagnosis || !formData.identifyingInfo.primaryDiagnosis}
                helperText={validationErrors.primaryDiagnosis || (!formData.identifyingInfo.primaryDiagnosis ? 'Primary diagnosis is required' : '')}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <MedicalIcon color={(!formData.identifyingInfo.primaryDiagnosis || validationErrors.primaryDiagnosis) ? "error" : "action"} />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="Date of Onset"
                  value={formData.identifyingInfo.dateOfOnset ? new Date(formData.identifyingInfo.dateOfOnset) : null}
                  onChange={(date) => handleInputChange('dateOfOnset', date)}
                  disabled={isLoading}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      fullWidth
                      InputProps={{
                        ...params.InputProps,
                        startAdornment: (
                          <InputAdornment position="start">
                            <CalendarIcon color="action" />
                          </InputAdornment>
                        )
                      }}
                    />
                  )}
                />
              </LocalizationProvider>
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Secondary Diagnosis"
                value={formData.identifyingInfo.secondaryDiagnosis || ''}
                onChange={(e) => handleInputChange('secondaryDiagnosis', e.target.value)}
                disabled={isLoading}
                placeholder="Enter secondary diagnosis if applicable..."
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Medicaid Number"
                value={formData.identifyingInfo.medicaidNumber || ''}
                onChange={(e) => handleInputChange('medicaidNumber', e.target.value)}
                disabled={isLoading}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Insurance Company"
                value={formData.identifyingInfo.insuranceCompany || ''}
                onChange={(e) => handleInputChange('insuranceCompany', e.target.value)}
                disabled={isLoading}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.identifyingInfo.cmsClient || false}
                    onChange={(e) => handleInputChange('cmsClient', e.target.checked)}
                    disabled={isLoading}
                  />
                }
                label="Children's Medical Services Client"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.identifyingInfo.apdClient || false}
                    onChange={(e) => handleInputChange('apdClient', e.target.checked)}
                    disabled={isLoading}
                  />
                }
                label="Agency for Persons with Disabilities Client"
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                required
                fullWidth
                sx={{minWidth:'450px'}}
                label="Referring Physician"
                error={!!validationErrors.referringPhysician || !formData.identifyingInfo.referringPhysician}
                helperText={validationErrors.referringPhysician || (!formData.identifyingInfo.referringPhysician ? 'Referring physician is required' : '')}
                disabled={isLoading}
                value={formData.identifyingInfo.referringPhysician || ''}
                onChange={(e) => handleInputChange('referringPhysician', e.target.value)}
                placeholder="Enter referring physician name"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <MedicalIcon color={(!formData.identifyingInfo.referringPhysician || validationErrors.referringPhysician) ? "error" : "action"} />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* School Information */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <SchoolIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
            <Typography variant="h6" fontWeight={600}>
              School Information
            </Typography>
          </Box>
          
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Name of School"
                value={formData.identifyingInfo.schoolInfo?.name || ''}
                onChange={(e) => handleNestedInputChange('schoolInfo', 'name', e.target.value)}
                disabled={isLoading}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SchoolIcon color="action" />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>

            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                type="number"
                label="Days per Week"
                value={formData.identifyingInfo.schoolInfo?.daysPerWeek || ''}
                onChange={(e) => handleNestedInputChange('schoolInfo', 'daysPerWeek', parseInt(e.target.value) || null)}
                disabled={isLoading}
                inputProps={{ min: 1, max: 7 }}
              />
            </Grid>

            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                type="number"
                label="Hours per Day"
                value={formData.identifyingInfo.schoolInfo?.hours || ''}
                onChange={(e) => handleNestedInputChange('schoolInfo', 'hours', parseInt(e.target.value) || null)}
                disabled={isLoading}
                inputProps={{ min: 1, max: 24 }}
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Therapies */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <MedicalIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
              <Typography variant="h6" fontWeight={600}>
                Current Therapies
              </Typography>
            </Box>
            <Button
              startIcon={<AddIcon />}
              onClick={addTherapy}
              variant="outlined"
              size="small"
              disabled={isLoading}
            >
              Add Therapy
            </Button>
          </Box>

          {(formData.identifyingInfo.therapies || []).length > 0 ? (
            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell><strong>Type</strong></TableCell>
                    <TableCell><strong>Site</strong></TableCell>
                    <TableCell><strong>Minutes/Week</strong></TableCell>
                    <TableCell width={60}><strong>Actions</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {(formData.identifyingInfo.therapies || []).map((therapy, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        <FormControl fullWidth size="small">
                          <Select
                            value={therapy.type || ''}
                            onChange={(e) => updateTherapy(index, 'type', e.target.value)}
                            disabled={isLoading}
                            displayEmpty
                          >
                            <MenuItem value="">Select Type</MenuItem>
                            {therapyTypes.map((type) => (
                              <MenuItem key={type} value={type}>{type}</MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </TableCell>
                      <TableCell>
                        <TextField
                          fullWidth
                          size="small"
                          value={therapy.site || ''}
                          onChange={(e) => updateTherapy(index, 'site', e.target.value)}
                          disabled={isLoading}
                          placeholder="Therapy location"
                        />
                      </TableCell>
                      <TableCell>
                        <TextField
                          fullWidth
                          size="small"
                          type="number"
                          value={therapy.minutesPerWeek || ''}
                          onChange={(e) => updateTherapy(index, 'minutesPerWeek', parseInt(e.target.value) || null)}
                          disabled={isLoading}
                          inputProps={{ min: 0 }}
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton
                          onClick={() => removeTherapy(index)}
                          disabled={isLoading}
                          size="small"
                          color="error"
                        >
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Alert severity="info">
              No therapies added yet. Click "Add Therapy" to include current therapy services.
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Summary of Needs */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <NotesIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
            <Typography variant="h6" fontWeight={600}>
              Summary of Needs for Custom Wheelchair
            </Typography>
          </Box>
          
          <TextField
            required
            fullWidth
            multiline
            rows={4}
            label="Summary of Needs"
            value={formData.identifyingInfo.summaryOfNeeds || ''}
            onChange={(e) => handleInputChange('summaryOfNeeds', e.target.value)}
            disabled={isLoading}
            error={!!validationErrors.summaryOfNeeds || !formData.identifyingInfo.summaryOfNeeds}
            helperText={validationErrors.summaryOfNeeds || (!formData.identifyingInfo.summaryOfNeeds ? 'Summary of needs is required' : 'Provide a detailed description of the child and the reason for needing a custom wheelchair. Include information regarding prognosis, ambulation potential, and overall use of wheelchair.')}
            placeholder="Provide a detailed description of the child and the reason for needing a custom wheelchair. Include information regarding prognosis, ambulation potential, and overall use of wheelchair..."
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <NotesIcon color={(!formData.identifyingInfo.summaryOfNeeds || validationErrors.summaryOfNeeds) ? "error" : "action"} />
                </InputAdornment>
              )
            }}
          />
        </CardContent>
      </Card>

      {/* Past Surgeries */}
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <MedicalIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
              <Typography variant="h6" fontWeight={600}>
                Past Surgeries (if applicable)
              </Typography>
            </Box>
            <Button
              startIcon={<AddIcon />}
              onClick={addSurgery}
              variant="outlined"
              size="small"
              disabled={isLoading}
            >
              Add Surgery
            </Button>
          </Box>

          {(formData.identifyingInfo.pastSurgeries || []).length > 0 ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {(formData.identifyingInfo.pastSurgeries || []).map((surgery, index) => (
                <Box key={index} sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                  <TextField
                    fullWidth
                    size="small"
                    label={`Surgery ${index + 1}`}
                    value={surgery || ''}
                    onChange={(e) => updateSurgery(index, e.target.value)}
                    disabled={isLoading}
                    placeholder="Describe surgery and date (especially orthopedic surgeries affecting positioning)"
                  />
                  <IconButton
                    onClick={() => removeSurgery(index)}
                    disabled={isLoading}
                    size="small"
                    color="error"
                  >
                    <DeleteIcon />
                  </IconButton>
                </Box>
              ))}
            </Box>
          ) : (
            <Alert severity="info">
              No surgeries recorded. Click "Add Surgery" if the patient has had any relevant surgeries, especially orthopedic procedures that affect positioning.
            </Alert>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default IdentifyingInformationSection;