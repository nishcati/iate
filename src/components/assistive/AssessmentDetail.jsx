// src/components/assessments/AssessmentDetail.jsx
import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  Grid,
  Chip,
  Alert,
  CircularProgress,
  useTheme,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Accordion,
  AccordionSummary,
  AccordionDetails,

} from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Timeline from '@mui/lab/Timeline';
import TimelineItem from '@mui/lab/TimelineItem';
import TimelineSeparator from '@mui/lab/TimelineSeparator';
import TimelineConnector from '@mui/lab/TimelineConnector';
import TimelineContent from '@mui/lab/TimelineContent';
import TimelineDot from '@mui/lab/TimelineDot';
import TimelineOppositeContent from '@mui/lab/TimelineOppositeContent';

// Services
import AssessmentService from '../../services/assessment.service';
import DeviceService from '../../services/device.service';

// Icons
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import AssignmentIcon from '@mui/icons-material/Assignment';
import PersonIcon from '@mui/icons-material/Person';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import MedicalInformationIcon from '@mui/icons-material/MedicalInformation';
import BusinessIcon from '@mui/icons-material/Business';
import WarningIcon from '@mui/icons-material/Warning';
import DevicesIcon from '@mui/icons-material/Devices';
import NotesIcon from '@mui/icons-material/Notes';
import FlagIcon from '@mui/icons-material/Flag';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import StraightenIcon from '@mui/icons-material/Straighten';
import HistoryIcon from '@mui/icons-material/History';

const AssessmentDetail = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [assessment, setAssessment] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [devices, setDevices] = useState([]);
  const [showAssignDeviceDialog, setShowAssignDeviceDialog] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState('');
  const [deviceNotes, setDeviceNotes] = useState('');
  const [isAssigning, setIsAssigning] = useState(false);

  useEffect(() => {
    const fetchAssessment = async () => {
      try {
        setIsLoading(true);
        const response = await AssessmentService.getAssessmentById(id);
        setAssessment(response.data);
      } catch (err) {
        console.error('Error fetching assessment:', err);
        setError(err.message || 'Failed to load assessment details');
      } finally {
        setIsLoading(false);
      }
    };

    const fetchDevices = async () => {
      try {
        const response = await DeviceService.getDevices();
        setDevices(response.data || []);
      } catch (err) {
        console.error('Error fetching devices:', err);
      }
    };

    if (id) {
      fetchAssessment();
      fetchDevices();
    }
  }, [id]);

  const handleBack = () => {
    navigate(-1);
  };

  const handleEdit = () => {
    navigate(`/cp/assessments/${id}/edit`);
  };

  const handleViewPatient = () => {
    const patientId = assessment?.patient?._id || assessment?.patient;
    if (patientId) {
      navigate(`/cp/patients/${patientId}`);
    }
  };

  const handleAssignDevice = async () => {
    if (!selectedDevice) return;
    
    setIsAssigning(true);
    try {
      await AssessmentService.assignDevice(id, selectedDevice, deviceNotes);
      
      // Refresh assessment data
      const response = await AssessmentService.getAssessmentById(id);
      setAssessment(response.data);
      
      setShowAssignDeviceDialog(false);
      setSelectedDevice('');
      setDeviceNotes('');
    } catch (err) {
      console.error('Error assigning device:', err);
      setError(err.message || 'Failed to assign device');
    } finally {
      setIsAssigning(false);
    }
  };

  const handleSubmitMeasurements = (deviceId) => {
    navigate(`/cp/assessments/${id}/devices/${deviceId}/measurements`);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString();
  };

  const formatDateTime = (date) => {
    return new Date(date).toLocaleString();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'success';
      case 'completed': return 'primary';
      case 'expired': return 'error';
      case 'cancelled': return 'default';
      default: return 'default';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'low': return 'default';
      case 'medium': return 'primary';
      case 'high': return 'warning';
      case 'urgent': return 'error';
      default: return 'default';
    }
  };

  const getDeviceStatusColor = (status) => {
    switch (status) {
      case 'assigned': return 'info';
      case 'in_progress': return 'warning';
      case 'fitted': return 'success';
      case 'delivered': return 'primary';
      case 'on_hold': return 'default';
      case 'cancelled': return 'error';
      default: return 'default';
    }
  };

  const isExpired = (expiryDate) => {
    return new Date(expiryDate) < new Date();
  };

  const isExpiringSoon = (expiryDate) => {
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    return new Date(expiryDate) <= thirtyDaysFromNow && new Date(expiryDate) > new Date();
  };

  const getAvailableDevices = () => {
    const assignedDeviceIds = assessment?.deviceAssignments?.map(assignment => 
      assignment.device._id || assignment.device
    ) || [];
    return devices.filter(device => !assignedDeviceIds.includes(device._id));
  };

  if (isLoading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  if (!assessment) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="info">Assessment not found</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 2 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Button
            onClick={handleBack}
            startIcon={<ArrowBackIcon />}
            sx={{ mr: 2, fontWeight: 600, color: theme.palette.primary.main, textTransform: 'none' }}
          >
            {t('common.back', 'Back')}
          </Button>
          <Box>
            <Typography variant="h5" fontWeight={600}>
              {assessment.assessmentType.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())} Assessment
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {assessment.patient?.firstName} {assessment.patient?.lastName}
            </Typography>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            startIcon={<PersonIcon />}
            onClick={handleViewPatient}
          >
            {t('assessments.viewPatient', 'View Patient')}
          </Button>
          <Button
            variant="outlined"
            startIcon={<EditIcon />}
            onClick={handleEdit}
          >
            {t('common.edit', 'Edit')}
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setShowAssignDeviceDialog(true)}
            disabled={getAvailableDevices().length === 0}
          >
            {t('assessments.assignDevice', 'Assign Device')}
          </Button>
        </Box>
      </Box>

      {/* Status Alerts */}
      {isExpired(assessment.expiryDate) && (
        <Alert severity="error" sx={{ mb: 2 }} icon={<WarningIcon />}>
          {t('assessments.expiredAlert', 'This assessment has expired and may need renewal.')}
        </Alert>
      )}

      {isExpiringSoon(assessment.expiryDate) && !isExpired(assessment.expiryDate) && (
        <Alert severity="warning" sx={{ mb: 2 }} icon={<WarningIcon />}>
          {t('assessments.expiringSoonAlert', 'This assessment expires soon. Consider scheduling a renewal.')}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Assessment Information */}
        <Grid item xs={12} md={8}>
          {/* Basic Information */}
          <Paper elevation={1} sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
              <AssignmentIcon sx={{ mr: 1 }} />
              {t('assessments.basicInfo', 'Basic Information')}
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  {t('assessments.type', 'Assessment Type')}
                </Typography>
                <Chip 
                  label={assessment.assessmentType.replace('_', ' ')} 
                  variant="outlined" 
                  sx={{ textTransform: 'capitalize', mt: 0.5 }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  {t('assessments.status', 'Status')}
                </Typography>
                <Chip 
                  label={assessment.status} 
                  color={getStatusColor(assessment.status)}
                  sx={{ mt: 0.5, textTransform: 'capitalize' }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  {t('assessments.priority', 'Priority')}
                </Typography>
                <Chip 
                  label={assessment.priority} 
                  color={getPriorityColor(assessment.priority)}
                  sx={{ mt: 0.5, textTransform: 'capitalize' }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  {t('assessments.caseNo', 'Case Number')}
                </Typography>
                <Typography variant="body1" fontWeight={500}>
                  {assessment.caseNo || 'N/A'}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  {t('assessments.assessmentDate', 'Assessment Date')}
                </Typography>
                <Typography variant="body1" fontWeight={500}>
                  {formatDate(assessment.dateOfAssessment)}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  {t('assessments.expiryDate', 'Expiry Date')}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Typography variant="body1" fontWeight={500}>
                    {formatDate(assessment.expiryDate)}
                  </Typography>
                  {isExpired(assessment.expiryDate) && (
                    <WarningIcon color="error" sx={{ ml: 1, fontSize: 20 }} />
                  )}
                  {isExpiringSoon(assessment.expiryDate) && !isExpired(assessment.expiryDate) && (
                    <WarningIcon color="warning" sx={{ ml: 1, fontSize: 20 }} />
                  )}
                </Box>
              </Grid>
            </Grid>
          </Paper>

          {/* Clinical Information */}
          <Paper elevation={1} sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
              <MedicalInformationIcon sx={{ mr: 1 }} />
              {t('assessments.clinicalInfo', 'Clinical Information')}
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  {t('assessments.diagnosis', 'Diagnosis')}
                </Typography>
                <Typography variant="body1" fontWeight={500}>
                  {assessment.diagnosis}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  {t('assessments.referredBy', 'Referred By')}
                </Typography>
                <Typography variant="body1" fontWeight={500}>
                  {assessment.referredBy}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  {t('assessments.clinic', 'Clinic')}
                </Typography>
                <Typography variant="body1" fontWeight={500}>
                  {assessment.clinic}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  {t('assessments.assessedBy', 'Assessed By')}
                </Typography>
                <Typography variant="body1" fontWeight={500}>
                  {assessment.assessedBy?.firstName} {assessment.assessedBy?.lastName}
                </Typography>
              </Grid>
              {assessment.assessmentNotes && (
                <Grid item xs={12}>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    {t('assessments.notes', 'Assessment Notes')}
                  </Typography>
                  <Typography variant="body1">
                    {assessment.assessmentNotes}
                  </Typography>
                </Grid>
              )}
            </Grid>
          </Paper>

          {/* Functional Requirements */}
          {assessment.functionalRequirements && (
            <Paper elevation={1} sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                {t('assessments.functionalRequirements', 'Functional Requirements')}
              </Typography>
              <Grid container spacing={2}>
                {assessment.functionalRequirements.mobility && (
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      {t('assessments.mobility', 'Mobility')}
                    </Typography>
                    <Typography variant="body1">
                      {assessment.functionalRequirements.mobility}
                    </Typography>
                  </Grid>
                )}
                {assessment.functionalRequirements.seating && (
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      {t('assessments.seating', 'Seating')}
                    </Typography>
                    <Typography variant="body1">
                      {assessment.functionalRequirements.seating}
                    </Typography>
                  </Grid>
                )}
                {assessment.functionalRequirements.positioning && (
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      {t('assessments.positioning', 'Positioning')}
                    </Typography>
                    <Typography variant="body1">
                      {assessment.functionalRequirements.positioning}
                    </Typography>
                  </Grid>
                )}
                {assessment.functionalRequirements.transfers && (
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      {t('assessments.transfers', 'Transfers')}
                    </Typography>
                    <Typography variant="body1">
                      {assessment.functionalRequirements.transfers}
                    </Typography>
                  </Grid>
                )}
                {assessment.functionalRequirements.environment && (
                  <Grid item xs={12}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      {t('assessments.environment', 'Environment')}
                    </Typography>
                    <Typography variant="body1">
                      {assessment.functionalRequirements.environment}
                    </Typography>
                  </Grid>
                )}
                {assessment.functionalRequirements.goals && assessment.functionalRequirements.goals.length > 0 && (
                  <Grid item xs={12}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      {t('assessments.goals', 'Goals')}
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {assessment.functionalRequirements.goals.map((goal, index) => (
                        <Chip key={index} label={goal} size="small" variant="outlined" />
                      ))}
                    </Box>
                  </Grid>
                )}
              </Grid>
            </Paper>
          )}

          {/* Device Assignments */}
          <Paper elevation={1} sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center' }}>
                <DevicesIcon sx={{ mr: 1 }} />
                {t('assessments.deviceAssignments', 'Device Assignments')}
              </Typography>
              <Button
                variant="outlined"
                size="small"
                startIcon={<AddIcon />}
                onClick={() => setShowAssignDeviceDialog(true)}
                disabled={getAvailableDevices().length === 0}
              >
                {t('assessments.assignDevice', 'Assign Device')}
              </Button>
            </Box>

            {assessment.deviceAssignments && assessment.deviceAssignments.length > 0 ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {assessment.deviceAssignments.map((assignment, index) => (
                  <Accordion key={index} variant="outlined">
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                      <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                        <Box sx={{ flexGrow: 1 }}>
                          <Typography variant="subtitle1" fontWeight={600}>
                            {assignment.device?.name || 'Unknown Device'}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {assignment.device?.deviceType} • Assigned {formatDate(assignment.assignedDate)}
                          </Typography>
                        </Box>
                        <Chip 
                          label={assignment.status?.replace('_', ' ') || 'assigned'} 
                          color={getDeviceStatusColor(assignment.status)}
                          size="small"
                          sx={{ textTransform: 'capitalize' }}
                        />
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                          <Typography variant="body2" color="text.secondary">
                            Assigned By
                          </Typography>
                          <Typography variant="body1">
                            {assignment.assignedBy?.firstName} {assignment.assignedBy?.lastName}
                          </Typography>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <Typography variant="body2" color="text.secondary">
                            Assignment Date
                          </Typography>
                          <Typography variant="body1">
                            {formatDate(assignment.assignedDate)}
                          </Typography>
                        </Grid>
                        {assignment.fittingDate && (
                          <Grid item xs={12} sm={6}>
                            <Typography variant="body2" color="text.secondary">
                              Fitting Date
                            </Typography>
                            <Typography variant="body1">
                              {formatDate(assignment.fittingDate)}
                            </Typography>
                          </Grid>
                        )}
                        {assignment.deliveryDate && (
                          <Grid item xs={12} sm={6}>
                            <Typography variant="body2" color="text.secondary">
                              Delivery Date
                            </Typography>
                            <Typography variant="body1">
                              {formatDate(assignment.deliveryDate)}
                            </Typography>
                          </Grid>
                        )}
                        {assignment.notes && (
                          <Grid item xs={12}>
                            <Typography variant="body2" color="text.secondary">
                              Notes
                            </Typography>
                            <Typography variant="body1">
                              {assignment.notes}
                            </Typography>
                          </Grid>
                        )}
                        
                        {/* Measurements */}
                        {assignment.measurements && assignment.measurements.length > 0 && (
                          <Grid item xs={12}>
                            <Typography variant="body2" color="text.secondary" gutterBottom>
                              Measurements ({assignment.measurements.length})
                            </Typography>
                            <Timeline>
                              {assignment.measurements.map((measurement, mIndex) => (
                                <TimelineItem key={mIndex}>
                                  <TimelineOppositeContent sx={{ m: 'auto 0' }} variant="body2" color="text.secondary">
                                    {formatDateTime(measurement.measurementSet.recordedAt)}
                                  </TimelineOppositeContent>
                                  <TimelineSeparator>
                                    <TimelineDot color="primary">
                                      <StraightenIcon fontSize="small" />
                                    </TimelineDot>
                                    {mIndex < assignment.measurements.length - 1 && <TimelineConnector />}
                                  </TimelineSeparator>
                                  <TimelineContent sx={{ py: '12px', px: 2 }}>
                                    <Typography variant="subtitle2">
                                      Measurement Set {mIndex + 1}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                      Recorded by: {measurement.measurementSet.recordedBy?.firstName} {measurement.measurementSet.recordedBy?.lastName}
                                    </Typography>
                                    {measurement.measurementSet.notes && (
                                      <Typography variant="body2">
                                        {measurement.measurementSet.notes}
                                      </Typography>
                                    )}
                                  </TimelineContent>
                                </TimelineItem>
                              ))}
                            </Timeline>
                          </Grid>
                        )}
                        
                        <Grid item xs={12}>
                          <Button
                            variant="outlined"
                            size="small"
                            startIcon={<StraightenIcon />}
                            onClick={() => handleSubmitMeasurements(assignment.device._id)}
                          >
                            {t('assessments.addMeasurements', 'Add Measurements')}
                          </Button>
                        </Grid>
                      </Grid>
                    </AccordionDetails>
                  </Accordion>
                ))}
              </Box>
            ) : (
              <Box sx={{ textAlign: 'center', py: 3 }}>
                <DevicesIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  {t('assessments.noDevicesAssigned', 'No devices assigned to this assessment')}
                </Typography>
                {getAvailableDevices().length > 0 && (
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => setShowAssignDeviceDialog(true)}
                    size="small"
                  >
                    {t('assessments.assignFirstDevice', 'Assign First Device')}
                  </Button>
                )}
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Sidebar */}
        <Grid item xs={12} md={4}>
          {/* Patient Information */}
          <Paper elevation={1} sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
              <PersonIcon sx={{ mr: 1 }} />
              {t('assessments.patient', 'Patient')}
            </Typography>
            <Box sx={{ textAlign: 'center', mb: 2 }}>
              <Typography variant="h6" fontWeight={600}>
                {assessment.patient?.firstName} {assessment.patient?.lastName}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                DOB: {assessment.patient?.dateOfBirth ? formatDate(assessment.patient.dateOfBirth) : 'N/A'}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ textTransform: 'capitalize' }}>
                {assessment.patient?.gender || 'N/A'}
              </Typography>
            </Box>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<PersonIcon />}
              onClick={handleViewPatient}
            >
              {t('assessments.viewPatientDetails', 'View Patient Details')}
            </Button>
          </Paper>

          {/* Quick Actions */}
          <Paper elevation={1} sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              {t('common.quickActions', 'Quick Actions')}
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Button
                variant="outlined"
                startIcon={<EditIcon />}
                onClick={handleEdit}
                fullWidth
              >
                {t('assessments.editAssessment', 'Edit Assessment')}
              </Button>
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={() => setShowAssignDeviceDialog(true)}
                disabled={getAvailableDevices().length === 0}
                fullWidth
              >
                {t('assessments.assignDevice', 'Assign Device')}
              </Button>
              <Button
                variant="outlined"
                startIcon={<HistoryIcon />}
                onClick={() => navigate(`/cp/patients/${assessment.patient?._id || assessment.patient}`)}
                fullWidth
              >
                {t('assessments.viewHistory', 'View Patient History')}
              </Button>
            </Box>
          </Paper>

          {/* Assessment Timeline */}
          <Paper elevation={1} sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              {t('assessments.timeline', 'Timeline')}
            </Typography>
            <Timeline>
              <TimelineItem>
                <TimelineSeparator>
                  <TimelineDot color="primary">
                    <AssignmentIcon fontSize="small" />
                  </TimelineDot>
                  <TimelineConnector />
                </TimelineSeparator>
                <TimelineContent>
                  <Typography variant="subtitle2">Assessment Created</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {formatDateTime(assessment.createdAt)}
                  </Typography>
                </TimelineContent>
              </TimelineItem>
              
              {assessment.deviceAssignments?.map((assignment, index) => (
                <TimelineItem key={index}>
                  <TimelineSeparator>
                    <TimelineDot color="secondary">
                      <DevicesIcon fontSize="small" />
                    </TimelineDot>
                    {index < assessment.deviceAssignments.length - 1 && <TimelineConnector />}
                  </TimelineSeparator>
                  <TimelineContent>
                    <Typography variant="subtitle2">Device Assigned</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {assignment.device?.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {formatDateTime(assignment.assignedDate)}
                    </Typography>
                  </TimelineContent>
                </TimelineItem>
              ))}
            </Timeline>
          </Paper>
        </Grid>
      </Grid>

      {/* Assign Device Dialog */}
      <Dialog 
        open={showAssignDeviceDialog} 
        onClose={() => setShowAssignDeviceDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {t('assessments.assignDevice', 'Assign Device')}
        </DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>{t('devices.selectDevice', 'Select Device')}</InputLabel>
            <Select
              value={selectedDevice}
              onChange={(e) => setSelectedDevice(e.target.value)}
              label={t('devices.selectDevice', 'Select Device')}
            >
              {getAvailableDevices().map((device) => (
                <MenuItem key={device._id} value={device._id}>
                  <Box>
                    <Typography variant="body1">{device.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {device.deviceType}
                    </Typography>
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          
          <TextField
            fullWidth
            label={t('common.notes', 'Notes')}
            multiline
            rows={3}
            value={deviceNotes}
            onChange={(e) => setDeviceNotes(e.target.value)}
            sx={{ mt: 2 }}
            placeholder="Add any notes about this device assignment..."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowAssignDeviceDialog(false)}>
            {t('common.cancel', 'Cancel')}
          </Button>
          <Button 
            onClick={handleAssignDevice}
            variant="contained"
            disabled={!selectedDevice || isAssigning}
            startIcon={isAssigning ? <CircularProgress size={20} /> : <AddIcon />}
          >
            {t('common.assign', 'Assign')}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default AssessmentDetail;