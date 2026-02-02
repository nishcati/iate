// src/components/device/InputsManagement.jsx - Fixed Image Upload
import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  CardActions,
  Grid,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Tooltip,
  Alert,
  CircularProgress,
  Avatar,
  Divider,
  Paper,
  CardMedia,
  Snackbar
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Image as ImageIcon,
  Straighten as MeasureIcon,
  Numbers as NumberIcon,
  TextFields as TextIcon,
  CheckBox as BooleanIcon,
  CloudUpload as UploadIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  RemoveRedEye,
  PhotoCamera,
  Close as CloseIcon,
  Warning as WarningIcon
} from '@mui/icons-material';
import DeviceService from '../../services/device.service';
import { getImageUrl } from '../../utils/imageUtils';

const InputsManagement = ({ deviceId, onInputsChange }) => {
  const [inputs, setInputs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingInput, setEditingInput] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [deletingInput, setDeletingInput] = useState(null);

  // Snackbar state
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' // success, error, warning, info
  });

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    inputType: 'number',
    unit: '',
    required: true,
    minValue: '',
    maxValue: '',
    defaultValue: '',
    order: 0
  });
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [saving, setSaving] = useState(false);

  // Track images that failed to load
  const [brokenImageIds, setBrokenImageIds] = useState(new Set());

  // Input types
  const inputTypes = [
    { value: 'number', label: 'Number' },
    { value: 'text', label: 'Text' },
    { value: 'boolean', label: 'Boolean (Yes/No)' }
  ];

  // Snackbar handlers
  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setSnackbar({ ...snackbar, open: false });
  };

  // Get user-friendly error message
  const getErrorMessage = (error) => {
    if (error?.message) {
      // Handle specific error messages
      if (error.message.includes('not authorized')) {
        return 'You do not have permission to perform this action';
      }
      if (error.message.includes('403')) {
        return 'Access denied. You can only manage devices within your organization';
      }
      if (error.message.includes('404')) {
        return 'Device or resource not found';
      }
      if (error.message.includes('network') || error.message.includes('Network')) {
        return 'Network error. Please check your connection';
      }
      return error.message;
    }
    return 'An unexpected error occurred';
  };

  // Fetch device inputs
  useEffect(() => {
    if (deviceId) {
      fetchInputs();
    }
  }, [deviceId]);

  const fetchInputs = async () => {
    try {
      setLoading(true);
      const response = await DeviceService.getDeviceById(deviceId);
      console.log(' Fetch inputs response:', response);
      const list = response?.data?.inputs || [];
      setInputs(list);
      setBrokenImageIds(new Set());
      setError(null);
    } catch (err) {
      console.error(' Error fetching inputs:', err);
      setError(err.message || 'Failed to fetch inputs');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateInput = () => {
    setEditingInput(null);
    setFormData({
      name: '',
      description: '',
      inputType: 'number',
      unit: '',
      required: true,
      minValue: '',
      maxValue: '',
      defaultValue: '',
      order: 0
    });
    setSelectedImage(null);
    setImagePreview(null);
    setOpenDialog(true);
  };

  const handleEditInput = (input) => {
    setEditingInput(input);
    setFormData({
      name: input.name || '',
      description: input.description || '',
      inputType: input.inputType || 'number',
      unit: input.unit || '',
      required: input.required !== undefined ? input.required : true,
      minValue: input.minValue ?? '',
      maxValue: input.maxValue ?? '',
      defaultValue: input.defaultValue ?? '',
      order: input.order ?? 0
    });
    setSelectedImage(null);

    // Set existing image preview
    const previewUrl = input.supportingImage ? getImageUrl(input.supportingImage) : null;
    setImagePreview(previewUrl);
    setOpenDialog(true);
  };

  const handleDeleteInput = (input) => {
    setDeletingInput(input);
    setDeleteDialog(true);
  };

  const handleInputChange = (field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Handle image file selection
  const handleImageChange = (event) => {
    const file = event.target.files[0];
    console.log('🖼️ Image selected:', file);
    
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setError('Please select an image file');
        return;
      }
      
      // Validate file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        setError('Image size must be less than 5MB');
        return;
      }
      
      setSelectedImage(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
        console.log(' Image preview set');
      };
      reader.readAsDataURL(file);
    }
  };

  // Remove selected image
  const handleRemoveImage = () => {
    setSelectedImage(null);
    setImagePreview(editingInput?.supportingImage ? getImageUrl(editingInput.supportingImage) : null);
    // Reset file input
    const fileInput = document.getElementById('image-upload');
    if (fileInput) {
      fileInput.value = '';
    }
  };

  const validateForm = () => {
    const errors = [];

    if (!formData.name.trim()) {
      errors.push('Input name is required');
    }

    if (!formData.description.trim()) {
      errors.push('Description is required');
    }

    if (!formData.unit.trim()) {
      errors.push('Unit is required');
    }

    if (formData.inputType === 'number') {
      if (formData.minValue && formData.maxValue &&
          parseFloat(formData.minValue) >= parseFloat(formData.maxValue)) {
        errors.push('Minimum value must be less than maximum value');
      }
      
      if (formData.defaultValue && formData.minValue &&
          parseFloat(formData.defaultValue) < parseFloat(formData.minValue)) {
        errors.push('Default value must be greater than or equal to minimum value');
      }
      
      if (formData.defaultValue && formData.maxValue &&
          parseFloat(formData.defaultValue) > parseFloat(formData.maxValue)) {
        errors.push('Default value must be less than or equal to maximum value');
      }
    }

    return errors;
  };

  const handleSave = async () => {
    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      showSnackbar(validationErrors.join(', '), 'error');
      return;
    }

    try {
      setSaving(true);
      setError(null);

      console.log('Starting save process...');

      // Prepare input data
      const inputData = {
        ...formData,
        minValue: formData.minValue !== '' ? parseFloat(formData.minValue) : null,
        maxValue: formData.maxValue !== '' ? parseFloat(formData.maxValue) : null,
        defaultValue:
          formData.defaultValue !== ''
            ? (formData.inputType === 'number'
                ? parseFloat(formData.defaultValue)
                : formData.defaultValue)
            : null
      };

      let result;

      if (editingInput) {
        console.log('✏️ Updating existing input:', editingInput._id);
        // Use the enhanced update method that handles image upload
        result = await DeviceService.updateInputWithImage(
          deviceId,
          editingInput._id,
          inputData,
          selectedImage
        );
      } else {
        console.log('➕ Creating new input');
        // Use the enhanced create method that handles image upload
        result = await DeviceService.addInputWithImage(
          deviceId,
          inputData,
          selectedImage
        );
      }

      console.log(' Save result:', result);

      // Check for image upload issues
      if (selectedImage && result.imageUpload && !result.imageUpload.success) {
        showSnackbar(`Input saved successfully, but image upload failed: ${result.imageUpload.error}. You can try editing the input again to upload the image.`, 'warning');
      } else {
        showSnackbar(editingInput ? 'Input updated successfully' : 'Input created successfully', 'success');
      }

      // Refresh the inputs list
      console.log('🔄 Refreshing inputs list...');
      await fetchInputs();
      onInputsChange && onInputsChange();
      setOpenDialog(false);
      console.log(' Save process completed successfully');

    } catch (err) {
      console.error(' Save process failed:', err);
      const errorMessage = getErrorMessage(err);
      showSnackbar(errorMessage, 'error');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    try {
      setLoading(true);
      console.log(' Deleting input:', deletingInput._id);
      await DeviceService.deleteInput(deviceId, deletingInput._id);
      await fetchInputs();
      onInputsChange && onInputsChange();
      setDeleteDialog(false);
      setDeletingInput(null);
      showSnackbar('Input deleted successfully', 'success');
      console.log(' Input deleted successfully');
    } catch (err) {
      console.error(' Delete failed:', err);
      const errorMessage = getErrorMessage(err);
      showSnackbar(errorMessage, 'error');
    } finally {
      setLoading(false);
    }
  };

  const getInputTypeIcon = (inputType) => {
    switch (inputType) {
      case 'number':
        return <NumberIcon />;
      case 'text':
        return <TextIcon />;
      case 'boolean':
        return <BooleanIcon />;
      default:
        return <MeasureIcon />;
    }
  };

  const getInputTypeColor = (inputType) => {
    switch (inputType) {
      case 'number':
        return 'primary';
      case 'text':
        return 'secondary';
      case 'boolean':
        return 'success';
      default:
        return 'default';
    }
  };

  if (loading && inputs.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="300px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h6" gutterBottom>
            Input Measurements
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Define the measurements that will be collected from users. These inputs will be used to calculate outputs.
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleCreateInput}
          disabled={loading}
        >
          Add Input
        </Button>
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert 
          severity={error.includes('successfully') ? 'warning' : 'error'} 
          sx={{ mb: 2 }} 
          onClose={() => setError(null)}
          icon={error.includes('successfully') ? <WarningIcon /> : undefined}
        >
          {error}
        </Alert>
      )}

      {/* Empty State */}
      {inputs.length === 0 && !loading && (
        <Card sx={{ textAlign: 'center', py: 6 }}>
          <CardContent>
            <MeasureIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              No Input Measurements Defined
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Start by adding input measurements that users will provide. These could be physical measurements,
              preferences, or any other data needed for your device configuration.
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleCreateInput}
              size="large"
            >
              Add Your First Input
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Inputs Grid */}
      {inputs.length > 0 && (
        <Grid container spacing={2}>
          {inputs.map((input, index) => {
            const hasImage = !!input.supportingImage;
            const imageUrl = hasImage ? getImageUrl(input.supportingImage) : null;
            const isBroken = brokenImageIds.has(input._id);

            return (
              <Grid item xs={12} sm={6} md={4} key={input._id || index}>
                <Card 
                  sx={{ 
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'transform 0.2s ease-in-out',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: 3
                    }
                  }}
                >
                  {/* Supporting Image */}
                  {hasImage && !isBroken && (
                    <CardMedia
                      component="img"
                      height="180"
                      image={imageUrl}
                      alt={`${input.name} diagram`}
                      sx={{
                        objectFit: 'cover',
                        borderBottom: '1px solid #e0e0e0'
                      }}
                      onError={(e) => {
                        console.warn('⚠️ Image failed to load:', imageUrl, 'for input', input._id);
                        setBrokenImageIds(prev => {
                          const clone = new Set(prev);
                          clone.add(input._id);
                          return clone;
                        });
                      }}
                    />
                  )}

                  <CardContent sx={{ flexGrow: 1 }}>
                    {/* Input Header */}
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <Avatar 
                        sx={{ 
                          bgcolor: `${getInputTypeColor(input.inputType)}.light`, 
                          mr: 1,
                          width: 32,
                          height: 32
                        }}
                      >
                        {getInputTypeIcon(input.inputType)}
                      </Avatar>
                      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                        <Typography variant="h6" component="div" noWrap title={input.name}>
                          {input.name}
                        </Typography>
                        <Chip 
                          label={input.inputType || 'number'}
                          size="small"
                          color={getInputTypeColor(input.inputType)}
                          variant="outlined"
                        />
                      </Box>
                    </Box>

                    {/* Input Details */}
                    <Typography variant="body2" color="text.secondary" paragraph>
                      {input.description}
                    </Typography>

                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                      <Chip
                        label={`Unit: ${input.unit}`}
                        size="small"
                        variant="outlined"
                      />
                      {input.required && (
                        <Chip
                          label="Required"
                          size="small"
                          color="error"
                          variant="outlined"
                        />
                      )}
                      {hasImage && !isBroken && (
                        <Chip
                          icon={<ImageIcon />}
                          label="Has Image"
                          size="small"
                          color="info"
                          variant="outlined"
                        />
                      )}
                      {hasImage && isBroken && (
                        <Chip
                          icon={<ImageIcon />}
                          label="Image Unavailable"
                          size="small"
                          color="warning"
                          variant="outlined"
                        />
                      )}
                    </Box>

                    {/* Value Constraints */}
                    {(input.minValue !== null || input.maxValue !== null) && (
                      <Box sx={{ mt: 2 }}>
                        <Typography variant="caption" color="text.secondary">
                          Range: {input.minValue ?? 'No min'} - {input.maxValue ?? 'No max'}
                        </Typography>
                      </Box>
                    )}

                    {/* Default Value */}
                    {input.defaultValue !== null && input.defaultValue !== undefined && (
                      <Box sx={{ mt: 1 }}>
                        <Typography variant="caption" color="text.secondary">
                          Default: {String(input.defaultValue)}
                        </Typography>
                      </Box>
                    )}
                  </CardContent>

                  <Divider />

                  <CardActions sx={{ justifyContent: 'space-between', px: 2 }}>
                    <Typography variant="caption" color="text.secondary">
                      Order: {input.order ?? (index + 1)}
                    </Typography>
                    <Box>
                      <Tooltip title="View / Edit Input">
                        <IconButton
                          onClick={() => handleEditInput(input)}
                          size="small"
                          color="primary"
                          disabled={loading}
                        >
                          <RemoveRedEye />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete Input">
                        <IconButton
                          onClick={() => handleDeleteInput(input)}
                          size="small"
                          color="error"
                          disabled={loading}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </CardActions>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {/* Create/Edit Input Dialog */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: { minHeight: '650px' }
        }}
      >
        <DialogTitle>
          {editingInput ? 'Edit Input Measurement' : 'Create New Input Measurement'}
        </DialogTitle>

        <DialogContent dividers sx={{ p: 3 }}>
          <Grid container spacing={4}>
            {/* Left Side - Form */}
            <Grid item xs={12} md={7}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                <TextField
                  label="Input Name"
                  value={formData.name}
                  onChange={handleInputChange('name')}
                  required
                  fullWidth
                  placeholder="e.g., Height, Weight, Arm Length"
                  disabled={saving}
                />

                <TextField
                  label="Description"
                  value={formData.description}
                  onChange={handleInputChange('description')}
                  required
                  fullWidth
                  multiline
                  rows={3}
                  placeholder="Describe this measurement and how to take it"
                  disabled={saving}
                />

                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth required>
                      <InputLabel>Input Type</InputLabel>
                      <Select
                        value={formData.inputType}
                        onChange={handleInputChange('inputType')}
                        label="Input Type"
                        disabled={saving}
                      >
                        {inputTypes.map((type) => (
                          <MenuItem key={type.value} value={type.value}>
                            {type.label}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Unit"
                      value={formData.unit}
                      onChange={handleInputChange('unit')}
                      required
                      fullWidth
                      placeholder="cm, kg, inches, etc."
                      disabled={saving}
                    />
                  </Grid>
                </Grid>

                {formData.inputType === 'number' && (
                  <Box>
                    <Typography variant="subtitle2" gutterBottom sx={{ mb: 1 }}>
                      Value Constraints
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          label="Min Value"
                          type="number"
                          value={formData.minValue}
                          onChange={handleInputChange('minValue')}
                          fullWidth
                          disabled={saving}
                          placeholder="Optional"
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          label="Max Value"
                          type="number"
                          value={formData.maxValue}
                          onChange={handleInputChange('maxValue')}
                          fullWidth
                          disabled={saving}
                          placeholder="Optional"
                        />
                      </Grid>
                      <Grid item xs={12}>
                        <TextField
                          label="Default Value"
                          type="number"
                          value={formData.defaultValue}
                          onChange={handleInputChange('defaultValue')}
                          fullWidth
                          disabled={saving}
                          placeholder="Optional"
                        />
                      </Grid>
                    </Grid>
                  </Box>
                )}

                {formData.inputType !== 'number' && (
                  <TextField
                    label="Default Value"
                    value={formData.defaultValue}
                    onChange={handleInputChange('defaultValue')}
                    fullWidth
                    disabled={saving}
                  />
                )}

                <Box>
                  <Typography variant="subtitle2" gutterBottom sx={{ mb: 1 }}>
                    Additional Settings
                  </Typography>
                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} sm={6}>
                      <TextField
                        label="Display Order"
                        type="number"
                        value={formData.order}
                        onChange={handleInputChange('order')}
                        fullWidth
                        disabled={saving}
                        helperText="Order in which this input appears"
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          height: '100%',
                          pl: 1
                        }}
                      >
                        <FormControlLabel
                          control={
                            <Switch
                              checked={formData.required}
                              onChange={handleInputChange('required')}
                              disabled={saving}
                              color="primary"
                            />
                          }
                          label="Required Field"
                          sx={{ m: 0 }}
                        />
                      </Box>
                    </Grid>
                  </Grid>
                </Box>
              </Box>
            </Grid>

            {/* Right Side - Image Upload */}
            <Grid item xs={12} md={5}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, height: '100%' }}>
                <Box>
                  <Typography variant="h6" gutterBottom sx={{ mb: 1 }}>
                    Supporting Image
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Upload an image that helps users understand how to take this measurement.
                    This could be a diagram, illustration, or reference photo.
                  </Typography>
                </Box>

                {/* Image Preview */}
                {imagePreview && (
                  <Paper
                    elevation={0}
                    sx={{
                      p: 2,
                      textAlign: 'center',
                      position: 'relative',
                      border: '2px solid',
                      borderColor: 'divider',
                      borderRadius: 2,
                      bgcolor: 'background.default'
                    }}
                  >
                    {selectedImage && (
                      <IconButton
                        onClick={handleRemoveImage}
                        sx={{
                          position: 'absolute',
                          top: 8,
                          right: 8,
                          bgcolor: 'error.main',
                          color: 'white',
                          '&:hover': {
                            bgcolor: 'error.dark',
                          },
                          zIndex: 1,
                          boxShadow: 2
                        }}
                        size="small"
                        disabled={saving}
                      >
                        <CloseIcon fontSize="small" />
                      </IconButton>
                    )}
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        minHeight: '200px',
                        maxHeight: '300px'
                      }}
                    >
                      <img
                        src={imagePreview}
                        alt="Preview"
                        style={{
                          maxWidth: '100%',
                          maxHeight: '280px',
                          objectFit: 'contain',
                          borderRadius: '8px'
                        }}
                        onError={() => {
                          console.warn('⚠️ Preview image failed to load. Hiding preview.');
                          setImagePreview(null);
                        }}
                      />
                    </Box>
                    {selectedImage && (
                      <Chip
                        label="New image selected"
                        color="primary"
                        size="small"
                        sx={{ mt: 1 }}
                      />
                    )}
                  </Paper>
                )}

                {/* Image Upload Button */}
                <Box>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    style={{ display: 'none' }}
                    id="image-upload"
                    disabled={saving}
                  />
                  <label htmlFor="image-upload">
                    <Button
                      variant="outlined"
                      component="span"
                      startIcon={<PhotoCamera />}
                      fullWidth
                      disabled={saving}
                      sx={{
                        borderStyle: 'dashed',
                        borderWidth: 2,
                        py: 1.5,
                        fontSize: '0.95rem',
                        '&:hover': {
                          borderStyle: 'dashed',
                          borderWidth: 2,
                          bgcolor: 'action.hover'
                        }
                      }}
                    >
                      {imagePreview ? 'Change Image' : 'Upload Image'}
                    </Button>
                  </label>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    display="block"
                    textAlign="center"
                    sx={{ mt: 1 }}
                  >
                    Supported: JPG, PNG, GIF • Max 5MB
                  </Typography>
                </Box>

                {/* Drag and Drop Hint */}
                {!imagePreview && (
                  <Paper
                    elevation={0}
                    sx={{
                      border: '2px dashed',
                      borderColor: 'divider',
                      borderRadius: 2,
                      p: 4,
                      textAlign: 'center',
                      bgcolor: 'action.hover',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      minHeight: '200px'
                    }}
                  >
                    <ImageIcon sx={{ fontSize: 56, color: 'text.disabled', mb: 2 }} />
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      No image selected
                    </Typography>
                    <Typography variant="caption" color="text.disabled">
                      Click "Upload Image" to add a supporting image
                    </Typography>
                  </Paper>
                )}
              </Box>
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions sx={{ p: 2.5, gap: 1, bgcolor: 'background.default' }}>
          <Button
            onClick={() => setOpenDialog(false)}
            disabled={saving}
            startIcon={<CancelIcon />}
            size="large"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            variant="contained"
            disabled={saving}
            startIcon={saving ? <CircularProgress size={20} /> : <SaveIcon />}
            size="large"
          >
            {saving ? 'Saving...' : (editingInput ? 'Update Input' : 'Create Input')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialog} onClose={() => setDeleteDialog(false)}>
        <DialogTitle>Delete Input Measurement</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete the input "{deletingInput?.name}"?
            This action cannot be undone and may affect any outputs that reference this input.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog(false)}>
            Cancel
          </Button>
          <Button
            onClick={confirmDelete}
            color="error"
            variant="contained"
            disabled={loading}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default InputsManagement;