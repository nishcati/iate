import React, { useState, useEffect } from 'react';
import {
  Box, Button, TextField, Typography, IconButton, Paper, Grid, Alert, AlertTitle,
  Chip, Divider, Stack, CircularProgress, Card, CardContent, CardHeader, CardActions,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Accordion, AccordionSummary, AccordionDetails, FormControl, InputLabel, Select, MenuItem
} from '@mui/material';
import {
  Add as AddIcon, Delete as DeleteIcon, Edit as EditIcon,
  Save as SaveIcon, Cancel as CancelIcon, ExpandMore as ExpandMoreIcon,
  Straighten as RulerIcon, Category as CategoryIcon
} from '@mui/icons-material';
import DeviceService from '../../services/device.service';

const SizeRangeCalculator = ({ deviceId }) => {
  // State management
  const [device, setDevice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [outputMeasurements, setOutputMeasurements] = useState([]);
  const [sizeRanges, setSizeRanges] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const [editingMeasurement, setEditingMeasurement] = useState(null);
  const [newSizeRange, setNewSizeRange] = useState({
    sizeName: '',
    minValue: '',
    maxValue: ''
  });

  // Load device and output measurements
  useEffect(() => {
    const loadDeviceData = async () => {
      try {
        setLoading(true);
        const response = await DeviceService.getDeviceById(deviceId);
        setDevice(response.data);
        
        if (response.data.outputMeasurements) {
          setOutputMeasurements(response.data.outputMeasurements);
          
          // Initialize size ranges if they exist
          const existingRanges = {};
          response.data.outputMeasurements.forEach(measurement => {
            if (measurement.sizeRanges) {
              existingRanges[measurement.name] = measurement.sizeRanges;
            } else {
              existingRanges[measurement.name] = [];
            }
          });
          setSizeRanges(existingRanges);
        }
        
        setLoading(false);
      } catch (err) {
        console.error('Error loading device:', err);
        setError('Failed to load device data. Please try again later.');
        setLoading(false);
      }
    };
    
    loadDeviceData();
  }, [deviceId]);

  // Add a new size range for a measurement
  const handleAddSizeRange = (measurementName) => {
    if (!newSizeRange.sizeName || !newSizeRange.minValue || !newSizeRange.maxValue) {
      setError('Please fill in all fields for the size range.');
      return;
    }

    if (parseFloat(newSizeRange.minValue) >= parseFloat(newSizeRange.maxValue)) {
      setError('Minimum value must be less than maximum value.');
      return;
    }

    const updatedRanges = { ...sizeRanges };
    if (!updatedRanges[measurementName]) {
      updatedRanges[measurementName] = [];
    }

    // Check for overlapping ranges
    const newMin = parseFloat(newSizeRange.minValue);
    const newMax = parseFloat(newSizeRange.maxValue);
    
    const hasOverlap = updatedRanges[measurementName].some(range => {
      const existingMin = parseFloat(range.minValue);
      const existingMax = parseFloat(range.maxValue);
      return (newMin < existingMax && newMax > existingMin);
    });

    if (hasOverlap) {
      setError('Size ranges cannot overlap. Please adjust the values.');
      return;
    }

    updatedRanges[measurementName].push({
      ...newSizeRange,
      id: Date.now() // Simple ID generation
    });

    // Sort ranges by minValue
    updatedRanges[measurementName].sort((a, b) => parseFloat(a.minValue) - parseFloat(b.minValue));

    setSizeRanges(updatedRanges);
    setNewSizeRange({ sizeName: '', minValue: '', maxValue: '' });
    setError(null);
    setSuccess(`Size range "${newSizeRange.sizeName}" added successfully!`);
  };

  // Delete a size range
  const handleDeleteSizeRange = (measurementName, rangeId) => {
    if (window.confirm('Are you sure you want to delete this size range?')) {
      const updatedRanges = { ...sizeRanges };
      updatedRanges[measurementName] = updatedRanges[measurementName].filter(
        range => range.id !== rangeId
      );
      setSizeRanges(updatedRanges);
      setSuccess('Size range deleted successfully!');
    }
  };

  // Save all size ranges to backend
  const handleSaveAllRanges = async () => {
    try {
      setLoading(true);
      setError(null);

      // Validate that we have size ranges to save
      const hasRanges = Object.values(sizeRanges).some(ranges => ranges.length > 0);
      if (!hasRanges) {
        setError('Please add at least one size range before saving.');
        setLoading(false);
        return;
      }

      // Prepare data for backend
      const updatedMeasurements = outputMeasurements.map(measurement => ({
        ...measurement,
        sizeRanges: sizeRanges[measurement.name] || []
      }));

      await DeviceService.defineOutputMeasurements(deviceId, {
        measurements: updatedMeasurements
      });

      setSuccess('Size ranges saved successfully to database!');
    } catch (err) {
      console.error('Error saving size ranges:', err);
      setError(err.message || 'Failed to save size ranges. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Get size for a given value
  const getSizeForValue = (measurementName, value) => {
    const ranges = sizeRanges[measurementName] || [];
    const numValue = parseFloat(value);
    
    const matchingRange = ranges.find(range => 
      numValue >= parseFloat(range.minValue) && numValue <= parseFloat(range.maxValue)
    );
    
    return matchingRange ? matchingRange.sizeName : 'No size defined';
  };

  // Handle form changes
  const handleRangeInputChange = (field, value) => {
    setNewSizeRange(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Clear success message
  const handleCloseSuccess = () => {
    setSuccess(null);
  };

  // Clear error message
  const handleCloseError = () => {
    setError(null);
  };

  if (loading && !device) {
    return (
      <Box display="flex" justifyContent="center" p={4}>
        <CircularProgress />
      </Box>
    );
  }

  if (outputMeasurements.length === 0) {
    return (
      <Paper sx={{ p: 4, textAlign: 'center' }}>
        <CategoryIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
        <Typography variant="h6" gutterBottom>
          No Output Measurements Found
        </Typography>
        <Typography variant="body1" color="text.secondary" paragraph>
          You need to define output measurements in the "Measurements & Formulas" tab first 
          before you can create size ranges.
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Go to the first tab and create some measurement sets with output variables.
        </Typography>
      </Paper>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Error and success alerts */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={handleCloseError}>
          <AlertTitle>Error</AlertTitle>
          {error}
        </Alert>
      )}
      
      {success && (
        <Alert severity="success" sx={{ mb: 3 }} onClose={handleCloseSuccess}>
          <AlertTitle>Success</AlertTitle>
          {success}
        </Alert>
      )}

      {/* Header */}
      <Box display="flex" alignItems="center" mb={3}>
        <RulerIcon sx={{ mr: 2, color: 'primary.main' }} />
        <Box>
          <Typography variant="h5" component="h2">
            Size Range Calculator
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Define size ranges for output measurements to categorize results
          </Typography>
        </Box>
      </Box>

      {/* Description */}
      <Typography variant="body1" paragraph>
        Configure size ranges for each output measurement. When calculations are performed, 
        the results will be automatically categorized into the appropriate size (S, M, L, etc.) 
        based on the ranges you define here.
      </Typography>

      {/* Output Measurements with Size Ranges */}
      <Grid container spacing={3}>
        {outputMeasurements.map((measurement, index) => (
          <Grid item xs={12} key={measurement.name}>
            <Accordion defaultExpanded={index === 0}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                  <Typography variant="h6" sx={{ flexGrow: 1 }}>
                    {measurement.name}
                  </Typography>
                  <Chip
                    label={`${(sizeRanges[measurement.name] || []).length} ranges defined`}
                    color={sizeRanges[measurement.name]?.length > 0 ? 'success' : 'default'}
                    size="small"
                    sx={{ mr: 2 }}
                  />
                </Box>
              </AccordionSummary>
              
              <AccordionDetails>
                <Box>
                  {/* Measurement Info */}
                  <Box sx={{ mb: 3, p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
                    <Typography variant="subtitle2" color="primary" gutterBottom>
                      Measurement Details
                    </Typography>
                    <Typography variant="body2" paragraph>
                      <strong>Description:</strong> {measurement.description}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Unit:</strong> {measurement.unit || 'No unit'}
                    </Typography>
                  </Box>

                  {/* Add New Size Range Form */}
                  <Paper sx={{ p: 2, mb: 3, border: '1px dashed', borderColor: 'primary.main' }}>
                    <Typography variant="subtitle1" gutterBottom>
                      Add New Size Range
                    </Typography>
                    
                    <Grid container spacing={2} alignItems="center">
                      <Grid item xs={12} sm={3}>
                        <TextField
                          fullWidth
                          size="small"
                          label="Size Name"
                          value={newSizeRange.sizeName}
                          onChange={(e) => handleRangeInputChange('sizeName', e.target.value)}
                          placeholder="e.g., S, M, L, XL"
                        />
                      </Grid>
                      <Grid item xs={12} sm={3}>
                        <TextField
                          fullWidth
                          size="small"
                          type="number"
                          label={`Min Value (${measurement.unit || 'units'})`}
                          value={newSizeRange.minValue}
                          onChange={(e) => handleRangeInputChange('minValue', e.target.value)}
                        />
                      </Grid>
                      <Grid item xs={12} sm={3}>
                        <TextField
                          fullWidth
                          size="small"
                          type="number"
                          label={`Max Value (${measurement.unit || 'units'})`}
                          value={newSizeRange.maxValue}
                          onChange={(e) => handleRangeInputChange('maxValue', e.target.value)}
                        />
                      </Grid>
                      <Grid item xs={12} sm={3}>
                        <Button
                          fullWidth
                          variant="contained"
                          onClick={() => handleAddSizeRange(measurement.name)}
                          startIcon={<AddIcon />}
                          disabled={!newSizeRange.sizeName || !newSizeRange.minValue || !newSizeRange.maxValue}
                        >
                          Add Range
                        </Button>
                      </Grid>
                    </Grid>
                  </Paper>

                  {/* Existing Size Ranges Table */}
                  {sizeRanges[measurement.name] && sizeRanges[measurement.name].length > 0 ? (
                    <TableContainer component={Paper} sx={{ mb: 2 }}>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell><strong>Size Name</strong></TableCell>
                            <TableCell><strong>Min Value</strong></TableCell>
                            <TableCell><strong>Max Value</strong></TableCell>
                            <TableCell><strong>Range</strong></TableCell>
                            <TableCell align="center"><strong>Actions</strong></TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {sizeRanges[measurement.name].map((range) => (
                            <TableRow key={range.id}>
                              <TableCell>
                                <Chip 
                                  label={range.sizeName} 
                                  color="primary" 
                                  variant="outlined" 
                                />
                              </TableCell>
                              <TableCell>{range.minValue}</TableCell>
                              <TableCell>{range.maxValue}</TableCell>
                              <TableCell>
                                {range.minValue} - {range.maxValue} {measurement.unit || 'units'}
                              </TableCell>
                              <TableCell align="center">
                                <IconButton
                                  color="error"
                                  size="small"
                                  onClick={() => handleDeleteSizeRange(measurement.name, range.id)}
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
                    <Paper sx={{ p: 3, textAlign: 'center', bgcolor: 'background.default' }}>
                      <Typography variant="body2" color="text.secondary">
                        No size ranges defined for this measurement yet.
                      </Typography>
                    </Paper>
                  )}

                  {/* Size Calculation Preview */}
                  {sizeRanges[measurement.name] && sizeRanges[measurement.name].length > 0 && (
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        Size Calculator Preview
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                        <TextField
                          size="small"
                          type="number"
                          label={`Test Value (${measurement.unit || 'units'})`}
                          placeholder="Enter a value to see its size"
                          onChange={(e) => {
                            const testValue = e.target.value;
                            if (testValue) {
                              const size = getSizeForValue(measurement.name, testValue);
                              // You could show this in a tooltip or separate display
                            }
                          }}
                        />
                        <Typography variant="body2" color="text.secondary">
                          Enter a value to see which size category it falls into
                        </Typography>
                      </Box>
                    </Box>
                  )}
                </Box>
              </AccordionDetails>
            </Accordion>
          </Grid>
        ))}
      </Grid>

      {/* Save Button */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 4 }}>
        <Button
          variant="contained"
          color="primary"
          onClick={handleSaveAllRanges}
          disabled={loading}
          startIcon={loading ? <CircularProgress size={20} /> : <SaveIcon />}
          size="large"
        >
          {loading ? 'Saving...' : 'Save All Size Ranges'}
        </Button>
      </Box>
    </Box>
  );
};

export default SizeRangeCalculator;