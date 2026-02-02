// src/components/device/DeviceInputForm.jsx
import React, { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Autocomplete,
  Chip,
  Typography,
  Grid,
  Alert,
  AlertTitle,
  Card,
  CardContent,
  CardActions,
  CircularProgress,
  IconButton,
  Tooltip,
  Badge,
  Collapse,
  List,
  ListItem,
  ListItemText,
  ListItemButton,
  ListItemIcon,
  Paper,
  Divider
} from '@mui/material';
import {
  Add as AddIcon,
  Close as CloseIcon,
  Info as InfoIcon,
  CheckCircle as CheckIcon,
  Link as LinkIcon,
  Lightbulb as SuggestionIcon,
  AutoAwesome as AutoIcon,
  Search as SearchIcon
} from '@mui/icons-material';

// Services
import StandardizedFieldService from '../../services/standardizedField.service';
import DeviceService from '../../services/device.service';

/**
 * DeviceInputForm Component
 * 
 * Enhanced form for creating device inputs with intelligent suggestions
 * from standardized assessment fields
 * 
 * Features:
 * - Real-time suggestions as user types
 * - Auto-populate from standardized fields
 * - Visual confidence indicators
 * - Domain/category filtering
 * - Multiple input modes (single/bulk)
 */
const DeviceInputForm = ({ deviceId, onSuccess, onCancel }) => {
  // ==================== STATE ====================
  
  // Form data
  const [inputName, setInputName] = useState('');
  const [description, setDescription] = useState('');
  const [unit, setUnit] = useState('');
  const [inputType, setInputType] = useState('number');
  const [required, setRequired] = useState(true);
  const [minValue, setMinValue] = useState('');
  const [maxValue, setMaxValue] = useState('');
  const [defaultValue, setDefaultValue] = useState('');
  const [order, setOrder] = useState(0);
  
  // Standardized field linking
  const [selectedStandardizedField, setSelectedStandardizedField] = useState(null);
  const [autoLink, setAutoLink] = useState(true);
  const [customField, setCustomField] = useState(false);
  
  // Suggestions
  const [suggestions, setSuggestions] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestionSearch, setSuggestionSearch] = useState('');
  
  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  // ==================== EFFECTS ====================
  
  // Fetch suggestions when input name changes (debounced)
  useEffect(() => {
    if (inputName.length >= 2 && !customField) {
      const timer = setTimeout(() => {
        fetchSuggestions(inputName);
      }, 500);
      
      return () => clearTimeout(timer);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [inputName, customField]);

  // ==================== FUNCTIONS ====================
  
  /**
   * Fetch suggestions from standardized fields API
   */
  const fetchSuggestions = async (searchTerm) => {
    if (!searchTerm || searchTerm.length < 2) return;
    
    setLoadingSuggestions(true);
    try {
      const response = await DeviceService.getInputSuggestions(deviceId, {
        name: searchTerm,
        limit: 5
      });
      
      if (response.success && response.data.length > 0) {
        setSuggestions(response.data);
        setShowSuggestions(true);
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    } catch (err) {
      console.error('Error fetching suggestions:', err);
    } finally {
      setLoadingSuggestions(false);
    }
  };

  /**
   * Apply standardized field to form
   */
  const applyStandardizedField = (field) => {
    setSelectedStandardizedField(field);
    setInputName(field.displayName);
    setDescription(field.description);
    setUnit(field.unit || '');
    setInputType(field.dataType || 'number');
    
    if (field.validationRules) {
      if (field.validationRules.required !== undefined) {
        setRequired(field.validationRules.required);
      }
      if (field.validationRules.min !== null) {
        setMinValue(field.validationRules.min.toString());
      }
      if (field.validationRules.max !== null) {
        setMaxValue(field.validationRules.max.toString());
      }
    }
    
    if (field.defaultValue !== null) {
      setDefaultValue(field.defaultValue.toString());
    }
    
    setShowSuggestions(false);
  };

  /**
   * Clear standardized field selection
   */
  const clearStandardizedField = () => {
    setSelectedStandardizedField(null);
    setCustomField(true);
  };

  /**
   * Submit form
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    
    // Validation
    if (!inputName.trim()) {
      setError('Input name is required');
      return;
    }
    if (!description.trim()) {
      setError('Description is required');
      return;
    }
    if (!unit.trim()) {
      setError('Unit is required');
      return;
    }
    
    setLoading(true);
    
    try {
      const inputData = {
        name: inputName.trim(),
        description: description.trim(),
        unit: unit.trim(),
        inputType,
        required,
        minValue: minValue ? parseFloat(minValue) : null,
        maxValue: maxValue ? parseFloat(maxValue) : null,
        defaultValue: defaultValue || null,
        order,
        standardizedFieldId: selectedStandardizedField?._id || null,
        customField: !selectedStandardizedField
      };
      
      const response = await DeviceService.addInput(deviceId, inputData, {
        autoLink
      });
      
      if (response.success) {
        setSuccess(true);
        if (onSuccess) {
          onSuccess(response.data, response.suggestions);
        }
        
        // Reset form
        resetForm();
        
        // Show success message briefly
        setTimeout(() => setSuccess(false), 3000);
      }
    } catch (err) {
      console.error('Error adding input:', err);
      setError(err.message || 'Failed to add input');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Reset form to initial state
   */
  const resetForm = () => {
    setInputName('');
    setDescription('');
    setUnit('');
    setInputType('number');
    setRequired(true);
    setMinValue('');
    setMaxValue('');
    setDefaultValue('');
    setSelectedStandardizedField(null);
    setCustomField(false);
    setSuggestions([]);
    setShowSuggestions(false);
  };

  /**
   * Get confidence color based on match score
   */
  const getConfidenceColor = (matchScore) => {
    if (matchScore >= 90) return 'success';
    if (matchScore >= 70) return 'info';
    if (matchScore >= 50) return 'warning';
    return 'default';
  };

  // ==================== RENDER ====================
  
  return (
    <Card elevation={2}>
      <CardContent>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <AddIcon color="primary" />
          Add Device Input
          {loadingSuggestions && (
            <CircularProgress size={20} sx={{ ml: 2 }} />
          )}
        </Typography>

        {/* Success Alert */}
        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            <AlertTitle>Success</AlertTitle>
            Input added successfully!
          </Alert>
        )}

        {/* Error Alert */}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
            <AlertTitle>Error</AlertTitle>
            {error}
          </Alert>
        )}

        {/* Standardized Field Badge */}
        {selectedStandardizedField && (
          <Alert 
            severity="success" 
            icon={<LinkIcon />}
            sx={{ mb: 2 }}
            action={
              <IconButton size="small" onClick={clearStandardizedField}>
                <CloseIcon fontSize="small" />
              </IconButton>
            }
          >
            <AlertTitle>Linked to Standardized Field</AlertTitle>
            <Typography variant="body2">
              <strong>{selectedStandardizedField.fieldCode}</strong> - {selectedStandardizedField.domain}/{selectedStandardizedField.subCategory}
            </Typography>
            <Typography variant="caption">
              This input will be automatically mapped to assessment data using standardized field definitions.
            </Typography>
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            {/* Input Name with Suggestions */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                required
                label="Input Name"
                value={inputName}
                onChange={(e) => setInputName(e.target.value)}
                placeholder="e.g., Shoulder Width, Hip Width, Seat Depth"
                helperText={customField ? "Creating custom field (no suggestions)" : "Start typing to see standardized field suggestions"}
                InputProps={{
                  endAdornment: suggestions.length > 0 && (
                    <Tooltip title="View suggestions">
                      <IconButton size="small" onClick={() => setShowSuggestions(!showSuggestions)}>
                        <Badge badgeContent={suggestions.length} color="primary">
                          <SuggestionIcon color="action" />
                        </Badge>
                      </IconButton>
                    </Tooltip>
                  )
                }}
              />
              
              {/* Suggestions Dropdown */}
              <Collapse in={showSuggestions && suggestions.length > 0}>
                <Paper sx={{ mt: 1, p: 1, maxHeight: 300, overflow: 'auto' }}>
                  <Typography variant="caption" color="text.secondary" sx={{ px: 2, py: 1, display: 'block' }}>
                    <SuggestionIcon fontSize="small" sx={{ mr: 0.5, verticalAlign: 'middle' }} />
                    Suggested Standardized Fields
                  </Typography>
                  <Divider />
                  <List dense>
                    {suggestions.map((suggestion, index) => (
                      <ListItemButton 
                        key={suggestion.id}
                        onClick={() => applyStandardizedField(suggestion)}
                        sx={{ 
                          borderRadius: 1,
                          mb: 0.5,
                          '&:hover': {
                            backgroundColor: 'action.hover'
                          }
                        }}
                      >
                        <ListItemIcon>
                          <Chip 
                            label={`${suggestion.matchScore}%`}
                            size="small"
                            color={getConfidenceColor(suggestion.matchScore)}
                          />
                        </ListItemIcon>
                        <ListItemText
                          primary={suggestion.displayName}
                          secondary={
                            <Box>
                              <Typography variant="caption" component="span">
                                {suggestion.fieldCode} • {suggestion.domain}/{suggestion.subCategory}
                              </Typography>
                              <br />
                              <Typography variant="caption" color="text.secondary">
                                {suggestion.description.substring(0, 80)}...
                              </Typography>
                            </Box>
                          }
                        />
                        <Chip 
                          label={`${suggestion.usageCount} uses`}
                          size="small"
                          variant="outlined"
                        />
                      </ListItemButton>
                    ))}
                  </List>
                </Paper>
              </Collapse>
            </Grid>

            {/* Description */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                required
                multiline
                rows={2}
                label="Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what this input measures and how it should be collected"
              />
            </Grid>

            {/* Unit and Type */}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                label="Unit"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="e.g., cm, kg, degrees"
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Data Type</InputLabel>
                <Select
                  value={inputType}
                  onChange={(e) => setInputType(e.target.value)}
                  label="Data Type"
                >
                  <MenuItem value="number">Number</MenuItem>
                  <MenuItem value="text">Text</MenuItem>
                  <MenuItem value="boolean">Boolean</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            {/* Validation Rules */}
            {inputType === 'number' && (
              <>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Min Value"
                    value={minValue}
                    onChange={(e) => setMinValue(e.target.value)}
                    placeholder="Optional"
                  />
                </Grid>

                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Max Value"
                    value={maxValue}
                    onChange={(e) => setMaxValue(e.target.value)}
                    placeholder="Optional"
                  />
                </Grid>

                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Default Value"
                    value={defaultValue}
                    onChange={(e) => setDefaultValue(e.target.value)}
                    placeholder="Optional"
                  />
                </Grid>
              </>
            )}

            {/* Required Toggle */}
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Required</InputLabel>
                <Select
                  value={required}
                  onChange={(e) => setRequired(e.target.value)}
                  label="Required"
                >
                  <MenuItem value={true}>Yes - This input is required</MenuItem>
                  <MenuItem value={false}>No - This input is optional</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            {/* Auto-Link Option */}
            {!selectedStandardizedField && (
              <Grid item xs={12}>
                <Alert severity="info" icon={<AutoIcon />}>
                  <Typography variant="body2">
                    Auto-link is {autoLink ? 'enabled' : 'disabled'}. 
                    {autoLink 
                      ? ' The system will automatically link this input to a standardized field if an exact match is found.'
                      : ' You can manually link to a standardized field later.'}
                  </Typography>
                  <Button 
                    size="small" 
                    onClick={() => setAutoLink(!autoLink)}
                    sx={{ mt: 1 }}
                  >
                    {autoLink ? 'Disable' : 'Enable'} Auto-Link
                  </Button>
                </Alert>
              </Grid>
            )}
          </Grid>
        </Box>
      </CardContent>

      <CardActions sx={{ justifyContent: 'space-between', px: 2, pb: 2 }}>
        <Button
          onClick={onCancel || resetForm}
          disabled={loading}
        >
          {onCancel ? 'Cancel' : 'Reset'}
        </Button>
        
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={loading}
          startIcon={loading ? <CircularProgress size={16} /> : <AddIcon />}
        >
          {loading ? 'Adding...' : 'Add Input'}
        </Button>
      </CardActions>
    </Card>
  );
};

export default DeviceInputForm;