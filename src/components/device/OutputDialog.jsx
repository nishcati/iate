// src/components/device/OutputDialog.jsx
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
  Grid,
  Typography,
  Box,
  Divider,
  Alert,
  Chip,
  CircularProgress,
  Paper,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  Save as SaveIcon,
  Cancel as CancelIcon,
  Add as AddIcon,
  Clear as ClearIcon,
  Functions as FormulaIcon
} from '@mui/icons-material';
import DeviceService from '../../services/device.service';
import CanvasEditor from '../canvas/CanvasEditor';

const OutputDialog = ({ open, onClose, deviceId, output = null, inputs = [], onSaved }) => {
  const canvasRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasCanvasChanges, setHasCanvasChanges] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    unit: '',
    equation: '',
    equationDescription: '',
    inputFields: [],
    order: 0
  });

  // Equation builder state
  const [equationBuilder, setEquationBuilder] = useState('');
  const [selectedInput, setSelectedInput] = useState('');

  // Initialize form data when output changes
  useEffect(() => {
    if (output) {
      setFormData({
        name: output.name || '',
        description: output.description || '',
        unit: output.unit || '',
        equation: output.equation || '',
        equationDescription: output.equationDescription || '',
        inputFields: output.inputFields || [],
        order: output.order || 0
      });
      setEquationBuilder(output.equation || '');
      
      // Load existing image if present
      if (output.supportingImage && canvasRef.current) {
        const imageUrl = `${process.env.REACT_APP_API_URL || 'https://iate.ncahtnish.in'}${output.supportingImage}`;
        canvasRef.current.loadImage(imageUrl);
      }
    } else {
      // Reset form for new output
      setFormData({
        name: '',
        description: '',
        unit: '',
        equation: '',
        equationDescription: '',
        inputFields: [],
        order: 0
      });
      setEquationBuilder('');
      
      // Clear canvas for new output
      if (canvasRef.current) {
        canvasRef.current.clearCanvas();
      }
    }
    setError(null);
    setHasCanvasChanges(false);
    setSelectedInput('');
  }, [output, open]);

  const handleInputChange = (field) => (event) => {
    const value = event.target.value;
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Update equation builder if equation field changes
    if (field === 'equation') {
      setEquationBuilder(value);
    }
  };

  const handleEquationBuilderChange = (event) => {
    const value = event.target.value;
    setEquationBuilder(value);
    setFormData(prev => ({
      ...prev,
      equation: value
    }));
  };

  const addInputToEquation = () => {
    if (selectedInput) {
      const newEquation = equationBuilder + (equationBuilder ? ' + ' : '') + selectedInput;
      setEquationBuilder(newEquation);
      setFormData(prev => ({
        ...prev,
        equation: newEquation
      }));
      
      // Add to input fields if not already present
      if (!formData.inputFields.includes(selectedInput)) {
        setFormData(prev => ({
          ...prev,
          inputFields: [...prev.inputFields, selectedInput]
        }));
      }
    }
  };

  const addOperatorToEquation = (operator) => {
    const newEquation = equationBuilder + (equationBuilder ? ' ' + operator + ' ' : operator);
    setEquationBuilder(newEquation);
    setFormData(prev => ({
      ...prev,
      equation: newEquation
    }));
  };

  const clearEquation = () => {
    setEquationBuilder('');
    setFormData(prev => ({
      ...prev,
      equation: '',
      inputFields: []
    }));
  };

  const removeInputField = (inputToRemove) => {
    setFormData(prev => ({
      ...prev,
      inputFields: prev.inputFields.filter(input => input !== inputToRemove)
    }));
  };

  const handleCanvasSave = (imageData) => {
    setHasCanvasChanges(true);
  };

  const validateForm = () => {
    const errors = [];

    if (!formData.name.trim()) {
      errors.push('Output name is required');
    }

    if (!formData.description.trim()) {
      errors.push('Description is required');
    }

    if (!formData.unit.trim()) {
      errors.push('Unit is required');
    }

    if (!formData.equation.trim()) {
      errors.push('Equation is required');
    }

    if (formData.inputFields.length === 0) {
      errors.push('At least one input field must be referenced in the equation');
    }

    // Validate that all referenced inputs exist
    const availableInputNames = inputs.map(input => input.name);
    const missingInputs = formData.inputFields.filter(inputField => 
      !availableInputNames.includes(inputField)
    );
    if (missingInputs.length > 0) {
      errors.push(`Referenced inputs not found: ${missingInputs.join(', ')}`);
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

      // Prepare output data
      const outputData = {
        ...formData,
        required: true // All outputs are required by default
      };

      let savedOutput;

      if (output) {
        // Update existing output
        savedOutput = await DeviceService.updateOutput(deviceId, output._id, outputData);
      } else {
        // Create new output
        savedOutput = await DeviceService.addOutputs(deviceId, outputData);
      }

      // Upload canvas image if there are changes
      if (hasCanvasChanges && canvasRef.current) {
        try {
          const imageData = canvasRef.current.getCanvasImage();
          
          // Convert base64 to blob
          const response = await fetch(imageData);
          const blob = await response.blob();
          
          // Create file from blob
          const file = new File([blob], `output_${formData.name}_diagram.png`, { type: 'image/png' });
          
          const outputId = output ? output._id : savedOutput.data._id || savedOutput.data[0]._id;
          await DeviceService.uploadOutputImage(deviceId, outputId, file);
        } catch (imageError) {
          console.error('Error uploading image:', imageError);
          // Don't fail the entire save operation for image upload errors
        }
      }

      onSaved && onSaved();
      onClose();
    } catch (err) {
      console.error('Error saving output:', err);
      setError(err.message || 'Failed to save output');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      onClose();
    }
  };

  // Common mathematical operators
  const operators = [
    { symbol: '+', label: 'Add' },
    { symbol: '-', label: 'Subtract' },
    { symbol: '*', label: 'Multiply' },
    { symbol: '/', label: 'Divide' },
    { symbol: '^', label: 'Power' },
    { symbol: '(', label: 'Open Parenthesis' },
    { symbol: ')', label: 'Close Parenthesis' },
    { symbol: 'sqrt(', label: 'Square Root' },
    { symbol: 'abs(', label: 'Absolute Value' }
  ];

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
        {output ? 'Edit Output Result' : 'Create New Output Result'}
      </DialogTitle>

      <DialogContent dividers sx={{ p: 0, height: '100%' }}>
        <Grid container sx={{ height: '100%' }}>
          {/* Left Side - Form */}
          <Grid item xs={12} md={6} sx={{ p: 3, borderRight: { md: '1px solid #e0e0e0' } }}>
            <Typography variant="h6" gutterBottom>
              Output Details
            </Typography>

            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {/* Basic Information */}
              <TextField
                label="Output Name"
                value={formData.name}
                onChange={handleInputChange('name')}
                required
                fullWidth
                placeholder="e.g., Seat Width, Backrest Height"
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
                placeholder="Describe what this output represents"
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
                    placeholder="e.g., cm, kg, degrees"
                    disabled={loading}
                  />
                </Grid>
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
              </Grid>

              {/* Equation Builder */}
              <Box>
                <Typography variant="subtitle2" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                  <FormulaIcon sx={{ mr: 1 }} />
                  Equation Builder
                </Typography>

                {/* Available Inputs */}
                <Box sx={{ mb: 2 }}>
                  <Typography variant="caption" color="text.secondary" gutterBottom>
                    Available Inputs:
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                    <FormControl size="small" sx={{ minWidth: 120 }}>
                      <InputLabel>Select Input</InputLabel>
                      <Select
                        value={selectedInput}
                        onChange={(e) => setSelectedInput(e.target.value)}
                        label="Select Input"
                        disabled={loading}
                      >
                        {inputs.map((input) => (
                          <MenuItem key={input._id} value={input.name}>
                            {input.name} ({input.unit})
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                    <Button
                      onClick={addInputToEquation}
                      disabled={!selectedInput || loading}
                      variant="outlined"
                      size="small"
                    >
                      Add to Equation
                    </Button>
                  </Box>
                </Box>

                {/* Mathematical Operators */}
                <Box sx={{ mb: 2 }}>
                  <Typography variant="caption" color="text.secondary" gutterBottom>
                    Operators:
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {operators.map((op) => (
                      <Tooltip key={op.symbol} title={op.label}>
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => addOperatorToEquation(op.symbol)}
                          disabled={loading}
                          sx={{ minWidth: 'auto', px: 1 }}
                        >
                          {op.symbol}
                        </Button>
                      </Tooltip>
                    ))}
                  </Box>
                </Box>

                {/* Equation Input */}
                <Box sx={{ position: 'relative' }}>
                  <TextField
                    label="Equation"
                    value={equationBuilder}
                    onChange={handleEquationBuilderChange}
                    required
                    fullWidth
                    multiline
                    rows={3}
                    placeholder="e.g., width + (height * 0.25)"
                    disabled={loading}
                    sx={{ fontFamily: 'monospace' }}
                  />
                  <IconButton
                    onClick={clearEquation}
                    size="small"
                    sx={{ position: 'absolute', top: 8, right: 8 }}
                    disabled={loading}
                  >
                    <ClearIcon />
                  </IconButton>
                </Box>

                {/* Equation Description */}
                <TextField
                  label="Equation Description (Optional)"
                  value={formData.equationDescription}
                  onChange={handleInputChange('equationDescription')}
                  fullWidth
                  multiline
                  rows={2}
                  placeholder="Explain how this calculation works"
                  disabled={loading}
                />
              </Box>

              {/* Referenced Input Fields */}
              {formData.inputFields.length > 0 && (
                <Box>
                  <Typography variant="subtitle2" gutterBottom>
                    Referenced Inputs:
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {formData.inputFields.map((inputField, index) => {
                      const inputExists = inputs.find(inp => inp.name === inputField);
                      return (
                        <Chip
                          key={index}
                          label={inputField}
                          onDelete={() => removeInputField(inputField)}
                          color={inputExists ? 'primary' : 'error'}
                          variant={inputExists ? 'outlined' : 'filled'}
                          disabled={loading}
                        />
                      );
                    })}
                  </Box>
                </Box>
              )}

              {/* Example Values Section */}
              <Paper sx={{ p: 2, bgcolor: 'grey.50' }}>
                <Typography variant="caption" color="text.secondary" gutterBottom>
                  Example Equation: width + (height * 0.25)
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  This would calculate a seat width by taking the base width and adding 25% of the height measurement.
                  Use parentheses to control order of operations.
                </Typography>
              </Paper>
            </Box>
          </Grid>

          {/* Right Side - Canvas */}
          <Grid item xs={12} md={6} sx={{ p: 3, display: 'flex', flexDirection: 'column' }}>
            <Typography variant="h6" gutterBottom>
              Supporting Diagram
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Upload an image and add annotations to show what this output represents.
              Draw lines and add text to illustrate the calculated measurement.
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
          {loading ? 'Saving...' : (output ? 'Update Output' : 'Create Output')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default OutputDialog;