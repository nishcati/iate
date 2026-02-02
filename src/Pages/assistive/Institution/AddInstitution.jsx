import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Typography,
  Container,
  TextField,
  Button,
  FormControl,
  Select,
  MenuItem,
  Snackbar,
  Alert,
  InputAdornment,
  Paper,
  Avatar,
  IconButton,
  FormHelperText,
  Grid,
  Card,
  CardContent,
  CircularProgress,
  InputLabel
} from '@mui/material';
import { 
  CloudUpload as CloudUploadIcon,
  Email as EmailIcon,
  Language as LanguageIcon,
  Phone as PhoneIcon,
  LocationOn as LocationOnIcon,
  Delete as DeleteIcon,
  Image as ImageIcon,
  Business as BusinessIcon
} from '@mui/icons-material';
import { AuthContext } from '../../../contexts/AuthContext';
import InstitutionService from '../../../services/institution.service';

const AddInstitution = () => {
  const { currentUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);

  // Indian states list
  const indianStates = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
    'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
    'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
    'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
    'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
    'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
    'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu',
    'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry'
  ];

  const [loading, setLoading] = useState(false);
  const [fetchingData, setFetchingData] = useState(isEditMode);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    type: 'Research',
    email: '',
    phone: '',
    website: '',
    address: '',
    location: {
      street: '',
      city: '',
      state: '',
      zipcode: '',
      country: 'India'
    },
    description: '',
    status: 'Active'
  });
  
  // Logo upload state
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [logoUploading, setLogoUploading] = useState(false);
  const [existingLogo, setExistingLogo] = useState(null);
  
  // Fetch institution data when in edit mode
  useEffect(() => {
    const fetchInstitution = async () => {
      if (!isEditMode || !id) return;

      try {
        setFetchingData(true);
        const response = await InstitutionService.getInstitutionById(id);
        const institution = response.data.data || response.data;

        // Parse location object
        let locationObj = {
          street: '',
          city: '',
          state: '',
          zipcode: '',
          country: 'India'
        };

        if (institution.location && typeof institution.location === 'object') {
          locationObj = {
            street: institution.location.street || '',
            city: institution.location.city || '',
            state: institution.location.state || '',
            zipcode: institution.location.zipcode || '',
            country: institution.location.country || 'India'
          };
        }

        // Populate form data
        setFormData({
          name: institution.name || '',
          type: institution.type || 'Research',
          email: institution.email || '',
          phone: institution.phone || '',
          website: institution.website || '',
          address: institution.address || '',
          location: locationObj,
          description: institution.description || '',
          status: institution.status || 'Active'
        });

        // Set existing logo if present
        if (institution.logo) {
          setExistingLogo(institution.logo);
          const apiUrl = process.env.REACT_APP_API_URL_2 || 'http://localhost:5001';
          setLogoPreview(`${apiUrl}/uploads/${institution.logo}`);
        }

        setFetchingData(false);
      } catch (err) {
        console.error('Error fetching institution:', err);
        setError('Failed to load institution data');
        setFetchingData(false);
      }
    };

    fetchInstitution();
  }, [id, isEditMode]);

  // Validation rules
  const validateField = (name, value) => {
    const errors = {};
    
    switch (name) {
      case 'name':
        if (!value.trim()) {
          errors.name = 'Organization name is required';
        } else if (value.trim().length < 3) {
          errors.name = 'Organization name must be at least 3 characters';
        } else if (value.trim().length > 100) {
          errors.name = 'Organization name must be less than 100 characters';
        }
        break;
        
      case 'email':
        if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          errors.email = 'Please enter a valid email address';
        }
        break;
        
      case 'phone':
        if (value && !/^[\+]?[0-9\s\-\(\)]{10,}$/.test(value)) {
          errors.phone = 'Please enter a valid phone number';
        }
        break;
        
      case 'website':
        if (value && !/^https?:\/\/.+\..+/.test(value)) {
          errors.website = 'Please enter a valid website URL (include http:// or https://)';
        }
        break;
        
      case 'description':
        if (!value.trim()) {
          errors.description = 'Description is required';
        } else if (value.trim().length < 10) {
          errors.description = 'Description must be at least 10 characters';
        } else if (value.trim().length > 500) {
          errors.description = 'Description must be less than 500 characters';
        }
        break;
        
      case 'location.city':
        if (!value.trim()) {
          errors['location.city'] = 'City is required';
        }
        break;

      case 'location.state':
        if (!value.trim()) {
          errors['location.state'] = 'State/Province is required';
        }
        break;

      case 'location.zipcode':
        if (value && !/^[0-9]{5,10}$/.test(value.replace(/\s/g, ''))) {
          errors['location.zipcode'] = 'Please enter a valid zipcode';
        }
        break;
        
      default:
        break;
    }
    
    return errors;
  };
  
  // Validate entire form
  const validateForm = () => {
    const errors = {};

    // Validate all fields
    Object.entries(formData).forEach(([key, value]) => {
      if (key === 'location') {
        Object.entries(value).forEach(([locationKey, locationValue]) => {
          const fieldErrors = validateField(`location.${locationKey}`, locationValue);
          Object.assign(errors, fieldErrors);
        });
      } else {
        const fieldErrors = validateField(key, value);
        Object.assign(errors, fieldErrors);
      }
    });

    return errors;
  };
  
  // Handle form field changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    // Clear validation error for this field
    setValidationErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[name];
      return newErrors;
    });

    // Handle nested location fields
    if (name.startsWith('location.')) {
      const locationField = name.split('.')[1];
      setFormData({
        ...formData,
        location: {
          ...formData.location,
          [locationField]: value
        }
      });

      // Validate this field
      const fieldErrors = validateField(name, value);
      if (Object.keys(fieldErrors).length > 0) {
        setValidationErrors(prev => ({ ...prev, ...fieldErrors }));
      }
    } else {
      // Handle regular fields
      setFormData({ ...formData, [name]: value });

      // Validate this field
      const fieldErrors = validateField(name, value);
      if (Object.keys(fieldErrors).length > 0) {
        setValidationErrors(prev => ({ ...prev, ...fieldErrors }));
      }
    }
  };
  
  // Handle logo file upload
  const handleLogoChange = (e) => {
    console.log('=== LOGO FILE SELECTED ===');
    const file = e.target.files[0];
    console.log('Selected file:', file ? { name: file.name, size: file.size, type: file.type } : 'No file');

    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      console.error('Invalid file type:', file.type);
      setError('Please upload a valid image file (JPG, PNG, GIF)');
      return;
    }
    console.log('✓ File type valid');

    // Validate file size (5MB limit to match backend)
    if (file.size > 5 * 1024 * 1024) {
      console.error('File too large:', file.size);
      setError('Image size should be less than 5MB');
      return;
    }
    console.log('✓ File size valid:', (file.size / 1024 / 1024).toFixed(2), 'MB');

    // Validate image dimensions (optional - for better quality)
    const img = new Image();
    img.onload = () => {
      console.log('Image dimensions:', img.width, 'x', img.height);

      if (img.width < 100 || img.height < 100) {
        console.warn('Image too small:', img.width, 'x', img.height);
        setError('Image should be at least 100x100 pixels for better quality');
        return;
      }
      console.log('✓ Image dimensions valid');

      console.log('Setting logo file state...');
      setLogoFile(file);
      console.log('✓ Logo file state set');

      // Create preview URL
      const reader = new FileReader();
      reader.onload = (e) => {
        console.log('Preview created, length:', e.target.result.length);
        setLogoPreview(e.target.result);
      };
      reader.readAsDataURL(file);
    };

    img.onerror = () => {
      console.error('Failed to load image');
      setError('Invalid image file. Please try another image.');
    };

    img.src = URL.createObjectURL(file);
    console.log('=== END LOGO FILE SELECTION ===');
  };
  
  // Remove selected logo
  const handleRemoveLogo = () => {
    setLogoFile(null);
    setLogoPreview(null);
    // Reset file input
    const fileInput = document.getElementById('logo-upload');
    if (fileInput) {
      fileInput.value = '';
    }
  };
  
  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate form
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      setError('Please fix the validation errors before submitting');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Data is already in correct format - no transformation needed
      console.log('Submitting institution data:', formData);

      let institutionId;
      let response;

      if (isEditMode) {
        // Update existing institution
        response = await InstitutionService.updateInstitution(id, formData);
        console.log('Institution updated response:', response);
        institutionId = id;
      } else {
        // Create new institution
        response = await InstitutionService.createInstitution(formData);
        console.log('Institution created response:', response);
        institutionId = response.data._id || response.data.data._id;

        if (!institutionId) {
          throw new Error('Institution ID not received from server');
        }
      }

      // If logo file exists (new logo uploaded), upload it
      console.log('=== CHECKING LOGO FILE ===');
      console.log('logoFile exists?', !!logoFile);
      console.log('logoFile:', logoFile);

      if (logoFile) {
        console.log('=== STARTING LOGO UPLOAD ===');
        setLogoUploading(true);
        try {
          console.log('Uploading logo for institution:', institutionId);
          console.log('Logo file details:', { name: logoFile.name, size: logoFile.size, type: logoFile.type });

          const logoResponse = await InstitutionService.uploadLogo(logoFile, institutionId);
          console.log('Logo upload response:', logoResponse);
          console.log('=== LOGO UPLOAD COMPLETE ===');

          if (logoResponse.success) {
            setSuccess(isEditMode ? 'Institution and logo updated successfully!' : 'Institution and logo uploaded successfully!');
          } else {
            setSuccess(isEditMode ? 'Institution updated successfully, but logo upload had issues.' : 'Institution created successfully, but logo upload had issues.');
          }
        } catch (logoError) {
          console.error('Logo upload failed:', logoError);
          console.error('Error details:', logoError.response?.data || logoError.message);

          // Show specific error message if available
          const errorMsg = logoError.response?.data?.message || logoError.message;
          setError(`Institution ${isEditMode ? 'updated' : 'created'} successfully, but logo upload failed: ${errorMsg}`);
        } finally {
          setLogoUploading(false);
        }
      } else {
        console.log('No logo file to upload');
        setSuccess(isEditMode ? 'Institution updated successfully!' : 'Institution created successfully!');
      }
      console.log('=== END LOGO CHECK ===');

      // Redirect to institutions list after a short delay
      setTimeout(() => {
        navigate('/cp/institution');
      }, 2000);

    } catch (err) {
      console.error(isEditMode ? 'Error updating institution:' : 'Error creating institution:', err);
      const errorMessage = err.response?.data?.message || err.message || (isEditMode ? 'Failed to update institution' : 'Failed to create institution');
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };
  
  // Handle cancel button
  const handleCancel = () => {
    navigate('/cp/institution');
  };
  
  // Close snackbar
  const handleCloseSnackbar = () => {
    setSuccess(null);
    setError(null);
  };
  
  // Show loading spinner while fetching data in edit mode
  if (fetchingData) {
    return (
      <Box sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '80vh'
      }}>
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <Box sx={{ bgcolor: '#f5f8fc', minHeight: '100vh', py: 2, px: 1 }}>
      <Container maxWidth="lg">
        <Paper sx={{
          py: 4,
          px: 4,
          borderRadius: 2,
          bgcolor: 'white',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
        }}>
          {/* Header */}
          <Box sx={{ mb: 4, textAlign: 'center' }}>
            <BusinessIcon sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
            <Typography variant="h4" fontWeight={600} gutterBottom>
              {isEditMode ? 'Edit Organization' : 'Add New Organization'}
            </Typography>
            <Typography variant="body1" color="textSecondary">
              {isEditMode ? 'Update the organization details below' : 'Fill in the details below to create a new organization profile'}
            </Typography>
          </Box>
          
          <form onSubmit={handleSubmit}>
            <Grid container spacing={4}>
              {/* Basic Information */}
              <Grid item xs={12}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="h6" fontWeight={500} sx={{ mb: 3 }}>
                      Basic Information
                    </Typography>

                    <Grid container spacing={3}>
                      <Grid item xs={12} md={8}>
                        <TextField
                          label="Organization Name"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          required
                          fullWidth
                          placeholder="Enter organization name"
                          error={!!validationErrors.name}
                          helperText={validationErrors.name}
                        />
                      </Grid>
                      
                      <Grid item xs={12} md={4}>
                        <FormControl fullWidth required error={!!validationErrors.type}>
                          <InputLabel id="type-label">Type</InputLabel>
                          <Select
                            labelId="type-label"
                            name="type"
                            value={formData.type}
                            onChange={handleChange}
                            label="Type"
                          >
                            <MenuItem value="Research">Research</MenuItem>
                            <MenuItem value="Healthcare">Healthcare</MenuItem>
                            <MenuItem value="Education">Education</MenuItem>
                            <MenuItem value="NGO">NGO</MenuItem>
                            <MenuItem value="Government">Government</MenuItem>
                            <MenuItem value="Private">Private</MenuItem>
                          </Select>
                          {validationErrors.type && (
                            <FormHelperText>{validationErrors.type}</FormHelperText>
                          )}
                        </FormControl>
                      </Grid>
                      
                      <Grid item xs={12}>
                        <TextField
                          label="Description"
                          name="description"
                          value={formData.description}
                          onChange={handleChange}
                          fullWidth
                          multiline
                          rows={4}
                          required
                          placeholder="Provide a detailed description of the organization"
                          error={!!validationErrors.description}
                          helperText={validationErrors.description || `${formData.description.length}/500 characters`}
                        />
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>
              
              {/* Logo Upload */}
              <Grid item xs={12}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="h6" fontWeight={500} sx={{ mb: 3 }}>
                      Organization Logo
                    </Typography>
                    
                    <Grid container spacing={3} alignItems="center">
                      {/* Logo Preview */}
                      {logoPreview && (
                        <Grid item xs={12} md={4}>
                          <Box sx={{ position: 'relative', display: 'inline-block' }}>
                            <Avatar
                              {...(logoPreview && { src: logoPreview })}
                              alt="Logo Preview"
                              sx={{
                                width: 200,
                                height: 200,
                                border: '3px solid #e0e0e0',
                                borderRadius: 2,
                                bgcolor: 'transparent',
                                '& img': {
                                  objectFit: 'cover'
                                }
                              }}
                            />
                            <IconButton
                              size="small"
                              onClick={handleRemoveLogo}
                              sx={{
                                position: 'absolute',
                                top: -12,
                                right: -12,
                                bgcolor: 'error.main',
                                color: 'white',
                                '&:hover': {
                                  bgcolor: 'error.dark'
                                }
                              }}
                            >
                              <DeleteIcon />
                            </IconButton>
                          </Box>
                        </Grid>
                      )}
                      
                      {/* Upload Area */}
                      <Grid item xs={12} md={logoPreview ? 8 : 12}>
                        <Box 
                          sx={{ 
                            border: '2px dashed #ccc',
                            borderRadius: 2,
                            p: 4,
                            textAlign: 'center',
                            backgroundColor: '#fbfbfb',
                            minHeight: '160px',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center',
                            '&:hover': {
                              borderColor: 'primary.main',
                              bgcolor: '#f0f8ff'
                            }
                          }}
                        >
                          <input
                            type="file"
                            id="logo-upload"
                            accept="image/*"
                            style={{ display: 'none' }}
                            onChange={handleLogoChange}
                          />
                          <label htmlFor="logo-upload">
                            <Button
                              component="span"
                              variant="outlined"
                              startIcon={logoPreview ? <ImageIcon /> : <CloudUploadIcon />}
                              size="large"
                              disabled={logoUploading}
                            >
                              {logoUploading ? 'Uploading...' : logoPreview ? 'Change Logo' : 'Upload Logo'}
                            </Button>
                          </label>
                          <Typography variant="body2" color="textSecondary" mt={2}>
                            <strong>Recommended:</strong> 300x300 pixels or larger<br />
                            <strong>Maximum size:</strong> 5MB<br />
                            <strong>Supported formats:</strong> JPG, PNG, GIF
                          </Typography>
                          {logoFile && (
                            <Typography variant="body2" color="primary" mt={1} fontWeight={500}>
                              Selected: {logoFile.name} ({(logoFile.size / 1024 / 1024).toFixed(2)} MB)
                            </Typography>
                          )}
                        </Box>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>
              
              {/* Contact Information */}
              <Grid item xs={12}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="h6" fontWeight={500} sx={{ mb: 3 }}>
                      Contact Information
                    </Typography>
                    
                    <Grid container spacing={3}>
                      <Grid item xs={12}>
                        <TextField
                          label="Email"
                          name="email"
                          type="email"
                          value={formData.email}
                          onChange={handleChange}
                          fullWidth
                          placeholder="contact@institution.com"
                          error={!!validationErrors.email}
                          helperText={validationErrors.email}
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">
                                <EmailIcon fontSize="small" />
                              </InputAdornment>
                            )
                          }}
                        />
                      </Grid>
                      
                      <Grid item xs={12} md={6}>
                        <TextField
                          label="Phone Number"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          fullWidth
                          placeholder="+1 (555) 123-4567"
                          error={!!validationErrors.phone}
                          helperText={validationErrors.phone}
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">
                                <PhoneIcon fontSize="small" />
                              </InputAdornment>
                            )
                          }}
                        />
                      </Grid>
                      
                      <Grid item xs={12} md={6}>
                        <TextField
                          label="Website"
                          name="website"
                          value={formData.website}
                          onChange={handleChange}
                          fullWidth
                          placeholder="https://www.institution.com"
                          error={!!validationErrors.website}
                          helperText={validationErrors.website}
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">
                                <LanguageIcon fontSize="small" />
                              </InputAdornment>
                            )
                          }}
                        />
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>
              
              {/* Address Information */}
              <Grid item xs={12}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="h6" fontWeight={500} sx={{ mb: 3 }}>
                      Address Information
                    </Typography>
                    
                    <Grid container spacing={3}>
                      <Grid item xs={12}>
                        <TextField
                          label="Address"
                          name="address"
                          value={formData.address}
                          onChange={handleChange}
                          fullWidth
                          placeholder="Enter full address"
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">
                                <LocationOnIcon fontSize="small" />
                              </InputAdornment>
                            )
                          }}
                        />
                      </Grid>

                      <Grid item xs={12}>
                        <TextField
                          label="Street Address (Location Details)"
                          name="location.street"
                          value={formData.location.street}
                          onChange={handleChange}
                          fullWidth
                          placeholder="123 Main Street"
                        />
                      </Grid>

                      <Grid item xs={12} md={4}>
                        <TextField
                          label="City"
                          name="location.city"
                          value={formData.location.city}
                          onChange={handleChange}
                          required
                          fullWidth
                          placeholder="Enter city"
                          error={!!validationErrors['location.city']}
                          helperText={validationErrors['location.city']}
                        />
                      </Grid>

                      <Grid item xs={12} md={4}>
                        <FormControl fullWidth required error={!!validationErrors['location.state']}>
                          <InputLabel id="state-label">State</InputLabel>
                          <Select
                            labelId="state-label"
                            name="location.state"
                            value={formData.location.state}
                            onChange={handleChange}
                            label="State"
                          >
                            <MenuItem value="" disabled>
                              Select state
                            </MenuItem>
                            {indianStates.map((state) => (
                              <MenuItem key={state} value={state}>
                                {state}
                              </MenuItem>
                            ))}
                          </Select>
                          {validationErrors['location.state'] && (
                            <FormHelperText>{validationErrors['location.state']}</FormHelperText>
                          )}
                        </FormControl>
                      </Grid>

                      <Grid item xs={12} md={4}>
                        <TextField
                          label="Zipcode"
                          name="location.zipcode"
                          value={formData.location.zipcode}
                          onChange={handleChange}
                          fullWidth
                          placeholder="12345"
                          error={!!validationErrors['location.zipcode']}
                          helperText={validationErrors['location.zipcode']}
                        />
                      </Grid>

                      <Grid item xs={12} md={6}>
                        <FormControl fullWidth>
                          <InputLabel id="country-label">Country</InputLabel>
                          <Select
                            labelId="country-label"
                            name="location.country"
                            value={formData.location.country}
                            onChange={handleChange}
                            label="Country"
                          >
                            <MenuItem value="India">India</MenuItem>
                            <MenuItem value="United States">United States</MenuItem>
                            <MenuItem value="United Kingdom">United Kingdom</MenuItem>
                            <MenuItem value="Canada">Canada</MenuItem>
                            <MenuItem value="Australia">Australia</MenuItem>
                          </Select>
                        </FormControl>
                      </Grid>

                      <Grid item xs={12} md={6}>
                        <FormControl fullWidth>
                          <InputLabel id="status-label">Status</InputLabel>
                          <Select
                            labelId="status-label"
                            name="status"
                            value={formData.status}
                            onChange={handleChange}
                            label="Status"
                          >
                            <MenuItem value="Active">Active</MenuItem>
                            <MenuItem value="Inactive">Inactive</MenuItem>
                            <MenuItem value="Pending">Pending</MenuItem>
                          </Select>
                        </FormControl>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>
              
              {/* Form Actions */}
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 3 }}>
                  <Button
                    variant="outlined"
                    onClick={handleCancel}
                    disabled={loading || logoUploading}
                    size="large"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    disabled={loading || logoUploading}
                    size="large"
                  >
                    {loading ? (isEditMode ? 'Updating Organization...' : 'Creating Organization...') : (isEditMode ? 'Update Organization' : 'Create Organization')}
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </form>
        </Paper>
      </Container>
      
      {/* Snackbar notifications */}
      <Snackbar 
        open={!!error} 
        autoHideDuration={8000} 
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity="error" 
          elevation={6} 
          variant="filled"
          sx={{ minWidth: '300px' }}
        >
          {error}
        </Alert>
      </Snackbar>
      
      <Snackbar 
        open={!!success} 
        autoHideDuration={6000} 
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity="success" 
          elevation={6} 
          variant="filled"
          sx={{ minWidth: '300px' }}
        >
          {success}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default AddInstitution;