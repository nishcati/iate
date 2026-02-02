// src/components/device/InputDialog.jsx
import React, { useState, useEffect, useRef } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Switch,
  Grid,
  Typography,
  Box,
  Alert,
  Chip,
  CircularProgress
} from '@mui/material';
import {
  Save as SaveIcon,
  Cancel as CancelIcon,
  Add as AddIcon
} from '@mui/icons-material';
import DeviceService from '../../services/device.service';
import CanvasEditor from '../canvas/CanvasEditor';

const InputDialog = ({ open, onClose, deviceId, input = null, onSaved }) => {
  const canvasRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasCanvasChanges, setHasCanvasChanges] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    unit: '',
    inputType: 'number',
    required: true,
    minValue: '',
    maxValue: '',
    defaultValue: '',
    dropdownOptions: [],
    order: 0
  });

  // Dropdown options state
  const [newOption, setNewOption] = useState('');

  // Initialize form data when input changes
  useEffect(() => {
    if (input) {
      setFormData({
        name: input.name || '',
        description: input.description || '',
        unit: input.unit || '',
        inputType: input.inputType || 'number',
        required: input.required !== undefined ? input.required : true,
        minValue: input.minValue || '',
        maxValue: input.maxValue || '',
        defaultValue: input.defaultValue || '',
        dropdownOptions: input.dropdownOptions || [],
        order: input.order || 0
      });
      
      // Load existing image if present
      if (input.supportingImage && canvasRef.current) {
        const imageUrl = `${process.env.REACT_APP_API_URL || 'https://iate.ncahtnish.in'}${input.supportingImage}`;
        canvasRef.current.loadImage(imageUrl);
      }
    } else {
      // Reset form for new input
      setFormData({
        name: '',
        description: '',
        unit: '',
        inputType: 'number',
        required: true,
        minValue: '',
        maxValue: '',
        defaultValue: '',
        dropdownOptions: [],
        order: 0
      });
      
      // Clear canvas for new input
      if (canvasRef.current) {
        canvasRef.current.clearCanvas();
      }
    }
    setError(null);
    setHasCanvasChanges(false);
  }, [input, open]);

  const handleInputChange = (field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleAddDropdownOption = () => {
    if (newOption.trim() && !formData.dropdownOptions.includes(newOption.trim())) {
      setFormData(prev => ({
        ...prev,
        dropdownOptions: [...prev.dropdownOptions, newOption.trim()]
      }));
      setNewOption('');
    }
  };

  const handleRemoveDropdownOption = (optionToRemove) => {
    setFormData(prev => ({
      ...prev,
      dropdownOptions: prev.dropdownOptions.filter(option => option !== optionToRemove)
    }));
  };

  const handleCanvasSave = (imageData) => {
    setHasCanvasChanges(true);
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

    if (formData.inputType === 'dropdown' && formData.dropdownOptions.length === 0) {
      errors.push('At least one dropdown option is required');
    }

    if (formData.minValue !== '' && formData.maxValue !== '') {
      const min = parseFloat(formData.minValue);
      const max = parseFloat(formData.maxValue);
      if (!isNaN(min) && !isNaN(max) && min >= max) {
        errors.push('Minimum value must be less than maximum value');
      }
    }

    return errors;
  };

  const handleSave = async () => {
    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      setError(validationErrors.join(', '));
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Prepare input data
      const inputData = {
        ...formData,
        minValue: formData.minValue !== '' ? parseFloat(formData.minValue) : null,
        maxValue: formData.maxValue !== '' ? parseFloat(formData.maxValue) : null,
        defaultValue: formData.defaultValue !== '' ? formData.defaultValue : null
      };

      let savedInput;

      if (input) {
        // Update existing input
        savedInput = await DeviceService.updateInput(deviceId, input._id, inputData);
      } else {
        // Create new input
        savedInput = await DeviceService.addInputs(deviceId, inputData);
      }

      // Upload canvas image if there are changes
      if (hasCanvasChanges && canvasRef.current) {
        try {
          const imageData = canvasRef.current.getCanvasImage();
          
          // Convert base64 to blob
          const response = await fetch(imageData);
          const blob = await response.blob();
          
          // Create file from blob
          const file = new File([blob], `input_${formData.name}_diagram.png`, { type: 'image/png' });
          
          const inputId = input ? input._id : savedInput.data._id || savedInput.data[0]._id;
          await DeviceService.uploadInputImage(deviceId, inputId, file);
        } catch (imageError) {
          console.error('Error uploading image:', imageError);
          // Don't fail the entire save operation for image upload errors
        }
      }

      onSaved && onSaved();
      onClose();
    } catch (err) {
      console.error('Error saving input:', err);
      setError(err.message || 'Failed to save input');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      onClose();
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: { height: '90vh' }
      }}
    >
      <DialogTitle>
        {input ? 'Edit Input Measurement' : 'Create New Input Measurement'}
      </DialogTitle>

      <DialogContent dividers sx={{ p: 0, height: '100%' }}>
        <Grid container sx={{ height: '100%' }}>
          {/* Left Side - Form */}
          <Grid item xs={12} md={6} sx={{ p: 3, borderRight: { md: '1px solid #e0e0e0' } }}>
            <Typography variant="h6" gutterBottom>
              Input Details
            </Typography>

            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {/* Basic Information */}
              <TextField
                label="Input Name"
                value={formData.name}
                onChange={handleInputChange('name')}
                required
                fullWidth
                placeholder="e.g., Height, Weight, Age"
                disabled={loading}
              />

              <TextField
                label="Description"
                value={formData.description}
                onChange={handleInputChange('description')}
                required
                fullWidth
                multiline
                rows={2}
                placeholder="Describe what this measurement represents"
                disabled={loading}
              />

              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <TextField
                    label="Unit"
                    value={formData.unit}
                    onChange={handleInputChange('unit')}
                    required
                    fullWidth
                    placeholder="e.g., cm, kg, years"
                    disabled={loading}
                  />
                </Grid>
                <Grid item xs={6}>
                  <FormControl fullWidth>
                    <InputLabel>Input Type</InputLabel>
                    <Select
                      value={formData.inputType}
                      onChange={handleInputChange('inputType')}
                      label="Input Type"
                      disabled={loading}
                    >
                      <MenuItem value="number">Number</MenuItem>
                      <MenuItem value="text">Text</MenuItem>
                      <MenuItem value="boolean">Boolean</MenuItem>
                      <MenuItem value="dropdown">Dropdown</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>

              {/* Number-specific fields */}
              {formData.inputType === 'number' && (
                <Grid container spacing={2}>
                  <Grid item xs={4}>
                    <TextField
                      label="Min Value"
                      type="number"
                      value={formData.minValue}
                      onChange={handleInputChange('minValue')}
                      fullWidth
                      disabled={loading}
                    />
                  </Grid>
                  <Grid item xs={4}>
                    <TextField
                      label="Max Value"
                      type="number"
                      value={formData.maxValue}
                      onChange={handleInputChange('maxValue')}
                      fullWidth
                      disabled={loading}
                    />
                  </Grid>
                
                  <Grid item xs={4}>
                    <TextField
                      label="Default Value"
                      type="number"
                      value={formData.defaultValue}
                      onChange={handleInputChange('defaultValue')}
                      fullWidth
                      disabled={loading}
                    />
                  </Grid>
                </Grid>
              )}

              {/* Dropdown-specific fields */}
              {formData.inputType === 'dropdown' && (
                <Box>
                  <Typography variant="subtitle2" gutterBottom>
                    Dropdown Options
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                    <TextField
                      label="Add Option"
                      value={newOption}
                      onChange={(e) => setNewOption(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          handleAddDropdownOption();
                        }
                      }}
                      size="small"
                      disabled={loading}
                    />
                    <Button
                      variant="outlined"
                      onClick={handleAddDropdownOption}
                      disabled={!newOption.trim() || loading}
                      startIcon={<AddIcon />}
                    >
                      Add
                    </Button>
                  </Box>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {formData.dropdownOptions.map((option, index) => (
                      <Chip
                        key={index}
                        label={option}
                        onDelete={() => handleRemoveDropdownOption(option)}
                        disabled={loading}
                      />
                    ))}
                  </Box>
                </Box>
              )}

              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <TextField
                    label="Display Order"
                    type="number"
                    value={formData.order}
                    onChange={handleInputChange('order')}
                    fullWidth
                    disabled={loading}
                  />
                </Grid>
                <Grid item xs={6} sx={{ display: 'flex', alignItems: 'center' }}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.required}
                        onChange={handleInputChange('required')}
                        disabled={loading}
                      />
                    }
                    label="Required Field"
                  />
                </Grid>
              </Grid>
            </Box>
          </Grid>

          {/* Right Side - Canvas */}
          <Grid item xs={12} md={6} sx={{ p: 3, display: 'flex', flexDirection: 'column' }}>
            <Typography variant="h6" gutterBottom>
              Supporting Diagram
            </Typography>
            
            <Box sx={{ flexGrow: 1 }}>
              <CanvasEditor
                ref={canvasRef}
                width={500}
                height={350}
                onSave={handleCanvasSave}
                disabled={loading}
              />
            </Box>
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions sx={{ p: 2 }}>
        <Button
          onClick={handleClose}
          disabled={loading}
          startIcon={<CancelIcon />}
        >
          Cancel
        </Button>
        <Button
          onClick={handleSave}
          variant="contained"
          disabled={loading}
          startIcon={loading ? <CircularProgress size={20} /> : <SaveIcon />}
        >
          {loading ? 'Saving...' : (input ? 'Update Input' : 'Create Input')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default InputDialog;