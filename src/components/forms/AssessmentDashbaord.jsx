// src/components/assessments/dashboard/AssessmentDashboard.jsx - ENHANCED VERSION
import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Chip,
  LinearProgress,
  Avatar,
  Alert,
  Container,
  TextField,
  Autocomplete,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Paper,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
  Stepper,
  Step,
  StepLabel,
  InputAdornment,
  Fab,
  Tooltip,
  Snackbar,
  IconButton,
  Badge,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow
} from '@mui/material';
import {
  Person as PersonIcon,
  Assignment as AssignmentIcon,
  Accessible as WheelchairIcon,
  FitnessCenter as PTIcon,
  Psychology as OTIcon,
  ElectricBolt as PowerIcon,
  Straighten as MeasureIcon,
  Reviews as RecommendationIcon,
  CheckCircle as CompleteIcon,
  Schedule as PendingIcon,
  Warning as WarningIcon,
  PlayArrow as StartIcon,
  Edit as EditIcon,
  Visibility as ViewIcon,
  Add as AddIcon,
  Search as SearchIcon,
  CalendarMonth as CalendarIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  Home as HomeIcon,
  Close as CloseIcon,
  Settings as DeviceIcon,
  Link as MappingIcon,
  Timeline as ProgressIcon,
  ExpandMore as ExpandMoreIcon,
  ArrowForward as ArrowForwardIcon,
  Build as ConfigIcon
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { PlayArrow } from '@mui/icons-material';
import PatientService from '../../services/patient.service';
import AssessmentService from '../../services/assessment.service';
import DeviceMappingService from '../../services/deviceMapping.service'; // NEW IMPORT
import DeviceService from '../../services/device.service'; // NEW IMPORT
import ThumbUpAltIcon from '@mui/icons-material/ThumbUpAlt';

const AssessmentDashboard = ({ mode = 'view' }) => {
  const { id } = useParams();
  const navigate = useNavigate();

  // Existing state
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patients, setPatients] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [currentAssessment, setCurrentAssessment] = useState(null);
  const [isLoadingPatients, setIsLoadingPatients] = useState(false);
  const [isLoadingAssessments, setIsLoadingAssessments] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [isCreatingAssessment, setIsCreatingAssessment] = useState(false);

  // NEW STATE FOR DEVICE MAPPINGS
  const [deviceMappings, setDeviceMappings] = useState([]);
  const [availableDevices, setAvailableDevices] = useState([]);
  const [isLoadingMappings, setIsLoadingMappings] = useState(false);
  const [showDeviceMappingDialog, setShowDeviceMappingDialog] = useState(false);
  const [selectedDeviceForMapping, setSelectedDeviceForMapping] = useState(null);
  const [expandedMappingSection, setExpandedMappingSection] = useState(false);

  // Snackbar state
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'info'
  });

  // Assessment module definitions (existing)
  const assessmentModules = [
    {
        id: 'initial',
        title: 'Initial Intake Assessment',
        subtitle: 'Patient Information & Medical History',
        icon: <PersonIcon />,
        assignedTo: 'Intake Coordinator',
        estimatedTime: '20 minutes',
        color: 'primary',
        description: 'Patient demographics, diagnosis, insurance, referral details',
        components: ['Patient Selection', 'Medical History', 'Insurance Info', 'Referral Details']
    },
    {
        id: 'ot-assessment',
        title: 'OT Assessment (Wheelchair Use)',
        subtitle: 'Functional Skills & Wheelchair Use',
        icon: <OTIcon />,
        assignedTo: 'Occupational Therapist',
        estimatedTime: '45 minutes',
        color: 'success',
        description: 'Functional abilities, current wheelchair use, environmental factors',
        components: ['Functional Skills', 'Wheelchair Use Patterns', 'Environmental Assessment', 'Equipment Specifications']
    },
    {
        id: 'pt-assessment',
        title: 'PT Assessment (Musculoskeletal)',
        subtitle: 'Musculoskeletal Status & Posture',
        icon: <PTIcon />,
        assignedTo: 'Physical Therapist',
        estimatedTime: '60 minutes',
        color: 'warning',
        description: 'Range of motion, muscle tone, postural assessment, spinal deformities',
        components: ['Pelvis/Hip Assessment', 'Trunk/Head Assessment', 'Extremity Assessment', 'Custom Modifications']
    },
    {
        id: 'functional-skills',
        title: 'Functional Skills Assessment',
        subtitle: 'Daily Living Skills',
        icon: <ThumbUpAltIcon />,
        assignedTo: 'Occupational Therapist',
        estimatedTime: '30 minutes',
        color: 'info',
        description: 'Transfer abilities, self-care skills, mobility patterns',
        components: ['Transfers', 'Self-Care', 'Mobility Control', 'Development Status']
    },
    {
        id: 'power-mobility',
        title: 'Power Mobility Assessment',
        subtitle: 'Comprehensive Powered Mobility Evaluation',
        icon: <PowerIcon />,
        assignedTo: 'OT/Engineer',
        estimatedTime: '120 minutes',
        color: 'info',
        description: 'Complete power wheelchair assessment with 8 evaluation sections',
        components: [
            'Current Mobility Status', 
            'Physical Assessment', 
            'Cognitive Assessment', 
            'Vision Assessment',
            'Access Method Assessment',
            'Environmental Assessment', 
            'Training Needs', 
            'Equipment Recommendations'
        ]
    },
    {
        id: 'measurements',
        title: 'Technical Measurements',
        subtitle: 'Seating Dimensions & Calculations',
        icon: <MeasureIcon />,
        assignedTo: 'Engineer/Technician',
        estimatedTime: '45 minutes',
        color: 'secondary',
        description: 'Precise seating measurements for wheelchair specification',
        components: ['Bilateral Measurements', 'Body Dimensions', 'Technical Calculations', 'Validation']
    },
    {
        id: 'recommendations',
        title: 'Final Recommendations',
        subtitle: 'Equipment Specifications & Approvals',
        icon: <RecommendationIcon />,
        assignedTo: 'Engineer/Team Lead',
        estimatedTime: '30 minutes',
        color: 'error',
        description: 'Frame selection, specifications, custom modifications, cost analysis',
        components: ['Frame Considerations', 'Technical Specifications', 'Custom Modifications', 'Cost Analysis']
    }
];

  // Effect hooks (existing + new)
  useEffect(() => {
    loadPatients();
    loadAvailableDevices(); // NEW
  }, []);

  useEffect(() => {
    if (id && mode === 'view') {
      loadAssessment(id);
    }
  }, [id, mode]);

  useEffect(() => {
    if (selectedPatient) {
      loadPatientAssessments();
    } else {
      setAssessments([]);
      setCurrentAssessment(null);
      setDeviceMappings([]); // NEW
    }
  }, [selectedPatient]);

  // NEW: Load device mappings when assessment is selected
  useEffect(() => {
    if (currentAssessment) {
      loadDeviceMappings();
    }
  }, [currentAssessment]);

  // Existing functions (kept the same)
  const loadPatients = async () => {
    setIsLoadingPatients(true);
    try {
      const response = await PatientService.getPatients({});
      let patientData = [];
      if (response.success && response.data) {
        patientData = response.data;
      } else if (Array.isArray(response.data)) {
        patientData = response.data;
      } else if (Array.isArray(response)) {
        patientData = response;
      }
      setPatients(patientData);
    } catch (error) {
      console.error('Error loading patients:', error);
      showSnackbar(error.message || 'Failed to load patients', 'error');
    } finally {
      setIsLoadingPatients(false);
    }
  };

  const loadAssessment = async (assessmentId) => {
    setIsLoadingAssessments(true);
    try {
      const response = await AssessmentService.getAssessmentById(assessmentId);
      let assessmentData = response.data || response;
      setCurrentAssessment(assessmentData);
      
      if (assessmentData.patient) {
        const patientId = typeof assessmentData.patient === 'object' 
          ? assessmentData.patient._id || assessmentData.patient.id
          : assessmentData.patient;
          
        const patient = patients.find(p => p._id === patientId || p.id === patientId);
        if (patient) {
          setSelectedPatient(patient);
        }
      }
    } catch (error) {
      console.error('Error loading assessment:', error);
      showSnackbar(error.message || 'Failed to load assessment', 'error');
    } finally {
      setIsLoadingAssessments(false);
    }
  };

  const loadPatientAssessments = async () => {
    if (!selectedPatient) return;
    
    setIsLoadingAssessments(true);
    try {
      const patientId = selectedPatient._id || selectedPatient.id;
      const response = await AssessmentService.getAssessmentsByPatient(patientId);
      
      let assessmentData = [];
      if (response.success && response.data) {
        assessmentData = response.data;
      } else if (Array.isArray(response.data)) {
        assessmentData = response.data;
      } else if (Array.isArray(response)) {
        assessmentData = response;
      }
      
      setAssessments(assessmentData);
    } catch (error) {
      console.error('Error loading patient assessments:', error);
      if (error.status !== 404) {
        showSnackbar(error.message || 'Failed to load patient assessments', 'warning');
      }
      setAssessments([]);
    } finally {
      setIsLoadingAssessments(false);
    }
  };

  // NEW FUNCTIONS FOR DEVICE MAPPINGS
  const loadAvailableDevices = async () => {
    try {
      const response = await DeviceService.getDevices({});
      setAvailableDevices(response.data || []);
    } catch (error) {
      console.error('Error loading devices:', error);
    }
  };

  const loadDeviceMappings = async () => {
    if (!currentAssessment) return;

    setIsLoadingMappings(true);
    try {
      const assessmentId = currentAssessment._id || currentAssessment.id;
      const response = await DeviceMappingService.getMappingsByAssessment(assessmentId);
      setDeviceMappings(response.data || []);
    } catch (error) {
      console.error('Error loading device mappings:', error);
      setDeviceMappings([]);
    } finally {
      setIsLoadingMappings(false);
    }
  };

  const handleCreateDeviceMapping = async () => {
    if (!selectedPatient || !currentAssessment || !selectedDeviceForMapping) {
      showSnackbar('Please ensure patient, assessment, and device are selected', 'warning');
      return;
    }

    try {
      const mappingData = {
        patient: selectedPatient._id || selectedPatient.id,
        assessment: currentAssessment._id || currentAssessment.id,
        device: selectedDeviceForMapping._id,
        mappingName: `${selectedDeviceForMapping.name} - ${selectedPatient.firstName} ${selectedPatient.lastName}`,
        priority: 'medium'
      };

      const response = await DeviceMappingService.createDeviceMapping(mappingData);
      const createdMapping = response.data;
      
      showSnackbar('Device mapping created successfully!', 'success');
      setShowDeviceMappingDialog(false);
      setSelectedDeviceForMapping(null);
      
      // Refresh mappings list
      loadDeviceMappings();
      
      // Navigate to edit the new mapping
      setTimeout(() => {
        navigate(`/cp/device-mappings/edit/${createdMapping._id}`);
      }, 1000);
      
    } catch (error) {
      console.error('Error creating device mapping:', error);
      showSnackbar(error.message || 'Failed to create device mapping', 'error');
    }
  };

  // Existing functions (kept the same)
  const handlePatientChange = (event, newValue) => {
    setSelectedPatient(newValue);
    setCurrentAssessment(null);
  };

  const handleCreateNewAssessment = () => {
    if (!selectedPatient) {
      showSnackbar('Please select a patient first', 'warning');
      return;
    }
    setShowCreateDialog(true);
  };

  const confirmCreateAssessment = async () => {
    if (!selectedPatient) return;
    
    setIsCreatingAssessment(true);
    try {
      const patientId = selectedPatient._id || selectedPatient.id;
      
      const newAssessmentData = {
        patient: patientId,
        assessmentType: 'wheelchair',
        dateOfAssessment: new Date().toISOString(),
        status: 'active',
        priority: 'medium',
        identifyingInfo: {
          primaryDiagnosis: '',
          referringPhysician: '',
          summaryOfNeeds: ''
        }
      };

      const response = await AssessmentService.createAssessment(newAssessmentData);
      const createdAssessment = response.data || response;
      
      showSnackbar('Assessment created successfully!', 'success');
      setShowCreateDialog(false);
      
      const assessmentId = createdAssessment._id || createdAssessment.id;
      navigate(`/cp/assessments/${assessmentId}/modules/initial`);
      
    } catch (error) {
      console.error('Error creating assessment:', error);
      showSnackbar(error.message || 'Failed to create assessment', 'error');
    } finally {
      setIsCreatingAssessment(false);
    }
  };

  const handleModuleAction = (moduleId, assessmentId) => {
    if (moduleId === 'power-mobility') {
      navigate(`/cp/assessments/${assessmentId}/power-mobility`);
    } else if (moduleId === 'ot-assessment') {
      navigate(`/cp/assessments/${assessmentId}/modules/ot-assessment`);
    } else {
      navigate(`/cp/assessments/${assessmentId}/modules/${moduleId}`);
    }
  };

  const getAssessmentProgress = (assessment) => {
    let completedSections = 0;
    const totalSections = 6;
  
    if (assessment.identifyingInfo?.primaryDiagnosis && 
        assessment.identifyingInfo?.referringPhysician && 
        assessment.identifyingInfo?.summaryOfNeeds) {
      completedSections += 1;
    }
  
    if (assessment.wheelchairUse) completedSections += 1;
    if (assessment.musculoskeletalStatus) completedSections += 1;
    
    if (assessment.powerMobilityStatus) {
      const powerMobility = assessment.powerMobilityStatus;
      let powerMobilityCompleted = 0;
      const powerMobilitySections = 8;
      
      if (powerMobility.currentMobility?.primaryMobility) powerMobilityCompleted++;
      if (powerMobility.physicalAssessment?.upperExtremityFunction?.dominantHand || 
          powerMobility.physicalAssessment?.endurance?.level) powerMobilityCompleted++;
      if (powerMobility.cognitiveAssessment?.cognitiveFunction?.attention || 
          powerMobility.cognitiveAssessment?.safetyAwareness?.level) powerMobilityCompleted++;
      if (powerMobility.visionAssessment?.visualAcuity?.distance || 
          powerMobility.visionAssessment?.visualField?.status) powerMobilityCompleted++;
      if (powerMobility.accessAssessment?.recommendedAccess?.primary || 
          Object.values(powerMobility.accessAssessment?.trialMethods || {}).some(method => method.tried)) powerMobilityCompleted++;
      if (powerMobility.environmentalAssessment?.homeEnvironment?.entryways || 
          powerMobility.environmentalAssessment?.barriers?.physical?.length > 0) powerMobilityCompleted++;
      if (Object.values(powerMobility.trainingNeeds?.basicSkills || {}).some(skill => skill === true) ||
          Object.values(powerMobility.trainingNeeds?.advancedSkills || {}).some(skill => skill === true)) powerMobilityCompleted++;
      if (powerMobility.equipmentRecommendations?.chairType || 
          powerMobility.equipmentRecommendations?.funding?.primarySource) powerMobilityCompleted++;
      
      if (powerMobilityCompleted >= 6) completedSections += 1;
    }
    
    if (assessment.functionalSkillLevel) completedSections += 1;
    if (assessment.recommendations) completedSections += 1;
  
    return Math.round((completedSections / totalSections) * 100);
  };

  const getModuleCompletionStatus = (moduleId, assessment) => {
    if (!assessment) return 'pending';
    
    switch (moduleId) {
        case 'initial':
            return (assessment.identifyingInfo?.primaryDiagnosis && 
                    assessment.identifyingInfo?.referringPhysician && 
                    assessment.identifyingInfo?.summaryOfNeeds) ? 'completed' : 'pending';
        case 'ot-assessment':
            return assessment.wheelchairUse ? 'completed' : 'pending';
        case 'pt-assessment':
            return assessment.musculoskeletalStatus ? 'completed' : 'pending';
        case 'functional-skills':
            return assessment.functionalSkillLevel ? 'completed' : 'pending';
        case 'power-mobility':
            if (!assessment.powerMobilityStatus) return 'pending';
            const powerMobility = assessment.powerMobilityStatus;
            let completedSections = 0;
            
            if (powerMobility.currentMobility?.primaryMobility && powerMobility.currentMobility.primaryMobility !== '') completedSections++;
            if (powerMobility.physicalAssessment?.upperExtremityFunction?.dominantHand || powerMobility.physicalAssessment?.endurance?.level) completedSections++;
            if (powerMobility.cognitiveAssessment?.cognitiveFunction?.attention || powerMobility.cognitiveAssessment?.safetyAwareness?.level) completedSections++;
            if (powerMobility.visionAssessment?.visualAcuity?.distance || powerMobility.visionAssessment?.visualField?.status) completedSections++;
            if (powerMobility.accessAssessment?.recommendedAccess?.primary || Object.values(powerMobility.accessAssessment?.trialMethods || {}).some(method => method.tried)) completedSections++;
            if (powerMobility.environmentalAssessment?.homeEnvironment?.entryways || powerMobility.environmentalAssessment?.barriers?.physical?.length > 0) completedSections++;
            if (Object.values(powerMobility.trainingNeeds?.basicSkills || {}).some(skill => skill === true) || Object.values(powerMobility.trainingNeeds?.advancedSkills || {}).some(skill => skill === true)) completedSections++;
            if (powerMobility.equipmentRecommendations?.chairType || powerMobility.equipmentRecommendations?.funding?.primarySource) completedSections++;
            
            return completedSections >= 6 ? 'completed' : (completedSections > 0 ? 'in-progress' : 'pending');
        case 'measurements':
            return assessment.seatingMeasurements ? 'completed' : 'pending';
        case 'recommendations':
            return assessment.recommendations ? 'completed' : 'pending';
        default:
            return 'pending';
    }
  };

  // NEW RENDER FUNCTION FOR DEVICE MAPPINGS SECTION
  const renderDeviceMappingsSection = () => {
    if (!currentAssessment) return null;

    const assessmentProgress = getAssessmentProgress(currentAssessment);
    const canCreateMapping = assessmentProgress >= 60; // At least 60% complete

    return (
      <Card sx={{ mb: 3 }}>
        <Accordion 
          expanded={expandedMappingSection} 
          onChange={() => setExpandedMappingSection(!expandedMappingSection)}
        >
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
              <MappingIcon color="primary" />
              <Box sx={{ flex: 1 }}>
                <Typography variant="h6" fontWeight={600}>
                  Device Mappings
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Map assessment data to device specifications
                </Typography>
              </Box>
              <Badge badgeContent={deviceMappings.length} color="primary">
                <ConfigIcon />
              </Badge>
              {!canCreateMapping && (
                <Chip 
                  label="Complete assessment first" 
                  size="small" 
                  color="warning" 
                  variant="outlined" 
                />
              )}
            </Box>
          </AccordionSummary>
          
          <AccordionDetails>
            {isLoadingMappings ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                <CircularProgress />
              </Box>
            ) : (
              <>
                {/* Existing Device Mappings */}
                {deviceMappings.length > 0 ? (
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                      Existing Device Mappings ({deviceMappings.length})
                    </Typography>
                    
                    <TableContainer component={Paper} variant="outlined">
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>Device</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Progress</TableCell>
                            <TableCell>Created</TableCell>
                            <TableCell>Actions</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {deviceMappings.map((mapping) => (
                            <TableRow key={mapping._id}>
                              <TableCell>
                                <Box>
                                  <Typography variant="subtitle2" fontWeight={600}>
                                    {mapping.device?.name || 'Unknown Device'}
                                  </Typography>
                                  <Typography variant="caption" color="text.secondary">
                                    {mapping.device?.type}
                                  </Typography>
                                </Box>
                              </TableCell>
                              <TableCell>
                                <Chip 
                                  label={mapping.status} 
                                  size="small"
                                  color={
                                    mapping.status === 'approved' ? 'success' :
                                    mapping.status === 'rejected' ? 'error' :
                                    mapping.status === 'under_review' ? 'warning' :
                                    'primary'
                                  }
                                />
                              </TableCell>
                              <TableCell>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                  <LinearProgress 
                                    variant="determinate" 
                                    value={mapping.completionPercentage || 0} 
                                    sx={{ width: 60, height: 4 }}
                                  />
                                  <Typography variant="caption">
                                    {mapping.completionPercentage || 0}%
                                  </Typography>
                                </Box>
                              </TableCell>
                              <TableCell>
                                <Typography variant="caption">
                                  {new Date(mapping.createdAt).toLocaleDateString()}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <Box sx={{ display: 'flex', gap: 1 }}>
                                  <IconButton
                                    size="small"
                                    onClick={() => navigate(`/cp/device-mappings/view/${mapping._id}`)}
                                  >
                                    <ViewIcon fontSize="small" />
                                  </IconButton>
                                  {mapping.status !== 'approved' && (
                                    <IconButton
                                      size="small"
                                      onClick={() => navigate(`/cp/device-mappings/edit/${mapping._id}`)}
                                    >
                                      <EditIcon fontSize="small" />
                                    </IconButton>
                                  )}
                                </Box>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </Box>
                ) : (
                  <Alert severity="info" sx={{ mb: 3 }}>
                    <Typography variant="subtitle2">No Device Mappings Yet</Typography>
                    <Typography variant="body2">
                      Create device mappings to configure wheelchair specifications based on this assessment.
                    </Typography>
                  </Alert>
                )}

                {/* Create New Mapping Button */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Assessment Progress: {assessmentProgress}%
                    </Typography>
                    {!canCreateMapping && (
                      <Typography variant="caption" color="warning.main">
                        Complete at least 60% of assessment to create device mappings
                      </Typography>
                    )}
                  </Box>
                  
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => setShowDeviceMappingDialog(true)}
                    disabled={!canCreateMapping}
                  >
                    Create Device Mapping
                  </Button>
                </Box>
              </>
            )}
          </AccordionDetails>
        </Accordion>
      </Card>
    );
  };

  // Existing render functions (kept the same)
  const renderPatientSelection = () => (
    <Card sx={{ mb: 3, border: '2px solid', borderColor: 'primary.main' }}>
      <CardContent sx={{ p: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <SearchIcon sx={{ mr: 2, fontSize: 32, color: 'primary.main' }} />
          <Box>
            <Typography variant="h5" fontWeight={600} color="primary.main">
              Select Patient for Assessment
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Choose a patient to view existing assessments or create a new wheelchair assessment
            </Typography>
          </Box>
        </Box>

        <Autocomplete
          value={selectedPatient}
          onChange={handlePatientChange}
          options={patients}
          loading={isLoadingPatients}
          getOptionLabel={(option) => {
            if (!option) return '';
            const dob = option.dateOfBirth ? new Date(option.dateOfBirth).toLocaleDateString() : 'N/A';
            const fullName = `${option.firstName || ''} ${option.lastName || ''}`.trim();
            return `${fullName} - DOB: ${dob}`;
          }}
          isOptionEqualToValue={(option, value) => {
            if (!option || !value) return false;
            return (option._id || option.id) === (value._id || value.id);
          }}
          renderInput={(params) => (
            <TextField
              {...params}
              label="Search Patients"
              placeholder="Search by name or date of birth..."
              variant="outlined"
              size="large"
              InputProps={{
                ...params.InputProps,
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonIcon color="action" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <>
                    {isLoadingPatients ? <CircularProgress color="inherit" size={20} /> : null}
                    {params.InputProps.endAdornment}
                  </>
                )
              }}
            />
          )}
          renderOption={(props, option) => (
            <Box component="li" {...props}>
              <Avatar sx={{ mr: 2, bgcolor: 'primary.light' }}>
                <PersonIcon />
              </Avatar>
              <Box>
                <Typography variant="subtitle1" fontWeight={600}>
                  {option.firstName} {option.lastName}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  DOB: {option.dateOfBirth ? new Date(option.dateOfBirth).toLocaleDateString() : 'N/A'} | 
                  Age: {option.dateOfBirth ? Math.floor((new Date() - new Date(option.dateOfBirth)) / (365.25 * 24 * 60 * 60 * 1000)) : 'N/A'} | 
                  MRN: {option.mrn || 'N/A'}
                </Typography>
              </Box>
            </Box>
          )}
          noOptionsText={isLoadingPatients ? "Loading patients..." : "No patients found"}
          sx={{ mb: 2 }}
        />

        {patients.length === 0 && !isLoadingPatients && (
          <Alert severity="info" sx={{ mt: 2 }}>
            <Typography variant="subtitle2" fontWeight={600}>
              No patients found
            </Typography>
            <Typography variant="body2">
              Please add patients to the system before creating assessments.
            </Typography>
          </Alert>
        )}
      </CardContent>
    </Card>
  );

  const renderSelectedPatientInfo = () => {
    if (!selectedPatient) return null;

    const age = selectedPatient.dateOfBirth 
      ? Math.floor((new Date() - new Date(selectedPatient.dateOfBirth)) / (365.25 * 24 * 60 * 60 * 1000))
      : 'N/A';

    return (
      <Card sx={{ mb: 3, bgcolor: 'primary.50' }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Avatar sx={{ mr: 2, width: 56, height: 56, bgcolor: 'primary.main' }}>
                <PersonIcon sx={{ fontSize: 32 }} />
              </Avatar>
              <Box>
                <Typography variant="h6" fontWeight={600} color="primary.main">
                  {selectedPatient.firstName} {selectedPatient.lastName}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  DOB: {selectedPatient.dateOfBirth ? new Date(selectedPatient.dateOfBirth).toLocaleDateString() : 'N/A'} | 
                  Age: {age} years | 
                  Gender: {selectedPatient.gender || 'Not specified'}
                </Typography>
                {selectedPatient.mrn && (
                  <Typography variant="body2" color="text.secondary">
                    MRN: {selectedPatient.mrn}
                  </Typography>
                )}
              </Box>
            </Box>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                variant="outlined"
                size="small"
                onClick={() => setSelectedPatient(null)}
              >
                Change Patient
              </Button>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleCreateNewAssessment}
                disabled={isCreatingAssessment}
              >
                New Assessment
              </Button>
            </Box>
          </Box>
        </CardContent>
      </Card>
    );
  };

  const renderAssessmentsList = () => {
    if (!selectedPatient) return null;
  
    if (isLoadingAssessments) {
      return (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 4 }}>
            <CircularProgress />
            <Typography sx={{ mt: 2 }}>Loading assessments...</Typography>
          </CardContent>
        </Card>
      );
    }
  
    if (assessments.length === 0) {
      return (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 4 }}>
            <AssignmentIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No Assessments Found
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              This patient doesn't have any wheelchair assessments yet.
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleCreateNewAssessment}
              size="large"
            >
              Create First Assessment
            </Button>
          </CardContent>
        </Card>
      );
    }
  
    return (
      <Box>
        <Typography variant="h6" fontWeight={600} gutterBottom>
          Patient Assessments ({assessments.length})
        </Typography>
        
        <Grid container spacing={2}>
          {assessments.map((assessment) => (
            <Grid item xs={12} md={6} lg={4} key={assessment._id || assessment.id}>
              <Card sx={{ 
                height: '100%',
                border: currentAssessment?._id === assessment._id ? '2px solid' : '1px solid',
                borderColor: currentAssessment?._id === assessment._id ? 'primary.main' : 'divider'
              }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                    <Box>
                      <Typography variant="h6" fontWeight={600}>
                        Assessment #{(assessment._id || assessment.id).slice(-8)}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Created: {new Date(assessment.dateOfAssessment || assessment.createdAt).toLocaleDateString()}
                      </Typography>
                    </Box>
                    <Chip
                      label={assessment.status || 'Active'}
                      color={assessment.status === 'completed' ? 'success' : 'primary'}
                      size="small"
                    />
                  </Box>
  
                  <Typography variant="body2" sx={{ mb: 2 }}>
                    Type: {assessment.assessmentType || 'Assessment Details'}
                  </Typography>
  
                  {/* Assessment Progress */}
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Progress
                    </Typography>
                    <LinearProgress 
                      variant="determinate" 
                      value={getAssessmentProgress(assessment)} 
                      sx={{ mb: 1, height: 6, borderRadius: 3 }}
                    />
                    <Typography variant="caption" color="text.secondary">
                      {getAssessmentProgress(assessment)}% Complete
                    </Typography>
                  </Box>
  
                  {/* Module Status Overview */}
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Module Status
                    </Typography>
                    <Grid container spacing={0.5}>
                      {assessmentModules.map((module) => {
                        const status = getModuleCompletionStatus(module.id, assessment);
                        return (
                          <Grid item key={module.id}>
                            <Chip
                              size="small"
                              label={module.title.split(' ')[0]}
                              color={
                                status === 'completed' ? 'success' : 
                                status === 'in-progress' ? 'warning' : 'default'
                              }
                              variant={status === 'pending' ? 'outlined' : 'filled'}
                              onClick={() => handleModuleAction(module.id, assessment._id || assessment.id)}
                              sx={{ fontSize: '0.65rem', height: 20, cursor: 'pointer' }}
                            />
                          </Grid>
                        );
                      })}
                    </Grid>
                  </Box>
  
                  {/* Primary Diagnosis if available */}
                  {assessment.identifyingInfo?.primaryDiagnosis && (
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      Diagnosis: {assessment.identifyingInfo.primaryDiagnosis}
                    </Typography>
                  )}
  
                  <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<ViewIcon />}
                      onClick={() => {
                        setCurrentAssessment(assessment);
                        navigate(`/cp/assessments/${assessment._id || assessment.id}`);
                      }}
                      sx={{ flex: 1 }}
                    >
                      View Details
                    </Button>
                    
                    <Button
                      variant="contained"
                      size="small"
                      startIcon={<PlayArrow />}
                      onClick={() => {
                        setCurrentAssessment(assessment);
                        navigate(`/cp/assessments/${assessment._id || assessment.id}/modules/initial`);
                      }}
                      sx={{ flex: 1 }}
                    >
                      Continue
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
        
        {/* NEW: Device Mappings Section */}
        {currentAssessment && renderDeviceMappingsSection()}
      </Box>
    );
  };

  const showSnackbar = (message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  };

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      {/* Header */}
      <Paper elevation={0} sx={{ p: 3, mb: 3, borderRadius: 3 }}>
        <Typography variant="h4" fontWeight={600} color="primary.main" gutterBottom>
          Wheelchair Assessment Dashboard
        </Typography>
        <Typography variant="h6" color="text.secondary">
          Comprehensive Assessment Management & Device Configuration System
        </Typography>
      </Paper>

      {/* Patient Selection */}
      {renderPatientSelection()}

      {/* Selected Patient Info */}
      {renderSelectedPatientInfo()}

      {/* Assessments List */}
      {renderAssessmentsList()}

      {/* Create Assessment Dialog */}
      <Dialog open={showCreateDialog} onClose={() => setShowCreateDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          Create New Wheelchair Assessment
        </DialogTitle>
        <DialogContent>
          <Alert severity="info" sx={{ mb: 2 }}>
            <Typography variant="subtitle2" fontWeight={600}>
              Patient: {selectedPatient?.firstName} {selectedPatient?.lastName}
            </Typography>
            <Typography variant="body2">
              This will create a new comprehensive wheelchair assessment with multiple modules to be completed by different team members.
            </Typography>
          </Alert>

          <Typography variant="body2" color="text.secondary">
            The assessment will include the following modules:
          </Typography>
          
          <List dense>
            {assessmentModules.slice(0, 4).map((module) => (
              <ListItem key={module.id}>
                <ListItemIcon>
                  {module.icon}
                </ListItemIcon>
                <ListItemText
                  primary={module.title}
                  secondary={`${module.assignedTo} • ${module.estimatedTime}`}
                />
              </ListItem>
            ))}
            <ListItem>
              <ListItemText
                primary="...and 3 more modules"
                sx={{ textAlign: 'center', fontStyle: 'italic' }}
              />
            </ListItem>
          </List>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowCreateDialog(false)}>
            Cancel
          </Button>
          <Button
            onClick={confirmCreateAssessment}
            variant="contained"
            disabled={isCreatingAssessment}
            startIcon={isCreatingAssessment ? <CircularProgress size={16} /> : <AddIcon />}
          >
            {isCreatingAssessment ? 'Creating...' : 'Create Assessment'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* NEW: Create Device Mapping Dialog */}
      <Dialog open={showDeviceMappingDialog} onClose={() => setShowDeviceMappingDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          Create Device Mapping
        </DialogTitle>
        <DialogContent>
          <Alert severity="info" sx={{ mb: 2 }}>
            <Typography variant="subtitle2" fontWeight={600}>
              Assessment: {currentAssessment?.assessmentType} - {currentAssessment?.dateOfAssessment ? new Date(currentAssessment.dateOfAssessment).toLocaleDateString() : ''}
            </Typography>
            <Typography variant="body2">
              Map this assessment's measurements to device specifications for wheelchair configuration.
            </Typography>
          </Alert>

          <Typography variant="body2" color="text.secondary" gutterBottom>
            Select a device to create mapping:
          </Typography>
          
          <Autocomplete
            value={selectedDeviceForMapping}
            onChange={(event, newValue) => setSelectedDeviceForMapping(newValue)}
            options={availableDevices}
            getOptionLabel={(option) => option.name}
            renderInput={(params) => (
              <TextField 
                {...params} 
                label="Select Device" 
                variant="outlined" 
                fullWidth 
                sx={{ mt: 2 }}
              />
            )}
            renderOption={(props, option) => (
              <Box component="li" {...props}>
                <DeviceIcon sx={{ mr: 2, color: 'primary.main' }} />
                <Box>
                  <Typography variant="subtitle2">{option.name}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {option.type} • {option.inputMeasurements?.length || 0} inputs required
                  </Typography>
                </Box>
              </Box>
            )}
          />

          {selectedDeviceForMapping && (
            <Box sx={{ mt: 2, p: 2, bgcolor: 'primary.50', borderRadius: 1 }}>
              <Typography variant="subtitle2" color="primary">
                Selected Device Details:
              </Typography>
              <Typography variant="body2">
                <strong>Name:</strong> {selectedDeviceForMapping.name}
              </Typography>
              <Typography variant="body2">
                <strong>Type:</strong> {selectedDeviceForMapping.type}
              </Typography>
              <Typography variant="body2">
                <strong>Input Requirements:</strong> {selectedDeviceForMapping.inputMeasurements?.length || 0} measurements needed
              </Typography>
              {selectedDeviceForMapping.description && (
                <Typography variant="body2">
                  <strong>Description:</strong> {selectedDeviceForMapping.description}
                </Typography>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowDeviceMappingDialog(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleCreateDeviceMapping}
            variant="contained"
            disabled={!selectedDeviceForMapping}
            startIcon={<MappingIcon />}
          >
            Create Mapping
          </Button>
        </DialogActions>
      </Dialog>

      {/* Floating Action Button for Quick Create */}
      {selectedPatient && (
        <Tooltip title="Create New Assessment">
          <Fab
            color="primary"
            sx={{ position: 'fixed', bottom: 16, right: 16 }}
            onClick={handleCreateNewAssessment}
          >
            <AddIcon />
          </Fab>
        </Tooltip>
      )}

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Alert
          onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%' }}
          action={
            <IconButton
              size="small"
              aria-label="close"
              color="inherit"
              onClick={() => setSnackbar(prev => ({ ...prev, open: false }))}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          }
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default AssessmentDashboard;