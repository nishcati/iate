// src/Pages/assistive/DeviceOrders/CreateGeneralOrderPage.jsx
import React, { useState, useEffect, useContext } from 'react';
import {
  Box,
  Container,
  Paper,
  Typography,
  Button,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Stepper,
  Step,
  StepLabel,
  Card,
  CardContent,
  CardMedia,
  Divider,
  Alert,
  CircularProgress,
  InputAdornment,
  Checkbox,
  FormControlLabel,
  FormGroup,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  useTheme,
  alpha,
  Tooltip
} from '@mui/material';
import {
  Person as PersonIcon,
  Devices as DeviceIcon,
  Calculate as CalculateIcon,
  Build as AccessoriesIcon,
  Check as CheckIcon,
  ArrowForward as NextIcon,
  ArrowBack as BackIcon,
  Save as SaveIcon,
  Image as ImageIcon,
  Visibility as VisibilityIcon,
  Close as CloseIcon,
  Palette as ColorIcon,
  Category as CategoryIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../../contexts/AuthContext';
import DeviceService from '../../../services/device.service';
import DeviceMappingService from '../../../services/deviceMapping.service';
import PatientService from '../../../services/patient.service';

const CreateGeneralOrderPage = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { currentUser } = useContext(AuthContext);
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [devices, setDevices] = useState([]);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [createdOrder, setCreatedOrder] = useState(null);
  const [imageDialog, setImageDialog] = useState({ open: false, image: '', title: '', loading: true, error: false });

  // Patient Data (All required fields)
  const [patientData, setPatientData] = useState({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    gender: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    emergencyContactEmail: '',
    emergencyContactRelationship: '',
    address: ''
  });

  // Device inputs
  const [deviceInputs, setDeviceInputs] = useState([]);
  const [calculatedOutputs, setCalculatedOutputs] = useState([]);

  // Accessories and features
  const [selectedAccessories, setSelectedAccessories] = useState([]);
  const [selectedColors, setSelectedColors] = useState({});
  const [extraFeatures, setExtraFeatures] = useState([]);

  const steps = ['Patient Details', 'Select Device', 'Configure Device', 'Review & Submit'];

  // Fetch devices on mount
  useEffect(() => {
    fetchDevices();
  }, []);

  const fetchDevices = async () => {
    try {
      const response = await DeviceService.getDevices();
      setDevices(response.data || []);
    } catch (error) {
      console.error('Error fetching devices:', error);
    }
  };

  // Calculate outputs when inputs change
  useEffect(() => {
    if (selectedDevice && deviceInputs.length > 0) {
      calculateOutputs();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deviceInputs]);

  const calculateOutputs = () => {
    if (!selectedDevice || !selectedDevice.outputMeasurements) return;

    const inputValuesByName = {};
    deviceInputs.forEach(input => {
      if (input.value !== undefined && input.value !== null && input.value !== '') {
        inputValuesByName[input.name] = parseFloat(input.value) || 0;
      }
    });

    const outputs = selectedDevice.outputMeasurements.map(output => {
      let calculatedValue = 0;

      if (output.equation && output.inputFields && output.inputFields.length > 0) {
        let equation = output.equation;
        const sortedFields = [...output.inputFields].sort((a, b) => b.length - a.length);

        let allFieldsFound = true;
        sortedFields.forEach(fieldName => {
          if (inputValuesByName[fieldName] !== undefined) {
            const value = inputValuesByName[fieldName];
            const parts = equation.split(fieldName);
            equation = parts.join(value);
          } else {
            allFieldsFound = false;
          }
        });

        if (allFieldsFound) {
          try {
            // eslint-disable-next-line no-eval
            const result = eval(equation);
            if (!isNaN(result) && isFinite(result)) {
              calculatedValue = parseFloat(result.toFixed(2));
            }
          } catch (error) {
            console.error('Error evaluating equation:', error);
          }
        }
      }

      return {
        name: output.name,
        description: output.description,
        value: calculatedValue,
        unit: output.unit,
        equation: output.equation
      };
    });

    setCalculatedOutputs(outputs);
  };

  // Handle device selection
  const handleDeviceSelect = (device) => {
    setSelectedDevice(device);

    // Initialize inputs
    if (device.inputMeasurements) {
      const inputs = device.inputMeasurements.map(input => ({
        name: input.name,
        description: input.description,
        unit: input.unit,
        value: '',
        required: input.required,
        supportingImage: input.supportingImage
      }));
      setDeviceInputs(inputs);
    }

    setSelectedAccessories([]);
    setSelectedColors({});
    setExtraFeatures([]);
  };

  // Handle input change
  const handleInputChange = (index, value) => {
    const updatedInputs = [...deviceInputs];
    updatedInputs[index].value = value;
    setDeviceInputs(updatedInputs);
  };

  // Handle accessory toggle
  const handleAccessoryToggle = (accessoryId) => {
    const idString = String(accessoryId);
    setSelectedAccessories(prev => {
      const prevStrings = prev.map(id => String(id));
      if (prevStrings.includes(idString)) {
        return prev.filter(id => String(id) !== idString);
      } else {
        return [...prev, accessoryId];
      }
    });
  };

  // Handle color selection
  const handleColorChange = (category, color) => {
    setSelectedColors(prev => ({
      ...prev,
      [category]: color
    }));
  };

  // Image view helper
  const getImageUrl = (image) => {
    if (!image) return null;
    if (image.startsWith('http://') || image.startsWith('https://')) {
      return image;
    }
    let baseUrl = (process.env.REACT_APP_API_URL || 'http://localhost:5000').replace(/\/api$/, '');
    let cleanPath = image.replace(/^\//, '').replace(/^api\//, '');
    return `${baseUrl}/${cleanPath}`;
  };

  const handleViewImage = (image, title) => {
    setImageDialog({ open: true, image, title, loading: true, error: false });
  };

  const handleImageLoad = () => {
    setImageDialog(prev => ({ ...prev, loading: false }));
  };

  const handleImageError = () => {
    setImageDialog(prev => ({ ...prev, loading: false, error: true }));
  };

  // Validation
  const isStepValid = (step) => {
    switch (step) {
      case 0: // Patient Details
        return patientData.firstName.trim() !== '' &&
               patientData.lastName.trim() !== '' &&
               patientData.dateOfBirth !== '' &&
               patientData.gender !== '' &&
               patientData.emergencyContactName.trim() !== '' &&
               patientData.emergencyContactPhone.trim() !== '';
      case 1: // Select Device
        return selectedDevice !== null;
      case 2: // Configure Device
        const requiredInputs = deviceInputs.filter(input => input.required);
        return requiredInputs.every(input => input.value !== '' && input.value !== null);
      case 3: // Review
        return true;
      default:
        return false;
    }
  };

  // Handle next step
  const handleNext = () => {
    if (isStepValid(activeStep)) {
      setActiveStep((prevStep) => prevStep + 1);
    }
  };

  // Handle back step
  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  // Save as draft
  const handleSaveAsDraft = async () => {
    try {
      setLoading(true);

      const patientPayload = {
        firstName: patientData.firstName,
        lastName: patientData.lastName,
        dateOfBirth: patientData.dateOfBirth,
        gender: patientData.gender,
        contactInfo: {
          name: patientData.emergencyContactName,
          phone: patientData.emergencyContactPhone,
          email: patientData.emergencyContactEmail || '',
          relationship: patientData.emergencyContactRelationship || '',
          address: patientData.address || ''
        },
        // institution: not included for general orders (no clinical institution)
        createdBy: currentUser._id
      };

      const patientResponse = await PatientService.createPatient(patientPayload);
      const patient = patientResponse.data;

      const normalizedExtraFeatures = extraFeatures.map(feature => {
        if (typeof feature === 'string') {
          return {
            key: feature,
            value: feature.charAt(0).toUpperCase() + feature.slice(1),
            category: 'General'
          };
        }
        return feature;
      });

      const mappingData = {
        patient: patient._id,
        // assessment: not included for general orders
        device: selectedDevice._id,
        mappingName: `General Order - ${selectedDevice.name} - ${patient.firstName} ${patient.lastName}`,
        priority: 'medium',
        orderType: 'general',
        orderStatus: 'ordered',
        fieldMappings: deviceInputs.map(input => ({
          deviceInputField: input.name,
          deviceInputLabel: input.description,
          mappingType: 'manual',
          sourceFields: [],
          manualValue: input.value,
          calculatedValue: input.value,
          validationStatus: 'valid'
        })),
        calculatedOutputs: calculatedOutputs.map(output => ({
          outputField: output.name,
          outputLabel: output.description,
          value: output.value,
          unit: output.unit,
          equation: output.equation
        })),
        accessories: selectedAccessories,
        colors: selectedColors,
        extraFeatures: normalizedExtraFeatures,
        status: 'draft',
        confirmed: false
      };

      await DeviceMappingService.createDeviceMapping(mappingData);
      alert('Order saved as draft successfully!');
      navigate('/cp/device-orders');
    } catch (error) {
      console.error('Error saving draft:', error);
      alert('Failed to save draft: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  // Submit order
  const handleSubmit = async () => {
    try {
      setLoading(true);

      const patientPayload = {
        firstName: patientData.firstName,
        lastName: patientData.lastName,
        dateOfBirth: patientData.dateOfBirth,
        gender: patientData.gender,
        contactInfo: {
          name: patientData.emergencyContactName,
          phone: patientData.emergencyContactPhone,
          email: patientData.emergencyContactEmail || '',
          relationship: patientData.emergencyContactRelationship || '',
          address: patientData.address || ''
        },
        // institution: not included for general orders (no clinical institution)
        createdBy: currentUser._id
      };

      const patientResponse = await PatientService.createPatient(patientPayload);
      const patient = patientResponse.data;

      const normalizedExtraFeatures = extraFeatures.map(feature => {
        if (typeof feature === 'string') {
          return {
            key: feature,
            value: feature.charAt(0).toUpperCase() + feature.slice(1),
            category: 'General'
          };
        }
        return feature;
      });

      const mappingData = {
        patient: patient._id,
        // assessment: not included for general orders
        device: selectedDevice._id,
        mappingName: `General Order - ${selectedDevice.name} - ${patient.firstName} ${patient.lastName}`,
        priority: 'medium',
        orderType: 'general',
        orderStatus: 'ordered',
        fieldMappings: deviceInputs.map(input => ({
          deviceInputField: input.name,
          deviceInputLabel: input.description,
          mappingType: 'manual',
          sourceFields: [],
          manualValue: input.value,
          calculatedValue: input.value,
          validationStatus: 'valid'
        })),
        calculatedOutputs: calculatedOutputs.map(output => ({
          outputField: output.name,
          outputLabel: output.description,
          value: output.value,
          unit: output.unit,
          equation: output.equation
        })),
        accessories: selectedAccessories,
        colors: selectedColors,
        extraFeatures: normalizedExtraFeatures,
        status: 'approved',
        confirmed: true,
        confirmedAt: new Date().toISOString()
      };

      const response = await DeviceMappingService.createDeviceMapping(mappingData);
      setCreatedOrder(response.data);
      setShowSuccessDialog(true);
    } catch (error) {
      console.error('Error submitting order:', error);
      alert('Failed to submit order: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  // Render step content
  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Paper sx={{ p: 4 }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <PersonIcon sx={{ mr: 1, color: 'primary.main' }} />
              Patient Information
            </Typography>
            <Divider sx={{ mb: 3 }} />
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Typography variant="subtitle2" color="primary" gutterBottom>
                  Basic Information
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  required
                  label="First Name"
                  value={patientData.firstName}
                  onChange={(e) => setPatientData({ ...patientData, firstName: e.target.value })}
                  error={patientData.firstName === '' && activeStep > 0}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  required
                  label="Last Name"
                  value={patientData.lastName}
                  onChange={(e) => setPatientData({ ...patientData, lastName: e.target.value })}
                  error={patientData.lastName === '' && activeStep > 0}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  required
                  type="date"
                  label="Date of Birth"
                  value={patientData.dateOfBirth}
                  onChange={(e) => setPatientData({ ...patientData, dateOfBirth: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                  error={patientData.dateOfBirth === '' && activeStep > 0}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth required error={patientData.gender === '' && activeStep > 0}>
                  <InputLabel>Gender</InputLabel>
                  <Select
                    value={patientData.gender}
                    onChange={(e) => setPatientData({ ...patientData, gender: e.target.value })}
                    label="Gender"
                  >
                    <MenuItem value="male">Male</MenuItem>
                    <MenuItem value="female">Female</MenuItem>
                    <MenuItem value="other">Other</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12}>
                <Divider sx={{ my: 2 }} />
                <Typography variant="subtitle2" color="primary" gutterBottom>
                  Emergency Contact (Required)
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  required
                  label="Emergency Contact Name"
                  value={patientData.emergencyContactName}
                  onChange={(e) => setPatientData({ ...patientData, emergencyContactName: e.target.value })}
                  error={patientData.emergencyContactName === '' && activeStep > 0}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  required
                  label="Emergency Contact Phone"
                  value={patientData.emergencyContactPhone}
                  onChange={(e) => setPatientData({ ...patientData, emergencyContactPhone: e.target.value })}
                  InputProps={{
                    startAdornment: <InputAdornment position="start">+</InputAdornment>
                  }}
                  error={patientData.emergencyContactPhone === '' && activeStep > 0}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Emergency Contact Email"
                  type="email"
                  value={patientData.emergencyContactEmail}
                  onChange={(e) => setPatientData({ ...patientData, emergencyContactEmail: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Relationship"
                  value={patientData.emergencyContactRelationship}
                  onChange={(e) => setPatientData({ ...patientData, emergencyContactRelationship: e.target.value })}
                  placeholder="e.g., Mother, Father, Guardian"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  label="Address"
                  value={patientData.address}
                  onChange={(e) => setPatientData({ ...patientData, address: e.target.value })}
                />
              </Grid>
            </Grid>
          </Paper>
        );

      case 1:
        return (
          <Paper sx={{ p: 4 }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <DeviceIcon sx={{ mr: 1, color: 'primary.main' }} />
              Select Device
            </Typography>
            <Divider sx={{ mb: 3 }} />
            <Grid container spacing={3}>
              {devices.map((device) => (
                <Grid item xs={12} md={6} lg={4} key={device._id}>
                  <Card
                    sx={{
                      cursor: 'pointer',
                      border: selectedDevice?._id === device._id ? '2px solid' : '1px solid',
                      borderColor: selectedDevice?._id === device._id ? 'primary.main' : 'divider',
                      transition: 'all 0.3s',
                      '&:hover': {
                        borderColor: 'primary.light',
                        boxShadow: 3,
                        transform: 'translateY(-4px)'
                      }
                    }}
                    onClick={() => handleDeviceSelect(device)}
                  >
                    {device.images && device.images[0] && (
                      <Box sx={{ position: 'relative' }}>
                        <CardMedia
                          component="img"
                          height="200"
                          image={getImageUrl(device.images[0])}
                          alt={device.name}
                          sx={{ objectFit: 'cover', bgcolor: 'grey.100' }}
                        />
                        <IconButton
                          size="small"
                          sx={{
                            position: 'absolute',
                            top: 8,
                            right: 8,
                            bgcolor: 'rgba(255,255,255,0.9)',
                            '&:hover': { bgcolor: 'white' }
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleViewImage(device.images[0], device.name);
                          }}
                        >
                          <VisibilityIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    )}
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="h6" component="div">
                          {device.name}
                        </Typography>
                        {selectedDevice?._id === device._id && (
                          <CheckIcon color="primary" />
                        )}
                      </Box>
                      <Chip label={device.type} size="small" color="primary" variant="outlined" sx={{ mb: 1 }} />
                      {device.description && (
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                          {device.description.substring(0, 100)}
                          {device.description.length > 100 && '...'}
                        </Typography>
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Paper>
        );

      case 2:
        return (
          <Box>
            {/* Device Measurements - Large Card Format */}
            <Paper sx={{ p: 4, mb: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <CalculateIcon sx={{ mr: 1, color: 'primary.main' }} />
                Device Measurements
              </Typography>
              <Divider sx={{ mb: 3 }} />

              <Grid container spacing={3}>
                {deviceInputs.map((input, index) => (
                  <Grid item xs={12} md={6} key={index}>
                    <Card
                      variant="outlined"
                      sx={{
                        height: '100%',
                        border: input.value ? 2 : 1,
                        borderColor: input.value ? 'success.main' : 'divider',
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          boxShadow: 3,
                          transform: 'translateY(-2px)'
                        }
                      }}
                    >
                      <CardContent sx={{ p: 3 }}>
                        {/* Header Section */}
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 3 }}>
                          <Box sx={{ flex: 1, pr: 2 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                              <Typography variant="h6" fontWeight={600} sx={{ mr: 1 }}>
                                {input.name}
                              </Typography>
                              {input.required && (
                                <Chip label="Required" size="small" color="error" variant="outlined" />
                              )}
                              {input.value && (
                                <CheckIcon sx={{ ml: 1, color: 'success.main', fontSize: 20 }} />
                              )}
                            </Box>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                              {input.description}
                            </Typography>
                          </Box>
                          {/* Image View Button */}
                          {input.supportingImage && (
                            <Tooltip title="View measurement guide image" placement="left">
                              <IconButton
                                color="primary"
                                onClick={() => handleViewImage(input.supportingImage, input.name)}
                                sx={{
                                  border: '2px solid',
                                  borderColor: 'primary.main',
                                  bgcolor: alpha(theme.palette.primary.main, 0.05),
                                  '&:hover': {
                                    bgcolor: alpha(theme.palette.primary.main, 0.15),
                                    transform: 'scale(1.1)'
                                  }
                                }}
                              >
                                <ImageIcon />
                              </IconButton>
                            </Tooltip>
                          )}
                        </Box>

                        <Divider sx={{ mb: 2 }} />

                        {/* Input Field */}
                        <TextField
                          fullWidth
                          type="number"
                          label="Measurement Value"
                          value={input.value}
                          onChange={(e) => handleInputChange(index, e.target.value)}
                          required={input.required}
                          InputProps={{
                            endAdornment: (
                              <InputAdornment position="end">
                                <Chip label={input.unit} size="small" />
                              </InputAdornment>
                            )
                          }}
                          helperText="Enter the measurement value"
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              bgcolor: input.value ? alpha(theme.palette.success.main, 0.05) : 'background.paper'
                            }
                          }}
                        />
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Paper>

            {/* Calculated Outputs */}
            {calculatedOutputs.length > 0 && (
              <Paper sx={{ p: 4, mb: 3, bgcolor: alpha(theme.palette.success.main, 0.05), border: '1px solid', borderColor: 'success.main' }}>
                <Typography variant="h6" gutterBottom color="success.main" sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                  <CheckIcon sx={{ mr: 1 }} />
                  Calculated Outputs
                </Typography>
                <Divider sx={{ mb: 3, borderColor: 'success.main' }} />
                <Grid container spacing={2}>
                  {calculatedOutputs.map((output, index) => (
                    <Grid item xs={12} md={4} lg={3} key={index}>
                      <Box sx={{ p: 2, bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
                        <Typography variant="caption" color="text.secondary" display="block">
                          {output.description || output.name}
                        </Typography>
                        <Typography variant="h6" color="success.main" fontWeight={600}>
                          {output.value} {output.unit}
                        </Typography>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              </Paper>
            )}

            {/* Accessories */}
            {selectedDevice?.accessories && selectedDevice.accessories.length > 0 && (
              <Paper sx={{ p: 4, mb: 3 }}>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                  <AccessoriesIcon sx={{ mr: 1, color: 'warning.main' }} />
                  Select Accessories
                </Typography>
                <Divider sx={{ mb: 3 }} />
                <Grid container spacing={3}>
                  {selectedDevice.accessories.map((accessory, index) => {
                    const imageUrl = accessory.image ? getImageUrl(accessory.image) : null;
                    const isSelected = selectedAccessories.some(id => String(id) === String(accessory._id));

                    return (
                      <Grid item xs={12} sm={6} md={3} key={accessory._id || index}>
                        <Card
                          variant="outlined"
                          sx={{
                            cursor: 'pointer',
                            height: '100%',
                            border: 2,
                            borderColor: isSelected ? 'primary.main' : 'divider',
                            bgcolor: isSelected ? alpha(theme.palette.primary.main, 0.05) : 'background.paper',
                            transition: 'all 0.3s ease',
                            '&:hover': {
                              borderColor: 'primary.main',
                              transform: 'translateY(-4px)',
                              boxShadow: 3
                            }
                          }}
                          onClick={() => handleAccessoryToggle(accessory._id)}
                        >
                          {imageUrl ? (
                            <Box sx={{ position: 'relative' }}>
                              <CardMedia
                                component="img"
                                height="180"
                                image={imageUrl}
                                alt={accessory.name}
                                sx={{
                                  objectFit: 'cover',
                                  borderBottom: '1px solid',
                                  borderColor: 'divider'
                                }}
                              />
                              <IconButton
                                size="small"
                                sx={{
                                  position: 'absolute',
                                  top: 8,
                                  right: 8,
                                  bgcolor: 'rgba(255,255,255,0.9)',
                                  '&:hover': { bgcolor: 'white' }
                                }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleViewImage(accessory.image, accessory.name);
                                }}
                              >
                                <VisibilityIcon fontSize="small" />
                              </IconButton>
                            </Box>
                          ) : (
                            <Box
                              sx={{
                                height: 180,
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                bgcolor: alpha(theme.palette.primary.main, 0.1),
                                borderBottom: '1px solid',
                                borderColor: 'divider'
                              }}
                            >
                              <AccessoriesIcon sx={{ fontSize: 64, color: 'primary.main', mb: 1 }} />
                              <Typography variant="caption" color="text.secondary">
                                {accessory.category}
                              </Typography>
                            </Box>
                          )}
                          <CardContent>
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                              <Typography variant="subtitle1" fontWeight={600}>
                                {accessory.name}
                              </Typography>
                              <Checkbox
                                checked={isSelected}
                                onChange={(e) => {
                                  e.stopPropagation();
                                  handleAccessoryToggle(accessory._id);
                                }}
                                sx={{ p: 0 }}
                              />
                            </Box>
                            <Typography variant="caption" color="text.secondary" display="block">
                              {accessory.description}
                            </Typography>
                          </CardContent>
                        </Card>
                      </Grid>
                    );
                  })}
                </Grid>
              </Paper>
            )}

            {/* Colors */}
            {selectedDevice?.colors && selectedDevice.colors.length > 0 && (
              <Grid container spacing={3}>
                <Grid item xs={12} md={selectedDevice.extraFeatures && selectedDevice.extraFeatures.length > 0 ? 6 : 12}>
                  <Paper elevation={0} sx={{ p: 3, bgcolor: alpha(theme.palette.primary.main, 0.02), border: '1px solid', borderColor: 'divider', borderRadius: 2, mb: 3 }}>
                    <Typography variant="subtitle1" fontWeight={600} gutterBottom sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <ColorIcon sx={{ mr: 1, color: 'primary.main' }} />
                      Color Selection
                    </Typography>
                    <FormControl fullWidth>
                      <InputLabel>Select Color</InputLabel>
                      <Select
                        value={selectedColors.primary || ''}
                        onChange={(e) => setSelectedColors({ ...selectedColors, primary: e.target.value })}
                        label="Select Color"
                      >
                        {selectedDevice.colors
                          .filter(color => color.available !== false)
                          .map((color, index) => (
                            <MenuItem key={index} value={color.name}>
                              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <Box
                                  sx={{
                                    width: 24,
                                    height: 24,
                                    bgcolor: color.hexCode || '#CCCCCC',
                                    borderRadius: 1,
                                    mr: 2,
                                    border: '1px solid',
                                    borderColor: 'divider'
                                  }}
                                />
                                {color.name}
                              </Box>
                            </MenuItem>
                          ))}
                      </Select>
                    </FormControl>
                  </Paper>
                </Grid>
              </Grid>
            )}

            {/* Extra Features */}
            {selectedDevice?.extraFeatures && selectedDevice.extraFeatures.length > 0 && (
              <Grid container spacing={3}>
                <Grid item xs={12} md={selectedDevice.colors && selectedDevice.colors.length > 0 ? 6 : 12}>
                  <Paper elevation={0} sx={{ p: 3, bgcolor: alpha(theme.palette.secondary.main, 0.02), border: '1px solid', borderColor: 'divider', borderRadius: 2, mb: 3 }}>
                    <Typography variant="subtitle1" fontWeight={600} gutterBottom sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <CategoryIcon sx={{ mr: 1, color: 'secondary.main' }} />
                      Extra Features
                    </Typography>
                    <FormGroup>
                      {selectedDevice.extraFeatures.map((feature, index) => (
                        <FormControlLabel
                          key={index}
                          control={
                            <Checkbox
                              checked={extraFeatures.some(f => f.key === feature.key)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setExtraFeatures([...extraFeatures, {
                                    key: feature.key,
                                    value: feature.value,
                                    category: feature.category || 'General'
                                  }]);
                                } else {
                                  setExtraFeatures(extraFeatures.filter(f => f.key !== feature.key));
                                }
                              }}
                            />
                          }
                          label={feature.value}
                        />
                      ))}
                    </FormGroup>
                  </Paper>
                </Grid>
              </Grid>
            )}
          </Box>
        );

      case 3:
        return (
          <Grid container spacing={3}>
            {/* Patient Summary */}
            <Grid item xs={12} md={6}>
              <Card elevation={3}>
                <CardContent>
                  <Typography variant="h6" gutterBottom color="primary">
                    Patient Details
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  <Typography variant="body2" gutterBottom>
                    <strong>Name:</strong> {patientData.firstName} {patientData.lastName}
                  </Typography>
                  <Typography variant="body2" gutterBottom>
                    <strong>DOB:</strong> {new Date(patientData.dateOfBirth).toLocaleDateString()}
                  </Typography>
                  <Typography variant="body2" gutterBottom>
                    <strong>Gender:</strong> {patientData.gender.charAt(0).toUpperCase() + patientData.gender.slice(1)}
                  </Typography>
                  <Typography variant="body2" gutterBottom>
                    <strong>Emergency Contact:</strong> {patientData.emergencyContactName}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Phone:</strong> {patientData.emergencyContactPhone}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            {/* Device Summary */}
            <Grid item xs={12} md={6}>
              <Card elevation={3}>
                <CardContent>
                  <Typography variant="h6" gutterBottom color="primary">
                    Device Details
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  <Typography variant="body2" gutterBottom>
                    <strong>Device:</strong> {selectedDevice?.name}
                  </Typography>
                  <Typography variant="body2" gutterBottom>
                    <strong>Type:</strong> {selectedDevice?.type}
                  </Typography>
                  <Typography variant="body2" gutterBottom>
                    <strong>Accessories:</strong> {selectedAccessories.length} selected
                  </Typography>
                  <Typography variant="body2">
                    <strong>Inputs:</strong> {deviceInputs.filter(i => i.value).length} / {deviceInputs.length}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            {/* Configuration Summary */}
            <Grid item xs={12}>
              <Card elevation={3}>
                <CardContent>
                  <Typography variant="h6" gutterBottom color="primary">
                    Configuration Summary
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                      <Typography variant="subtitle2" gutterBottom fontWeight={600}>
                        Input Measurements ({deviceInputs.filter(i => i.value).length})
                      </Typography>
                      <Box sx={{ maxHeight: 200, overflowY: 'auto' }}>
                        {deviceInputs.filter(i => i.value).map((input, idx) => (
                          <Typography key={idx} variant="caption" display="block" sx={{ py: 0.5 }}>
                            • {input.description}: <strong>{input.value} {input.unit}</strong>
                          </Typography>
                        ))}
                      </Box>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography variant="subtitle2" gutterBottom fontWeight={600}>
                        Calculated Outputs ({calculatedOutputs.length})
                      </Typography>
                      <Box sx={{ maxHeight: 200, overflowY: 'auto' }}>
                        {calculatedOutputs.map((output, idx) => (
                          <Chip
                            key={idx}
                            label={`${output.name}: ${output.value} ${output.unit}`}
                            size="small"
                            color="success"
                            sx={{ mr: 0.5, mb: 0.5 }}
                          />
                        ))}
                      </Box>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12}>
              <Alert severity="info" icon={<CheckIcon />}>
                <strong>Ready to Submit</strong> - Review all details carefully. Once submitted, this order will be created with status "Ordered" and can be tracked in the Device Orders section.
              </Alert>
            </Grid>
          </Grid>
        );

      default:
        return null;
    }
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={600} gutterBottom>
          Create General Order
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Create a device order without full clinical assessment - Perfect for marketing agents and direct orders
        </Typography>
      </Box>

      {/* Stepper */}
      <Paper sx={{ p: 3, mb: 3 }} elevation={2}>
        <Stepper activeStep={activeStep}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </Paper>

      {/* Step Content */}
      <Box sx={{ mb: 3 }}>
        {renderStepContent(activeStep)}
      </Box>

      {/* Navigation Buttons */}
      <Paper sx={{ p: 3 }} elevation={2}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Button
            startIcon={<BackIcon />}
            onClick={activeStep === 0 ? () => navigate('/cp/device-orders') : handleBack}
            variant="outlined"
            size="large"
          >
            {activeStep === 0 ? 'Cancel' : 'Back'}
          </Button>

          <Box sx={{ display: 'flex', gap: 2 }}>
            {activeStep === steps.length - 1 && (
              <Button
                variant="outlined"
                color="secondary"
                startIcon={<SaveIcon />}
                onClick={handleSaveAsDraft}
                disabled={loading}
                size="large"
              >
                Save as Draft
              </Button>
            )}

            {activeStep < steps.length - 1 ? (
              <Button
                variant="contained"
                endIcon={<NextIcon />}
                onClick={handleNext}
                disabled={!isStepValid(activeStep)}
                size="large"
              >
                Next
              </Button>
            ) : (
              <Button
                variant="contained"
                color="success"
                startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <CheckIcon />}
                onClick={handleSubmit}
                disabled={loading || !isStepValid(activeStep)}
                size="large"
              >
                {loading ? 'Submitting...' : 'Submit Order'}
              </Button>
            )}
          </Box>
        </Box>
      </Paper>

      {/* Image View Dialog */}
      <Dialog
        open={imageDialog.open}
        onClose={() => setImageDialog({ ...imageDialog, open: false })}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6">{imageDialog.title}</Typography>
            <IconButton onClick={() => setImageDialog({ ...imageDialog, open: false })}>
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400, bgcolor: 'grey.100', borderRadius: 1 }}>
            {imageDialog.loading && <CircularProgress size={60} />}
            {imageDialog.error && (
              <Alert severity="error">
                <Typography>Failed to load image</Typography>
              </Alert>
            )}
            {!imageDialog.error && (
              <img
                src={getImageUrl(imageDialog.image)}
                alt={imageDialog.title}
                style={{
                  maxWidth: '100%',
                  maxHeight: '80vh',
                  display: imageDialog.loading ? 'none' : 'block',
                  borderRadius: '4px'
                }}
                onLoad={handleImageLoad}
                onError={handleImageError}
              />
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setImageDialog({ ...imageDialog, open: false })} variant="contained">
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Success Dialog */}
      <Dialog open={showSuccessDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box sx={{ textAlign: 'center', py: 2 }}>
            <CheckIcon sx={{ fontSize: 60, color: 'success.main', mb: 2 }} />
            <Typography variant="h5" fontWeight={600}>
              Order Created Successfully!
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Alert severity="success" sx={{ mb: 2 }}>
            Order has been created with status "Ordered" and is ready for processing
          </Alert>
          <Typography variant="body2" gutterBottom>
            <strong>Order #:</strong> {createdOrder?.mappingNumber || createdOrder?._id?.slice(-8) || 'Generated'}
          </Typography>
          <Typography variant="body2" gutterBottom>
            <strong>Patient:</strong> {patientData.firstName} {patientData.lastName}
          </Typography>
          <Typography variant="body2">
            <strong>Device:</strong> {selectedDevice?.name}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => navigate('/cp/device-orders')} variant="outlined">
            View All Orders
          </Button>
          <Button
            variant="contained"
            color="success"
            onClick={() => {
              setShowSuccessDialog(false);
              navigate('/cp/device-orders');
            }}
          >
            Done
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default CreateGeneralOrderPage;
