
import React, { useState, useEffect } from 'react';
import {
  Box, Button, TextField, FormControl, InputLabel, Select, MenuItem,
  Typography, IconButton, Paper, Grid, Alert, AlertTitle, Chip,
  Divider, Stack, CircularProgress, Card, CardContent, CardHeader, CardActions,
  Badge, Tooltip
} from '@mui/material';
import {
  Add as AddIcon, Delete as DeleteIcon, Edit as EditIcon,
  Save as SaveIcon, Cancel as CancelIcon, CheckCircle as CheckCircleIcon,
  PendingActions as PendingIcon, AddCircleOutline as AddMoreIcon
} from '@mui/icons-material';
import DeviceService from '../../services/device.service';

const MeasurementSetForm = ({ deviceId, onSaveSuccess, onCancel }) => {
  // State management
  const [device, setDevice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [editingIndex, setEditingIndex] = useState(-1);
  const [measurementSets, setMeasurementSets] = useState([]);
  const [savedMeasurementSets, setSavedMeasurementSets] = useState([]); // Track saved state
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  
  // Current measurement set being created or edited
  const [currentSet, setCurrentSet] = useState({
    input: {
      name: '',
      description: '',
      unit: '',
      type: 'number',
      required: true,
      minValue: '',
      maxValue: '',
      defaultValue: ''
    },
    output: {
      name: '',
      description: '',
      unit: 'cm',
      type: 'number'
    },
    formula: {
      formula: '',
      description: ''
    }
  });
  
  // Form validation errors
  const [formErrors, setFormErrors] = useState({
    input: {},
    output: {},
    formula: {}
  });
  
  // Unit options
  const unitOptions = [
    { value: 'cm', label: 'Centimeters (cm)' },
    { value: 'mm', label: 'Millimeters (mm)' },
    { value: 'in', label: 'Inches (in)' },
    { value: 'm', label: 'Meters (m)' },
    { value: 'kg', label: 'Kilograms (kg)' },
    { value: 'g', label: 'Grams (g)' },
    { value: 'lb', label: 'Pounds (lb)' },
    { value: 'deg', label: 'Degrees (°)' },
    { value: 'no', label: 'No unit' }
  ];
  
  // Math operators and functions
  const mathOperators = [
    { symbol: '+', description: 'Addition' },
    { symbol: '-', description: 'Subtraction' },
    { symbol: '*', description: 'Multiplication' },
    { symbol: '/', description: 'Division' },
    { symbol: '^', description: 'Exponentiation' },
    { symbol: '(', description: 'Open parenthesis' },
    { symbol: ')', description: 'Close parenthesis' }
  ];
  
  const mathFunctions = [
    { name: 'sqrt', description: 'Square root' },
    { name: 'abs', description: 'Absolute value' },
    { name: 'round', description: 'Round to nearest integer' },
    { name: 'min', description: 'Minimum of values' },
    { name: 'max', description: 'Maximum of values' },
    { name: 'pow', description: 'Power function' }
  ];

  // Helper function: Create measurement sets from device data
  const createMeasurementSetsFromDevice = (deviceData) => {
    const sets = [];
    
    if (deviceData.formulas && deviceData.formulas.length > 0) {
      deviceData.formulas.forEach(formula => {
        const inputMeasurement = deviceData.inputMeasurements?.find(
          m => m.name === formula.inputField
        );
        
        const outputMeasurement = deviceData.outputMeasurements?.find(
          m => m.name === formula.outputField
        );
        
        if (inputMeasurement && outputMeasurement) {
          sets.push({
            input: { ...inputMeasurement },
            output: { ...outputMeasurement },
            formula: {
              formula: formula.formula,
              description: formula.description || ''
            }
          });
        }
      });
    }
    
    return sets;
  };

  // Helper function: Check if a set is saved
  const isSetSaved = (setIndex) => {
    if (setIndex >= savedMeasurementSets.length) return false;
    
    const currentSet = measurementSets[setIndex];
    const savedSet = savedMeasurementSets[setIndex];
    
    if (!currentSet || !savedSet) return false;
    
    return JSON.stringify(currentSet) === JSON.stringify(savedSet);
  };

  // Helper function: Count unsaved changes
  const getUnsavedChangesCount = () => {
    let count = 0;
    
    // Check if we have more sets than saved
    if (measurementSets.length > savedMeasurementSets.length) {
      count += measurementSets.length - savedMeasurementSets.length;
    }
    
    // Check for modified existing sets
    const minLength = Math.min(measurementSets.length, savedMeasurementSets.length);
    for (let i = 0; i < minLength; i++) {
      if (!isSetSaved(i)) {
        count++;
      }
    }
    
    return count;
  };

  // Update unsaved changes tracking
  useEffect(() => {
    const unsavedCount = getUnsavedChangesCount();
    setHasUnsavedChanges(unsavedCount > 0);
  }, [measurementSets, savedMeasurementSets]);

  // Helper function: Validate a single measurement set
  const validateMeasurementSet = (set, index) => {
    const errors = [];
    
    if (!set.input.name?.trim()) {
      errors.push(`Set ${index + 1}: Input name is required`);
    }
    if (!set.input.description?.trim()) {
      errors.push(`Set ${index + 1}: Input description is required`);
    }
    if (set.input.type === 'number' && !set.input.unit?.trim()) {
      errors.push(`Set ${index + 1}: Input unit is required for number type`);
    }
    
    if (!set.output.name?.trim()) {
      errors.push(`Set ${index + 1}: Output name is required`);
    }
    if (!set.output.description?.trim()) {
      errors.push(`Set ${index + 1}: Output description is required`);
    }
    if (set.output.type === 'number' && !set.output.unit?.trim()) {
      errors.push(`Set ${index + 1}: Output unit is required for number type`);
    }
    
    if (!set.formula.formula?.trim()) {
      errors.push(`Set ${index + 1}: Formula is required`);
    }
    
    if (set.input.name?.trim() && set.output.name?.trim() && 
        set.input.name.trim() === set.output.name.trim()) {
      errors.push(`Set ${index + 1}: Input and output names must be different`);
    }
    
    return errors;
  };

  // Helper function: Validate all measurement sets
  const validateAllMeasurementSets = (sets) => {
    const errors = [];
    const inputNames = new Set();
    const outputNames = new Set();
    
    sets.forEach((set, index) => {
      const setErrors = validateMeasurementSet(set, index);
      errors.push(...setErrors);
      
      const inputName = set.input.name?.trim();
      if (inputName) {
        if (inputNames.has(inputName)) {
          errors.push(`Duplicate input name "${inputName}" found in multiple sets`);
        } else {
          inputNames.add(inputName);
        }
      }
      
      const outputName = set.output.name?.trim();
      if (outputName) {
        if (outputNames.has(outputName)) {
          errors.push(`Duplicate output name "${outputName}" found in multiple sets`);
        } else {
          outputNames.add(outputName);
        }
      }
    });
    
    return errors;
  };

  // Helper component: Error display
  const ErrorDisplay = ({ error, onClose }) => {
    if (!error) return null;
    
    const isMultiLineError = error.includes('\n');
    
    return (
      <Alert severity="error" sx={{ mb: 3 }} onClose={onClose}>
        <AlertTitle>Error</AlertTitle>
        {isMultiLineError ? (
          <Box component="ul" sx={{ margin: 0, paddingLeft: 2 }}>
            {error.split('\n').map((line, index) => (
              <li key={index}>{line}</li>
            ))}
          </Box>
        ) : (
          error
        )}
      </Alert>
    );
  };

  // Helper component: Save status indicator
  const SaveStatusIndicator = ({ index, isSaved }) => {
    if (isSaved) {
      return (
        <Tooltip title="Saved to database">
          <CheckCircleIcon color="success" fontSize="small" />
        </Tooltip>
      );
    } else {
      return (
        <Tooltip title="Has unsaved changes">
          <PendingIcon color="warning" fontSize="small" />
        </Tooltip>
      );
    }
  };

  // Load device data on component mount
  useEffect(() => {
    const loadDevice = async () => {
      try {
        setLoading(true);
        const response = await DeviceService.getDeviceById(deviceId);
        setDevice(response.data);
        
        if (response.data) {
          const existingSets = createMeasurementSetsFromDevice(response.data);
          setMeasurementSets(existingSets);
          setSavedMeasurementSets([...existingSets]); // Initialize saved state
        }
        
        setLoading(false);
      } catch (err) {
        console.error('Error loading device:', err);
        setError('Failed to load device data. Please try again later.');
        setLoading(false);
      }
    };
    
    loadDevice();
  }, [deviceId]);

  // Handle form changes
  const handleInputChange = (e) => {
    const { name, value, checked } = e.target;
    const actualValue = e.target.type === 'checkbox' ? checked : value;
    
    setCurrentSet(prev => ({
      ...prev,
      input: {
        ...prev.input,
        [name]: actualValue
      }
    }));
    
    if (formErrors.input[name]) {
      setFormErrors(prev => ({
        ...prev,
        input: {
          ...prev.input,
          [name]: ''
        }
      }));
    }
  };
  
  const handleOutputChange = (e) => {
    const { name, value } = e.target;
    
    setCurrentSet(prev => ({
      ...prev,
      output: {
        ...prev.output,
        [name]: value
      }
    }));
    
    if (formErrors.output[name]) {
      setFormErrors(prev => ({
        ...prev,
        output: {
          ...prev.output,
          [name]: ''
        }
      }));
    }
  };
  
  const handleFormulaChange = (e) => {
    const { name, value } = e.target;
    
    setCurrentSet(prev => ({
      ...prev,
      formula: {
        ...prev.formula,
        [name]: value
      }
    }));
    
    if (formErrors.formula[name]) {
      setFormErrors(prev => ({
        ...prev,
        formula: {
          ...prev.formula,
          [name]: ''
        }
      }));
    }
  };

  // Insert measurement name into formula
  const handleInsertIntoFormula = (text) => {
    setCurrentSet(prev => ({
      ...prev,
      formula: {
        ...prev.formula,
        formula: prev.formula.formula + text
      }
    }));
  };

  // Add a new measurement set
  const handleAddSet = () => {
    setIsAdding(true);
    setEditingIndex(-1);
    setCurrentSet({
      input: {
        name: '',
        description: '',
        unit: '',
        type: 'number',
        required: true,
        minValue: '',
        maxValue: '',
        defaultValue: ''
      },
      output: {
        name: '',
        description: '',
        unit: '',
        type: 'number'
      },
      formula: {
        formula: '',
        description: ''
      }
    });
    setFormErrors({
      input: {},
      output: {},
      formula: {}
    });
  };

  // Edit an existing measurement set
  const handleEditSet = (index) => {
    setIsAdding(false);
    setEditingIndex(index);
    setCurrentSet({ ...measurementSets[index] });
    setFormErrors({
      input: {},
      output: {},
      formula: {}
    });
  };

  // Delete a measurement set
  const handleDeleteSet = (index) => {
    if (window.confirm('Are you sure you want to delete this measurement set?')) {
      const updatedSets = [...measurementSets];
      updatedSets.splice(index, 1);
      setMeasurementSets(updatedSets);
    }
  };

  // Cancel current add/edit operation
  const handleCancelEdit = () => {
    setIsAdding(false);
    setEditingIndex(-1);
    setFormErrors({
      input: {},
      output: {},
      formula: {}
    });
  };

  // Validate the current measurement set
  const validateCurrentSet = () => {
    const errors = {
      input: {},
      output: {},
      formula: {}
    };
    let isValid = true;
    
    console.log('=== VALIDATION DEBUG ===');
    console.log('Current Set:', currentSet);
    
    // Input validations with detailed logging
    console.log('Input name:', `"${currentSet.input.name}"`);
    console.log('Input name trimmed:', `"${currentSet.input.name?.trim()}"`);
    if (!currentSet.input.name?.trim()) {
      errors.input.name = 'Input name is required';
      isValid = false;
      console.log(' Input name validation failed');
    } else {
      console.log(' Input name validation passed');
    }
    
    console.log('Input description:', `"${currentSet.input.description}"`);
    console.log('Input description trimmed:', `"${currentSet.input.description?.trim()}"`);
    if (!currentSet.input.description?.trim()) {
      errors.input.description = 'Description is required';
      isValid = false;
      console.log(' Input description validation failed');
    } else {
      console.log(' Input description validation passed');
    }
    
    console.log('Input type:', currentSet.input.type);
    console.log('Input unit:', `"${currentSet.input.unit}"`);
    console.log('Input unit trimmed:', `"${currentSet.input.unit?.trim()}"`);
    if (currentSet.input.type === 'number' && !currentSet.input.unit?.trim()) {
      errors.input.unit = 'Unit is required for number type';
      isValid = false;
      console.log(' Input unit validation failed');
    } else {
      console.log(' Input unit validation passed');
    }
    
    // Output validations with detailed logging
    console.log('Output name:', `"${currentSet.output.name}"`);
    console.log('Output name trimmed:', `"${currentSet.output.name?.trim()}"`);
    if (!currentSet.output.name?.trim()) {
      errors.output.name = 'Output name is required';
      isValid = false;
      console.log(' Output name validation failed');
    } else {
      console.log(' Output name validation passed');
    }
    
    console.log('Output description:', `"${currentSet.output.description}"`);
    console.log('Output description trimmed:', `"${currentSet.output.description?.trim()}"`);
    if (!currentSet.output.description?.trim()) {
      errors.output.description = 'Description is required';
      isValid = false;
      console.log(' Output description validation failed');
    } else {
      console.log(' Output description validation passed');
    }
    
    console.log('Output type:', currentSet.output.type);
    console.log('Output unit:', `"${currentSet.output.unit}"`);
    console.log('Output unit trimmed:', `"${currentSet.output.unit?.trim()}"`);
    if (currentSet.output.type === 'number' && !currentSet.output.unit?.trim()) {
      errors.output.unit = 'Unit is required for number type';
      isValid = false;
      console.log(' Output unit validation failed');
    } else {
      console.log(' Output unit validation passed');
    }
    
    // Formula validations with detailed logging
    console.log('Formula:', `"${currentSet.formula.formula}"`);
    console.log('Formula trimmed:', `"${currentSet.formula.formula?.trim()}"`);
    if (!currentSet.formula.formula?.trim()) {
      errors.formula.formula = 'Formula is required';
      isValid = false;
      console.log(' Formula validation failed');
    } else {
      console.log(' Formula validation passed');
    }
    
    // Check if input and output names are the same
    const inputNameTrimmed = currentSet.input.name?.trim();
    const outputNameTrimmed = currentSet.output.name?.trim();
    console.log('Input name trimmed for comparison:', `"${inputNameTrimmed}"`);
    console.log('Output name trimmed for comparison:', `"${outputNameTrimmed}"`);
    
    if (inputNameTrimmed && outputNameTrimmed && inputNameTrimmed === outputNameTrimmed) {
      errors.input.name = 'Input and output names must be different';
      errors.output.name = 'Input and output names must be different';
      isValid = false;
      console.log(' Name conflict validation failed');
    } else {
      console.log(' Name conflict validation passed');
    }
    
    console.log('Final validation result:', isValid);
    console.log('Errors object:', errors);
    console.log('=== END VALIDATION DEBUG ===');
    
    setFormErrors(errors);
    return isValid;
  };

  // Save the current measurement set
  const handleSaveSet = () => {
    console.log('=== SAVE SET DEBUG ===');
    setSuccess(null);
    setError(null);
    
    console.log('Current set before validation:', currentSet);
    
    if (!validateCurrentSet()) {
      const errorMsg = 'Please fill in all required fields before saving.';
      console.log(' Validation failed, showing error:', errorMsg);
      setError(errorMsg);
      return;
    }
    
    // Additional comprehensive check
    console.log('=== ADDITIONAL CHECKS ===');
    console.log('Input name check:', !!currentSet.input.name?.trim());
    console.log('Output name check:', !!currentSet.output.name?.trim());
    console.log('Formula check:', !!currentSet.formula.formula?.trim());
    
    if (!currentSet.input.name?.trim() || !currentSet.output.name?.trim() || !currentSet.formula.formula?.trim()) {
      const errorMsg = 'All required fields must be filled to save the measurement set.';
      console.log(' Additional check failed, showing error:', errorMsg);
      setError(errorMsg);
      return;
    }
    
    console.log(' All validations passed, proceeding with save');
    
    if (isAdding) {
      setMeasurementSets([...measurementSets, { ...currentSet }]);
      console.log('Added new measurement set');
    } else {
      const updatedSets = [...measurementSets];
      updatedSets[editingIndex] = { ...currentSet };
      setMeasurementSets(updatedSets);
      console.log('Updated existing measurement set at index:', editingIndex);
    }
    
    setIsAdding(false);
    setEditingIndex(-1);
    setSuccess(`Measurement set ${isAdding ? 'added' : 'updated'} locally! Click "Save All" to persist to database.`);
    
    // Clear the form
    setCurrentSet({
      input: {
        name: '',
        description: '',
        unit: '',
        type: 'number',
        required: true,
        minValue: '',
        maxValue: '',
        defaultValue: ''
      },
      output: {
        name: '',
        description: '',
        unit: '',
        type: 'number'
      },
      formula: {
        formula: '',
        description: ''
      }
    });
    
    console.log('=== END SAVE SET DEBUG ===');
  };
  // Save all measurement sets to the backend - FIXED VERSION
  const handleSaveAllSets = async () => {
    try {
      setLoading(true);
      setError(null);
      
      if (measurementSets.length === 0) {
        setError('No measurement sets to save. Please add at least one measurement set.');
        return;
      }
      
      console.log('Raw measurement sets before processing:', measurementSets);
      
      const validationErrors = validateAllMeasurementSets(measurementSets);
      if (validationErrors.length > 0) {
        setError(validationErrors.join('\n'));
        return;
      }
      
      // Extract and format data - FIXED to match backend expectations
      const inputMeasurements = measurementSets.map((set, index) => {
        const input = {
          name: set.input.name?.trim() || '',
          description: set.input.description?.trim() || '',
          type: set.input.type || 'number',
          required: set.input.required !== undefined ? set.input.required : true,
          order: index
        };
        
        if (set.input.unit?.trim()) {
          input.unit = set.input.unit.trim();
        } else if (set.input.type === 'number') {
          throw new Error(`Unit is required for input measurement: ${input.name}`);
        }
        
        if (set.input.minValue !== undefined && set.input.minValue !== '') {
          const minVal = parseFloat(set.input.minValue);
          if (!isNaN(minVal)) {
            input.minValue = minVal;
          }
        }
        if (set.input.maxValue !== undefined && set.input.maxValue !== '') {
          const maxVal = parseFloat(set.input.maxValue);
          if (!isNaN(maxVal)) {
            input.maxValue = maxVal;
          }
        }
        if (set.input.defaultValue !== undefined && set.input.defaultValue !== '') {
          const defaultVal = parseFloat(set.input.defaultValue);
          if (!isNaN(defaultVal)) {
            input.defaultValue = defaultVal;
          }
        }
        
        return input;
      });
      
      // FIXED: Add the required 'operation' field for output measurements
      const outputMeasurements = measurementSets.map((set, index) => {
        const output = {
          name: set.output.name?.trim() || '',
          description: set.output.description?.trim() || '',
          type: set.output.type || 'number',
          order: index,
          // CRITICAL FIX: Add the required operation field
          operation: set.formula.formula?.trim() || '',
          operationDescription: set.formula.description?.trim() || ''
        };
        
        if (set.output.unit?.trim()) {
          output.unit = set.output.unit.trim();
        } else if (set.output.type === 'number') {
          throw new Error(`Unit is required for output measurement: ${output.name}`);
        }
        
        return output;
      });
      
      const formulas = measurementSets.map(set => ({
        inputField: set.input.name?.trim() || '',
        outputField: set.output.name?.trim() || '',
        formula: set.formula.formula?.trim() || '',
        description: set.formula.description?.trim() || ''
      }));
      
      // Final validation
      for (let i = 0; i < inputMeasurements.length; i++) {
        const input = inputMeasurements[i];
        if (!input.name || !input.description) {
          throw new Error(`Input measurement ${i + 1} is missing required fields`);
        }
        if (input.type === 'number' && !input.unit) {
          throw new Error(`Input measurement ${i + 1} is missing required unit`);
        }
      }
      
      for (let i = 0; i < outputMeasurements.length; i++) {
        const output = outputMeasurements[i];
        if (!output.name || !output.description || !output.operation) {
          throw new Error(`Output measurement ${i + 1} is missing required fields (name, description, or operation)`);
        }
        if (output.type === 'number' && !output.unit) {
          throw new Error(`Output measurement ${i + 1} is missing required unit`);
        }
      }
      
      for (let i = 0; i < formulas.length; i++) {
        const formula = formulas[i];
        if (!formula.formula || !formula.inputField || !formula.outputField) {
          throw new Error(`Formula ${i + 1} is missing required fields`);
        }
      }
      
      console.log('Processed data:', { inputMeasurements, outputMeasurements, formulas });
      
      // Save to backend
      await DeviceService.defineInputMeasurements(deviceId, { measurements: inputMeasurements });
      await DeviceService.defineOutputMeasurements(deviceId, { measurements: outputMeasurements });
      await DeviceService.defineFormulas(deviceId, { formulas });
      
      // Update saved state to match current state
      setSavedMeasurementSets([...measurementSets]);
      
      setSuccess('All measurement sets saved successfully to database!');
      
      if (onSaveSuccess) {
        onSaveSuccess({ inputMeasurements, outputMeasurements, formulas });
      }
    } catch (err) {
      console.error('Error saving measurement sets:', err);
      
      let errorMessage = 'Failed to save measurement sets.';
      
      if (err.message && err.message.includes('required')) {
        errorMessage = err.message;
      } else if (err.response?.data?.error?.errors) {
        const validationErrors = Object.values(err.response.data.error.errors)
          .map(error => error.message)
          .join(', ');
        errorMessage = `Validation failed: ${validationErrors}`;
      } else if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Loading state
  if (loading && !device) {
    return (
      <Box display="flex" justifyContent="center" p={4}>
        <CircularProgress />
      </Box>
    );
  }

  const unsavedCount = getUnsavedChangesCount();

  return (
    <Box sx={{ p: 3 }}>
      {/* Error and success alerts */}
      <ErrorDisplay error={error} onClose={() => setError(null)} />
      
      {success && (
        <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccess(null)}>
          <AlertTitle>Success</AlertTitle>
          {success}
        </Alert>
      )}
      
      {/* Header with status indicators */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h5" component="h2">
            Measurement Sets Configuration
          </Typography>
          {hasUnsavedChanges && (
            <Chip 
              icon={<PendingIcon />}
              label={`${unsavedCount} unsaved change${unsavedCount > 1 ? 's' : ''}`}
              color="warning"
              size="small"
              sx={{ mt: 1 }}
            />
          )}
        </Box>
        
        <Stack direction="row" spacing={2}>
          <Button
            variant="outlined"
            color="primary"
            startIcon={<AddMoreIcon />}
            onClick={handleAddSet}
            disabled={isAdding || editingIndex !== -1}
          >
            Add More Sets
          </Button>
          
          <Badge 
            badgeContent={unsavedCount > 0 ? unsavedCount : null} 
            color="warning"
            invisible={!hasUnsavedChanges}
          >
            <Button
              variant="contained"
              color="primary"
              startIcon={<AddIcon />}
              onClick={handleAddSet}
              disabled={isAdding || editingIndex !== -1}
            >
              Add Measurement Set
            </Button>
          </Badge>
        </Stack>
      </Box>
      
      {/* Description */}
      <Typography variant="body1" paragraph>
        Create complete measurement sets, where each set consists of an input measurement, 
        output measurement, and the formula that calculates the output from the input. 
        This streamlined approach ensures that your calculations remain organized and coherent.
      </Typography>
      
      {/* Form for adding/editing a measurement set */}
      {(isAdding || editingIndex !== -1) && (
        <Paper sx={{ p: 3, mb: 4, border: '1px dashed', borderColor: 'primary.main' }}>
          <Typography variant="h6" gutterBottom>
            {isAdding ? 'Add New Measurement Set' : 'Edit Measurement Set'}
          </Typography>
          
          <Grid container spacing={3}>
            {/* Input Measurement Section */}
{/* Input Measurement Section */}
<Grid item xs={12}>
              <Typography variant="subtitle1" color="primary" gutterBottom>
                Input Measurement
              </Typography>
              <Divider sx={{ mb: 2 }} />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Input Name"
                name="name"
                value={currentSet.input.name}
                onChange={handleInputChange}
                required
                error={!!formErrors.input.name}
                helperText={formErrors.input.name || "Name used to identify this input in formulas"}
                placeholder="e.g., width, height, depth"
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Input Type</InputLabel>
                <Select
                  name="type"
                  value={currentSet.input.type}
                  onChange={handleInputChange}
                  label="Input Type"
                >
                  <MenuItem value="number">Number</MenuItem>
                  <MenuItem value="text">Text</MenuItem>
                  <MenuItem value="boolean">Yes/No (Boolean)</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Input Description"
                name="description"
                value={currentSet.input.description}
                onChange={handleInputChange}
                multiline
                rows={2}
                required
                error={!!formErrors.input.description}
                helperText={formErrors.input.description}
                placeholder="Describe what this input measurement represents"
              />
            </Grid>
            
            <Grid item xs={12} md={4}>
              <FormControl fullWidth error={!!formErrors.input.unit} required={currentSet.input.type === 'number'}>
                <InputLabel>Input Unit</InputLabel>
                <Select
                  name="unit"
                  value={currentSet.input.unit}
                  onChange={handleInputChange}
                  label="Input Unit"
                  disabled={currentSet.input.type !== 'number'}
                >
                  {unitOptions.map((unit) => (
                    <MenuItem key={unit.value} value={unit.value}>
                      {unit.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            {currentSet.input.type === 'number' && (
              <>
                <Grid item xs={6} md={4}>
                  <TextField
                    fullWidth
                    label="Minimum Value"
                    name="minValue"
                    type="number"
                    value={currentSet.input.minValue}
                    onChange={handleInputChange}
                  />
                </Grid>
                <Grid item xs={6} md={4}>
                  <TextField
                    fullWidth
                    label="Maximum Value"
                    name="maxValue"
                    type="number"
                    value={currentSet.input.maxValue}
                    onChange={handleInputChange}
                  />
                </Grid>
              </>
            )}
            
            {/* Output Measurement Section */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" color="primary" gutterBottom sx={{ mt: 2 }}>
                Output Measurement
              </Typography>
              <Divider sx={{ mb: 2 }} />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Output Name"
                name="name"
                value={currentSet.output.name}
                onChange={handleOutputChange}
                required
                error={!!formErrors.output.name}
                helperText={formErrors.output.name || "Name of the calculated output"}
                placeholder="e.g., totalHeight, adjustedHeight, finalHeight"
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Output Type</InputLabel>
                <Select
                  name="type"
                  value={currentSet.output.type}
                  onChange={handleOutputChange}
                  label="Output Type"
                >
                  <MenuItem value="number">Number</MenuItem>
                  <MenuItem value="text">Text</MenuItem>
                  <MenuItem value="boolean">Yes/No (Boolean)</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Output Description"
                name="description"
                value={currentSet.output.description}
                onChange={handleOutputChange}
                multiline
                rows={2}
                required
                error={!!formErrors.output.description}
                helperText={formErrors.output.description}
                placeholder="Describe what this output measurement represents"
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth error={!!formErrors.output.unit} required={currentSet.output.type === 'number'}>
                <InputLabel>Output Unit</InputLabel>
                <Select
                  name="unit"
                  value={currentSet.output.unit}
                  onChange={handleOutputChange}
                  label="Output Unit"
                  disabled={currentSet.output.type !== 'number'}
                >
                  {unitOptions.map((unit) => (
                    <MenuItem key={unit.value} value={unit.value}>
                      {unit.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            {/* Formula Section */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" color="primary" gutterBottom sx={{ mt: 2 }}>
                Calculation Formula
              </Typography>
              <Divider sx={{ mb: 2 }} />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Formula"
                name="formula"
                value={currentSet.formula.formula}
                onChange={handleFormulaChange}
                required
                error={!!formErrors.formula.formula}
                helperText={formErrors.formula.formula || "Formula that calculates the output from the input"}
                placeholder={`e.g., ${currentSet.input.name} * 2`}
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Formula Description"
                name="description"
                value={currentSet.formula.description}
                onChange={handleFormulaChange}
                multiline
                rows={2}
                placeholder="Explain what this formula calculates (optional)"
              />
            </Grid>
            
            {/* Formula Builder Tools */}
            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom>
                Formula Builder
              </Typography>
              
              <Box sx={{ mb: 2 }}>
                <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
                  <Typography variant="body2">Input:</Typography>
                  <Chip
                    label={currentSet.input.name || "input name"}
                    onClick={() => handleInsertIntoFormula(currentSet.input.name)}
                    disabled={!currentSet.input.name}
                    size="small"
                    color="primary"
                    variant="outlined"
                    clickable
                  />
                </Stack>
                
                <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
                  <Typography variant="body2">Operators:</Typography>
                  {mathOperators.map((op) => (
                    <Chip
                      key={op.symbol}
                      label={op.symbol}
                      onClick={() => handleInsertIntoFormula(op.symbol)}
                      size="small"
                      color="secondary"
                      variant="outlined"
                      clickable
                    />
                  ))}
                </Stack>
                
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 1 }}>
                  <Typography variant="body2" sx={{ mr: 1 }}>Functions:</Typography>
                  {mathFunctions.map((func) => (
                    <Chip
                      key={func.name}
                      label={func.name}
                      onClick={() => handleInsertIntoFormula(`${func.name}(`)}
                      size="small"
                      color="info"
                      variant="outlined"
                      clickable
                      sx={{ mb: 1 }}
                    />
                  ))}
                </Stack>
              </Box>
            </Grid>
            
            {/* Form Actions */}
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2, gap: 2 }}>
                <Button
                  variant="outlined"
                  onClick={handleCancelEdit}
                  startIcon={<CancelIcon />}
                >
                  Cancel
                </Button>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={handleSaveSet}
                  startIcon={<SaveIcon />}
                >
                  {isAdding ? 'Add Set' : 'Update Set'}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </Paper>
      )}
      
      {/* List of existing measurement sets with save status indicators */}
      {measurementSets.length > 0 ? (
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" gutterBottom>
            Configured Measurement Sets
          </Typography>
          
          <Grid container spacing={3}>
            {measurementSets.map((set, index) => {
              const isSaved = isSetSaved(index);
              return (
                <Grid item xs={12} md={6} lg={4} key={index}>
                  <Card 
                    variant="outlined"
                    sx={{
                      border: isSaved ? '1px solid #4caf50' : '1px solid #ff9800',
                      backgroundColor: isSaved ? 'rgba(76, 175, 80, 0.04)' : 'rgba(255, 152, 0, 0.04)'
                    }}
                  >
                    <CardHeader
                      title={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="h6">
                            Set {index + 1}: {set.output.name}
                          </Typography>
                          <SaveStatusIndicator index={index} isSaved={isSaved} />
                        </Box>
                      }
                      subheader={`Calculates ${set.output.name} from ${set.input.name}`}
                    />
                    <CardContent>
                      <Typography variant="subtitle2" color="primary" gutterBottom>
                        Input: {set.input.name}
                      </Typography>
                      <Typography variant="body2" paragraph>
                        {set.input.description}
                        {set.input.unit && ` (${set.input.unit})`}
                      </Typography>
                      
                      <Typography variant="subtitle2" color="primary" gutterBottom>
                        Output: {set.output.name}
                      </Typography>
                      <Typography variant="body2" paragraph>
                        {set.output.description}
                        {set.output.unit && ` (${set.output.unit})`}
                      </Typography>
                      
                      <Typography variant="subtitle2" color="primary" gutterBottom>
                        Formula:
                      </Typography>
                      <Box sx={{ 
                        bgcolor: 'background.default', 
                        p: 1, 
                        borderRadius: 1,
                        fontFamily: 'monospace'
                      }}>
                        <Typography variant="body2">
                          {set.formula.formula}
                        </Typography>
                      </Box>
                      {set.formula.description && (
                        <Typography variant="body2" sx={{ mt: 1, fontStyle: 'italic' }}>
                          {set.formula.description}
                        </Typography>
                      )}
                      
                      {/* Status chip */}
                      <Box sx={{ mt: 2 }}>
                        <Chip
                          icon={isSaved ? <CheckCircleIcon /> : <PendingIcon />}
                          label={isSaved ? 'Saved' : 'Unsaved'}
                          color={isSaved ? 'success' : 'warning'}
                          variant={isSaved ? 'filled' : 'outlined'}
                          size="small"
                        />
                      </Box>
                    </CardContent>
                    <CardActions sx={{ justifyContent: 'flex-end' }}>
                      <IconButton
                        color="primary"
                        onClick={() => handleEditSet(index)}
                        disabled={isAdding || editingIndex !== -1}
                        size="small"
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        color="error"
                        onClick={() => handleDeleteSet(index)}
                        disabled={isAdding || editingIndex !== -1}
                        size="small"
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </CardActions>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        </Box>
      ) : (
        <Paper sx={{ p: 4, textAlign: 'center', mb: 4 }}>
          <Typography variant="body1" color="textSecondary">
            No measurement sets defined yet. Click the 'Add Measurement Set' button to create a new set.
          </Typography>
        </Paper>
      )}
      
      {/* Save All Button with enhanced status */}
      {measurementSets.length > 0 && (
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 3 }}>
          <Box>
            {hasUnsavedChanges && (
              <Alert severity="warning" sx={{ mb: 2 }}>
                <AlertTitle>Unsaved Changes</AlertTitle>
                You have {unsavedCount} unsaved change{unsavedCount > 1 ? 's' : ''}. 
                Click "Save All Measurement Sets" to persist your changes to the database.
              </Alert>
            )}
            
            {!hasUnsavedChanges && savedMeasurementSets.length > 0 && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CheckCircleIcon color="success" />
                <Typography variant="body2" color="success.main">
                  All measurement sets are saved to database
                </Typography>
              </Box>
            )}
          </Box>
          
          <Badge 
            badgeContent={hasUnsavedChanges ? unsavedCount : null} 
            color="error"
            invisible={!hasUnsavedChanges}
          >
            <Button
              variant="contained"
              color={hasUnsavedChanges ? "warning" : "success"}
              onClick={handleSaveAllSets}
              disabled={loading || isAdding || editingIndex !== -1 || measurementSets.length === 0}
              startIcon={loading ? <CircularProgress size={24} /> : <SaveIcon />}
              size="large"
            >
              {loading ? 'Saving...' : hasUnsavedChanges ? `Save ${unsavedCount} Change${unsavedCount > 1 ? 's' : ''}` : 'All Saved ✓'}
            </Button>
          </Badge>
        </Box>
      )}
    </Box>
  );
};

export default MeasurementSetForm;
                 