import React, { useState, useEffect } from 'react';
import {
  Box, Button, TextField, FormControl, InputLabel, Select, MenuItem,
  FormHelperText, Typography, IconButton, Paper, Grid, Alert, AlertTitle,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Chip, Divider, CircularProgress, Autocomplete
} from '@mui/material';
import {
  Add as AddIcon, Delete as DeleteIcon, Edit as EditIcon,
  Save as SaveIcon, Cancel as CancelIcon, Functions as FunctionsIcon,
} from '@mui/icons-material';
import ProjectService from '../../services/device.service';

const FormulaForm = ({
  deviceId,
  inputMeasurements = [],
  outputMeasurements = [],
  existingFormulas = [],
  onSaveSuccess,
  onCancel
}) => {
  const [formulas, setFormulas] = useState(existingFormulas);
  const [editIndex, setEditIndex] = useState(-1);
  const [isAdd, setIsAdd] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  
  // Current formula being edited
  const [currentFormula, setCurrentFormula] = useState({
    inputFields: [], // Changed to array for multiple inputs
    outputField: '',
    formula: '',
    formulaTokens: [], // Array of {type: 'field'|'operator'|'function'|'text', value: string}
    description: ''
  });
  
  // Form errors
  const [formErrors, setFormErrors] = useState({
    inputFields: '',
    outputField: '',
    formula: ''
  });
  
  // Set existing formulas when they change
  useEffect(() => {
    // Convert existing formulas to match our expected format
    const updatedFormulas = existingFormulas.map(formula => ({
      ...formula,
      // Ensure inputFields is an array (backward compatibility)
      inputFields: formula.inputField ? 
        [formula.inputField] : 
        (formula.inputFields || [])
    }));
    setFormulas(updatedFormulas);
  }, [existingFormulas]);
  
  // Math operators and functions for reference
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
    { name: 'floor', description: 'Round down' },
    { name: 'ceil', description: 'Round up' },
    { name: 'min', description: 'Minimum of values' },
    { name: 'max', description: 'Maximum of values' },
    { name: 'pow', description: 'Power function' }
  ];
  
  // Convert tokens array to formula string
  const tokensToFormula = (tokens) => {
    return tokens.map(token => token.value).join('');
  };

  // Parse formula string into tokens (for backward compatibility with existing formulas)
  const parseFormulaToTokens = (formulaString) => {
    if (!formulaString) return [];

    const tokens = [];
    const inputFieldNames = inputMeasurements.map(m => m.name);
    const functionNames = mathFunctions.map(f => f.name);
    const operators = mathOperators.map(o => o.symbol);

    let remaining = formulaString;
    let position = 0;

    while (position < remaining.length) {
      let matched = false;

      // Try to match input field names (longest first to avoid partial matches)
      const sortedFields = [...inputFieldNames].sort((a, b) => b.length - a.length);
      for (const field of sortedFields) {
        if (remaining.substring(position).startsWith(field)) {
          tokens.push({ type: 'field', value: field });
          position += field.length;
          matched = true;
          break;
        }
      }
      if (matched) continue;

      // Try to match function names
      for (const func of functionNames) {
        if (remaining.substring(position).startsWith(func)) {
          tokens.push({ type: 'function', value: func });
          position += func.length;
          matched = true;
          break;
        }
      }
      if (matched) continue;

      // Try to match operators
      for (const op of operators) {
        if (remaining.substring(position).startsWith(op)) {
          tokens.push({ type: 'operator', value: op });
          position += op.length;
          matched = true;
          break;
        }
      }
      if (matched) continue;

      // Match any other character as text (numbers, spaces, etc.)
      const char = remaining[position];
      // Combine consecutive non-special characters
      if (tokens.length > 0 && tokens[tokens.length - 1].type === 'text') {
        tokens[tokens.length - 1].value += char;
      } else {
        tokens.push({ type: 'text', value: char });
      }
      position++;
    }

    return tokens;
  };

  // Initialize current formula when adding a new one
  const handleAddClick = () => {
    setCurrentFormula({
      inputFields: inputMeasurements.length > 0 ? [inputMeasurements[0].name] : [],
      outputField: outputMeasurements.length > 0 ? outputMeasurements[0].name : '',
      formula: '',
      formulaTokens: [],
      description: ''
    });
    setFormErrors({});
    setIsAdd(true);
    setEditIndex(-1);
  };
  
  // Form change handlers
  const handleChange = (e) => {
    const { name, value } = e.target;
    setCurrentFormula(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when field is changed
    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };
  
  // Handle input fields selection (multiple)
  const handleInputFieldsChange = (event, newValue) => {
    setCurrentFormula(prev => ({
      ...prev,
      inputFields: newValue
    }));
    
    if (formErrors.inputFields) {
      setFormErrors(prev => ({
        ...prev,
        inputFields: ''
      }));
    }
  };
  
  // Sync formulaTokens to formula string whenever tokens change
  useEffect(() => {
    if (currentFormula.formulaTokens) {
      const formulaString = currentFormula.formulaTokens.length > 0
        ? tokensToFormula(currentFormula.formulaTokens)
        : '';

      // Only update if the formula string actually changed
      if (formulaString !== currentFormula.formula) {
        setCurrentFormula(prev => ({
          ...prev,
          formula: formulaString
        }));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentFormula.formulaTokens]);

  // Start editing an existing formula
  const handleEditClick = (index) => {
    // Ensure inputFields is an array for backward compatibility
    const formula = formulas[index];
    const parsedTokens = parseFormulaToTokens(formula.formula);

    setCurrentFormula({
      ...formula,
      inputFields: formula.inputField ?
        [formula.inputField] :
        (formula.inputFields || []),
      formulaTokens: parsedTokens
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
  
  // Delete a formula
  const handleDeleteClick = (index) => {
    if (window.confirm('Are you sure you want to delete this formula?')) {
      const updatedFormulas = [...formulas];
      updatedFormulas.splice(index, 1);
      setFormulas(updatedFormulas);
    }
  };
  
  // Validate the current formula form
  const validateForm = () => {
    const errors = {};
    let isValid = true;
    
    if (!currentFormula.inputFields || currentFormula.inputFields.length === 0) {
      errors.inputFields = 'At least one input field is required';
      isValid = false;
    }
    
    if (!currentFormula.outputField) {
      errors.outputField = 'Output field is required';
      isValid = false;
    }
    
    if (!currentFormula.formula.trim()) {
      errors.formula = 'Formula is required';
      isValid = false;
    }
    
    setFormErrors(errors);
    return isValid;
  };
  
  // Save the current formula (add or update)
  const handleSaveFormula = () => {
    if (!validateForm()) {
      return;
    }
    
    // Create a copy that includes both inputFields array and inputField for compatibility
    const formulaToSave = {
      ...currentFormula,
      // Keep the first input as inputField for backward compatibility
      inputField: currentFormula.inputFields[0] || ''
    };
    
    if (isAdd) {
      // Add new formula
      setFormulas([...formulas, formulaToSave]);
    } else {
      // Update existing formula
      const updatedFormulas = [...formulas];
      updatedFormulas[editIndex] = formulaToSave;
      setFormulas(updatedFormulas);
    }
    
    // Reset form state
    setIsAdd(false);
    setEditIndex(-1);
    setFormErrors({});
    setSuccess(`Formula ${isAdd ? 'added' : 'updated'} successfully`);
  };
  
  // Insert input field name into formula as a token
  const handleInsertInputField = (fieldName) => {
    setCurrentFormula(prev => ({
      ...prev,
      formulaTokens: [...prev.formulaTokens, { type: 'field', value: fieldName }]
    }));
  };

  // Insert math operator into formula as a token
  const handleInsertOperator = (operator) => {
    setCurrentFormula(prev => ({
      ...prev,
      formulaTokens: [...prev.formulaTokens, { type: 'operator', value: operator }]
    }));
  };

  // Insert math function into formula as tokens
  const handleInsertFunction = (funcName) => {
    setCurrentFormula(prev => ({
      ...prev,
      formulaTokens: [
        ...prev.formulaTokens,
        { type: 'function', value: funcName },
        { type: 'operator', value: '(' }
      ]
    }));
  };

  // Remove a token from the formula
  const handleRemoveToken = (index) => {
    setCurrentFormula(prev => ({
      ...prev,
      formulaTokens: prev.formulaTokens.filter((_, i) => i !== index)
    }));
  };

  // Add text token (for numbers and spaces)
  const handleAddText = (text) => {
    if (!text) return;

    setCurrentFormula(prev => ({
      ...prev,
      formulaTokens: [...prev.formulaTokens, { type: 'text', value: text }]
    }));
  };
  
  // Save all formulas to the device
  const handleSaveAll = async () => {
    try {
      setIsLoading(true);
      setError(null);
      setSuccess(null);
      
      // Format formulas for API - ensure they have both inputField and inputFields
      const formattedFormulas = formulas.map(formula => ({
        ...formula,
        // Ensure each has inputField for backward compatibility
        inputField: formula.inputField || (formula.inputFields && formula.inputFields[0]) || ''
      }));
      
      const response = await ProjectService.defineFormulas(deviceId, { formulas: formattedFormulas });
      
      setSuccess('All formulas saved successfully!');
      
      // Call the success callback
      if (onSaveSuccess) {
        onSaveSuccess(formattedFormulas);
      }
    } catch (err) {
      console.error('Error saving formulas:', err);
      setError(err.response?.data?.message || 'Failed to save formulas');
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
          Calculation Formulas
        </Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={handleAddClick}
          disabled={isAdd || editIndex !== -1 || !inputMeasurements.length || !outputMeasurements.length}
        >
          Add Formula
        </Button>
      </Box>
      
      {/* Description */}
      <Typography variant="body1" paragraph>
        Define formulas that calculate output measurements based on multiple input values. 
        Each formula connects one or more input keys to a specific output key through a mathematical equation.
      </Typography>
      
      {/* Warning if no measurements defined */}
      {(inputMeasurements.length === 0 || outputMeasurements.length === 0) && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          <AlertTitle>Missing Measurements</AlertTitle>
          {inputMeasurements.length === 0 && outputMeasurements.length === 0 ? (
            'You need to define both input and output measurements before you can create formulas.'
          ) : inputMeasurements.length === 0 ? (
            'You need to define input measurements before you can create formulas.'
          ) : (
            'You need to define output measurements before you can create formulas.'
          )}
        </Alert>
      )}
      
      {/* Current formula form (add/edit) */}
      {(isAdd || editIndex !== -1) && (
        <Paper sx={{ p: 3, mb: 3, border: '1px dashed', borderColor: 'primary.main' }}>
          <Typography variant="h6" gutterBottom>
            {isAdd ? 'Add New Formula' : 'Edit Formula'}
          </Typography>
          <Grid container spacing={3}>
            {/* Output Field */}
            <Grid item xs={12} md={6}>
              <FormControl fullWidth error={!!formErrors.outputField} required>
                <InputLabel id="output-field-label">Output Field</InputLabel>
                <Select
                  labelId="output-field-label"
                  name="outputField"
                  value={currentFormula.outputField}
                  onChange={handleChange}
                  label="Output Field"
                >
                  {outputMeasurements.map((output) => (
                    <MenuItem key={output.name} value={output.name}>
                      {output.name} ({output.unit})
                    </MenuItem>
                  ))}
                </Select>
                {formErrors.outputField && <FormHelperText>{formErrors.outputField}</FormHelperText>}
                <FormHelperText>The measurement this formula will calculate</FormHelperText>
              </FormControl>
            </Grid>
            
            {/* Input Fields (Multiple Selection) */}
            <Grid item xs={12} md={6}>
              <Autocomplete
                multiple
                id="input-fields-select"
                options={inputMeasurements.map(m => m.name)}
                value={currentFormula.inputFields}
                onChange={handleInputFieldsChange}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Input Fields"
                    error={!!formErrors.inputFields}
                    helperText={formErrors.inputFields || "Select all input measurements used in this formula"}
                    required
                  />
                )}
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => {
                    const measurement = inputMeasurements.find(m => m.name === option);
                    return (
                      <Chip
                        label={`${option} ${measurement ? `(${measurement.unit})` : ''}`}
                        {...getTagProps({ index })}
                        color="primary"
                      />
                    );
                  })
                }
              />
            </Grid>
            
            {/* Formula - Token-based Display */}
            <Grid item xs={12}>
              <Box sx={{ mb: 1 }}>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                  Formula {formErrors.formula && <span style={{ color: 'error.main' }}>*</span>}
                </Typography>
                <Paper
                  variant="outlined"
                  sx={{
                    p: 2,
                    minHeight: 60,
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 0.5,
                    alignItems: 'center',
                    border: formErrors.formula ? '1px solid' : undefined,
                    borderColor: formErrors.formula ? 'error.main' : undefined,
                    bgcolor: 'background.default'
                  }}
                >
                  {currentFormula.formulaTokens.length === 0 ? (
                    <Typography variant="body2" color="textSecondary">
                      Click on fields, operators, and functions below to build your formula
                    </Typography>
                  ) : (
                    currentFormula.formulaTokens.map((token, index) => {
                      if (token.type === 'field') {
                        // Field tokens are rendered as non-editable chips
                        const measurement = inputMeasurements.find(m => m.name === token.value);
                        return (
                          <Chip
                            key={index}
                            label={`${token.value}${measurement ? ` (${measurement.unit})` : ''}`}
                            onDelete={() => handleRemoveToken(index)}
                            color="primary"
                            size="small"
                            sx={{ fontWeight: 600 }}
                          />
                        );
                      } else if (token.type === 'function') {
                        // Function tokens are rendered as chips
                        return (
                          <Chip
                            key={index}
                            label={token.value}
                            onDelete={() => handleRemoveToken(index)}
                            color="info"
                            size="small"
                            icon={<FunctionsIcon fontSize="small" />}
                          />
                        );
                      } else if (token.type === 'operator') {
                        // Operator tokens are rendered as chips
                        return (
                          <Chip
                            key={index}
                            label={token.value}
                            onDelete={() => handleRemoveToken(index)}
                            color="secondary"
                            size="small"
                            variant="outlined"
                          />
                        );
                      } else {
                        // Text tokens (numbers, spaces) are rendered as editable chips
                        return (
                          <Chip
                            key={index}
                            label={token.value}
                            onDelete={() => handleRemoveToken(index)}
                            size="small"
                            variant="outlined"
                          />
                        );
                      }
                    })
                  )}
                </Paper>
                {formErrors.formula && (
                  <FormHelperText error>{formErrors.formula}</FormHelperText>
                )}
                <FormHelperText>
                  Click on fields, operators, and functions below to build your formula. Field names are protected and cannot be edited.
                </FormHelperText>
              </Box>

              {/* Hidden field to store the formula string for validation */}
              <input type="hidden" name="formula" value={currentFormula.formula} />
            </Grid>
            
            {/* Description */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description"
                name="description"
                value={currentFormula.description}
                onChange={handleChange}
                multiline
                rows={2}
                placeholder="Explain what this formula calculates and any relevant details"
              />
            </Grid>
            
            {/* Formula Builder Tools */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" gutterBottom>
                Formula Builder
              </Typography>

              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  Input Fields (Protected - Cannot be edited after insertion):
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {inputMeasurements.map((input) => (
                    <Chip
                      key={input.name}
                      label={`${input.name} (${input.unit})`}
                      onClick={() => handleInsertInputField(input.name)}
                      size="small"
                      color="primary"
                      variant="outlined"
                      clickable
                    />
                  ))}
                </Box>
              </Box>

              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  Operators:
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {mathOperators.map((op) => (
                    <Chip
                      key={op.symbol}
                      label={op.symbol}
                      onClick={() => handleInsertOperator(op.symbol)}
                      size="small"
                      color="secondary"
                      variant="outlined"
                      clickable
                    />
                  ))}
                </Box>
              </Box>

              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  Functions:
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {mathFunctions.map((func) => (
                    <Chip
                      key={func.name}
                      label={func.name}
                      onClick={() => handleInsertFunction(func.name)}
                      size="small"
                      color="info"
                      variant="outlined"
                      clickable
                      icon={<FunctionsIcon fontSize="small" />}
                    />
                  ))}
                </Box>
              </Box>

              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  Add Numbers or Text:
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                  <TextField
                    id="text-input"
                    size="small"
                    placeholder="Enter numbers, spaces, or text"
                    sx={{ flex: 1, maxWidth: 300 }}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        const input = e.target;
                        if (input.value.trim()) {
                          handleAddText(input.value);
                          input.value = '';
                        }
                      }
                    }}
                  />
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => {
                      const input = document.getElementById('text-input');
                      if (input && input.value.trim()) {
                        handleAddText(input.value);
                        input.value = '';
                      }
                    }}
                  >
                    Add
                  </Button>
                </Box>
                <FormHelperText>
                  Type numbers, spaces, or any text and press Enter or click Add
                </FormHelperText>
              </Box>
            </Grid>
            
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
                  onClick={handleSaveFormula}
                  startIcon={<SaveIcon />}
                >
                  {isAdd ? 'Add Formula' : 'Update Formula'}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </Paper>
      )}
      
      {/* Formulas List */}
      {formulas.length > 0 ? (
        <TableContainer component={Paper} sx={{ mb: 3 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell width="20%">Output Field</TableCell>
                <TableCell width="20%">Input Fields</TableCell>
                <TableCell width="30%">Formula</TableCell>
                <TableCell width="20%">Description</TableCell>
                <TableCell width="10%">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {formulas.map((formula, index) => (
                <TableRow key={index}>
                  <TableCell>
                    {/* Display output field with its unit */}
                    <Chip 
                      label={`${formula.outputField} ${
                        outputMeasurements.find(m => m.name === formula.outputField)?.unit 
                          ? `(${outputMeasurements.find(m => m.name === formula.outputField)?.unit})` 
                          : ''
                      }`}
                      size="small" 
                      color="primary"
                    />
                  </TableCell>
                  <TableCell>
                    {/* Display all input fields */}
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {(formula.inputFields || [formula.inputField]).filter(Boolean).map((field, i) => (
                        <Chip 
                          key={i}
                          label={field}
                          size="small" 
                          variant="outlined"
                          color="secondary"
                        />
                      ))}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography
                      variant="body2"
                      sx={{
                        fontFamily: 'monospace',
                        bgcolor: 'background.default',
                        p: 1,
                        borderRadius: 1,
                      }}
                    >
                      {formula.formula}
                    </Typography>
                  </TableCell>
                  <TableCell>{formula.description}</TableCell>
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
            No formulas defined yet. Click the 'Add Formula' button to create a new formula.
          </Typography>
        </Paper>
      )}
      
      {/* Action Buttons */}
      {formulas.length > 0 && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
          <Button
            variant="contained"
            color="primary"
            onClick={handleSaveAll}
            disabled={isLoading || isAdd || editIndex !== -1}
            startIcon={isLoading ? <CircularProgress size={24} /> : <SaveIcon />}
          >
            {isLoading ? 'Saving...' : 'Save All Formulas'}
          </Button>
        </Box>
      )}
    </Box>
  );
};

export default FormulaForm;