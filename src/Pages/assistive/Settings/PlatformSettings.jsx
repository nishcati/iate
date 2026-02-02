// frontend/src/Pages/assistive/Settings/PlatformSettings.jsx
import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  TextField,
  Button,
  Avatar,
  IconButton,
  Alert,
  CircularProgress,
  Divider,
  FormControl,
  InputLabel,
  OutlinedInput,
  FormHelperText
} from '@mui/material';
import {
  Save as SaveIcon,
  Upload as UploadIcon,
  Delete as DeleteIcon,
  Photo as PhotoIcon
} from '@mui/icons-material';
import platformSettingsService from '../../../services/platformSettings.service';

const PlatformSettings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [settings, setSettings] = useState(null);
  const [hasChanges, setHasChanges] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    organizationName: '',
    address: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: '',
      full: ''
    },
    contact: {
      phone: '',
      email: '',
      fax: '',
      website: ''
    },
    tagline: '',
    licenseNumber: '',
    accreditation: '',
    footerText: ''
  });

  const [logo, setLogo] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);

  // Fetch platform settings on mount
  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await platformSettingsService.getPlatformSettings();

      if (response.data) {
        setSettings(response.data);
        setFormData({
          organizationName: response.data.organizationName || '',
          address: response.data.address || {
            street: '',
            city: '',
            state: '',
            zipCode: '',
            country: '',
            full: ''
          },
          contact: response.data.contact || {
            phone: '',
            email: '',
            fax: '',
            website: ''
          },
          tagline: response.data.tagline || '',
          licenseNumber: response.data.licenseNumber || '',
          accreditation: response.data.accreditation || '',
          footerText: response.data.footerText || ''
        });

        if (response.data.logo && response.data.logo.url) {
          setLogoPreview(`${process.env.REACT_APP_API_URL_2 || 'https://iate.ncahtnish.in'}${response.data.logo.url}`);
        }
      }
    } catch (err) {
      console.error('Error fetching settings:', err);
      setError(err.message || 'Failed to load platform settings');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Handle nested fields (address.*, contact.*)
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

    setHasChanges(true);
    setError(null);
    setSuccess(null);
  };

  const handleLogoSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('Logo file size must be less than 5MB');
      return;
    }

    setLogo(file);
    setLogoPreview(URL.createObjectURL(file));
    setError(null);
  };

  const handleLogoUpload = async () => {
    if (!logo) {
      setError('Please select a logo to upload');
      return;
    }

    try {
      setUploading(true);
      setError(null);

      const response = await platformSettingsService.uploadLogo(logo);

      setSuccess('Logo uploaded successfully!');
      setLogo(null);

      // Update logo preview with uploaded image
      if (response.data && response.data.url) {
        setLogoPreview(`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}${response.data.url}`);
      }

      // Refresh settings to get updated data
      await fetchSettings();
    } catch (err) {
      console.error('Error uploading logo:', err);
      setError(err.message || 'Failed to upload logo');
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveLogo = () => {
    setLogo(null);
    setLogoPreview(null);
    document.getElementById('logo-upload-input').value = '';
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);
      setSuccess(null);

      // Build full address string
      const addressParts = [
        formData.address.street,
        formData.address.city,
        formData.address.state,
        formData.address.zipCode,
        formData.address.country
      ].filter(Boolean);

      const updatedFormData = {
        ...formData,
        address: {
          ...formData.address,
          full: addressParts.join(', ')
        }
      };

      let response;
      if (settings) {
        // Update existing settings
        response = await platformSettingsService.updatePlatformSettings(updatedFormData);
      } else {
        // Create new settings
        response = await platformSettingsService.createPlatformSettings(updatedFormData);
      }

      setSettings(response.data);
      setSuccess('Platform settings saved successfully!');
      setHasChanges(false);

      // Refresh settings
      await fetchSettings();
    } catch (err) {
      console.error('Error saving settings:', err);
      setError(err.message || 'Failed to save platform settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 700, mb: 3 }}>
        Platform Settings
      </Typography>

      <Typography variant="body1" color="textSecondary" sx={{ mb: 4 }}>
        Configure your organization's branding and information that will appear on printed documents and exports.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccess(null)}>
          {success}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Logo Upload Section */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              Organization Logo
            </Typography>
            <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
              Upload your organization's logo to appear on all printed documents
            </Typography>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
              <Avatar
                src={logoPreview}
                sx={{
                  width: 120,
                  height: 120,
                  border: '2px dashed',
                  borderColor: 'divider'
                }}
              >
                <PhotoIcon sx={{ fontSize: 60, color: 'text.secondary' }} />
              </Avatar>

              <Box sx={{ flex: 1 }}>
                <input
                  accept="image/*"
                  id="logo-upload-input"
                  type="file"
                  style={{ display: 'none' }}
                  onChange={handleLogoSelect}
                />
                <label htmlFor="logo-upload-input">
                  <Button
                    variant="outlined"
                    component="span"
                    startIcon={<UploadIcon />}
                    sx={{ mr: 2 }}
                  >
                    Select Logo
                  </Button>
                </label>

                {logo && (
                  <>
                    <Button
                      variant="contained"
                      onClick={handleLogoUpload}
                      disabled={uploading}
                      startIcon={uploading ? <CircularProgress size={20} /> : <SaveIcon />}
                      sx={{ mr: 2 }}
                    >
                      Upload
                    </Button>
                    <IconButton
                      onClick={handleRemoveLogo}
                      color="error"
                      size="small"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </>
                )}

                <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                  Supported formats: PNG, JPG, JPEG. Max size: 5MB
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>

        {/* Organization Information */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              Organization Information
            </Typography>
            <Divider sx={{ mb: 3 }} />

            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Organization Name"
                  name="organizationName"
                  value={formData.organizationName}
                  onChange={handleChange}
                  required
                  sx={{ '& .MuiInputBase-root': { minWidth: 250 } }}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Tagline"
                  name="tagline"
                  value={formData.tagline}
                  onChange={handleChange}
                  placeholder="Your organization's motto or tagline"
                  sx={{ '& .MuiInputBase-root': { minWidth: 250 } }}
                />
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        {/* Address Information */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              Address Information
            </Typography>
            <Divider sx={{ mb: 3 }} />

            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Street Address"
                  name="address.street"
                  value={formData.address.street}
                  onChange={handleChange}
                  sx={{ '& .MuiInputBase-root': { minWidth: 250 } }}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="City"
                  name="address.city"
                  value={formData.address.city}
                  onChange={handleChange}
                  sx={{ '& .MuiInputBase-root': { minWidth: 250 } }}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="State/Province"
                  name="address.state"
                  value={formData.address.state}
                  onChange={handleChange}
                  sx={{ '& .MuiInputBase-root': { minWidth: 250 } }}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="ZIP/Postal Code"
                  name="address.zipCode"
                  value={formData.address.zipCode}
                  onChange={handleChange}
                  sx={{ '& .MuiInputBase-root': { minWidth: 250 } }}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Country"
                  name="address.country"
                  value={formData.address.country}
                  onChange={handleChange}
                  sx={{ '& .MuiInputBase-root': { minWidth: 250 } }}
                />
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        {/* Contact Information */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              Contact Information
            </Typography>
            <Divider sx={{ mb: 3 }} />

            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Phone"
                  name="contact.phone"
                  value={formData.contact.phone}
                  onChange={handleChange}
                  sx={{ '& .MuiInputBase-root': { minWidth: 250 } }}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Fax"
                  name="contact.fax"
                  value={formData.contact.fax}
                  onChange={handleChange}
                  sx={{ '& .MuiInputBase-root': { minWidth: 250 } }}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Email"
                  name="contact.email"
                  type="email"
                  value={formData.contact.email}
                  onChange={handleChange}
                  sx={{ '& .MuiInputBase-root': { minWidth: 250 } }}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Website"
                  name="contact.website"
                  value={formData.contact.website}
                  onChange={handleChange}
                  placeholder="https://example.com"
                  sx={{ '& .MuiInputBase-root': { minWidth: 250 } }}
                />
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        {/* Medical/Clinical Information */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              Medical/Clinical Information
            </Typography>
            <Divider sx={{ mb: 3 }} />

            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="License Number"
                  name="licenseNumber"
                  value={formData.licenseNumber}
                  onChange={handleChange}
                  sx={{ '& .MuiInputBase-root': { minWidth: 250 } }}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Accreditation"
                  name="accreditation"
                  value={formData.accreditation}
                  onChange={handleChange}
                  sx={{ '& .MuiInputBase-root': { minWidth: 250 } }}
                />
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        {/* Footer Text */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              Document Footer
            </Typography>
            <Divider sx={{ mb: 3 }} />

            <TextField
              fullWidth
              multiline
              rows={3}
              label="Footer Text"
              name="footerText"
              value={formData.footerText}
              onChange={handleChange}
              placeholder="Text to appear at the bottom of printed documents"
              helperText="This text will appear at the bottom of all printed documents and exports"
              sx={{ '& .MuiInputBase-root': { minWidth: 250 } }}
            />
          </Paper>
        </Grid>

        {/* Save Button */}
        <Grid item xs={12}>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
            <Button
              variant="contained"
              size="large"
              startIcon={saving ? <CircularProgress size={20} /> : <SaveIcon />}
              onClick={handleSave}
              disabled={saving || !formData.organizationName}
            >
              {saving ? 'Saving...' : 'Save Settings'}
            </Button>
          </Box>
        </Grid>
      </Grid>
    </Container>
  );
};

export default PlatformSettings;
