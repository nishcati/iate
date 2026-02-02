// src/components/deviceMapping/DeviceMappingForm.jsx
import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Container,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  CardHeader,
  Button,
  TextField,
  Autocomplete,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Alert,
  AlertTitle,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Tooltip,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemSecondaryAction,
  Collapse,
  CircularProgress,
  Snackbar,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Badge,
  Switch,
  FormControlLabel,
  Tabs,
  Tab,
  ButtonGroup,
  Backdrop
} from '@mui/material';
import {
  Person as PersonIcon,
  Assessment as AssessmentIcon,
  Settings as DeviceIcon,
  Straighten as MeasureIcon,
  Calculate as CalculateIcon,
  CheckCircle as CheckIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Save as SaveIcon,
  PlayArrow as PlayIcon,
  ExpandMore as ExpandMoreIcon,
  ArrowForward as ArrowForwardIcon,
  ArrowBack as ArrowBackIcon,
  Info as InfoIcon,
  Delete as DeleteIcon,
  Refresh as RefreshIcon,
  Download as DownloadIcon,
  Close as CloseIcon,
  Functions as FormulaIcon,
  Link as LinkIcon,
  Build as ManualIcon,
  Psychology as ClinicalIcon,
  AutoAwesome as SmartIcon,
  Visibility as ViewIcon,
  ThumbUp as ApproveIcon,
  ThumbDown as RejectIcon
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';

// Services
import DeviceMappingService from '../../services/deviceMapping.service';
import PatientService from '../../services/patient.service';
import AssessmentService from '../../services/assessment.service';
import DeviceService from '../../services/device.service';

// Utils
import { formatDate, formatDateTime } from '../../utils/device-mapping.utils';

const DeviceMappingForm = ({ mode = 'create' }) => {
  const navigate = useNavigate();
  const { id } = useParams();
  const user = localStorage.getItem('user_data') ? JSON.parse(localStorage.getItem('user_data')) : null;

  // ========================================
  // STATE MANAGEMENT
  // ========================================
  
  // Core data
  const [patients, setPatients] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [devices, setDevices] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [assessmentData, setAssessmentData] = useState(null);
  
  // Mapping data
  const [mapping, setMapping] = useState(null);
  const [fieldMappings, setFieldMappings] = useState([]);
  const [calculatedOutputs, setCalculatedOutputs] = useState([]);
  const [validationResults, setValidationResults] = useState([]);
  
  // Form state
  const [mappingName, setMappingName] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [clinicalNotes, setClinicalNotes] = useState('');
  const [recommendations, setRecommendations] = useState('');
  const [contraindications, setContraindications] = useState('');
  
  // UI state
  const [activeStep, setActiveStep] = useState(0);
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [calculating, setCalculating] = useState(false);
  const [validating, setValidating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [expandedMappings, setExpandedMappings] = useState({});
  
  // Dialog states
  const [showSmartMappingDialog, setShowSmartMappingDialog] = useState(false);
  const [showApprovalDialog, setShowApprovalDialog] = useState(false);
  const [showRejectionDialog, setShowRejectionDialog] = useState(false);
  const [approvalComments, setApprovalComments] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  
  // Snackbar
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'info'
  });

  // ========================================
  // MAPPING TYPES CONFIGURATION
  // ========================================
  
  const mappingTypes = [
    {
      value: 'direct',
      label: 'Direct Mapping',
      description: 'Direct 1:1 measurement transfer',
      icon: <LinkIcon />,
      color: 'success',
      disabled: false
    },
    {
      value: 'partial',
      label: 'Calculated Mapping',
      description: 'Mathematical calculation using formula',
      icon: <FormulaIcon />,
      color: 'info',
      disabled: false
    },
    {
      value: 'clinical',
      label: 'Clinical Decision',
      description: 'Professional judgment based on assessment',
      icon: <ClinicalIcon />,
      color: 'warning',
      disabled: false
    },
    {
      value: 'manual',
      label: 'Manual Input',
      description: 'Manually entered values',
      icon: <ManualIcon />,
      color: 'error',
      disabled: false
    },
    {
      value: 'not_applicable',
      label: 'Not Applicable',
      description: 'Field not relevant for this patient',
      icon: <CloseIcon />,
      color: 'default',
      disabled: false
    }
  ];

  // Form mode configuration
  const isReadOnly = mode === 'view';
  const isReviewMode = mode === 'review';
  const isEditMode = mode === 'edit' || mode === 'create';
  const canApprove = user?.role === 'senior_ot' || user?.role === 'senior_pt' || user?.role === 'admin';

  // ========================================
  // EFFECT HOOKS
  // ========================================

  useEffect(() => {
    if (mode === 'create') {
      loadInitialData();
    } else if (id) {
      loadExistingMapping(id);
    }
  }, [mode, id]);

  useEffect(() => {
    if (selectedPatient && mode === 'create') {
      loadPatientAssessments(selectedPatient._id);
    }
  }, [selectedPatient, mode]);

  useEffect(() => {
    if (selectedAssessment && mode === 'create') {
      loadAssessmentData(selectedAssessment._id);
    }
  }, [selectedAssessment, mode]);

  useEffect(() => {
    if (selectedDevice && mode === 'create') {
      initializeFieldMappings();
    }
  }, [selectedDevice, mode]);

  // ========================================
  // DATA LOADING FUNCTIONS
  // ========================================

  const loadInitialData = async () => {
    setLoading(true);
    try {
      const [patientsRes, devicesRes] = await Promise.all([
        PatientService.getPatients({}),
        DeviceService.getDevices({})
      ]);

      setPatients(patientsRes.data || []);
      setDevices(devicesRes.data || []);
    } catch (error) {
      showSnackbar('Failed to load initial data', 'error');
      console.error('Error loading initial data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadExistingMapping = async (mappingId) => {
    setLoading(true);
    try {
      const response = await DeviceMappingService.getDeviceMappingById(mappingId);
      const mappingData = response.data;

      setMapping(mappingData);
      setFieldMappings(mappingData.fieldMappings || []);
      setCalculatedOutputs(mappingData.calculatedOutputs || []);
      setValidationResults(mappingData.validationResults || []);

      // Set form fields
      setMappingName(mappingData.mappingName || '');
      setPriority(mappingData.priority || 'medium');
      setDueDate(mappingData.dueDate ? mappingData.dueDate.split('T')[0] : '');
      setAssignedTo(mappingData.assignedTo?._id || '');
      setClinicalNotes(mappingData.clinicalNotes || '');
      setRecommendations(mappingData.recommendations || '');
      setContraindications(mappingData.contraindications || '');

      // Set selections
      if (mappingData.patient) setSelectedPatient(mappingData.patient);
      if (mappingData.assessment) setSelectedAssessment(mappingData.assessment);
      if (mappingData.device) setSelectedDevice(mappingData.device);

      // Set appropriate step based on status
      setActiveStep(getStepFromStatus(mappingData.status));

      // Load assessment data for editing
      if (mappingData.assessment && isEditMode) {
        loadAssessmentData(mappingData.assessment._id);
      }

    } catch (error) {
      showSnackbar('Failed to load mapping', 'error');
      console.error('Error loading mapping:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadPatientAssessments = async (patientId) => {
    try {
      const response = await AssessmentService.getAssessmentsByPatient(patientId);
      setAssessments(response.data || []);
    } catch (error) {
      console.error('Error loading assessments:', error);
      setAssessments([]);
    }
  };

  const loadAssessmentData = async (assessmentId) => {
    try {
      const response = await DeviceMappingService.getAssessmentData(assessmentId);
      setAssessmentData(response.data);
    } catch (error) {
      console.error('Error loading assessment data:', error);
      showSnackbar('Failed to load assessment data', 'error');
    }
  };

  const initializeFieldMappings = () => {
    if (!selectedDevice?.inputMeasurements) return;

    const initialMappings = selectedDevice.inputMeasurements.map(input => ({
      deviceInputField: input.name,
      deviceInputLabel: input.description || input.name,
      mappingType: 'direct',
      sourceFields: [],
      calculatedValue: null,
      validationStatus: 'pending',
      clinicalNotes: ''
    }));

    setFieldMappings(initialMappings);
  };

  // ========================================
  // MAPPING FUNCTIONS
  // ========================================

  const handleCreateMapping = async () => {
    if (!selectedPatient || !selectedAssessment || !selectedDevice) {
      showSnackbar('Please select patient, assessment, and device', 'warning');
      return;
    }

    setSaving(true);
    try {
      const mappingData = {
        patient: selectedPatient._id,
        assessment: selectedAssessment._id,
        device: selectedDevice._id,
        mappingName: mappingName || `${selectedDevice.name} - ${selectedPatient.firstName} ${selectedPatient.lastName}`,
        priority,
        dueDate: dueDate || null,
        assignedTo: assignedTo || user._id
      };

      const response = await DeviceMappingService.createDeviceMapping(mappingData);
      setMapping(response.data);
      setActiveStep(1);
      showSnackbar('Mapping created successfully', 'success');

    } catch (error) {
      showSnackbar(error.message || 'Failed to create mapping', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleFieldMappingChange = (index, field, value) => {
    const newMappings = [...fieldMappings];
    newMappings[index] = { ...newMappings[index], [field]: value };

    // Clear calculated value when mapping changes
    if (['mappingType', 'sourceFields', 'equation', 'manualValue'].includes(field)) {
      newMappings[index].calculatedValue = null;
      newMappings[index].validationStatus = 'pending';
    }

    // Auto-calculate for direct mappings
    if (field === 'sourceFields' && newMappings[index].mappingType === 'direct' && value.length > 0) {
      newMappings[index].calculatedValue = value[0].value;
      newMappings[index].validationStatus = 'valid';
    }

    // Auto-calculate for manual mappings
    if (field === 'manualValue' && newMappings[index].mappingType === 'manual') {
      newMappings[index].calculatedValue = parseFloat(value) || null;
      newMappings[index].validationStatus = value ? 'valid' : 'pending';
    }

    setFieldMappings(newMappings);
  };

  const calculatePartialMapping = (index) => {
    const mapping = fieldMappings[index];
    if (!mapping.equation || !mapping.sourceFields.length) return;

    try {
      let equation = mapping.equation;
      mapping.sourceFields.forEach((field, idx) => {
        const placeholder = `field${idx + 1}`;
        equation = equation.replace(new RegExp(placeholder, 'g'), field.value || 0);
      });

      const result = eval(equation);
      if (isFinite(result)) {
        const newMappings = [...fieldMappings];
        newMappings[index].calculatedValue = parseFloat(result.toFixed(2));
        newMappings[index].validationStatus = 'valid';
        setFieldMappings(newMappings);
        showSnackbar(`Calculated value: ${result.toFixed(2)}`, 'success');
      } else {
        showSnackbar('Invalid calculation result', 'error');
      }
    } catch (error) {
      showSnackbar('Error in calculation: ' + error.message, 'error');
    }
  };

  const handleSaveMappings = async () => {
    if (!mapping) return;

    setSaving(true);
    try {
      const mappingData = {
        fieldMappings: fieldMappings.map(fm => ({
          ...fm,
          clinicalJustification: fm.clinicalNotes // Map for backend compatibility
        }))
      };

      const response = await DeviceMappingService.updateFieldMappings(mapping._id, mappingData);
      setMapping(response.data);
      setActiveStep(2);
      showSnackbar('Field mappings saved successfully', 'success');
    } catch (error) {
      showSnackbar(error.message || 'Failed to save mappings', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCalculateOutputs = async () => {
    if (!mapping) return;

    setCalculating(true);
    try {
      const response = await DeviceMappingService.calculateOutputs(mapping._id);
      const { mapping: updatedMapping, calculation } = response.data;

      setMapping(updatedMapping);
      setCalculatedOutputs(calculation.outputs || []);
      
      if (calculation.success) {
        setActiveStep(3);
        showSnackbar('Outputs calculated successfully', 'success');
      } else {
        showSnackbar('Calculation completed with errors', 'warning');
      }
    } catch (error) {
      showSnackbar(error.message || 'Failed to calculate outputs', 'error');
    } finally {
      setCalculating(false);
    }
  };

  const handleValidateMapping = async () => {
    if (!mapping) return;

    setValidating(true);
    try {
      const response = await DeviceMappingService.validateMapping(mapping._id);
      const { validationResults, summary } = response.data;

      setValidationResults(validationResults);
      setMapping(response.data.mapping);
      
      if (summary.hasErrors) {
        showSnackbar(`Validation failed: ${summary.errorCount} errors found`, 'error');
      } else if (summary.hasWarnings) {
        showSnackbar(`Validation passed with ${summary.warningCount} warnings`, 'warning');
      } else {
        showSnackbar('Validation passed successfully', 'success');
        if (isReviewMode) {
          setActiveStep(4); // Move to approval step
        }
      }
    } catch (error) {
      showSnackbar(error.message || 'Failed to validate mapping', 'error');
    } finally {
      setValidating(false);
    }
  };

  const handleApproveMapping = async () => {
    if (!mapping) return;

    setSubmitting(true);
    try {
      const response = await DeviceMappingService.approveMapping(mapping._id, {
        approvalComments
      });
      
      setMapping(response.data);
      setShowApprovalDialog(false);
      showSnackbar('Mapping approved successfully', 'success');
      
      // Redirect to mappings list
      setTimeout(() => {
        navigate('/cp/device-mapping/list');
      }, 2000);
      
    } catch (error) {
      showSnackbar(error.message || 'Failed to approve mapping', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRejectMapping = async () => {
    if (!mapping || !rejectionReason.trim()) {
      showSnackbar('Rejection reason is required', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const response = await DeviceMappingService.rejectMapping(mapping._id, {
        rejectionReason
      });
      
      setMapping(response.data);
      setShowRejectionDialog(false);
      showSnackbar('Mapping rejected', 'info');
      
      // Redirect to mappings list
      setTimeout(() => {
        navigate('/cp/device-mapping/list');
      }, 2000);
      
    } catch (error) {
      showSnackbar(error.message || 'Failed to reject mapping', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // ========================================
  // COMPUTED VALUES
  // ========================================

  const mappingProgress = useMemo(() => {
    if (!selectedDevice || !fieldMappings.length) return 0;
    
    const requiredInputs = selectedDevice.inputMeasurements?.filter(input => input.required) || [];
    const mappedRequired = fieldMappings.filter(mapping => 
      requiredInputs.some(input => input.name === mapping.deviceInputField) &&
      mapping.calculatedValue !== null && mapping.calculatedValue !== undefined
    );
    
    return requiredInputs.length > 0 ? Math.round((mappedRequired.length / requiredInputs.length) * 100) : 100;
  }, [selectedDevice, fieldMappings]);

  const availableFieldsByCategory = useMemo(() => {
    if (!assessmentData?.availableFields) return {};
    
    return assessmentData.availableFields.reduce((acc, field) => {
      const category = field.category || 'Other';
      if (!acc[category]) acc[category] = [];
      acc[category].push(field);
      return acc;
    }, {});
  }, [assessmentData]);

  // ========================================
  // UI HELPER FUNCTIONS
  // ========================================

  const showSnackbar = (message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  };

  const getStepFromStatus = (status) => {
    switch (status) {
      case 'draft': return 0;
      case 'mapped': return 1;
      case 'calculated': return 2;
      case 'validated': return 3;
      case 'under_review': 
      case 'approved': 
      case 'rejected': return 4;
      default: return 0;
    }
  };

  const getMappingTypeConfig = (type) => {
    return mappingTypes.find(t => t.value === type) || mappingTypes[0];
  };

  const getFieldRequirementBadge = (input) => {
    const mapping = fieldMappings.find(m => m.deviceInputField === input.name);
    const isMapped = mapping?.calculatedValue !== null && mapping?.calculatedValue !== undefined;
    
    if (input.required) {
      return isMapped ? 
        <Chip label="Required ✓" size="small" color="success" /> :
        <Chip label="Required" size="small" color="error" />;
    }
    return <Chip label="Optional" size="small" color="default" variant="outlined" />;
  };

  const getValidationStatusIcon = (status) => {
    switch (status) {
      case 'valid': return <CheckIcon color="success" />;
      case 'warning': return <WarningIcon color="warning" />;
      case 'error': return <ErrorIcon color="error" />;
      default: return <InfoIcon color="info" />;
    }
  };

  // ========================================
  // RENDER FUNCTIONS
  // ========================================

  const renderSelectionStep = () => (
    <Card elevation={3}>
      <CardHeader 
        title="Step 1: Component Selection"
        subheader="Select patient, assessment, and device for mapping"
        avatar={<PersonIcon color="primary" sx={{ fontSize: 32 }} />}
      />
      <CardContent>
        {mode === 'create' ? (
          <Grid container spacing={3}>
            {/* Patient Selection */}
            <Grid item xs={12} md={4}>
              <Autocomplete
                value={selectedPatient}
                onChange={(event, newValue) => setSelectedPatient(newValue)}
                options={patients}
                getOptionLabel={(option) => `${option.firstName} ${option.lastName}`}
                renderInput={(params) => (
                  <TextField {...params} label="Select Patient" variant="outlined" fullWidth />
                )}
                disabled={isReadOnly}
              />
            </Grid>

            {/* Assessment Selection */}
            <Grid item xs={12} md={4}>
              <Autocomplete
                value={selectedAssessment}
                onChange={(event, newValue) => setSelectedAssessment(newValue)}
                options={assessments}
                disabled={!selectedPatient || isReadOnly}
                getOptionLabel={(option) => 
                  `${option.assessmentType} - ${formatDate(option.dateOfAssessment)}`
                }
                renderInput={(params) => (
                  <TextField {...params} label="Select Assessment" variant="outlined" fullWidth />
                )}
              />
            </Grid>

            {/* Device Selection */}
            <Grid item xs={12} md={4}>
              <Autocomplete
                value={selectedDevice}
                onChange={(event, newValue) => setSelectedDevice(newValue)}
                options={devices}
                getOptionLabel={(option) => option.name}
                renderInput={(params) => (
                  <TextField {...params} label="Select Device" variant="outlined" fullWidth />
                )}
                disabled={isReadOnly}
              />
            </Grid>

            {/* Mapping Details */}
            <Grid item xs={12} md={6}>
              <TextField
                label="Mapping Name"
                value={mappingName}
                onChange={(e) => setMappingName(e.target.value)}
                fullWidth
                variant="outlined"
                disabled={isReadOnly}
              />
            </Grid>

            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Priority</InputLabel>
                <Select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  label="Priority"
                  disabled={isReadOnly}
                >
                  <MenuItem value="low">Low</MenuItem>
                  <MenuItem value="medium">Medium</MenuItem>
                  <MenuItem value="high">High</MenuItem>
                  <MenuItem value="urgent">Urgent</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={3}>
              <TextField
                label="Due Date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                fullWidth
                variant="outlined"
                InputLabelProps={{ shrink: true }}
                disabled={isReadOnly}
              />
            </Grid>
          </Grid>
        ) : (
          // Display selected components for existing mappings
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Paper variant="outlined" sx={{ p: 2 }}>
                <Typography variant="h6" color="primary" gutterBottom>
                  Patient
                </Typography>
                <Typography variant="h5">
                  {selectedPatient?.firstName} {selectedPatient?.lastName}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  DOB: {selectedPatient?.dateOfBirth ? formatDate(selectedPatient.dateOfBirth) : 'N/A'}
                </Typography>
              </Paper>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <Paper variant="outlined" sx={{ p: 2 }}>
                <Typography variant="h6" color="primary" gutterBottom>
                  Assessment
                </Typography>
                <Typography variant="h5">
                  {selectedAssessment?.assessmentType}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Date: {selectedAssessment?.dateOfAssessment ? formatDate(selectedAssessment.dateOfAssessment) : 'N/A'}
                </Typography>
              </Paper>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <Paper variant="outlined" sx={{ p: 2 }}>
                <Typography variant="h6" color="primary" gutterBottom>
                  Device
                </Typography>
                <Typography variant="h5">
                  {selectedDevice?.name}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Type: {selectedDevice?.type}
                </Typography>
              </Paper>
            </Grid>
          </Grid>
        )}

        {/* Action Buttons */}
        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between' }}>
          <Button
            variant="outlined"
            onClick={() => navigate('/cp/device-mapping')}
          >
            Back to Dashboard
          </Button>
          
          {mode === 'create' && (
            <Button
              variant="contained"
              onClick={handleCreateMapping}
              disabled={saving || !selectedPatient || !selectedAssessment || !selectedDevice}
              startIcon={saving ? <CircularProgress size={16} /> : <ArrowForwardIcon />}
            >
              {saving ? 'Creating...' : 'Create Mapping'}
            </Button>
          )}
          
          {mode !== 'create' && (
            <Button
              variant="contained"
              onClick={() => setActiveStep(1)}
              startIcon={<ArrowForwardIcon />}
            >
              Continue to Mapping
            </Button>
          )}
        </Box>
      </CardContent>
    </Card>
  );

  const renderFieldMappingStep = () => (
    <Card elevation={3}>
      <CardHeader 
        title="Step 2: Field Mapping Configuration"
        subheader="Map device requirements to assessment measurements"
        action={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant="body2" color="text.secondary">
              Progress: {mappingProgress}%
            </Typography>
            <LinearProgress variant="determinate" value={mappingProgress} sx={{ width: 100 }} />
          </Box>
        }
      />
      <CardContent>
        {selectedDevice?.inputMeasurements?.map((input, index) => (
          <Accordion
            key={input.name}
            expanded={expandedMappings[`input-${index}`] || false}
            onChange={() => setExpandedMappings(prev => ({
              ...prev,
              [`input-${index}`]: !prev[`input-${index}`]
            }))}
            sx={{ mb: 1 }}
            disabled={isReadOnly}
          >
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                <MeasureIcon />
                <Box sx={{ flex: 1 }}>
                  <Typography variant="subtitle1" fontWeight={600}>
                    {input.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {input.description} • Unit: {input.unit}
                  </Typography>
                </Box>
                {getFieldRequirementBadge(input)}
                {fieldMappings[index]?.validationStatus && 
                  getValidationStatusIcon(fieldMappings[index].validationStatus)
                }
                {fieldMappings[index]?.calculatedValue && (
                  <Chip 
                    label={`${fieldMappings[index].calculatedValue} ${input.unit}`}
                    color="success"
                    size="small"
                  />
                )}
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              {renderMappingConfiguration(input, index)}
            </AccordionDetails>
          </Accordion>
        ))}

        {/* Progress and Actions */}
        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between' }}>
          <Button
            variant="outlined"
            onClick={() => setActiveStep(0)}
            startIcon={<ArrowBackIcon />}
          >
            Back
          </Button>
          
          {!isReadOnly && (
            <ButtonGroup variant="contained">
              <Button
                onClick={handleSaveMappings}
                disabled={saving || mappingProgress < 80}
                startIcon={saving ? <CircularProgress size={16} /> : <SaveIcon />}
              >
                {saving ? 'Saving...' : 'Save Mappings'}
              </Button>
              {mappingProgress === 100 && (
                <Button
                  onClick={() => setActiveStep(2)}
                  startIcon={<ArrowForwardIcon />}
                >
                  Continue
                </Button>
              )}
            </ButtonGroup>
          )}
        </Box>
      </CardContent>
    </Card>
  );

  const renderMappingConfiguration = (input, index) => {
    const mapping = fieldMappings[index] || {};
    const mappingTypeConfig = getMappingTypeConfig(mapping.mappingType);

    return (
      <Grid container spacing={3}>
        {/* Mapping Type Selection */}
        <Grid item xs={12} md={3}>
          <FormControl fullWidth>
            <InputLabel>Mapping Type</InputLabel>
            <Select
              value={mapping.mappingType || 'direct'}
              onChange={(e) => handleFieldMappingChange(index, 'mappingType', e.target.value)}
              label="Mapping Type"
              disabled={isReadOnly}
            >
              {mappingTypes.map(type => (
                <MenuItem key={type.value} value={type.value} disabled={type.disabled}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {type.icon}
                    <Box>
                      <Typography variant="body2">{type.label}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {type.description}
                      </Typography>
                    </Box>
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        {/* Mapping Configuration */}
        <Grid item xs={12} md={9}>
          {mapping.mappingType === 'direct' && renderDirectMappingConfig(input, index)}
          {mapping.mappingType === 'partial' && renderPartialMappingConfig(input, index)}
          {mapping.mappingType === 'clinical' && renderClinicalMappingConfig(input, index)}
          {mapping.mappingType === 'manual' && renderManualMappingConfig(input, index)}
          {mapping.mappingType === 'not_applicable' && renderNotApplicableConfig(input, index)}
        </Grid>

        {/* Clinical Notes */}
        <Grid item xs={12}>
          <TextField
            label="Clinical Notes & Justification"
            value={mapping.clinicalNotes || ''}
            onChange={(e) => handleFieldMappingChange(index, 'clinicalNotes', e.target.value)}
            multiline
            rows={3}
            fullWidth
            variant="outlined"
            placeholder="Enter clinical justification for this mapping choice..."
            disabled={isReadOnly}
          />
        </Grid>
      </Grid>
    );
  };

  const renderDirectMappingConfig = (input, index) => {
    const mapping = fieldMappings[index] || {};
    
    return (
      <Box>
        <Typography variant="subtitle2" gutterBottom>
          Select Assessment Field:
        </Typography>
        
        {!isReadOnly && Object.keys(availableFieldsByCategory).map(category => (
          <Accordion key={category} variant="outlined" sx={{ mb: 1 }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="subtitle2">{category}</Typography>
              <Chip 
                label={availableFieldsByCategory[category].length} 
                size="small" 
                sx={{ ml: 1 }}
              />
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={1}>
                {availableFieldsByCategory[category].map(field => (
                  <Grid item xs={12} sm={6} md={4} key={field.fieldName}>
                    <Card 
                      variant="outlined" 
                      sx={{ 
                        cursor: 'pointer',
                        bgcolor: mapping.sourceFields?.[0]?.fieldName === field.fieldName ? 'primary.50' : 'transparent',
                        '&:hover': { bgcolor: 'grey.50' }
                      }}
                      onClick={() => handleFieldMappingChange(index, 'sourceFields', [field])}
                    >
                      <CardContent sx={{ p: 2 }}>
                        <Typography variant="body2" fontWeight={600}>
                          {field.displayName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {field.value} {field.unit}
                        </Typography>
                        {field.clinicalPurpose && (
                          <Typography variant="caption" color="primary" display="block">
                            {field.clinicalPurpose}
                          </Typography>
                        )}
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </AccordionDetails>
          </Accordion>
        ))}

        {/* Display selected field for read-only mode */}
        {isReadOnly && mapping.sourceFields?.[0] && (
          <Paper variant="outlined" sx={{ p: 2, mt: 1 }}>
            <Typography variant="subtitle2">Selected Field:</Typography>
            <Typography variant="body1">
              {mapping.sourceFields[0].displayName}: {mapping.sourceFields[0].value} {mapping.sourceFields[0].unit}
            </Typography>
          </Paper>
        )}
      </Box>
    );
  };

  const renderPartialMappingConfig = (input, index) => {
    const mapping = fieldMappings[index] || {};
    
    return (
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <Typography variant="subtitle2" gutterBottom>
            Selected Fields:
          </Typography>
          {mapping.sourceFields?.map((field, fieldIndex) => (
            <Chip
              key={fieldIndex}
              label={`field${fieldIndex + 1}: ${field.displayName} (${field.value} ${field.unit})`}
              onDelete={!isReadOnly ? () => {
                const newFields = mapping.sourceFields.filter((_, i) => i !== fieldIndex);
                handleFieldMappingChange(index, 'sourceFields', newFields);
              } : undefined}
              sx={{ mr: 1, mb: 1 }}
              color="primary"
            />
          ))}
          
          {!isReadOnly && (
            <Button
              variant="outlined"
              size="small"
              onClick={() => {/* Open field selector */}}
              startIcon={<AddIcon />}
              sx={{ mt: 1 }}
            >
              Add Field
            </Button>
          )}
        </Grid>
        
        <Grid item xs={12} md={6}>
          <TextField
            label="Equation (use field1, field2, etc.)"
            value={mapping.equation || ''}
            onChange={(e) => handleFieldMappingChange(index, 'equation', e.target.value)}
            placeholder="field1 + field2 * 0.5"
            fullWidth
            helperText="Use field1, field2, etc. and basic operators (+, -, *, /)"
            disabled={isReadOnly}
          />
          
          {!isReadOnly && (
            <Button
              variant="contained"
              size="small"
              onClick={() => calculatePartialMapping(index)}
              disabled={!mapping.equation || !mapping.sourceFields?.length}
              sx={{ mt: 1 }}
              startIcon={<CalculateIcon />}
            >
              Calculate
            </Button>
          )}
        </Grid>
      </Grid>
    );
  };

  const renderClinicalMappingConfig = (input, index) => {
    const mapping = fieldMappings[index] || {};
    
    return (
      <Box>
        <Alert severity="info" sx={{ mb: 2 }}>
          <AlertTitle>Clinical Decision Required</AlertTitle>
          This mapping requires professional clinical judgment. Consider patient's condition, 
          assessment findings, and clinical best practices.
        </Alert>
        
        {/* Reference fields */}
        <Typography variant="subtitle2" gutterBottom>
          Reference Assessment Data:
        </Typography>
        {mapping.sourceFields?.map((field, fieldIndex) => (
          <Chip
            key={fieldIndex}
            label={`${field.displayName}: ${field.value} ${field.unit}`}
            sx={{ mr: 1, mb: 1 }}
            color="secondary"
          />
        ))}
        
        {/* Manual clinical value */}
        <Grid container spacing={2} sx={{ mt: 2 }}>
          <Grid item xs={12} md={6}>
            <TextField
              label="Clinical Decision Value"
              type="number"
              value={mapping.manualValue || ''}
              onChange={(e) => handleFieldMappingChange(index, 'manualValue', e.target.value)}
              fullWidth
              disabled={isReadOnly}
              helperText="Enter value based on clinical judgment"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              label="Unit"
              value={mapping.manualUnit || input.unit}
              onChange={(e) => handleFieldMappingChange(index, 'manualUnit', e.target.value)}
              fullWidth
              disabled={isReadOnly}
            />
          </Grid>
        </Grid>
      </Box>
    );
  };

  const renderManualMappingConfig = (input, index) => {
    const mapping = fieldMappings[index] || {};
    
    return (
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <TextField
            label="Manual Value"
            type="number"
            value={mapping.manualValue || ''}
            onChange={(e) => handleFieldMappingChange(index, 'manualValue', e.target.value)}
            fullWidth
            inputProps={{
              min: input.minValue,
              max: input.maxValue,
              step: 0.1
            }}
            disabled={isReadOnly}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField
            label="Unit"
            value={mapping.manualUnit || input.unit}
            onChange={(e) => handleFieldMappingChange(index, 'manualUnit', e.target.value)}
            fullWidth
            disabled={isReadOnly}
          />
        </Grid>
        <Grid item xs={12}>
          <TextField
            label="Reason for Manual Input"
            value={mapping.manualReason || ''}
            onChange={(e) => handleFieldMappingChange(index, 'manualReason', e.target.value)}
            fullWidth
            multiline
            rows={2}
            placeholder="Explain why this value was entered manually..."
            disabled={isReadOnly}
          />
        </Grid>
      </Grid>
    );
  };

  const renderNotApplicableConfig = () => (
    <Alert severity="info">
      <AlertTitle>Not Applicable</AlertTitle>
      This field is not relevant for this patient configuration and will be skipped.
    </Alert>
  );

  const renderCalculationStep = () => (
    <Card elevation={3}>
      <CardHeader title="Step 3: Calculate Device Outputs" />
      <CardContent>
        <Alert severity="info" sx={{ mb: 3 }}>
          <AlertTitle>Ready for Calculation</AlertTitle>
          Field mappings are complete. Calculate device specifications based on the configured relationships.
        </Alert>

        {/* Input Summary */}
        <Typography variant="h6" gutterBottom>
          Input Summary
        </Typography>
        <TableContainer component={Paper} variant="outlined" sx={{ mb: 3 }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Input Field</TableCell>
                <TableCell>Mapping Type</TableCell>
                <TableCell>Value</TableCell>
                <TableCell>Unit</TableCell>
                <TableCell>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {fieldMappings.map((mapping, index) => (
                <TableRow key={index}>
                  <TableCell>{mapping.deviceInputLabel || mapping.deviceInputField}</TableCell>
                  <TableCell>
                    <Chip 
                      label={getMappingTypeConfig(mapping.mappingType).label}
                      color={getMappingTypeConfig(mapping.mappingType).color}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>
                      {mapping.calculatedValue || 'Not calculated'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {selectedDevice?.inputMeasurements?.find(i => i.name === mapping.deviceInputField)?.unit}
                  </TableCell>
                  <TableCell>
                    {getValidationStatusIcon(mapping.validationStatus || 'pending')}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Calculate Button */}
        {!isReadOnly && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
            <Button
              variant="contained"
              size="large"
              onClick={handleCalculateOutputs}
              disabled={calculating}
              startIcon={calculating ? <CircularProgress size={20} /> : <CalculateIcon />}
            >
              {calculating ? 'Calculating...' : 'Calculate Outputs'}
            </Button>
          </Box>
        )}

        {/* Calculated Outputs */}
        {calculatedOutputs.length > 0 && (
          <Box>
            <Typography variant="h6" gutterBottom>
              Calculated Outputs
            </Typography>
            <TableContainer component={Paper} variant="outlined">
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Output Field</TableCell>
                    <TableCell>Value</TableCell>
                    <TableCell>Unit</TableCell>
                    <TableCell>Category</TableCell>
                    <TableCell>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {calculatedOutputs.map((output, index) => (
                    <TableRow key={index}>
                      <TableCell>{output.outputLabel || output.outputField}</TableCell>
                      <TableCell>
                        <Typography variant="h6" color="primary">
                          {output.value}
                        </Typography>
                      </TableCell>
                      <TableCell>{output.unit}</TableCell>
                      <TableCell>
                        {output.category && (
                          <Chip label={output.category} color="secondary" size="small" />
                        )}
                      </TableCell>
                      <TableCell>
                        <Chip 
                          label={output.validationStatus || 'Valid'}
                          color={output.validationStatus === 'valid' ? 'success' : 'warning'}
                          size="small"
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}

        {/* Navigation */}
        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between' }}>
          <Button
            variant="outlined"
            onClick={() => setActiveStep(1)}
            startIcon={<ArrowBackIcon />}
          >
            Back to Mapping
          </Button>
          
          {calculatedOutputs.length > 0 && (
            <Button
              variant="contained"
              onClick={() => setActiveStep(3)}
              startIcon={<ArrowForwardIcon />}
            >
              Continue to Validation
            </Button>
          )}
        </Box>
      </CardContent>
    </Card>
  );

  const renderValidationStep = () => (
    <Card elevation={3}>
      <CardHeader title="Step 4: Validation & Review" />
      <CardContent>
        {/* Validation Button */}
        {!isReadOnly && (
          <Box sx={{ mb: 3, display: 'flex', justifyContent: 'center' }}>
            <Button
              variant="contained"
              onClick={handleValidateMapping}
              disabled={validating}
              startIcon={validating ? <CircularProgress size={20} /> : <CheckIcon />}
            >
              {validating ? 'Validating...' : 'Run Validation'}
            </Button>
          </Box>
        )}

        {/* Validation Results */}
        {validationResults.length > 0 && (
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Validation Results
            </Typography>
            
            {validationResults.map((result, index) => (
              <Alert 
                key={index}
                severity={result.type}
                sx={{ mb: 1 }}
              >
                <AlertTitle>{result.field}</AlertTitle>
                {result.message}
                {result.recommendation && (
                  <Typography variant="body2" sx={{ mt: 1 }}>
                    <strong>Recommendation:</strong> {result.recommendation}
                  </Typography>
                )}
              </Alert>
            ))}
          </Box>
        )}

        {/* Clinical Notes */}
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <TextField
              label="Clinical Notes"
              value={clinicalNotes}
              onChange={(e) => setClinicalNotes(e.target.value)}
              multiline
              rows={4}
              fullWidth
              variant="outlined"
              disabled={isReadOnly}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <TextField
              label="Recommendations"
              value={recommendations}
              onChange={(e) => setRecommendations(e.target.value)}
              multiline
              rows={4}
              fullWidth
              variant="outlined"
              disabled={isReadOnly}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <TextField
              label="Contraindications"
              value={contraindications}
              onChange={(e) => setContraindications(e.target.value)}
              multiline
              rows={4}
              fullWidth
              variant="outlined"
              disabled={isReadOnly}
            />
          </Grid>
        </Grid>

        {/* Navigation and Actions */}
        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between' }}>
          <Button
            variant="outlined"
            onClick={() => setActiveStep(2)}
            startIcon={<ArrowBackIcon />}
          >
            Back to Calculation
          </Button>
          
          <Box sx={{ display: 'flex', gap: 2 }}>
            {!isReadOnly && (
              <Button
                variant="outlined"
                onClick={handleValidateMapping}
                startIcon={<RefreshIcon />}
              >
                Re-validate
              </Button>
            )}
            
            {isReviewMode && canApprove && (
              <>
                <Button
                  variant="outlined"
                  color="error"
                  onClick={() => setShowRejectionDialog(true)}
                  startIcon={<RejectIcon />}
                >
                  Reject
                </Button>
                <Button
                  variant="contained"
                  color="success"
                  onClick={() => setShowApprovalDialog(true)}
                  startIcon={<ApproveIcon />}
                >
                  Approve
                </Button>
              </>
            )}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  // Show loading spinner
  if (loading) {
    return (
      <Container maxWidth="xl" sx={{ py: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
          <CircularProgress size={60} />
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      {/* Header */}
      <Paper elevation={0} sx={{ p: 3, mb: 3, borderRadius: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h4" fontWeight={600} color="primary.main" gutterBottom>
              {mode === 'create' ? 'Create Device Mapping' : 
               mode === 'edit' ? 'Edit Device Mapping' :
               mode === 'review' ? 'Review Device Mapping' : 'View Device Mapping'}
            </Typography>
            <Typography variant="h6" color="text.secondary">
              {mapping?.mappingName || 'Device to Assessment Mapping Configuration'}
            </Typography>
            {mapping && (
              <Box sx={{ display: 'flex', gap: 2, mt: 1 }}>
                <Chip 
                  label={mapping.status} 
                  color={mapping.status === 'approved' ? 'success' : 'primary'} 
                  size="small" 
                />
                <Chip 
                  label={mapping.priority} 
                  color={mapping.priority === 'high' ? 'error' : 'default'} 
                  size="small" 
                />
                {mapping.mappingNumber && (
                  <Chip label={mapping.mappingNumber} variant="outlined" size="small" />
                )}
              </Box>
            )}
          </Box>
          
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="outlined"
              onClick={() => navigate('/cp/device-mapping')}
            >
              Back to List
            </Button>
            {mapping && (
              <Button
                variant="outlined"
                startIcon={<DownloadIcon />}
              >
                Export
              </Button>
            )}
          </Box>
        </Box>
      </Paper>

      {/* Progress Stepper */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Stepper activeStep={activeStep} orientation="horizontal">
          <Step>
            <StepLabel>Component Selection</StepLabel>
          </Step>
          <Step>
            <StepLabel>Field Mapping</StepLabel>
          </Step>
          <Step>
            <StepLabel>Calculate Outputs</StepLabel>
          </Step>
          <Step>
            <StepLabel>Validation & Review</StepLabel>
          </Step>
        </Stepper>
      </Paper>

      {/* Step Content */}
      {activeStep === 0 && renderSelectionStep()}
      {activeStep === 1 && renderFieldMappingStep()}
      {activeStep === 2 && renderCalculationStep()}
      {activeStep === 3 && renderValidationStep()}

      {/* Approval Dialog */}
      <Dialog open={showApprovalDialog} onClose={() => setShowApprovalDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Approve Device Mapping</DialogTitle>
        <DialogContent>
          <Alert severity="success" sx={{ mb: 2 }}>
            <AlertTitle>Ready for Approval</AlertTitle>
            This device mapping has passed validation and is ready for clinical approval.
          </Alert>
          
          <TextField
            label="Approval Comments"
            value={approvalComments}
            onChange={(e) => setApprovalComments(e.target.value)}
            multiline
            rows={4}
            fullWidth
            variant="outlined"
            placeholder="Enter any additional comments or notes..."
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowApprovalDialog(false)}>Cancel</Button>
          <Button 
            variant="contained"
            color="success"
            onClick={handleApproveMapping}
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={16} /> : <ApproveIcon />}
          >
            {submitting ? 'Approving...' : 'Approve Mapping'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Rejection Dialog */}
      <Dialog open={showRejectionDialog} onClose={() => setShowRejectionDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Reject Device Mapping</DialogTitle>
        <DialogContent>
          <Alert severity="error" sx={{ mb: 2 }}>
            <AlertTitle>Rejection Reason Required</AlertTitle>
            Please provide a clear reason for rejecting this device mapping.
          </Alert>
          
          <TextField
            label="Rejection Reason"
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            multiline
            rows={4}
            fullWidth
            variant="outlined"
            placeholder="Explain why this mapping is being rejected..."
            required
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowRejectionDialog(false)}>Cancel</Button>
          <Button 
            variant="contained"
            color="error"
            onClick={handleRejectMapping}
            disabled={submitting || !rejectionReason.trim()}
            startIcon={submitting ? <CircularProgress size={16} /> : <RejectIcon />}
          >
            {submitting ? 'Rejecting...' : 'Reject Mapping'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
      >
        <Alert
          onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
          severity={snackbar.severity}
          variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      {/* Loading Backdrop */}
      <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={submitting}>
        <CircularProgress color="inherit" />
      </Backdrop>
    </Container>
  );
};

export default DeviceMappingForm;