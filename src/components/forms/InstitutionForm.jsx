// src/components/forms/InstitutionForm.jsx
import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  TextField,
  Button,
  FormControl,
  FormHelperText,
  Divider,
  Typography,
  CircularProgress,
  Avatar,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import InstitutionService from '../../services/institution.service';

// List of countries for the dropdown
const countries = [
  'United States',
  'Canada',
  'United Kingdom',
  'Australia',
  'Germany',
  'France',
  'Japan',
  'China',
  'India',
  'Brazil',
  'Mexico',
  'South Africa',
  'Italy',
  'Spain',
  'Netherlands',
  'Switzerland',
  'Sweden',
  'Norway',
  'Denmark',
  'Finland',
  'Singapore',
  'New Zealand',
  'Other'
];

const InstitutionForm = ({ institution, onSubmitSuccess, onCancel }) => {
  const isEditMode = !!institution;

  const [formData, setFormData] = useState({
    name: '',
    type: 'healthcare',
    address: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: 'United States'
    },
    contactInfo: {
      email: '',
      phone: '',
      website: ''
    },
    description: ''
  });

  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Set form data when editing an existing institution
  useEffect(() => {
    if (institution) {
      setFormData({
        name: institution.name || '',
        type: institution.type || 'healthcare',
        address: {
          street: institution.address?.street || '',
          city: institution.address?.city || '',
          state: institution.address?.state || '',
          zipCode: institution.address?.zipCode || '',
          country: institution.address?.country || 'United States'
        },
        contactInfo: {
          email: institution.contactInfo?.email || '',
          phone: institution.contactInfo?.phone || '',
          website: institution.contactInfo?.website || ''
        },
        description: institution.description || ''
      });

      // Set logo preview if exists
      if (institution.logo) {
        const apiUrl = process.env.REACT_APP_API_URL_2 || 'http://localhost:5001';
        setLogoPreview(`${apiUrl}/uploads/${institution.logo}`);
      }
    }
  }, [institution]);

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    // Handle nested objects (address and contactInfo)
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
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
    
    // Clear error for this field when it's edited
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: null
      }));
    }
  };
  
  // Handle logo file selection
  const handleLogoChange = (e) => {
    if (e.target.files[0]) {
      setLogoFile(e.target.files[0]);
      setLogoPreview(URL.createObjectURL(e.target.files[0]));
    }
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};
    
    // Validate required fields
    if (!formData.name.trim()) {
      newErrors.name = 'Institution name is required';
    }
    
    // Validate email if provided
    if (formData.contactInfo.email && !/\S+@\S+\.\S+/.test(formData.contactInfo.email)) {
      newErrors['contactInfo.email'] = 'Email address is invalid';
    }
    
    // Validate website if provided
    if (formData.contactInfo.website && !formData.contactInfo.website.match(/^(https?:\/\/)?(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/)) {
      newErrors['contactInfo.website'] = 'Website URL is invalid';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    
    try {
      if (isEditMode) {
        // Update existing institution
        await InstitutionService.updateInstitution(institution._id, formData);
        
        // Upload logo if selected
        if (logoFile) {
          await InstitutionService.uploadLogo(logoFile);
        }
      } else {
        // Create new institution
        const response = await InstitutionService.createInstitution(formData);
        
        // Upload logo if selected
        if (logoFile) {
          await InstitutionService.uploadLogo(logoFile, response.data._id);
        }
      }
      
      onSubmitSuccess();
    } catch (err) {
      // Handle API errors
      if (err.response && err.response.data && err.response.data.errors) {
        const apiErrors = {};
        err.response.data.errors.forEach(error => {
          apiErrors[error.param] = error.msg;
        });
        setErrors(apiErrors);
      } else {
        // Set a general error
        setErrors({
          general: err.message || 'An error occurred. Please try again.'
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
      {errors.general && (
        <FormHelperText error sx={{ mb: 2, fontSize: '1rem' }}>
          {errors.general}
        </FormHelperText>
      )}
      
      <Grid container spacing={3}>
        {/* Logo upload section */}
        <Grid item xs={12} md={4} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <Avatar
            {...(logoPreview && { src: logoPreview })}
            alt={formData.name}
            sx={{
              width: 150,
              height: 150,
              mb: 2,
              bgcolor: logoPreview ? 'transparent' : 'primary.main',
              fontSize: '3rem',
              fontWeight: 600,
              ...(logoPreview && {
                '& img': {
                  objectFit: 'cover'
                }
              })
            }}
          >
            {!logoPreview && formData.name?.charAt(0).toUpperCase()}
          </Avatar>
          <Button
            variant="outlined"
            component="label"
            sx={{ mb: 1 }}
          >
            Upload Logo
            <input
              type="file"
              hidden
              accept="image/*"
              onChange={handleLogoChange}
            />
          </Button>
          <Typography variant="caption" color="textSecondary">
            Recommended: 300x300px or larger
          </Typography>
        </Grid>
        
        {/* Institution details form */}
        <Grid item xs={12} md={8}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Institution Details
              </Typography>
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Institution Name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                error={!!errors.name}
                helperText={errors.name}
                required
              />
            </Grid>
            
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel id="institution-type-label">Institution Type</InputLabel>
                <Select
                  labelId="institution-type-label"
                  name="type"
                  value={formData.type}
                  onChange={handleInputChange}
                  label="Institution Type"
                >
                  <MenuItem value="healthcare">Healthcare Facility</MenuItem>
                  <MenuItem value="research">Research Institution</MenuItem>
                  <MenuItem value="educational">Educational Institution</MenuItem>
                  <MenuItem value="government">Government Agency</MenuItem>
                  <MenuItem value="nonprofit">Non-profit Organization</MenuItem>
                  <MenuItem value="private">Private Company</MenuItem>
                  <MenuItem value="other">Other</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                multiline
                rows={4}
              />
            </Grid>
            
            <Grid item xs={12}>
              <Divider sx={{ my: 2 }} />
              <Typography variant="h6" gutterBottom>
                Address
              </Typography>
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Street Address"
                name="address.street"
                value={formData.address.street}
                onChange={handleInputChange}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="City"
                name="address.city"
                value={formData.address.city}
                onChange={handleInputChange}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="State/Province"
                name="address.state"
                value={formData.address.state}
                onChange={handleInputChange}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Zip/Postal Code"
                name="address.zipCode"
                value={formData.address.zipCode}
                onChange={handleInputChange}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel id="country-label">Country</InputLabel>
                <Select
                  labelId="country-label"
                  name="address.country"
                  value={formData.address.country}
                  onChange={handleInputChange}
                  label="Country"
                >
                  {countries.map((country) => (
                    <MenuItem key={country} value={country}>
                      {country}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12}>
              <Divider sx={{ my: 2 }} />
              <Typography variant="h6" gutterBottom>
                Contact Information
              </Typography>
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Email"
                name="contactInfo.email"
                type="email"
                value={formData.contactInfo.email}
                onChange={handleInputChange}
                error={!!errors['contactInfo.email']}
                helperText={errors['contactInfo.email']}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Phone"
                name="contactInfo.phone"
                value={formData.contactInfo.phone}
                onChange={handleInputChange}
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Website"
                name="contactInfo.website"
                value={formData.contactInfo.website}
                onChange={handleInputChange}
                error={!!errors['contactInfo.website']}
                helperText={errors['contactInfo.website']}
                placeholder="e.g. https://www.example.com"
              />
            </Grid>
          </Grid>
        </Grid>
      </Grid>
      
      <Box display="flex" justifyContent="flex-end" sx={{ mt: 3 }}>
        <Button
          variant="outlined"
          color="secondary"
          onClick={onCancel}
          sx={{ mr: 1 }}
          disabled={loading}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="contained"
          color="primary"
          disabled={loading}
          startIcon={loading ? <CircularProgress size={20} /> : null}
        >
          {isEditMode ? 'Update Institution' : 'Create Institution'}
        </Button>
      </Box>
    </Box>
  );
};

export default InstitutionForm;