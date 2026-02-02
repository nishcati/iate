import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  Typography,
  IconButton,
  Paper,
  Grid,
  Alert,
  AlertTitle,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  CircularProgress
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  ArrowUpward as ArrowUpIcon,
  ArrowDownward as ArrowDownIcon
} from '@mui/icons-material';
import ProjectService from '../../services/device.service';

const MeasurementForm = ({ 
  deviceId, 
  type = 'input', // 'input' or 'output'
  existingMeasurements = [],
  onSaveSuccess,
  onCancel 
}) => {
  const [measurements, setMeasurements] = useState(existingMeasurements);
  const [editIndex, setEditIndex] = useState(-1);
  const [isAdd, setIsAdd] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  
  // Form state for current measurement
  const [currentMeasurement, setCurrentMeasurement] = useState({
    name: '',
    description: '',
    unit: '',
    type: 'number',
    required: true,
    minValue: '',
    maxValue: '',
    defaultValue: '',
    order: 0
  });
  
  // Form errors
  const [formErrors, setFormErrors] = useState({
    name: '',
    description: '',
    unit: ''
  });
  
  // Set existing measurements when they change
  useEffect(() => {
    setMeasurements(existingMeasurements);
  }, [existingMeasurements]);
  
  // Measurement type options
  const measurementTypes = [
    { value: 'number', label: 'Number' },
    { value: 'text', label: 'Text' },
    { value: 'select', label: 'Select/Dropdown' },
    { value: 'boolean', label: 'Yes/No (Boolean)' }
  ];
  
  // Common measurement units
  const units = [
    { value: 'cm', label: 'Centimeters (cm)' },
    { value: 'mm', label: 'Millimeters (mm)' },
    { value: 'in', label: 'Inches (in)' },
    { value: 'm', label: 'Meters (m)' },
    { value: 'kg', label: 'Kilograms (kg)' },
    { value: 'g', label: 'Grams (g)' },
    { value: 'lb', label: 'Pounds (lb)' },
    { value: 'deg', label: 'Degrees (°)' },
    { value: 'rad', label: 'Radians (rad)' },
    { value: '%', label: 'Percentage (%)' },
    { value: '', label: 'No unit' }
  ];
  
  // Handle form input changes
  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;
    setCurrentMeasurement(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear error when field is changed
    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };
  
  // Start adding a new measurement
  const handleAddClick = () => {
    setCurrentMeasurement({
      name: '',
      description: '',
      unit: '',
      type: 'number',
      required: true,
      minValue: '',
      maxValue: '',
      defaultValue: '',
      order: measurements.length
    });
    setFormErrors({});
    setIsAdd(true);
    setEditIndex(-1);
  };
  
  // Start editing an existing measurement
  const handleEditClick = (index) => {
    setCurrentMeasurement({
      ...measurements[index],
      minValue: measurements[index].minValue ?? '',
      maxValue: measurements[index].maxValue ?? '',
      defaultValue: measurements[index].defaultValue ?? ''
    });
    setFormErrors({});
    setIsAdd(false);
    setEditIndex(index);
  };
  
  // Cancel current edit or add operation
  const handleCancel = () => {
    setIsAdd(false);
    setEditIndex(-1);
    setFormErrors({});
  };
  
  // Delete a measurement
  const handleDeleteClick = (index) => {
    if (window.confirm(`Are you sure you want to delete this ${type} measurement?`)) {
      const updatedMeasurements = [...measurements];
      updatedMeasurements.splice(index, 1);
      
      // Update order values
      const reorderedMeasurements = updatedMeasurements.map((item, idx) => ({
        ...item,
        order: idx
      }));
      
      setMeasurements(reorderedMeasurements);
    }
  };
  
  // Validate the current measurement form
  const validateForm = () => {
    const errors = {};
    let isValid = true;
    
    if (!currentMeasurement.name.trim()) {
      errors.name = 'Name is required';
      isValid = false;
    }
    
    if (!currentMeasurement.description.trim()) {
      errors.description = 'Description is required';
      isValid = false;
    }
    
    if (currentMeasurement.type === 'number' && !currentMeasurement.unit.trim()) {
      errors.unit = 'Unit is required for number type';
      isValid = false;
    }
    
    if (
      currentMeasurement.minValue !== '' && 
      currentMeasurement.maxValue !== '' && 
      parseFloat(currentMeasurement.minValue) >= parseFloat(currentMeasurement.maxValue)
    ) {
      errors.minValue = 'Min value must be less than max value';
      isValid = false;
    }
    
    setFormErrors(errors);
    return isValid;
  };
  
  // Save the current measurement (add or update)
  const handleSaveMeasurement = () => {
    if (!validateForm()) {
      return;
    }
    
    const formattedMeasurement = {
      ...currentMeasurement,
      minValue: currentMeasurement.minValue === '' ? null : parseFloat(currentMeasurement.minValue),
      maxValue: currentMeasurement.maxValue === '' ? null : parseFloat(currentMeasurement.maxValue),
      defaultValue: currentMeasurement.defaultValue === '' ? null : 
                  currentMeasurement.type === 'number' ? 
                  parseFloat(currentMeasurement.defaultValue) : currentMeasurement.defaultValue
    };
    
    if (isAdd) {
      // Add new measurement
      setMeasurements([...measurements, formattedMeasurement]);
    } else {
      // Update existing measurement
      const updatedMeasurements = [...measurements];
      updatedMeasurements[editIndex] = formattedMeasurement;
      setMeasurements(updatedMeasurements);
    }
    
    // Reset form state
    setIsAdd(false);
    setEditIndex(-1);
    setFormErrors({});
    setSuccess(`${isAdd ? 'Added' : 'Updated'} ${type} measurement successfully`);
  };
  
  // Move measurement up in the order
  const handleMoveUp = (index) => {
    if (index <= 0) return;
    
    const updatedMeasurements = [...measurements];
    const temp = updatedMeasurements[index];
    updatedMeasurements[index] = updatedMeasurements[index - 1];
    updatedMeasurements[index - 1] = temp;
    
    // Update order properties
    updatedMeasurements.forEach((item, idx) => {
      item.order = idx;
    });
    
    setMeasurements(updatedMeasurements);
  };
  
  // Move measurement down in the order
  const handleMoveDown = (index) => {
    if (index >= measurements.length - 1) return;
    
    const updatedMeasurements = [...measurements];
    const temp = updatedMeasurements[index];
    updatedMeasurements[index] = updatedMeasurements[index + 1];
    updatedMeasurements[index + 1] = temp;
    
    // Update order properties
    updatedMeasurements.forEach((item, idx) => {
      item.order = idx;
    });
    
    setMeasurements(updatedMeasurements);
  };
  
  // Save all measurements to the server
  const handleSaveAll = async () => {
    try {
      setIsLoading(true);
      setError(null);
      setSuccess(null);
      
      // Format measurements for API
      const formattedMeasurements = measurements.map((measurement, index) => ({
        ...measurement,
        order: index
      }));
      
      let response;
      if (type === 'input') {
        response = await ProjectService.defineInputMeasurements(deviceId, { measurements: formattedMeasurements });
      } else {
        response = await ProjectService.defineOutputMeasurements(deviceId, { measurements: formattedMeasurements });
      }
      
      setSuccess(`${type === 'input' ? 'Input' : 'Output'} measurements saved successfully!`);
      
      // Call the success callback
      if (onSaveSuccess) {
        onSaveSuccess(formattedMeasurements);
      }
    } catch (err) {
      console.error(`Error saving ${type} measurements:`, err);
      setError(err.response?.data?.message || `Failed to save ${type} measurements`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Error and success alerts */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          <AlertTitle>Error</AlertTitle>
          {error}
        </Alert>
      )}
      
      {success && (
        <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccess(null)}>
          <AlertTitle>Success</AlertTitle>
          {success}
        </Alert>
      )}
      
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5">
          {type === 'input' ? 'Input Measurements' : 'Output Measurements'}
        </Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={handleAddClick}
          disabled={isAdd || editIndex !== -1}
        >
          Add Measurement
        </Button>
      </Box>
      
      {/* Description */}
      <Typography variant="body1" paragraph>
        {type === 'input' 
          ? 'Define the input measurements that will be collected from users. These will be the values used in formulas.' 
          : 'Define the output measurements that will be calculated from input values using formulas.'}
      </Typography>
      
      {/* Current measurement form (add/edit) */}
      {(isAdd || editIndex !== -1) && (
        <Paper sx={{ p: 3, mb: 3, border: '1px dashed', borderColor: 'primary.main' }}>
          <Typography variant="h6" gutterBottom>
            {isAdd ? 'Add New Measurement' : 'Edit Measurement'}
          </Typography>
          <Grid container spacing={3}>
            {/* Measurement Name */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Measurement Name"
                name="name"
                value={currentMeasurement.name}
                onChange={handleChange}
                required
                error={!!formErrors.name}
                helperText={formErrors.name || "Name used to identify this measurement in formulas"}
                placeholder={type === 'input' ? "e.g., seatWidth, height" : "e.g., totalWidth, area"}
              />
            </Grid>
            
            {/* Measurement Type */}
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Measurement Type</InputLabel>
                <Select
                  name="type"
                  value={currentMeasurement.type}
                  onChange={handleChange}
                  label="Measurement Type"
                >
                  {measurementTypes.map((type) => (
                    <MenuItem key={type.value} value={type.value}>
                      {type.label}
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>
                  The data type for this measurement
                </FormHelperText>
              </FormControl>
            </Grid>
            
            {/* Measurement Description */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description"
                name="description"
                value={currentMeasurement.description}
                onChange={handleChange}
                required
                error={!!formErrors.description}
                helperText={formErrors.description}
                placeholder="Describe what this measurement represents and how it should be used"
                multiline
                rows={2}
              />
            </Grid>
            
            {/* Unit */}
            <Grid item xs={12} md={6}>
              <FormControl fullWidth error={!!formErrors.unit} required={currentMeasurement.type === 'number'}>
                <InputLabel>Unit</InputLabel>
                <Select
                  name="unit"
                  value={currentMeasurement.unit}
                  onChange={handleChange}
                  label="Unit"
                  disabled={currentMeasurement.type === 'boolean' || currentMeasurement.type === 'select'}
                >
                  {units.map((unit) => (
                    <MenuItem key={unit.value} value={unit.value}>
                      {unit.label}
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>
                  {formErrors.unit || "Unit of measurement (for numeric values)"}
                </FormHelperText>
              </FormControl>
            </Grid>
            
            {/* Required Field */}
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Required</InputLabel>
                <Select
                  name="required"
                  value={currentMeasurement.required}
                  onChange={handleChange}
                  label="Required"
                >
                  <MenuItem value={true}>Yes</MenuItem>
                  <MenuItem value={false}>No</MenuItem>
                </Select>
                <FormHelperText>
                  Whether this measurement must be provided
                </FormHelperText>
              </FormControl>
            </Grid>
            
            {/* Min and Max values for number type */}
            {currentMeasurement.type === 'number' && (
              <>
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    label="Minimum Value"
                    name="minValue"
                    type="number"
                    value={currentMeasurement.minValue}
                    onChange={handleChange}
                    error={!!formErrors.minValue}
                    helperText={formErrors.minValue || "Minimum allowed value"}
                    InputProps={{
                      endAdornment: currentMeasurement.unit ? (
                        <Typography variant="body2" color="textSecondary">
                          {currentMeasurement.unit}
                        </Typography>
                      ) : null
                    }}
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    label="Maximum Value"
                    name="maxValue"
                    type="number"
                    value={currentMeasurement.maxValue}
                    onChange={handleChange}
                    helperText="Maximum allowed value"
                    InputProps={{
                      endAdornment: currentMeasurement.unit ? (
                        <Typography variant="body2" color="textSecondary">
                          {currentMeasurement.unit}
                        </Typography>
                      ) : null
                    }}
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    label="Default Value"
                    name="defaultValue"
                    type="number"
                    value={currentMeasurement.defaultValue}
                    onChange={handleChange}
                    helperText="Default value when not specified"
                    InputProps={{
                      endAdornment: currentMeasurement.unit ? (
                        <Typography variant="body2" color="textSecondary">
                          {currentMeasurement.unit}
                        </Typography>
                      ) : null
                    }}
                  />
                </Grid>
              </>
            )}
            
            {/* Form Actions */}
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 2 }}>
                <Button
                  variant="outlined"
                  onClick={handleCancel}
                  startIcon={<CancelIcon />}
                >
                  Cancel
                </Button>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={handleSaveMeasurement}
                  startIcon={<SaveIcon />}
                >
                  {isAdd ? 'Add Measurement' : 'Update Measurement'}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </Paper>
      )}
      
      {/* Measurements List */}
      {measurements.length > 0 ? (
        <TableContainer component={Paper} sx={{ mb: 3 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell width="5%">Order</TableCell>
                <TableCell width="20%">Name</TableCell>
                <TableCell width="30%">Description</TableCell>
                <TableCell width="15%">Type</TableCell>
                <TableCell width="10%">Unit</TableCell>
                <TableCell width="10%">Required</TableCell>
                <TableCell width="10%">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {measurements.map((measurement, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <IconButton 
                        size="small" 
                        onClick={() => handleMoveUp(index)}
                        disabled={index === 0}
                      >
                        <ArrowUpIcon fontSize="small" />
                      </IconButton>
                      <IconButton 
                        size="small" 
                        onClick={() => handleMoveDown(index)}
                        disabled={index === measurements.length - 1}
                      >
                        <ArrowDownIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </TableCell>
                  <TableCell>{measurement.name}</TableCell>
                  <TableCell>{measurement.description}</TableCell>
                  <TableCell>
                    {measurementTypes.find(t => t.value === measurement.type)?.label || measurement.type}
                  </TableCell>
                  <TableCell>{measurement.unit}</TableCell>
                  <TableCell>
                    {measurement.required ? 'Yes' : 'No'}
                  </TableCell>
                  <TableCell>
                    <IconButton 
                      color="primary" 
                      onClick={() => handleEditClick(index)}
                      disabled={isAdd || editIndex !== -1}
                      size="small"
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton 
                      color="error" 
                      onClick={() => handleDeleteClick(index)}
                      disabled={isAdd || editIndex !== -1}
                      size="small"
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      ) : (
        <Paper sx={{ p: 3, textAlign: 'center', mb: 3 }}>
          <Typography variant="body1" color="textSecondary">
            No {type === 'input' ? 'input' : 'output'} measurements defined yet. 
            Click the 'Add Measurement' button to get started.
          </Typography>
        </Paper>
      )}
      
      {/* Action Button */}
      {measurements.length > 0 && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
          <Button
            variant="contained"
            color="primary"
            onClick={handleSaveAll}
            disabled={isLoading || isAdd || editIndex !== -1}
            startIcon={isLoading ? <CircularProgress size={24} /> : <SaveIcon />}
          >
            {isLoading 
              ? 'Saving...' 
              : `Save ${type === 'input' ? 'Input' : 'Output'} Measurements`}
          </Button>
        </Box>
      )}
    </Box>
  );
};

export default MeasurementForm;