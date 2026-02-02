// src/Pages/assistive/Companies/CompanyForm.jsx
import React, { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  Grid,
  Typography,
  Divider,
  Paper,
  Alert
} from '@mui/material';
import { Save as SaveIcon, Cancel as CancelIcon } from '@mui/icons-material';
import CompanyService from '../../../services/company.service';

const CompanyForm = ({ company, onSubmitSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    status: 'Active',
    contactInfo: {
      email: '',
      phone: '',
      address: '',
      city: '',
      state: '',
      country: '',
      postalCode: ''
    }
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formErrors, setFormErrors] = useState({});

  const isEditMode = !!company;

  useEffect(() => {
    if (isEditMode && company) {
      setFormData({
        name: company.name || '',
        description: company.description || '',
        status: company.status || 'Active',
        contactInfo: {
          email: company.contactInfo?.email || '',
          phone: company.contactInfo?.phone || '',
          address: company.contactInfo?.address || '',
          city: company.contactInfo?.city || '',
          state: company.contactInfo?.state || '',
          country: company.contactInfo?.country || '',
          postalCode: company.contactInfo?.postalCode || ''
        }
      });
    }
  }, [company, isEditMode]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name.startsWith('contactInfo.')) {
      const field = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        contactInfo: {
          ...prev.contactInfo,
          [field]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }

    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: null
      }));
    }
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.name.trim()) {
      errors.name = 'Company name is required';
    }

    if (!formData.description.trim()) {
      errors.description = 'Description is required';
    }

    if (!formData.contactInfo.email.trim()) {
      errors['contactInfo.email'] = 'Email is required';
    } else if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(formData.contactInfo.email)) {
      errors['contactInfo.email'] = 'Invalid email address';
    }

    if (!formData.contactInfo.phone.trim()) {
      errors['contactInfo.phone'] = 'Phone is required';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      let response;

      if (isEditMode) {
        response = await CompanyService.updateCompany(company._id, formData);
      } else {
        response = await CompanyService.createCompany(formData);
      }

      if (onSubmitSuccess) {
        onSubmitSuccess(response.data);
      }
    } catch (err) {
      console.error('Error saving company:', err);
      setError(err.response?.data?.message || err.message || 'Failed to save company');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Paper elevation={0} sx={{ p: 0 }}>
      <Box component="form" onSubmit={handleSubmit} noValidate sx={{ p: 3 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <Grid container spacing={3} sx={{ p: 2 }}>
          <Grid item xs={12}>
            <Typography variant="h6" gutterBottom>
              Company Information
            </Typography>
            <Divider sx={{ mb: 2 }} />
          </Grid>
        </Grid>

        <Grid container spacing={3} sx={{ p: 2 }}>
          {/* Company Name */}
          <Grid item xs={12} md={6}>
            <TextField
              size="small"
              fullWidth
              label="Company Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              error={!!formErrors.name}
              helperText={formErrors.name}
              required
              autoFocus
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          {/* Status */}
          <Grid item xs={12} md={6}>
            <FormControl fullWidth error={!!formErrors.status} size="small">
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
              {formErrors.status && <FormHelperText>{formErrors.status}</FormHelperText>}
            </FormControl>
          </Grid>

          {/* Description */}
          <Grid item xs={12}>
            <TextField
              size="small"
              fullWidth
              label="Description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              error={!!formErrors.description}
              helperText={formErrors.description}
              required
              multiline
              rows={3}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
        </Grid>

        <Grid container spacing={3} sx={{ p: 2 }}>
          <Grid item xs={12}>
            <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
              Contact Information
            </Typography>
            <Divider sx={{ mb: 2 }} />
          </Grid>
        </Grid>

        <Grid container spacing={3} sx={{ p: 2 }}>
          {/* Email */}
          <Grid item xs={12} md={6}>
            <TextField
              size="small"
              fullWidth
              label="Email"
              name="contactInfo.email"
              type="email"
              value={formData.contactInfo.email}
              onChange={handleChange}
              error={!!formErrors['contactInfo.email']}
              helperText={formErrors['contactInfo.email']}
              required
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          {/* Phone */}
          <Grid item xs={12} md={6}>
            <TextField
              size="small"
              fullWidth
              label="Phone"
              name="contactInfo.phone"
              value={formData.contactInfo.phone}
              onChange={handleChange}
              error={!!formErrors['contactInfo.phone']}
              helperText={formErrors['contactInfo.phone']}
              required
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          {/* Address */}
          <Grid item xs={12}>
            <TextField
              size="small"
              fullWidth
              label="Address"
              name="contactInfo.address"
              value={formData.contactInfo.address}
              onChange={handleChange}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          {/* City */}
          <Grid item xs={12} md={6}>
            <TextField
              size="small"
              fullWidth
              label="City"
              name="contactInfo.city"
              value={formData.contactInfo.city}
              onChange={handleChange}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          {/* State */}
          <Grid item xs={12} md={6}>
            <TextField
              size="small"
              fullWidth
              label="State/Province"
              name="contactInfo.state"
              value={formData.contactInfo.state}
              onChange={handleChange}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          {/* Country */}
          <Grid item xs={12} md={6}>
            <TextField
              size="small"
              fullWidth
              label="Country"
              name="contactInfo.country"
              value={formData.contactInfo.country}
              onChange={handleChange}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          {/* Postal Code */}
          <Grid item xs={12} md={6}>
            <TextField
              size="small"
              fullWidth
              label="Postal Code"
              name="contactInfo.postalCode"
              value={formData.contactInfo.postalCode}
              onChange={handleChange}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
        </Grid>

        {/* Form Actions */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 4, gap: 2 }}>
          <Button
            variant="outlined"
            onClick={onCancel}
            color="secondary"
            size="small"
            disabled={loading}
            startIcon={<CancelIcon />}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            color="primary"
            size="small"
            disabled={loading}
            startIcon={<SaveIcon />}
            sx={{ fontWeight: 'bold' }}
          >
            {loading ? 'Saving...' : isEditMode ? 'Update Company' : 'Create Company'}
          </Button>
        </Box>
      </Box>
    </Paper>
  );
};

export default CompanyForm;
