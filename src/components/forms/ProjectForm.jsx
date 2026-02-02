// src/components/forms/ProjectForm.jsx
import React, { useState, useEffect, useContext } from 'react';
import { 
  Box,
  Button,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Typography,
  Alert,
  AlertTitle,
  Chip,
  CircularProgress,
  FormHelperText,
  Autocomplete,
  Divider,
} from '@mui/material';
import { 
  Save as SaveIcon,
  Cancel as CancelIcon,
  CheckCircle as CheckCircleIcon
} from '@mui/icons-material';
import { AuthContext } from '../../contexts/AuthContext';
import DeviceService from '../../services/device.service';
import InstitutionService from '../../services/institution.service';

const formFieldStyles = {
  minWidth: '240px',
  '& .MuiInputBase-root': {
    minHeight: '56px',
  },
  '& .MuiOutlinedInput-root': {
    borderRadius: '8px',
  }
};

const ProjectForm = ({ device, onSubmitSuccess, onCancel }) => {
  const { currentUser } = useContext(AuthContext);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [institutions, setInstitutions] = useState([]);
  const [loadingInstitutions, setLoadingInstitutions] = useState(false);

  // Initial form values
  const [formValues, setFormValues] = useState({
    name: '',
    description: '',
    type: '',
    institution: '',  // We'll set this properly after fetching institutions
    status: 'Planning',
    targetUsers: []
  });

  // Form errors
  const [formErrors, setFormErrors] = useState({
    name: '',
    description: '',
    type: '',
    institution: '',
    targetUsers: ''
  });

  // Dropdown options
  const deviceTypes = [
    'Chair Configurator',
    'Walker Configurator',
    'Assistive Device',
    'Educational Tool',
    'Other'
  ];

  const deviceStatuses = [
    'Planning',
    'In Progress',
    'Completed',
    'On Hold',
    'Cancelled'
  ];

  const targetUserOptions = [
    'Children',
    'Adults',
    'Elderly',
    'Quadriplegic',
    'Paraplegic',
    'Hemiplegic',
    'Cerebral Palsy',
    'Other'
  ];

  // Fetch institutions and set initial institution value
  useEffect(() => {
    const fetchInstitutions = async () => {
      try {
        setLoadingInstitutions(true);
        const response = await InstitutionService.getAllInstitutions();
        
        // Extract institutions from the response based on API structure
        let institutionsData = [];
        if (response?.data) {
          if (Array.isArray(response.data)) {
            institutionsData = response.data;
          } else if (response.data.data && Array.isArray(response.data.data)) {
            institutionsData = response.data.data;
          } else if (response.data.success && response.data.data) {
            institutionsData = response.data.data;
          }
        }
        
        setInstitutions(institutionsData);
        
        // If we have institutions and no institution is selected yet, set a default
        if (institutionsData.length > 0 && !formValues.institution) {
          // If user has an institution, use that; otherwise use the first available
          const defaultInstitution = currentUser?.institution || institutionsData[0]._id;
          setFormValues(prev => ({
            ...prev,
            institution: defaultInstitution
          }));
          console.log('Setting default institution:', defaultInstitution);
        }
      } catch (err) {
        console.error('Error fetching institutions:', err);
        setError('Failed to load institutions.');
      } finally {
        setLoadingInstitutions(false);
      }
    };

    fetchInstitutions();
  }, []);

  // Initialize form with existing device data if editing
  useEffect(() => {
    if (device) {
      // For editing, use device's institution if available
      const institutionId = device.institution?._id || device.institution;
      
      setFormValues({
        name: device.name || '',
        description: device.description || '',
        type: device.type || '',
        institution: institutionId || '',
        status: device.status || 'Planning',
        targetUsers: device.targetUsers || []
      });
      
      console.log('Initializing form with institution ID:', institutionId);
    }
  }, [device, institutions]);

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormValues(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user types
    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  // Handle multi-select changes (targetUsers)
  const handleMultiSelectChange = (name, value) => {
    setFormValues(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user selects
    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  // Validate form inputs
  const validateForm = () => {
    const errors = {};
    let isValid = true;

    if (!formValues.name.trim()) {
      errors.name = 'Device name is required';
      isValid = false;
    }

    if (!formValues.description.trim()) {
      errors.description = 'Description is required';
      isValid = false;
    }

    if (!formValues.type) {
      errors.type = 'Device type is required';
      isValid = false;
    }

    if (!formValues.institution) {
      errors.institution = 'Institution is required';
      isValid = false;
    }

    if (formValues.targetUsers.length === 0) {
      errors.targetUsers = 'At least one target user group is required';
      isValid = false;
    }

    setFormErrors(errors);
    return isValid;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!validateForm()) {
      return;
    }

    // Ensure institution is set
    if (!formValues.institution) {
      setError('Institution is required. Please select an institution.');
      return;
    }

    try {
      setIsLoading(true);

      // Create a clean device data object with only the necessary fields
      const deviceData = {
        name: formValues.name,
        description: formValues.description,
        type: formValues.type,
        institution: formValues.institution,
        status: formValues.status,
        targetUsers: formValues.targetUsers
      };

      console.log('Submitting device data:', deviceData);

      let response;
      if (device) {
        // Update existing device
        response = await DeviceService.updateDevice(device._id, deviceData);
        setSuccess('Device updated successfully!');
      } else {
        // Create new device
        response = await DeviceService.createDevice(deviceData);
        setSuccess('Device created successfully!');
      }

      // Call the success callback with the response data
      if (onSubmitSuccess) {
        onSubmitSuccess(response.data);
      }
    } catch (err) {
      console.error('Error saving device:', err);
      const errorMessage = err.message || 'Failed to save device. Please try again.';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ p: 3 }}>
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          <AlertTitle>Error</AlertTitle>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 3 }}>
          <AlertTitle>Success</AlertTitle>
          {success}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Device Basic Information */}
        <Grid item xs={12}>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
            <CheckCircleIcon color="primary" sx={{ mr: 1 }} />
            Basic Information
          </Typography>
          <Divider sx={{ mb: 2 }} />
        </Grid>

        {/* Device Name */}
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Device Name"
            name="name"
            value={formValues.name}
            onChange={handleChange}
            required
            error={!!formErrors.name}
            helperText={formErrors.name}
            disabled={isLoading}
            placeholder="Enter device name..."
            sx={formFieldStyles}
          />
        </Grid>

        {/* Device Type */}
        <Grid item xs={12} md={6}>
          <FormControl fullWidth error={!!formErrors.type} disabled={isLoading} sx={formFieldStyles}>
            <InputLabel id="type-label">Device Type</InputLabel>
            <Select
              labelId="type-label"
              name="type"
              value={formValues.type}
              onChange={handleChange}
              label="Device Type"
              required
            >
              {deviceTypes.map((type) => (
                <MenuItem key={type} value={type}>
                  {type}
                </MenuItem>
              ))}
            </Select>
            {formErrors.type && <FormHelperText>{formErrors.type}</FormHelperText>}
          </FormControl>
        </Grid>

        {/* Device Description */}
        <Grid item xs={12}>
          <TextField
            fullWidth
            multiline
            rows={4}
            label="Description"
            name="description"
            value={formValues.description}
            onChange={handleChange}
            required
            error={!!formErrors.description}
            helperText={formErrors.description}
            disabled={isLoading}
            placeholder="Describe the device purpose and goals..."
            sx={formFieldStyles}
          />
        </Grid>

        {/* Institution - Critical field causing the error */}
        <Grid item xs={12} md={6}>
          <FormControl 
            fullWidth 
            error={!!formErrors.institution} 
            disabled={isLoading || loadingInstitutions} 
            required
            sx={formFieldStyles}
          >
            <InputLabel id="institution-label">Institution</InputLabel>
            <Select
              labelId="institution-label"
              name="institution"
              value={formValues.institution}
              onChange={handleChange}
              label="Institution"
              startAdornment={loadingInstitutions ? <CircularProgress size={20} sx={{ mr: 1 }} /> : null}
            >
              {institutions.map((institution) => (
                <MenuItem key={institution._id} value={institution._id}>
                  {institution.name}
                </MenuItem>
              ))}
            </Select>
            {formErrors.institution && <FormHelperText>{formErrors.institution}</FormHelperText>}
            {loadingInstitutions && <FormHelperText>Loading institutions...</FormHelperText>}
            {!loadingInstitutions && institutions.length === 0 && (
              <FormHelperText error>No institutions available. Please create an institution first.</FormHelperText>
            )}
          </FormControl>
        </Grid>

        {/* Device Status */}
        <Grid item xs={12} md={6}>
          <FormControl fullWidth disabled={isLoading} sx={formFieldStyles}>
            <InputLabel id="status-label">Status</InputLabel>
            <Select
              labelId="status-label"
              name="status"
              value={formValues.status}
              onChange={handleChange}
              label="Status"
            >
              {deviceStatuses.map((status) => (
                <MenuItem key={status} value={status}>
                  {status}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        {/* Target Users */}
        <Grid item xs={12}>
          <Typography variant="h6" gutterBottom sx={{ mt: 2, display: 'flex', alignItems: 'center' }}>
            <CheckCircleIcon color="primary" sx={{ mr: 1 }} />
            Target Users
          </Typography>
          <Divider sx={{ mb: 2 }} />
        </Grid>

        <Grid item xs={12}>
          <FormControl fullWidth error={!!formErrors.targetUsers} disabled={isLoading} sx={formFieldStyles}>
            <Autocomplete
              multiple
              options={targetUserOptions}
              value={formValues.targetUsers}
              onChange={(event, newValue) => {
                handleMultiSelectChange('targetUsers', newValue);
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Target User Groups"
                  error={!!formErrors.targetUsers}
                  helperText={formErrors.targetUsers}
                  placeholder="Select target user groups..."
                />
              )}
              renderTags={(value, getTagProps) =>
                value.map((option, index) => (
                  <Chip
                    label={option}
                    {...getTagProps({ index })}
                    color="primary"
                    variant="outlined"
                    size="small"
                  />
                ))
              }
            />
          </FormControl>
        </Grid>

        {/* Form Debug Info - Remove in production */}
        <Grid item xs={12}>
          <Typography variant="caption" color="text.secondary">
            Current Institution ID: {formValues.institution || 'None'}
          </Typography>
        </Grid>

        {/* Form Actions */}
        <Grid item xs={12}>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2, gap: 2 }}>
            <Button
              variant="outlined"
              onClick={onCancel}
              startIcon={<CancelIcon />}
              disabled={isLoading}
              sx={{ minWidth: '120px', height: '48px' }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              startIcon={isLoading ? <CircularProgress size={24} /> : <SaveIcon />}
              disabled={isLoading || loadingInstitutions || institutions.length === 0}
              sx={{ minWidth: '160px', height: '48px' }}
            >
              {isLoading ? 'Saving...' : device ? 'Update Device' : 'Create Device'}
            </Button>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ProjectForm;