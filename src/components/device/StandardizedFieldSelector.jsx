// src/components/devices/StandardizedFieldSelector.jsx
import React, { useState, useEffect, useCallback } from 'react';
import {
  Autocomplete,
  TextField,
  Box,
  Typography,
  Chip,
  Paper,
  Grid,
  CircularProgress,
  Alert,
  Tooltip,
  IconButton,
  Badge,
  Collapse,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Button
} from '@mui/material';
import {
  Search as SearchIcon,
  TrendingUp as PopularIcon,
  Link as LinkIcon,
  Info as InfoIcon,
  CheckCircle as CheckIcon,
  Warning as WarningIcon,
  Close as CloseIcon,
  ExpandMore as ExpandIcon,
  ExpandLess as CollapseIcon,
  Lightbulb as SuggestionIcon
} from '@mui/icons-material';
import { debounce } from 'lodash';

// Services
import StandardizedFieldService from '../../services/standardizedField.service';

/**
 * StandardizedFieldSelector Component
 * 
 * Provides intelligent autocomplete for selecting standardized assessment fields
 * when creating device inputs. Shows suggestions, confidence scores, and usage statistics.
 * 
 * @param {Object} props
 * @param {string} props.value - Currently selected standardized field ID
 * @param {Function} props.onChange - Callback when field is selected (fieldId, fieldData)
 * @param {string} props.inputName - Name of the device input (used for suggestions)
 * @param {string} props.deviceType - Type of device for relevance filtering
 * @param {string} props.domain - Optional domain filter
 * @param {string} props.subCategory - Optional subcategory filter
 * @param {boolean} props.required - Whether field selection is required
 * @param {boolean} props.disabled - Whether selector is disabled
 * @param {Function} props.onSkip - Callback when user chooses to skip linking
 */
const StandardizedFieldSelector = ({
  value,
  onChange,
  inputName = '',
  deviceType = null,
  domain = null,
  subCategory = null,
  required = false,
  disabled = false,
  onSkip = null
}) => {
  // State
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [selectedField, setSelectedField] = useState(null);
  const [suggestions, setSuggestions] = useState(null);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [showDetails, setShowDetails] = useState(false);
  const [error, setError] = useState(null);

  // Fetch initial suggestions based on input name
  useEffect(() => {
    if (inputName && inputName.length >= 2) {
      fetchSuggestions(inputName);
    }
  }, [inputName]);

  // Fetch field details if value is provided
  useEffect(() => {
    if (value) {
      fetchFieldDetails(value);
    }
  }, [value]);

  /**
   * Fetch suggestions for the input name
   */
  const fetchSuggestions = async (searchTerm) => {
    if (!searchTerm || searchTerm.length < 2) return;

    try {
      setLoading(true);
      setError(null);

      const response = await StandardizedFieldService.getFieldSuggestions({
        inputName: searchTerm,
        deviceType,
        domain,
        subCategory
      });

      if (response.success) {
        setSuggestions(response);
        
        // If exact match found, auto-select it
        if (response.exactMatch && response.suggestion) {
          handleSelectField(response.suggestion);
        }
      }
    } catch (err) {
      console.error('Error fetching suggestions:', err);
      setError('Failed to load suggestions');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Fetch field details by ID
   */
  const fetchFieldDetails = async (fieldId) => {
    try {
      const response = await StandardizedFieldService.getStandardizedField(fieldId);
      if (response.success) {
        setSelectedField(response.data);
      }
    } catch (err) {
      console.error('Error fetching field details:', err);
    }
  };

  /**
   * Search for fields (debounced)
   */
  const searchFields = useCallback(
    debounce(async (searchTerm) => {
      if (!searchTerm || searchTerm.length < 2) {
        setOptions([]);
        return;
      }

      try {
        setLoading(true);
        const response = await StandardizedFieldService.searchStandardizedFields({
          q: searchTerm,
          domain,
          subCategory,
          dataType: 'number', // Most device inputs are numeric
          limit: 10
        });

        if (response.success) {
          setOptions(response.data || []);
        }
      } catch (err) {
        console.error('Error searching fields:', err);
      } finally {
        setLoading(false);
      }
    }, 500),
    [domain, subCategory]
  );

  /**
   * Handle input change in autocomplete
   */
  const handleInputChange = (event, newInputValue) => {
    setInputValue(newInputValue);
    if (newInputValue && newInputValue.length >= 2) {
      searchFields(newInputValue);
    }
  };

  /**
   * Handle field selection
   */
  const handleSelectField = (field) => {
    if (!field) {
      setSelectedField(null);
      onChange(null, null);
      return;
    }

    const fieldData = {
      standardizedFieldId: field.standardizedField || field._id,
      fieldCode: field.fieldCode,
      displayName: field.displayName,
      description: field.description,
      dataType: field.dataType,
      unit: field.unit,
      domain: field.domain,
      subCategory: field.subCategory,
      validationRules: field.validationRules
    };

    setSelectedField(fieldData);
    onChange(fieldData.standardizedFieldId, fieldData);
    setShowSuggestions(false);
  };

  /**
   * Get confidence color
   */
  const getConfidenceColor = (confidence) => {
    if (confidence >= 80) return 'success';
    if (confidence >= 60) return 'info';
    if (confidence >= 40) return 'warning';
    return 'default';
  };

  /**
   * Render suggestion card
   */
  const renderSuggestion = (suggestion, isPrimary = false) => (
    <Paper
      elevation={isPrimary ? 3 : 1}
      sx={{
        p: 2,
        mb: 1,
        border: isPrimary ? 2 : 1,
        borderColor: isPrimary ? 'primary.main' : 'divider',
        cursor: 'pointer',
        transition: 'all 0.2s',
        '&:hover': {
          borderColor: 'primary.main',
          transform: 'translateY(-2px)',
          boxShadow: 3
        }
      }}
      onClick={() => handleSelectField(suggestion)}
    >
      <Box sx={{ display: 'flex', alignItems: 'start', justifyContent: 'space-between' }}>
        <Box sx={{ flex: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <Typography variant="subtitle1" fontWeight={600}>
              {suggestion.displayName}
            </Typography>
            {isPrimary && (
              <Chip
                label="Best Match"
                size="small"
                color="primary"
                icon={<CheckIcon />}
              />
            )}
          </Box>
          
          <Typography variant="body2" color="text.secondary" gutterBottom>
            {suggestion.description}
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1 }}>
            <Chip
              label={suggestion.fieldCode}
              size="small"
              variant="outlined"
            />
            <Chip
              label={`${suggestion.unit}`}
              size="small"
              variant="outlined"
            />
            <Chip
              label={`${suggestion.domain} • ${suggestion.subCategory}`}
              size="small"
              variant="outlined"
            />
            {suggestion.usageCount > 0 && (
              <Chip
                label={`Used ${suggestion.usageCount} times`}
                size="small"
                icon={<PopularIcon />}
                color="info"
              />
            )}
          </Box>
        </Box>
        
        <Box sx={{ ml: 2, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <Badge
            badgeContent={`${suggestion.confidence}%`}
            color={getConfidenceColor(suggestion.confidence)}
            sx={{ mb: 1 }}
          >
            <LinkIcon color="action" />
          </Badge>
          <Typography variant="caption" color="text.secondary">
            Confidence
          </Typography>
        </Box>
      </Box>
      
      {suggestion.mappingHints?.clinicalNotes && (
        <Alert severity="info" icon={<InfoIcon />} sx={{ mt: 2 }}>
          <Typography variant="caption">
            <strong>Note:</strong> {suggestion.mappingHints.clinicalNotes}
          </Typography>
        </Alert>
      )}
    </Paper>
  );

  return (
    <Box>
      {/* Autocomplete Field */}
      <Autocomplete
        value={selectedField}
        onChange={(event, newValue) => handleSelectField(newValue)}
        inputValue={inputValue}
        onInputChange={handleInputChange}
        options={options}
        getOptionLabel={(option) => option.displayName || ''}
        loading={loading}
        disabled={disabled}
        fullWidth
        renderInput={(params) => (
          <TextField
            {...params}
            label="Link to Standardized Field (Optional)"
            placeholder="Search for standardized assessment field..."
            helperText="Linking to a standardized field enables automatic mapping from assessments"
            InputProps={{
              ...params.InputProps,
              startAdornment: <SearchIcon color="action" sx={{ mr: 1 }} />,
              endAdornment: (
                <>
                  {loading && <CircularProgress size={20} />}
                  {params.InputProps.endAdornment}
                </>
              )
            }}
          />
        )}
        renderOption={(props, option) => (
          <li {...props}>
            <Box sx={{ width: '100%' }}>
              <Typography variant="subtitle2">{option.displayName}</Typography>
              <Typography variant="caption" color="text.secondary">
                {option.fieldCode} • {option.unit}
              </Typography>
            </Box>
          </li>
        )}
      />

      {/* Error Message */}
      {error && (
        <Alert severity="error" sx={{ mt: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Suggestions Section */}
      {suggestions && showSuggestions && !selectedField && (
        <Box sx={{ mt: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <SuggestionIcon color="primary" />
              <Typography variant="h6">
                Suggestions for "{inputName}"
              </Typography>
            </Box>
            <IconButton size="small" onClick={() => setShowSuggestions(false)}>
              <CloseIcon />
            </IconButton>
          </Box>

          {suggestions.exactMatch && suggestions.suggestion && (
            <Box sx={{ mb: 2 }}>
              <Alert severity="success" sx={{ mb: 2 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Perfect Match Found!
                </Typography>
                <Typography variant="body2">
                  We found an exact match in our standardized field database. Click below to use it.
                </Typography>
              </Alert>
              {renderSuggestion(suggestions.suggestion, true)}
            </Box>
          )}

          {!suggestions.exactMatch && suggestions.suggestion && (
            <Box>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Best Match:
              </Typography>
              {renderSuggestion(suggestions.suggestion, true)}
            </Box>
          )}

          {suggestions.alternativeSuggestions && suggestions.alternativeSuggestions.length > 0 && (
            <Box sx={{ mt: 2 }}>
              <Button
                startIcon={showDetails ? <CollapseIcon /> : <ExpandIcon />}
                onClick={() => setShowDetails(!showDetails)}
                size="small"
              >
                {showDetails ? 'Hide' : 'Show'} {suggestions.alternativeSuggestions.length} Alternative Suggestions
              </Button>
              
              <Collapse in={showDetails}>
                <Box sx={{ mt: 2 }}>
                  {suggestions.alternativeSuggestions.map((alt, index) => (
                    <Box key={index}>
                      {renderSuggestion(alt, false)}
                    </Box>
                  ))}
                </Box>
              </Collapse>
            </Box>
          )}

          {onSkip && (
            <Box sx={{ mt: 2, textAlign: 'center' }}>
              <Button
                variant="text"
                onClick={onSkip}
                size="small"
              >
                Skip Linking (Create Custom Field)
              </Button>
            </Box>
          )}
        </Box>
      )}

      {/* Selected Field Details */}
      {selectedField && (
        <Paper elevation={2} sx={{ p: 2, mt: 2, bgcolor: 'success.lighter' }}>
          <Box sx={{ display: 'flex', alignItems: 'start', justifyContent: 'between' }}>
            <Box sx={{ flex: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <CheckIcon color="success" />
                <Typography variant="subtitle1" fontWeight={600}>
                  Linked to: {selectedField.displayName}
                </Typography>
              </Box>
              
              <Typography variant="body2" color="text.secondary" gutterBottom>
                {selectedField.description}
              </Typography>
              
              <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                <Chip label={selectedField.fieldCode} size="small" color="success" />
                <Chip label={`${selectedField.domain} • ${selectedField.subCategory}`} size="small" />
              </Box>
            </Box>
            
            {!required && (
              <Tooltip title="Remove link">
                <IconButton size="small" onClick={() => handleSelectField(null)}>
                  <CloseIcon />
                </IconButton>
              </Tooltip>
            )}
          </Box>
        </Paper>
      )}
    </Box>
  );
};

export default StandardizedFieldSelector;