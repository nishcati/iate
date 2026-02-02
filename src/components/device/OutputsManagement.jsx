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
  Tooltip,
  Alert,
  CircularProgress,
  Avatar,
  Divider,
  Paper,
  Stack,
  useMediaQuery,
  useTheme
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Image as ImageIcon,
  Calculate as CalculateIcon,
  Functions as FormulaIcon,
  Warning as WarningIcon,
  Link as LinkIcon,
  CloudUpload as UploadIcon,
  Save as SaveIcon,
  Cancel as CancelIcon
} from '@mui/icons-material';
import DeviceService from '../../services/device.service';

const OutputsManagement = ({ deviceId, inputs = [] }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  
  const [outputs, setOutputs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingOutput, setEditingOutput] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [deletingOutput, setDeletingOutput] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    unit: '',
    equation: '',
    equationDescription: '',
    order: 0,
    required: true,
    inputFields: [],
    supportingImage: null
  });
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [equationTokens, setEquationTokens] = useState([]);
  const [numberInput, setNumberInput] = useState('');

  const hasInputs = inputs && inputs.length > 0;

  // Helper functions for equation tokens
  const parseEquationToTokens = (equationString) => {
    if (!equationString) return [];
    const tokens = [];
    let currentToken = '';

    for (let i = 0; i < equationString.length; i++) {
      const char = equationString[i];

      if (['+', '-', '*', '/', '^', '(', ')'].includes(char)) {
        if (currentToken.trim()) {
          const trimmed = currentToken.trim();
          // Check if it's a number
          const isNumber = !isNaN(trimmed) && trimmed !== '';
          // Check if it's an input field
          const isInput = inputs.some(inp => inp.name === trimmed);
          tokens.push({
            type: isNumber ? 'number' : (isInput ? 'input' : 'text'),
            value: trimmed
          });
          currentToken = '';
        }
        tokens.push({ type: 'operator', value: char });
      } else if (char === ' ') {
        if (currentToken.trim()) {
          const trimmed = currentToken.trim();
          // Check if it's a number
          const isNumber = !isNaN(trimmed) && trimmed !== '';
          // Check if it's an input field
          const isInput = inputs.some(inp => inp.name === trimmed);
          tokens.push({
            type: isNumber ? 'number' : (isInput ? 'input' : 'text'),
            value: trimmed
          });
          currentToken = '';
        }
      } else {
        currentToken += char;
      }
    }

    if (currentToken.trim()) {
      const trimmed = currentToken.trim();
      // Check if it's a number
      const isNumber = !isNaN(trimmed) && trimmed !== '';
      // Check if it's an input field
      const isInput = inputs.some(inp => inp.name === trimmed);
      tokens.push({
        type: isNumber ? 'number' : (isInput ? 'input' : 'text'),
        value: trimmed
      });
    }

    return tokens;
  };

  const tokensToEquation = (tokens) => {
    return tokens.map(t => t.value).join(' ');
  };

  useEffect(() => {
    if (deviceId) fetchOutputs();
  }, [deviceId]);

  useEffect(() => {
    const extracted = extractInputFieldsFromEquation(formData.equation);
    setFormData(prev => ({ ...prev, inputFields: extracted }));
  }, [formData.equation]);

  useEffect(() => {
    setEquationTokens(parseEquationToTokens(formData.equation));
  }, [formData.equation, inputs]);

  const fetchOutputs = async () => {
    try {
      setLoading(true);
      const response = await DeviceService.getDeviceById(deviceId);
      setOutputs(response.data.outputs || []);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to fetch outputs');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      unit: '',
      equation: '',
      equationDescription: '',
      order: 0,
      required: true,
      inputFields: [],
      supportingImage: null
    });
    setSelectedImage(null);
    setImagePreview(null);
    setEquationTokens([]);
    setNumberInput('');
  };

  const handleCreateOutput = () => {
    if (!hasInputs) {
      setError('Please create input measurements first');
      return;
    }
    setEditingOutput(null);
    resetForm();
    setOpenDialog(true);
  };

  const handleEditOutput = (output) => {
    setEditingOutput(output);
    setFormData({
      name: output.name || '',
      description: output.description || '',
      unit: output.unit || '',
      equation: output.equation || '',
      equationDescription: output.equationDescription || '',
      order: output.order || 0,
      required: output.required ?? true,
      inputFields: output.inputFields || [],
      supportingImage: output.supportingImage || null
    });
    setSelectedImage(null);
    setImagePreview(output.supportingImage ? 
      `${process.env.REACT_APP_API_URL_2 || 'https://iate.ncahtnish.in'}${output.supportingImage}` : null);
    setOpenDialog(true);
  };

  const handleInputChange = (field) => (event) => {
    setFormData(prev => ({ ...prev, [field]: event.target.value }));
  };

  const handleImageChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onload = (e) => setImagePreview(e.target.result);
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    setFormData(prev => ({ ...prev, supportingImage: null }));
  };

  const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  const extractInputFieldsFromEquation = (equation) => {
    const found = [];
    inputs.forEach(input => {
      const escaped = escapeRegex(input.name);
      const regex = new RegExp(`(?<!\\w)${escaped}(?!\\w)`, 'gi');
      if (regex.test(equation)) {
        found.push(input.name);
      }
    });
    return [...new Set(found)]; // Remove duplicates if any
  };

  const validateForm = () => {
    const errors = [];
    if (!formData.name.trim()) errors.push('Name required');
    if (!formData.description.trim()) errors.push('Description required');
    if (!formData.unit.trim()) errors.push('Unit required');
    if (!formData.equation.trim()) errors.push('Equation required');

    if (formData.inputFields.length === 0) errors.push('Equation must reference at least one input field');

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

      let outputId;
      let newSupportingImage = formData.supportingImage;

      let savedOutput;

      if (editingOutput) {
        outputId = editingOutput._id;
      } else {
        // For new output, create first to get ID
        const tempData = {
          ...formData,
          supportingImage: null // Will update later if image
        };
        savedOutput = await DeviceService.addOutputs(deviceId, tempData);
        outputId = savedOutput.data._id;
      }

      if (selectedImage && outputId) {
        const uploadResponse = await DeviceService.uploadOutputImage(deviceId, outputId, selectedImage);
        newSupportingImage = uploadResponse.data.path;
      }

      // Now update with image if new or changed
      const finalData = {
        ...formData,
        supportingImage: newSupportingImage
      };

      if (editingOutput) {
        savedOutput = await DeviceService.updateOutput(deviceId, outputId, finalData);
      } else {
        // Update the newly created with image
        await DeviceService.updateOutput(deviceId, outputId, finalData);
      }

      await fetchOutputs();
      setOpenDialog(false);
    } catch (err) {
      console.error('Save error:', err);
      setError(err.message || 'Failed to save output');
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = async () => {
    try {
      setLoading(true);
      await DeviceService.deleteOutput(deviceId, deletingOutput._id);
      await fetchOutputs();
      setDeleteDialog(false);
      setDeletingOutput(null);
    } catch (err) {
      setError(err.message || 'Failed to delete output');
    } finally {
      setLoading(false);
    }
  };

  const addToEquation = (value, type = 'text') => {
    const newTokens = [...equationTokens];

    // Determine token type
    let tokenType = type;
    if (['+', '-', '*', '/', '^', '(', ')'].includes(value)) {
      tokenType = 'operator';
    } else if (inputs.some(inp => inp.name === value)) {
      tokenType = 'input';
    } else if (!isNaN(value) && value.trim() !== '') {
      tokenType = 'number';
    }

    // If the last token was a number and we're adding a digit or decimal,
    // append to the last number token instead of creating a new one
    const lastToken = newTokens[newTokens.length - 1];
    if (tokenType === 'number' && lastToken && lastToken.type === 'number' &&
        (value.length === 1 || value === '.')) {
      // Append to existing number
      lastToken.value = lastToken.value + value;
    } else {
      // Add as new token
      newTokens.push({ type: tokenType, value });
    }

    setEquationTokens(newTokens);

    const newEquation = tokensToEquation(newTokens);
    setFormData(prev => ({ ...prev, equation: newEquation }));
  };

  const removeTokenAt = (index) => {
    const newTokens = equationTokens.filter((_, i) => i !== index);
    setEquationTokens(newTokens);
    const newEquation = tokensToEquation(newTokens);
    setFormData(prev => ({ ...prev, equation: newEquation }));
  };

  const clearEquation = () => {
    setEquationTokens([]);
    setFormData(prev => ({ ...prev, equation: '' }));
  };

  const addNumberToEquation = () => {
    if (numberInput && !isNaN(numberInput)) {
      addToEquation(numberInput, 'number');
      setNumberInput('');
    }
  };

  const handleNumberInputKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addNumberToEquation();
    }
  };

  const getReferencedInputs = (inputFields) => {
    if (!inputFields || !Array.isArray(inputFields)) return [];
    return inputFields.map(fieldName => {
      const input = inputs.find(inp => inp.name === fieldName);
      return input || { name: fieldName, missing: true };
    });
  };

  const hasInvalidReferences = (output) => {
    return getReferencedInputs(output.inputFields).some(input => input.missing);
  };

  if (loading && outputs.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {/* Compact Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Box>
          <Typography variant="h6" sx={{ mb: 0.5 }}>Output Results</Typography>
          <Typography variant="body2" color="text.secondary">
            Calculated outputs based on input measurements
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleCreateOutput}
          disabled={loading || !hasInputs}
          size="small"
        >
          Add Output
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {!hasInputs && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          <Typography variant="subtitle2">No Input Measurements Found</Typography>
          Create input measurements first before adding outputs.
        </Alert>
      )}

      {/* Compact Available Inputs */}
      {hasInputs && (
        <Paper sx={{ p: 1.5, mb: 2, bgcolor: 'background.default' }}>
          <Typography variant="subtitle2" sx={{ mb: 1, display: 'flex', alignItems: 'center' }}>
            <LinkIcon sx={{ mr: 0.5, fontSize: 16 }} />
            Available Inputs
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
            {inputs.map((input) => (
              <Chip
                key={input._id}
                label={`${input.name} (${input.unit})`}
                size="small"
                color="primary"
                variant="outlined"
              />
            ))}
          </Box>
        </Paper>
      )}

      {/* Empty State */}
      {outputs.length === 0 && !loading && (
        <Card sx={{ textAlign: 'center', py: 4 }}>
          <CardContent>
            <CalculateIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
            <Typography variant="h6">No Output Results</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {hasInputs ? 'Create output calculations from your inputs' : 'Create inputs first'}
            </Typography>
            {hasInputs && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleCreateOutput}
              >
                Add First Output
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Compact Outputs Grid */}
      {outputs.length > 0 && (
        <Grid container spacing={1.5}>
          {outputs.map((output, index) => {
            const referencedInputs = getReferencedInputs(output.inputFields);
            const hasInvalidRefs = hasInvalidReferences(output);

            return (
              <Grid item xs={12} sm={6} md={4} key={output._id || index}>
                <Card 
                  sx={{ 
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    border: hasInvalidRefs ? '1px solid #f44336' : 'none',
                    '&:hover': { transform: 'translateY(-1px)', boxShadow: 2 }
                  }}
                >
                  <CardContent sx={{ flexGrow: 1, p: 2 }}>
                    {/* Compact Header */}
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
                      <Avatar 
                        sx={{ 
                          bgcolor: hasInvalidRefs ? 'error.light' : 'secondary.light', 
                          mr: 1, width: 28, height: 28
                        }}
                      >
                        {hasInvalidRefs ? <WarningIcon sx={{ fontSize: 16 }} /> : <CalculateIcon sx={{ fontSize: 16 }} />}
                      </Avatar>
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography variant="subtitle1" noWrap sx={{ fontWeight: 600 }}>
                          {output.name}
                        </Typography>
                        <Chip label="Required" size="small" color="success" variant="outlined" />
                      </Box>
                    </Box>

                    {hasInvalidRefs && (
                      <Alert severity="error" sx={{ mb: 1.5, py: 0.5 }}>
                        <Typography variant="caption">Invalid input references</Typography>
                      </Alert>
                    )}

                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                      {output.description}
                    </Typography>

                    {/* Compact Info Chips */}
                    <Stack direction="row" spacing={0.5} sx={{ mb: 1.5, flexWrap: 'wrap' }}>
                      <Chip label={`Unit: ${output.unit}`} size="small" variant="outlined" />
                      {output.supportingImage && (
                        <Chip icon={<ImageIcon />} label="Image" size="small" color="info" variant="outlined" />
                      )}
                    </Stack>

                    {/* Compact Equation */}
                    <Box sx={{ mb: 1.5 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center' }}>
                        <FormulaIcon sx={{ mr: 0.5, fontSize: 12 }} />
                        Equation:
                      </Typography>
                      <Paper sx={{ p: 0.5, bgcolor: 'grey.50', fontFamily: 'monospace', fontSize: '0.8rem' }}>
                        {output.equation || 'No equation'}
                      </Paper>
                    </Box>

                    {/* Compact Referenced Inputs */}
                    <Box sx={{ mb: 1 }}>
                      <Typography variant="caption" color="text.secondary">Uses:</Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.25, mt: 0.5 }}>
                        {referencedInputs.map((input, idx) => (
                          <Chip
                            key={idx}
                            label={input.name}
                            size="small"
                            color={input.missing ? 'error' : 'primary'}
                            variant={input.missing ? 'filled' : 'outlined'}
                          />
                        ))}
                      </Box>
                    </Box>

                    {/* Compact Image Preview */}
                    {output.supportingImage && (
                      <Box sx={{ mt: 1 }}>
                        <img
                          src={`${process.env.REACT_APP_API_URL_2 || 'https://iate.ncahtnish.in'}${output.supportingImage}`}
                          alt={output.name}
                          style={{
                            width: '100%',
                            height: '80px',
                            objectFit: 'cover',
                            borderRadius: '4px'
                          }}
                        />
                      </Box>
                    )}
                  </CardContent>

                  <Divider />
                  <CardActions sx={{ justifyContent: 'space-between', px: 2, py: 1 }}>
                    <Typography variant="caption" color="text.secondary">
                      Order: {output.order || index + 1}
                    </Typography>
                    <Box>
                      <Tooltip title="Edit">
                        <IconButton onClick={() => handleEditOutput(output)} size="small">
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton 
                          onClick={() => { setDeletingOutput(output); setDeleteDialog(true); }} 
                          size="small" 
                          color="error"
                        >
                          <DeleteIcon fontSize="small" />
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

      {/* Revamped Create/Edit Dialog - No Scroll Design */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="lg"
        fullWidth
        fullScreen={isMobile}
        PaperProps={{
          sx: {
            height: isMobile ? '100vh' : '85vh',
            maxHeight: isMobile ? '100vh' : '85vh'
          }
        }}
      >
        <DialogTitle sx={{ 
          borderBottom: '1px solid', 
          borderColor: 'divider',
          display: 'flex',
          alignItems: 'center',
          gap: 1
        }}>
          <CalculateIcon />
          {editingOutput ? 'Edit Output' : 'Create Output'}
        </DialogTitle>

        <DialogContent sx={{ p: 0, overflow: 'hidden' }}>
          <Box sx={{ height: '100%', display: 'flex', flexDirection: { xs: 'column', md: 'row' } }}>
            
            {/* Left Panel - Form Fields */}
            <Box sx={{ 
              flex: { xs: 1, md: '1 1 60%' }, 
              p: 2, 
              borderRight: { md: '1px solid' }, 
              borderColor: { md: 'divider' },
              overflow: 'auto'
            }}>
              {/* Basic Info Section */}
              <Typography variant="h6" sx={{ mb: 2, color: 'black', fontWeight:'800' }}>Basic Information</Typography>

              <Grid container spacing={2}>
                <Grid item xs={12} sm={8}>
                  <TextField
                    label="Name"
                    value={formData.name}
                    onChange={handleInputChange('name')}
                    required
                    fullWidth
                    size="small"
                    placeholder="e.g., Seat Height, Total Width"
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    label="Unit"
                    value={formData.unit}
                    onChange={handleInputChange('unit')}
                    required
                    fullWidth
                    size="small"
                    placeholder="e.g., cm, inches"
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    label="Description"
                    value={formData.description}
                    onChange={handleInputChange('description')}
                    required
                    fullWidth
                    multiline
                    rows={2}
                    size="small"
                    placeholder="Describe what this output calculates"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Order"
                    type="number"
                    value={formData.order}
                    onChange={handleInputChange('order')}
                    fullWidth
                    size="small"
                    helperText="Display order for this output"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Required</InputLabel>
                    <Select
                      value={formData.required}
                      onChange={handleInputChange('required')}
                      label="Required"
                    >
                      <MenuItem value={true}>Yes</MenuItem>
                      <MenuItem value={false}>No</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>

              {/* Equation Section */}
              <Typography variant="h6" sx={{ mt: 3, mb: 2, color: 'black', fontWeight:'800' }}>Equation Builder</Typography>

              {/* Quick Add Buttons */}
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" sx={{ mb: 1 }}>Inputs:</Typography>
                <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap', gap: 0.5 }}>
                  {inputs.map((input) => (
                    <Button
                      key={input._id}
                      variant="outlined"
                      size="small"
                      onClick={() => addToEquation(input.name)}
                      sx={{ textTransform: 'none' }}
                    >
                      {input.name}
                    </Button>
                  ))}
                </Stack>
              </Box>

              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" sx={{ mb: 1 }}>Numbers:</Typography>
                <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 0.5 }}>
                  {/* Quick number buttons */}
                  {['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '.'].map((num) => (
                    <Button
                      key={num}
                      variant="outlined"
                      size="small"
                      onClick={() => addToEquation(num, 'number')}
                      sx={{ minWidth: 32, fontFamily: 'monospace' }}
                    >
                      {num}
                    </Button>
                  ))}
                  {/* Custom number input */}
                  <TextField
                    value={numberInput}
                    onChange={(e) => setNumberInput(e.target.value)}
                    onKeyPress={handleNumberInputKeyPress}
                    placeholder="Enter number"
                    size="small"
                    type="text"
                    sx={{ width: 120 }}
                    InputProps={{
                      style: { fontFamily: 'monospace' }
                    }}
                  />
                  <Button
                    variant="contained"
                    size="small"
                    onClick={addNumberToEquation}
                    disabled={!numberInput || isNaN(numberInput)}
                  >
                    Add
                  </Button>
                </Stack>
              </Box>

              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" sx={{ mb: 1 }}>Operations:</Typography>
                <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap', gap: 0.5 }}>
                  {['+', '-', '*', '/', '^', '(', ')'].map((op) => (
                    <Button
                      key={op}
                      variant="outlined"
                      size="small"
                      onClick={() => addToEquation(op)}
                      sx={{ minWidth: 36, fontFamily: 'monospace' }}
                    >
                      {op}
                    </Button>
                  ))}
                </Stack>
              </Box>

              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" sx={{ mb: 1 }}>Functions:</Typography>
                <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap', gap: 0.5 }}>
                  {['sqrt(', 'abs(', 'min(', 'max('].map((fn) => (
                    <Button
                      key={fn}
                      variant="outlined"
                      size="small"
                      onClick={() => addToEquation(fn)}
                      sx={{ minWidth: 48, fontFamily: 'monospace', textTransform: 'none' }}
                    >
                      {fn}
                    </Button>
                  ))}
                </Stack>
              </Box>

              {/* Equation Display (Non-editable with chips) */}
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 600 }}>
                  Equation (Click buttons above to build):
                </Typography>
                <Paper
                  variant="outlined"
                  sx={{
                    p: 2,
                    minHeight: 80,
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 0.5,
                    alignItems: 'flex-start',
                    bgcolor: 'background.default',
                    position: 'relative'
                  }}
                >
                  {equationTokens.length === 0 ? (
                    <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                      Click on inputs, numbers, and operators above to build your equation
                    </Typography>
                  ) : (
                    <>
                      {equationTokens.map((token, index) => (
                        <Chip
                          key={index}
                          label={token.value}
                          onDelete={() => removeTokenAt(index)}
                          size="small"
                          color={
                            token.type === 'input' ? 'primary' :
                            token.type === 'number' ? 'success' :
                            token.type === 'operator' ? 'secondary' :
                            'default'
                          }
                          sx={{
                            fontFamily: (token.type === 'operator' || token.type === 'number') ? 'monospace' : 'inherit',
                            fontWeight: token.type === 'input' ? 600 : 400
                          }}
                        />
                      ))}
                      <IconButton
                        onClick={clearEquation}
                        size="small"
                        sx={{
                          position: 'absolute',
                          top: 4,
                          right: 4
                        }}
                        title="Clear equation"
                      >
                        <CancelIcon fontSize="small" />
                      </IconButton>
                    </>
                  )}
                </Paper>
                {equationTokens.length > 0 && (
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: 'block', mt: 0.5, fontFamily: 'monospace' }}
                  >
                    Preview: {formData.equation}
                  </Typography>
                )}
              </Box>

              <Box sx={{ mb: 3 }}>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 600 }}>
                  Extracted Input Fields:
                </Typography>
                {formData.inputFields.length === 0 ? (
                  <Alert severity="warning" icon={<WarningIcon />}>
                    No input fields referenced in equation
                  </Alert>
                ) : (
                  <Paper variant="outlined" sx={{ p: 1.5, bgcolor: 'background.default' }}>
                    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                      {formData.inputFields.map((field) => (
                        <Chip
                          key={field}
                          label={field}
                          color="success"
                          variant="filled"
                          size="small"
                          icon={<LinkIcon />}
                        />
                      ))}
                    </Stack>
                  </Paper>
                )}
              </Box>

              <TextField
                label="Equation Description (Optional)"
                value={formData.equationDescription}
                onChange={handleInputChange('equationDescription')}
                fullWidth
                multiline
                rows={2}
                size="small"
                placeholder="Explain what this equation calculates and why"
              />
            </Box>

            {/* Right Panel - Image Upload */}
            <Box sx={{ 
              flex: { xs: 1, md: '1 1 40%' }, 
              p: 2,
              display: 'flex',
              flexDirection: 'column',
              bgcolor: 'grey.50'
            }}>
              <Typography variant="h6" sx={{ mb: 2, color: 'black', fontWeight:'800' }}>Supporting Image</Typography>
              
              <Box sx={{ 
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                border: '2px dashed',
                borderColor: imagePreview ? 'success.main' : 'grey.300',
                borderRadius: 2,
                p: 2,
                bgcolor: 'background.paper'
              }}>
                {imagePreview ? (
                  <Box sx={{ textAlign: 'center', width: '100%' }}>
                    <img
                      src={imagePreview}
                      alt="Preview"
                      style={{ 
                        maxWidth: '100%', 
                        maxHeight: '300px', 
                        objectFit: 'contain',
                        borderRadius: '8px'
                      }}
                    />
                    <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        style={{ display: 'none' }}
                        id="change-image"
                      />
                      <label htmlFor="change-image">
                        <Button 
                          variant="outlined" 
                          component="span" 
                          startIcon={<UploadIcon />}
                        >
                          Change
                        </Button>
                      </label>
                      <Button 
                        variant="outlined" 
                        color="error" 
                        onClick={handleRemoveImage}
                      >
                        Remove
                      </Button>
                    </Stack>
                  </Box>
                ) : (
                  <Box sx={{ textAlign: 'center' }}>
                    <ImageIcon sx={{ fontSize: 64, color: 'grey.400', mb: 2 }} />
                    <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
                      Upload a supporting image for this output
                    </Typography>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      style={{ display: 'none' }}
                      id="upload-image"
                    />
                    <label htmlFor="upload-image">
                      <Button
                        variant="contained"
                        component="span"
                        startIcon={<UploadIcon />}
                        size="large"
                      >
                        Upload Image
                      </Button>
                    </label>
                    <Typography variant="caption" display="block" sx={{ mt: 1, color: 'text.secondary' }}>
                      Supports JPG, PNG files
                    </Typography>
                  </Box>
                )}
              </Box>
            </Box>
          </Box>
        </DialogContent>

        <DialogActions sx={{ 
          borderTop: '1px solid', 
          borderColor: 'divider',
          p: 2,
          justifyContent: 'space-between'
        }}>
          <Button 
            onClick={() => setOpenDialog(false)} 
            startIcon={<CancelIcon />}
            size="large"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            variant="contained"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={16} /> : <SaveIcon />}
            size="large"
          >
            {loading ? 'Saving...' : (editingOutput ? 'Update Output' : 'Create Output')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={deleteDialog} onClose={() => setDeleteDialog(false)}>
        <DialogTitle>Delete Output</DialogTitle>
        <DialogContent>
          <Typography>
            Delete "{deletingOutput?.name}"? This cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog(false)}>Cancel</Button>
          <Button onClick={confirmDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default OutputsManagement;