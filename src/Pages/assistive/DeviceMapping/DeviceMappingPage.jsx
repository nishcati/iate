// src/Pages/assistive/DeviceMapping/DeviceMappingPage.jsx
import React, { useState, useEffect } from 'react';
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
  IconButton,
  Drawer,
  Divider,
  Card,
  CardContent,
  CardMedia,
  Chip,
  Alert,
  CircularProgress,
  Snackbar,
  Tooltip,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  InputAdornment,
  useTheme,
  alpha,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Fab,
  Zoom,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Checkbox,
  FormControlLabel,
  FormGroup,
  Stepper,
  Step,
  StepLabel
} from '@mui/material';
import {
  ArrowBack as BackIcon,
  ChevronRight as ChevronRightIcon,
  ContentCopy as CopyIcon,
  Save as SaveIcon,
  Straighten as MeasureIcon,
  Person as PersonIcon,
  Assignment as AssessmentIcon,
  Devices as DeviceIcon,
  Check as CheckIcon,
  Close as CloseIcon,
  Image as ImageIcon,
  ExpandMore as ExpandMoreIcon,
  Visibility as VisibilityIcon,
  ArrowForward as NextIcon,
  Build as AccessoriesIcon,
  Palette as ColorIcon,
  Category as CategoryIcon,
  Print as PrintIcon
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';

// Services
import PatientService from '../../../services/patient.service';
import AssessmentService from '../../../services/assessment.service';
import DeviceService from '../../../services/device.service';
import DeviceMappingService from '../../../services/deviceMapping.service';

const DeviceMappingPage = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { patientId, assessmentId } = useParams();

  // State management
  const [loading, setLoading] = useState(true);
  const [patient, setPatient] = useState(null);
  const [assessment, setAssessment] = useState(null);
  const [assessmentData, setAssessmentData] = useState(null);
  const [devices, setDevices] = useState([]);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [deviceInputs, setDeviceInputs] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
  const [existingMapping, setExistingMapping] = useState(null);
  const [imageDialog, setImageDialog] = useState({ open: false, image: '', title: '', loading: true, error: false });

  // Accessories state
  const [selectedAccessories, setSelectedAccessories] = useState([]);
  const [selectedColors, setSelectedColors] = useState({});
  const [extraFeatures, setExtraFeatures] = useState([]);

  // Current step (0 = inputs, 1 = accessories)
  const [activeStep, setActiveStep] = useState(0);

  // Load initial data
  useEffect(() => {
    loadInitialData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patientId, assessmentId]);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      // Load patient data
      const patientRes = await PatientService.getPatientById(patientId);
      setPatient(patientRes.data);

      // Load assessment data
      const assessmentRes = await AssessmentService.getAssessmentById(assessmentId);
      setAssessment(assessmentRes.data);

      // Load assessment clinical data for reference
      const assessmentDataRes = await DeviceMappingService.getAssessmentData(assessmentId);
      setAssessmentData(assessmentDataRes.data);

      // Load available devices
      const devicesRes = await DeviceService.getDevices();
      setDevices(devicesRes.data || []);

      // Check if there's an existing draft mapping (only load non-confirmed mappings for editing)
      try {
        console.log('🔍 Checking for existing draft mappings...');
        const mappingsRes = await DeviceMappingService.getMappingsByAssessment(assessmentId);
        console.log('📦 Mappings response:', mappingsRes.data);

        if (mappingsRes.data && mappingsRes.data.length > 0) {
          // Find a draft (non-confirmed) mapping
          const draftMapping = mappingsRes.data.find(m => !m.confirmed);
          console.log('📝 Draft mapping found:', draftMapping);

          if (draftMapping) {
            setExistingMapping(draftMapping);

            // Pre-select device - use the populated device object from backend
            let device = draftMapping.device;

            // If device is just an ID, find it in the devices list
            if (typeof device === 'string') {
              device = (devicesRes.data || []).find(d => d._id === device);
            }

            console.log('🔧 Device to load:', device);

            if (device && device.inputMeasurements) {
              console.log('✅ Device has inputMeasurements:', device.inputMeasurements.length);
              setSelectedDevice(device);

              // Initialize inputs with draft values
              console.log('📊 Field mappings from draft:', draftMapping.fieldMappings);
              initializeDeviceInputs(device, draftMapping.fieldMappings);

              // Pre-populate accessories, colors, and extra features
              if (draftMapping.accessories && draftMapping.accessories.length > 0) {
                console.log('🔩 Loading accessories:', draftMapping.accessories);
                setSelectedAccessories(draftMapping.accessories);
              }
              if (draftMapping.colors && typeof draftMapping.colors === 'object') {
                console.log('🎨 Loading colors:', draftMapping.colors);
                setSelectedColors(draftMapping.colors);
              }
              if (draftMapping.extraFeatures && draftMapping.extraFeatures.length > 0) {
                console.log('⭐ Loading extra features:', draftMapping.extraFeatures);
                // Normalize extraFeatures - convert strings to objects if needed for backwards compatibility
                const normalizedFeatures = draftMapping.extraFeatures.map(feature => {
                  if (typeof feature === 'string') {
                    return {
                      key: feature,
                      value: feature.charAt(0).toUpperCase() + feature.slice(1),
                      category: 'General'
                    };
                  }
                  return feature;
                });
                setExtraFeatures(normalizedFeatures);
              }

              showSnackbar('✅ Draft configuration loaded successfully!', 'success');
            } else {
              console.error('❌ Device not found or missing inputMeasurements');
              showSnackbar('⚠️ Could not load device details. Please select device again.', 'warning');
            }
          } else {
            console.log('ℹ️ No draft mapping found (all mappings are confirmed)');
          }
        } else {
          console.log('ℹ️ No existing mappings found for this assessment');
        }
      } catch (error) {
        console.error('❌ Error loading draft mappings:', error);
        showSnackbar('⚠️ Could not load draft data', 'warning');
      }

      showSnackbar('Data loaded successfully', 'success');
    } catch (error) {
      console.error('Error loading data:', error);
      showSnackbar('Failed to load data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const initializeDeviceInputs = (device, existingMappings = []) => {
    if (!device || !device.inputMeasurements) {
      console.warn('⚠️ Cannot initialize inputs - device or inputMeasurements missing');
      return;
    }

    console.log('🔧 Initializing device inputs...');
    console.log('   Device:', device.name);
    console.log('   Input measurements:', device.inputMeasurements.length);
    console.log('   Existing mappings:', existingMappings.length);

    const inputs = device.inputMeasurements.map((input, index) => {
      // Find existing mapping for this input
      const existingMapping = existingMappings.find(m => m.deviceInputField === input.name);

      const inputData = {
        name: input.name,
        description: input.description,
        unit: input.unit,
        required: input.required,
        minValue: input.minValue,
        maxValue: input.maxValue,
        supportingImage: input.supportingImage,
        value: existingMapping?.calculatedValue || '',
        notes: existingMapping?.clinicalNotes || '',
        mappedFrom: existingMapping?.sourceFields?.[0]?.displayName || null
      };

      if (existingMapping) {
        console.log(`   ✅ [${index}] ${input.name}: Loaded value = "${existingMapping.calculatedValue}"`);
      } else {
        console.log(`   ➖ [${index}] ${input.name}: No existing value`);
      }

      return inputData;
    });

    console.log('📝 Total inputs initialized:', inputs.length);
    setDeviceInputs(inputs);
  };

  const handleDeviceChange = (event) => {
    const deviceId = event.target.value;
    const device = devices.find(d => d._id === deviceId);
    setSelectedDevice(device);
    initializeDeviceInputs(device);
  };

  const handleInputChange = (index, field, value) => {
    const newInputs = [...deviceInputs];
    newInputs[index] = { ...newInputs[index], [field]: value };
    setDeviceInputs(newInputs);
  };

  const handleCopyFromClinical = (clinicalField, inputIndex) => {
    const newInputs = [...deviceInputs];
    newInputs[inputIndex].value = clinicalField.value;
    newInputs[inputIndex].mappedFrom = clinicalField.displayName;
    setDeviceInputs(newInputs);
    showSnackbar(`Copied ${clinicalField.displayName} value`, 'success');
  };

  const handleViewImage = (image, title) => {
    // Construct proper image URL if it's a relative path
    let imageUrl = image;
    if (image && !image.startsWith('http') && !image.startsWith('data:')) {
      // Get base URL and remove /api if present
      let baseUrl = (process.env.REACT_APP_API_URL || 'http://localhost:5000').replace(/\/api$/, '');

      // Remove /api from the image path if it exists
      let cleanPath = image.replace(/^\//, '').replace(/^api\//, '');

      imageUrl = `${baseUrl}/${cleanPath}`;
    }

    setImageDialog({ open: true, image: imageUrl, title, loading: true, error: false });
  };

  const handleCloseImageDialog = () => {
    setImageDialog({ open: false, image: '', title: '', loading: true, error: false });
  };

  const handleImageLoad = () => {
    setImageDialog(prev => ({ ...prev, loading: false, error: false }));
  };

  const handleImageError = () => {
    setImageDialog(prev => ({ ...prev, loading: false, error: true }));
  };

  const handleAccessoryToggle = (accessoryId) => {
    // Convert to string for consistent comparison
    const idString = String(accessoryId);

    setSelectedAccessories(prev => {
      const prevStrings = prev.map(id => String(id));

      if (prevStrings.includes(idString)) {
        // Remove if already selected
        return prev.filter(id => String(id) !== idString);
      } else {
        // Add if not selected
        return [...prev, accessoryId];
      }
    });
  };

  const handleProceedToPreview = () => {
    // Validate required fields
    const missingRequired = deviceInputs.filter(input => input.required && !input.value);
    if (missingRequired.length > 0) {
      showSnackbar(`Please fill all required fields: ${missingRequired.map(i => i.name).join(', ')}`, 'warning');
      return;
    }

    // Navigate to preview page with all data
    navigate(`/cp/device-mapping/${patientId}/${assessmentId}/preview`, {
      state: {
        patient,
        assessment,
        selectedDevice,
        deviceInputs,
        selectedAccessories,
        selectedColors,
        extraFeatures,
        existingMapping
      }
    });
  };

  const showSnackbar = (message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  const formatMeasurementValue = (value, unit) => {
    if (value === null || value === undefined || value === '') return 'N/A';
    return `${value} ${unit || ''}`.trim();
  };

  // Render clinical measurements sidebar
  const renderClinicalMeasurementsSidebar = () => (
    <Box sx={{ width: 400, height: '100%', overflow: 'auto', p: 3, pt: 10 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6" fontWeight={600}>
          Clinical Measurements
        </Typography>
        <IconButton onClick={() => setSidebarOpen(false)} size="small">
          <ChevronRightIcon />
        </IconButton>
      </Box>

      {assessmentData && assessmentData.availableFields ? (
        <Box>
          {/* Group fields by category */}
          {Object.entries(
            assessmentData.availableFields.reduce((acc, field) => {
              const category = field.category || 'Other';
              if (!acc[category]) acc[category] = [];
              acc[category].push(field);
              return acc;
            }, {})
          ).map(([category, fields]) => (
            <Accordion key={category} defaultExpanded={category === 'Seating Measurements'}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography variant="subtitle1" fontWeight={600}>
                  {category}
                </Typography>
                <Chip label={fields.length} size="small" sx={{ ml: 1 }} />
              </AccordionSummary>
              <AccordionDetails>
                <List dense>
                  {fields.map((field, index) => (
                    <ListItem
                      key={index}
                      sx={{
                        bgcolor: alpha(theme.palette.primary.main, 0.05),
                        borderRadius: 1,
                        mb: 1,
                        '&:hover': {
                          bgcolor: alpha(theme.palette.primary.main, 0.1)
                        }
                      }}
                    >
                      <ListItemText
                        primary={
                          <Typography variant="body2" fontWeight={500}>
                            {field.displayName}
                          </Typography>
                        }
                        secondary={
                          <Box>
                            <Typography variant="body1" color="primary" fontWeight={600}>
                              {formatMeasurementValue(field.value, field.unit)}
                            </Typography>
                            {field.clinicalPurpose && (
                              <Typography variant="caption" color="text.secondary">
                                {field.clinicalPurpose}
                              </Typography>
                            )}
                          </Box>
                        }
                      />
                      <ListItemSecondaryAction>
                        <Tooltip title="Copy to device input">
                          <IconButton
                            edge="end"
                            size="small"
                            onClick={() => {
                              // Find matching device input and copy
                              const matchingInputIndex = deviceInputs.findIndex(input =>
                                input.description.toLowerCase().includes(field.displayName.toLowerCase()) ||
                                field.displayName.toLowerCase().includes(input.description.toLowerCase())
                              );
                              if (matchingInputIndex !== -1) {
                                handleCopyFromClinical(field, matchingInputIndex);
                              } else {
                                showSnackbar('No matching device input found. Select manually.', 'info');
                              }
                            }}
                          >
                            <CopyIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </ListItemSecondaryAction>
                    </ListItem>
                  ))}
                </List>
              </AccordionDetails>
            </Accordion>
          ))}
        </Box>
      ) : (
        <Alert severity="info">
          No clinical measurements available from this assessment.
        </Alert>
      )}
    </Box>
  );

  if (loading) {
    return (
      <Container maxWidth="xl" sx={{ py: 4, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress size={60} />
        <Typography sx={{ ml: 2 }}>Loading device mapping data...</Typography>
      </Container>
    );
  }

  return (
    <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      {/* Main Content */}
      <Box sx={{ flexGrow: 1, overflow: 'auto', pb: 10 }}>
        <Container maxWidth="xl" sx={{ py: 3 }}>
          {/* Header */}
          <Paper elevation={0} sx={{ p: 3, mb: 3, borderRadius: 3, bgcolor: alpha(theme.palette.primary.main, 0.05) }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <IconButton onClick={() => navigate(`/cp/patients/${patientId}`)} sx={{ mr: 2 }}>
                  <BackIcon />
                </IconButton>
                <Box>
                  <Typography variant="h5" fontWeight={600} color="primary.main">
                    Device Configuration
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Step {activeStep + 1} of 2: {activeStep === 0 ? 'Device Measurements' : 'Accessories & Features'}
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <Button
                  variant="outlined"
                  color="info"
                  startIcon={<MeasureIcon />}
                  onClick={() => setSidebarOpen(true)}
                  sx={{
                    visibility: sidebarOpen ? 'hidden' : 'visible',
                    fontWeight: 600
                  }}
                >
                  View Clinical Data
                </Button>
              </Box>
            </Box>

            {/* Patient and Assessment Info */}
            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <Box sx={{ display: 'flex', alignItems: 'center', p: 2, bgcolor: 'background.paper', borderRadius: 2 }}>
                  <PersonIcon sx={{ mr: 2, color: 'primary.main', fontSize: 32 }} />
                  <Box>
                    <Typography variant="caption" color="text.secondary">Patient</Typography>
                    <Typography variant="body1" fontWeight={600}>
                      {patient?.firstName} {patient?.lastName}
                    </Typography>
                  </Box>
                </Box>
              </Grid>
              <Grid item xs={12} md={4}>
                <Box sx={{ display: 'flex', alignItems: 'center', p: 2, bgcolor: 'background.paper', borderRadius: 2 }}>
                  <AssessmentIcon sx={{ mr: 2, color: 'secondary.main', fontSize: 32 }} />
                  <Box>
                    <Typography variant="caption" color="text.secondary">Assessment</Typography>
                    <Typography variant="body1" fontWeight={600}>
                      {assessment?.assessmentType?.replace('_', ' ')}
                    </Typography>
                  </Box>
                </Box>
              </Grid>
              <Grid item xs={12} md={4}>
                <Box sx={{ display: 'flex', alignItems: 'center', p: 2, bgcolor: 'background.paper', borderRadius: 2 }}>
                  <DeviceIcon sx={{ mr: 2, color: 'success.main', fontSize: 32 }} />
                  <Box>
                    <Typography variant="caption" color="text.secondary">Selected Device</Typography>
                    <Typography variant="body1" fontWeight={600}>
                      {selectedDevice?.name || 'None selected'}
                    </Typography>
                  </Box>
                </Box>
              </Grid>
            </Grid>

            {/* Stepper */}
            <Box sx={{ mt: 3 }}>
              <Stepper activeStep={activeStep}>
                <Step>
                  <StepLabel>Device Measurements</StepLabel>
                </Step>
                <Step>
                  <StepLabel>Accessories & Features</StepLabel>
                </Step>
              </Stepper>
            </Box>
          </Paper>

          {/* Device Selection */}
          {activeStep === 0 && (
            <Paper elevation={0} sx={{ p: 3, mb: 3, borderRadius: 3 }}>
              <Typography variant="h6" fontWeight={600} gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                <DeviceIcon sx={{ mr: 1 }} />
                Select Device
              </Typography>
              <FormControl fullWidth>
                <InputLabel>Choose a device to configure</InputLabel>
                <Select
                  value={selectedDevice?._id || ''}
                  onChange={handleDeviceChange}
                  label="Choose a device to configure"
                >
                  {devices.map((device) => (
                    <MenuItem key={device._id} value={device._id}>
                      <Box>
                        <Typography variant="body1">{device.name}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {device.type} • {device.inputMeasurements?.length || 0} measurements required
                        </Typography>
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Paper>
          )}

          {/* Device Input Fields */}
          {activeStep === 0 && selectedDevice && deviceInputs.length > 0 && (
            <Paper elevation={0} sx={{ p: 3, mb: 3, borderRadius: 3 }}>
              <Typography variant="h6" fontWeight={600} gutterBottom sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <MeasureIcon sx={{ mr: 1 }} />
                Device Measurements
                <Chip
                  label={`${deviceInputs.filter(i => i.value).length} / ${deviceInputs.length} filled`}
                  color={deviceInputs.filter(i => i.value).length === deviceInputs.length ? 'success' : 'warning'}
                  size="small"
                  sx={{ ml: 2 }}
                />
              </Typography>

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
                            {input.mappedFrom && (
                              <Chip
                                label={`Copied from: ${input.mappedFrom}`}
                                size="small"
                                color="success"
                                icon={<CopyIcon />}
                                sx={{ fontWeight: 500 }}
                              />
                            )}
                          </Box>
                          {/* Image View Button - Only show if supportingImage exists */}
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
                          onChange={(e) => handleInputChange(index, 'value', e.target.value)}
                          required={input.required}
                          InputProps={{
                            endAdornment: (
                              <InputAdornment position="end">
                                <Chip label={input.unit} size="small" />
                              </InputAdornment>
                            )
                          }}
                          helperText={
                            input.minValue !== undefined && input.maxValue !== undefined
                              ? `Valid range: ${input.minValue} - ${input.maxValue} ${input.unit}`
                              : 'Enter the measurement value'
                          }
                          sx={{
                            mb: 2,
                            '& .MuiOutlinedInput-root': {
                              bgcolor: input.value ? alpha(theme.palette.success.main, 0.05) : 'background.paper'
                            }
                          }}
                        />

                        {/* Clinical Notes */}
                        <TextField
                          fullWidth
                          multiline
                          rows={2}
                          label="Clinical Notes (Optional)"
                          value={input.notes}
                          onChange={(e) => handleInputChange(index, 'notes', e.target.value)}
                          placeholder="Add any clinical notes, observations, or justification for this measurement..."
                          sx={{
                            mb: 2,
                            '& .MuiOutlinedInput-root': {
                              bgcolor: 'background.paper'
                            }
                          }}
                        />

                        {/* Quick Copy Actions */}
                        {assessmentData && assessmentData.availableFields && (
                          <Box
                            sx={{
                              p: 2,
                              bgcolor: alpha(theme.palette.info.main, 0.05),
                              borderRadius: 2,
                              border: '1px dashed',
                              borderColor: 'info.main'
                            }}
                          >
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
                              <CopyIcon sx={{ fontSize: 16, mr: 1, color: 'info.main' }} />
                              <Typography variant="caption" fontWeight={600} color="info.main">
                                Quick Copy from Clinical Data
                              </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                              {assessmentData.availableFields
                                .filter(field =>
                                  field.displayName.toLowerCase().includes(input.name.toLowerCase()) ||
                                  input.description.toLowerCase().includes(field.displayName.toLowerCase())
                                )
                                .slice(0, 3)
                                .map((field, fieldIndex) => (
                                  <Button
                                    key={fieldIndex}
                                    size="small"
                                    variant="contained"
                                    color="info"
                                    startIcon={<CopyIcon />}
                                    onClick={() => handleCopyFromClinical(field, index)}
                                    sx={{
                                      textTransform: 'none',
                                      fontWeight: 500,
                                      boxShadow: 1,
                                      '&:hover': {
                                        boxShadow: 3
                                      }
                                    }}
                                  >
                                    {field.displayName}: {field.value} {field.unit}
                                  </Button>
                                ))}
                              {assessmentData.availableFields.filter(field =>
                                field.displayName.toLowerCase().includes(input.name.toLowerCase()) ||
                                input.description.toLowerCase().includes(field.displayName.toLowerCase())
                              ).length === 0 && (
                                <Typography variant="caption" color="text.secondary" fontStyle="italic">
                                  No matching clinical measurements found. Use the sidebar to browse all measurements.
                                </Typography>
                              )}
                            </Box>
                          </Box>
                        )}
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>

              {/* Bottom Actions for Step 1 */}
              <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                <Button
                  variant="contained"
                  endIcon={<NextIcon />}
                  onClick={() => {
                    // Validate required fields
                    const missingRequired = deviceInputs.filter(input => input.required && !input.value);
                    if (missingRequired.length > 0) {
                      showSnackbar(`Please fill all required fields: ${missingRequired.map(i => i.name).join(', ')}`, 'warning');
                      return;
                    }
                    setActiveStep(1);
                  }}
                  size="large"
                >
                  Next: Accessories & Features
                </Button>
              </Box>
            </Paper>
          )}

          {/* Accessories Section */}
          {activeStep === 1 && selectedDevice && (
            <Paper elevation={0} sx={{ p: 3, mb: 3, borderRadius: 3 }}>
              <Typography variant="h6" fontWeight={600} gutterBottom sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <AccessoriesIcon sx={{ mr: 1 }} />
                Device Accessories & Features
              </Typography>

              {/* Accessories Selection */}
              <Grid container spacing={3}>
                {/* Accessory Categories */}
                <Grid item xs={12}>
                  <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                    Select Accessories
                  </Typography>
                  {selectedDevice.accessories && selectedDevice.accessories.length > 0 ? (
                    <Grid container spacing={3}>
                      {selectedDevice.accessories.map((accessory, index) => (
                      <Grid item xs={12} sm={6} md={3} key={accessory._id || index}>
                        <Card
                          variant="outlined"
                          sx={{
                            cursor: 'pointer',
                            height: '100%',
                            border: 2,
                            borderColor: (() => {
                              const id = accessory._id || index;
                              return selectedAccessories.map(a => String(a)).includes(String(id)) ? 'primary.main' : 'divider';
                            })(),
                            bgcolor: (() => {
                              const id = accessory._id || index;
                              return selectedAccessories.map(a => String(a)).includes(String(id)) ? alpha(theme.palette.primary.main, 0.05) : 'background.paper';
                            })(),
                            transition: 'all 0.3s ease',
                            '&:hover': {
                              borderColor: 'primary.main',
                              transform: 'translateY(-4px)',
                              boxShadow: 3
                            }
                          }}
                          onClick={() => handleAccessoryToggle(accessory._id || index)}
                        >
                          {/* Accessory Image */}
                          {accessory.image && accessory.image !== '/placeholder.jpg' ? (
                            <CardMedia
                              component="img"
                              height="180"
                              image={(() => {
                                // Construct proper image URL
                                let imageUrl = accessory.image;
                                if (imageUrl && !imageUrl.startsWith('http') && !imageUrl.startsWith('data:')) {
                                  let baseUrl = (process.env.REACT_APP_API_URL || 'http://localhost:5000').replace(/\/api$/, '');
                                  let cleanPath = imageUrl.replace(/^\//, '').replace(/^api\//, '');
                                  imageUrl = `${baseUrl}/${cleanPath}`;
                                }
                                return imageUrl;
                              })()}
                              alt={accessory.name}
                              sx={{
                                objectFit: 'cover',
                                borderBottom: '1px solid',
                                borderColor: 'divider'
                              }}
                              onError={(e) => {
                                e.target.style.display = 'none';
                                e.target.nextSibling.style.display = 'flex';
                              }}
                            />
                          ) : null}
                          {/* Fallback icon if no image or image fails */}
                          <Box
                            sx={{
                              height: 180,
                              display: (!accessory.image || accessory.image === '/placeholder.jpg') ? 'flex' : 'none',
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
                          <CardContent>
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                              <Typography variant="subtitle1" fontWeight={600}>
                                {accessory.name}
                              </Typography>
                              <Checkbox
                                checked={(() => {
                                  const id = accessory._id || index;
                                  return selectedAccessories.map(a => String(a)).includes(String(id));
                                })()}
                                onChange={(e) => {
                                  e.stopPropagation();
                                  handleAccessoryToggle(accessory._id || index);
                                }}
                                sx={{ p: 0 }}
                              />
                            </Box>
                            <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1 }}>
                              {accessory.description}
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
                              <Chip
                                label={accessory.category}
                                size="small"
                                color={
                                  accessory.category === 'Support' ? 'primary' :
                                  accessory.category === 'Comfort' ? 'secondary' :
                                  accessory.category === 'Safety' ? 'error' :
                                  'default'
                                }
                                sx={{ textTransform: 'capitalize' }}
                              />
                              {accessory.price && accessory.price > 0 && (
                                <Chip
                                  label={`${accessory.currency} ${accessory.price}`}
                                  size="small"
                                  variant="outlined"
                                />
                              )}
                            </Box>
                          </CardContent>
                        </Card>
                      </Grid>
                    ))}</Grid>
                  ) : (
                    <Alert severity="info" sx={{ width: '100%', mt: 2 }}>
                      No accessories available for this device.
                    </Alert>
                  )}
                </Grid>

                {/* Color Selection */}
                {selectedDevice.colors && selectedDevice.colors.length > 0 && (
                  <Grid item xs={12} md={6}>
                    <Paper elevation={0} sx={{ p: 3, bgcolor: alpha(theme.palette.primary.main, 0.02), border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                      <Typography variant="subtitle1" fontWeight={600} gutterBottom sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <ColorIcon sx={{ mr: 1, color: 'primary.main' }} />
                        Color Selection
                      </Typography>
                      <FormControl fullWidth>
                        <InputLabel>Select Color</InputLabel>
                        <Select
                          value={selectedColors.primary || ''}
                          onChange={(e) => setSelectedColors({...selectedColors, primary: e.target.value})}
                          label="Select Color"
                        >
                          {selectedDevice.colors
                            .filter(color => color.available)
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
                )}

                {/* Extra Features */}
                {selectedDevice.extraFeatures && selectedDevice.extraFeatures.length > 0 && (
                  <Grid item xs={12} md={selectedDevice.colors && selectedDevice.colors.length > 0 ? 6 : 12}>
                    <Paper elevation={0} sx={{ p: 3, bgcolor: alpha(theme.palette.secondary.main, 0.02), border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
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
                                    // Store the full feature object, not just the key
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
                            label={
                              <Box>
                                <Typography variant="body2" fontWeight={500}>
                                  {feature.value}
                                </Typography>
                                {feature.category && (
                                  <Chip
                                    label={feature.category}
                                    size="small"
                                    sx={{ ml: 1, height: 18, fontSize: '0.65rem' }}
                                  />
                                )}
                              </Box>
                            }
                          />
                        ))}
                      </FormGroup>
                    </Paper>
                  </Grid>
                )}
              </Grid>

              {/* Bottom Actions for Step 2 */}
              <Box sx={{ mt: 4, display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                <Button
                  variant="outlined"
                  startIcon={<BackIcon />}
                  onClick={() => setActiveStep(0)}
                  size="large"
                >
                  Back to Measurements
                </Button>
                <Box sx={{ display: 'flex', gap: 2 }}>
                  {existingMapping && existingMapping.confirmed ? (
                    <Button
                      variant="outlined"
                      color="primary"
                      startIcon={<PrintIcon />}
                      onClick={() => {
                        // Navigate to view page which has PDF functionality
                        navigate(`/cp/device-mapping/${patientId}/${assessmentId}/view`);
                      }}
                      size="large"
                    >
                      Print PDF
                    </Button>
                  ) : (
                    <Button
                      variant="outlined"
                      color="primary"
                      startIcon={<SaveIcon />}
                      onClick={handleProceedToPreview}
                      size="large"
                    >
                      Save as Draft
                    </Button>
                  )}
                  <Button
                    variant="contained"
                    color="success"
                    endIcon={<NextIcon />}
                    onClick={handleProceedToPreview}
                    size="large"
                  >
                    Proceed to Review
                  </Button>
                </Box>
              </Box>
            </Paper>
          )}

          {!selectedDevice && (
            <Alert severity="info" sx={{ borderRadius: 3 }}>
              Please select a device to start configuring measurements
            </Alert>
          )}
        </Container>
      </Box>

      {/* Floating Action Button to Open Sidebar */}
      <Zoom in={!sidebarOpen && selectedDevice !== null && activeStep === 0}>
        <Tooltip title="View Clinical Measurements" placement="left">
          <Fab
            color="info"
            aria-label="view clinical measurements"
            sx={{
              position: 'fixed',
              bottom: 100,
              right: 32,
              zIndex: 1200
            }}
            onClick={() => setSidebarOpen(true)}
          >
            <VisibilityIcon />
          </Fab>
        </Tooltip>
      </Zoom>

      {/* Clinical Measurements Sidebar */}
      <Drawer
        anchor="right"
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        variant="persistent"
        sx={{
          '& .MuiDrawer-paper': {
            width: 400,
            boxSizing: 'border-box',
            borderLeft: `1px solid ${theme.palette.divider}`,
            boxShadow: theme.shadows[4]
          }
        }}
      >
        {renderClinicalMeasurementsSidebar()}
      </Drawer>

      {/* Image View Dialog */}
      <Dialog
        open={imageDialog.open}
        onClose={handleCloseImageDialog}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 3 }
        }}
      >
        <DialogTitle sx={{ bgcolor: alpha(theme.palette.primary.main, 0.05), borderBottom: '1px solid', borderColor: 'divider' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <ImageIcon sx={{ mr: 1, color: 'primary.main' }} />
              <Typography variant="h6" fontWeight={600}>
                {imageDialog.title}
              </Typography>
            </Box>
            <IconButton
              onClick={handleCloseImageDialog}
              sx={{
                '&:hover': {
                  bgcolor: alpha(theme.palette.error.main, 0.1),
                  color: 'error.main'
                }
              }}
            >
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ p: 4 }}>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              minHeight: 400,
              bgcolor: alpha(theme.palette.grey[500], 0.05),
              borderRadius: 2,
              p: 3
            }}
          >
            {/* Loading State */}
            {imageDialog.loading && !imageDialog.error && (
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <CircularProgress size={60} sx={{ mb: 2 }} />
                <Typography variant="body2" color="text.secondary">
                  Loading image...
                </Typography>
              </Box>
            )}

            {/* Image Display */}
            {imageDialog.image && !imageDialog.error && (
              <img
                src={imageDialog.image}
                alt={imageDialog.title}
                style={{
                  maxWidth: '100%',
                  maxHeight: '60vh',
                  objectFit: 'contain',
                  borderRadius: '8px',
                  boxShadow: theme.shadows[3],
                  display: imageDialog.loading ? 'none' : 'block'
                }}
                onLoad={handleImageLoad}
                onError={handleImageError}
              />
            )}

            {/* Error State */}
            {imageDialog.error && (
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
                <ImageIcon sx={{ fontSize: 120, color: 'text.disabled', mb: 3 }} />
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  Image Not Available
                </Typography>
                <Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 3, maxWidth: 400 }}>
                  The supporting image for this measurement is currently unavailable.
                  Please refer to the clinical measurements sidebar for guidance.
                </Typography>
              </Box>
            )}

            {/* No Image Available */}
            {!imageDialog.image && (
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <ImageIcon sx={{ fontSize: 120, color: 'text.disabled', mb: 2 }} />
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  No Supporting Image Available
                </Typography>
                <Typography variant="body2" color="text.secondary" align="center">
                  This measurement doesn't have a supporting image configured yet.
                </Typography>
              </Box>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.default' }}>
          <Button onClick={handleCloseImageDialog} variant="contained">
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} variant="filled" sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default DeviceMappingPage;
