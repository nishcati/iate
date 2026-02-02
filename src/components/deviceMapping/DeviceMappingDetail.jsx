// src/components/device-mapping/DeviceMappingDetail.jsx
import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Chip,
  Alert,
  Container,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Avatar,
  Timeline,
  TimelineItem,
  TimelineSeparator,
  TimelineConnector,
  TimelineContent,
  TimelineDot,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Snackbar
} from '@mui/material';
import {
  ArrowBack as BackIcon,
  Person as PersonIcon,
  DeviceHub as DeviceIcon,
  Assignment as AssessmentIcon,
  Mapping as MappingIcon,
  Calculate as CalculateIcon,
  CheckCircle as CompleteIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  Edit as EditIcon,
  Download as DownloadIcon,
  Share as ShareIcon,
  Print as PrintIcon,
  ExpandMore as ExpandMoreIcon,
  Rule as RuleIcon,
  Functions as FunctionIcon,
  Straighten as MeasureIcon,
  Category as CategoryIcon,
  Schedule as TimeIcon,
  Done as ApproveIcon,
  Close as RejectIcon,
  Visibility as ViewIcon
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import DeviceMappingService from '../../services/device-mapping.service';

const DeviceMappingDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // State management
  const [mapping, setMapping] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showApprovalDialog, setShowApprovalDialog] = useState(false);
  const [approvalAction, setApprovalAction] = useState(''); // 'approve' or 'reject'
  const [approvalNotes, setApprovalNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

  useEffect(() => {
    if (id) {
      loadMappingDetails();
    }
  }, [id]);

  const showSnackbar = (message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  };

  const hideSnackbar = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  const loadMappingDetails = async () => {
    setIsLoading(true);
    try {
      const response = await DeviceMappingService.getDeviceMappingById(id);
      setMapping(response.data);
    } catch (error) {
      showSnackbar(error.message || 'Failed to load device mapping', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprovalAction = async () => {
    if (!mapping) return;

    try {
      if (approvalAction === 'approve') {
        await DeviceMappingService.approveMapping(mapping._id || mapping.id, approvalNotes);
        showSnackbar('Device mapping approved successfully', 'success');
      } else if (approvalAction === 'reject') {
        if (!rejectionReason.trim()) {
          showSnackbar('Rejection reason is required', 'warning');
          return;
        }
        await DeviceMappingService.rejectMapping(mapping._id || mapping.id, rejectionReason);
        showSnackbar('Device mapping rejected', 'info');
      }
      
      // Reload mapping to get updated status
      await loadMappingDetails();
    } catch (error) {
      showSnackbar(error.message || `Failed to ${approvalAction} device mapping`, 'error');
    } finally {
      setShowApprovalDialog(false);
      setApprovalNotes('');
      setRejectionReason('');
      setApprovalAction('');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'draft': return 'default';
      case 'in-progress': return 'warning';
      case 'completed': return 'info';
      case 'approved': return 'success';
      case 'rejected': return 'error';
      case 'archived': return 'default';
      default: return 'default';
    }
  };

  const getMappingTypeColor = (type) => {
    switch (type) {
      case 'direct': return 'primary';
      case 'partial': return 'secondary';
      case 'manual': return 'warning';
      case 'additional': return 'info';
      default: return 'default';
    }
  };

  if (isLoading) {
    return (
      <Container maxWidth="xl" sx={{ py: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
          <CircularProgress size={60} />
        </Box>
      </Container>
    );
  }

  if (!mapping) {
    return (
      <Container maxWidth="xl" sx={{ py: 3 }}>
        <Alert severity="error">Device mapping not found</Alert>
      </Container>
    );
  }

  const renderBasicInfo = () => (
    <Grid container spacing={3} sx={{ mb: 3 }}>
      {/* Patient Information */}
      <Grid item xs={12} md={4}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <PersonIcon sx={{ mr: 1, color: 'primary.main' }} />
              <Typography variant="h6" fontWeight={600}>
                Patient Information
              </Typography>
            </Box>
            
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Avatar sx={{ mr: 2, bgcolor: 'primary.light' }}>
                <PersonIcon />
              </Avatar>
              <Box>
                <Typography variant="subtitle1" fontWeight={600}>
                  {mapping.patient?.firstName} {mapping.patient?.lastName}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  DOB: {mapping.patient?.dateOfBirth ? new Date(mapping.patient.dateOfBirth).toLocaleDateString() : 'N/A'}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Gender: {mapping.patient?.gender || 'Not specified'}
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Grid>

      {/* Device Information */}
      <Grid item xs={12} md={4}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <DeviceIcon sx={{ mr: 1, color: 'secondary.main' }} />
              <Typography variant="h6" fontWeight={600}>
                Device Information
              </Typography>
            </Box>
            
            <Typography variant="subtitle1" fontWeight={600}>
              {mapping.device?.name}
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Type: {mapping.device?.type}
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Inputs: {mapping.device?.inputMeasurements?.length || 0}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Outputs: {mapping.device?.outputMeasurements?.length || 0}
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      {/* Assessment Information */}
      <Grid item xs={12} md={4}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <AssessmentIcon sx={{ mr: 1, color: 'info.main' }} />
              <Typography variant="h6" fontWeight={600}>
                Assessment Information
              </Typography>
            </Box>
            
            <Typography variant="subtitle1" fontWeight={600}>
              {mapping.assessment?.assessmentNumber}
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Date: {mapping.assessment?.dateOfAssessment ? new Date(mapping.assessment.dateOfAssessment).toLocaleDateString() : 'N/A'}
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Type: {mapping.assessment?.assessmentType}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Unit: {mapping.assessment?.seatingMeasurements?.measurementUnit || 'Not specified'}
            </Typography>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderMappingStatus = () => (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Box>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Mapping Status & Progress
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Mapping Number: {mapping.mappingNumber}
            </Typography>
          </Box>
          
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <Chip
              label={mapping.status?.replace('-', ' ')}
              color={getStatusColor(mapping.status)}
              variant="outlined"
              size="large"
            />
            
            {mapping.status === 'in-progress' && (
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  variant="outlined"
                  color="error"
                  size="small"
                  startIcon={<RejectIcon />}
                  onClick={() => {
                    setApprovalAction('reject');
                    setShowApprovalDialog(true);
                  }}
                >
                  Reject
                </Button>
                <Button
                  variant="contained"
                  color="success"
                  size="small"
                  startIcon={<ApproveIcon />}
                  onClick={() => {
                    setApprovalAction('approve');
                    setShowApprovalDialog(true);
                  }}
                >
                  Approve
                </Button>
              </Box>
            )}
          </Box>
        </Box>

        {/* Progress Metrics */}
        <Grid container spacing={3}>
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h3" color="primary.main" fontWeight={600}>
                {mapping.completionMetadata?.mappedInputs || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Inputs Mapped
              </Typography>
            </Paper>
          </Grid>
          
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h3" color="secondary.main" fontWeight={600}>
                {mapping.completionMetadata?.generatedOutputs || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Outputs Generated
              </Typography>
            </Paper>
          </Grid>
          
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h3" color="success.main" fontWeight={600}>
                {mapping.additionalMeasurements?.length || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Additional Measurements
              </Typography>
            </Paper>
          </Grid>
          
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h3" color="info.main" fontWeight={600}>
                {mapping.completionMetadata?.completionPercentage || 0}%
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Complete
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        {/* Quality Checks */}
        <Box sx={{ mt: 3 }}>
          <Typography variant="subtitle2" fontWeight={600} gutterBottom>
            Quality Checks
          </Typography>
          <Grid container spacing={1}>
            <Grid item>
              <Chip
                icon={mapping.qualityChecks?.allInputsMapped ? <CompleteIcon /> : <WarningIcon />}
                label="All Inputs Mapped"
                color={mapping.qualityChecks?.allInputsMapped ? 'success' : 'warning'}
                size="small"
              />
            </Grid>
            <Grid item>
              <Chip
                icon={mapping.qualityChecks?.allOutputsGenerated ? <CompleteIcon /> : <WarningIcon />}
                label="All Outputs Generated"
                color={mapping.qualityChecks?.allOutputsGenerated ? 'success' : 'warning'}
                size="small"
              />
            </Grid>
            <Grid item>
              <Chip
                icon={mapping.qualityChecks?.validationPassed ? <CompleteIcon /> : <WarningIcon />}
                label="Validation Passed"
                color={mapping.qualityChecks?.validationPassed ? 'success' : 'warning'}
                size="small"
              />
            </Grid>
          </Grid>
        </Box>
      </CardContent>
    </Card>
  );

  const renderInputMappings = () => (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <MappingIcon sx={{ mr: 1, color: 'warning.main' }} />
          <Typography variant="h6" fontWeight={600}>
            Input Mappings ({mapping.inputMappings?.length || 0})
          </Typography>
        </Box>

        {mapping.inputMappings?.map((inputMapping, index) => (
          <Accordion key={index} sx={{ mb: 1 }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="subtitle1" fontWeight={600}>
                    {inputMapping.deviceInputName}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Unit: {inputMapping.unit} • Type: {inputMapping.mappingType}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Chip
                    label={inputMapping.mappingType}
                    color={getMappingTypeColor(inputMapping.mappingType)}
                    size="small"
                  />
                  {inputMapping.resolvedValue !== null && (
                    <Chip
                      label={`${inputMapping.resolvedValue} ${inputMapping.unit}`}
                      color="primary"
                      size="small"
                    />
                  )}
                  <Chip
                    icon={inputMapping.validation?.isValid ? <CompleteIcon /> : <WarningIcon />}
                    label={inputMapping.validation?.isValid ? 'Valid' : 'Issues'}
                    color={inputMapping.validation?.isValid ? 'success' : 'warning'}
                    size="small"
                  />
                </Box>
              </Box>
            </AccordionSummary>
            
            <AccordionDetails>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                    Mapping Configuration
                  </Typography>
                  
                  {inputMapping.mappingType === 'direct' && (
                    <Typography variant="body2">
                      Assessment Field: <strong>{inputMapping.assessmentField}</strong>
                    </Typography>
                  )}
                  
                  {inputMapping.mappingType === 'partial' && inputMapping.partialMappingConfig && (
                    <Box>
                      <Typography variant="body2">
                        Formula: <strong>{inputMapping.partialMappingConfig.formula}</strong>
                      </Typography>
                      <Typography variant="body2">
                        Source Fields: {inputMapping.partialMappingConfig.sourceFields?.map(f => f.fieldName).join(', ')}
                      </Typography>
                    </Box>
                  )}
                  
                  {['manual', 'additional'].includes(inputMapping.mappingType) && (
                    <Typography variant="body2">
                      Manual Value: <strong>{inputMapping.manualValue} {inputMapping.unit}</strong>
                    </Typography>
                  )}
                  
                  <Typography variant="body2" sx={{ mt: 1 }}>
                    Resolved Value: <strong>{inputMapping.resolvedValue || 'Not calculated'} {inputMapping.unit}</strong>
                  </Typography>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                    Validation Status
                  </Typography>
                  
                  {inputMapping.validation?.errors?.map((error, errorIndex) => (
                    <Alert key={errorIndex} severity="error" sx={{ mb: 1, fontSize: '0.8rem' }}>
                      {error}
                    </Alert>
                  ))}
                  
                  {inputMapping.validation?.warnings?.map((warning, warningIndex) => (
                    <Alert key={warningIndex} severity="warning" sx={{ mb: 1, fontSize: '0.8rem' }}>
                      {warning}
                    </Alert>
                  ))}
                  
                  {inputMapping.notes && (
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                        Notes
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {inputMapping.notes}
                      </Typography>
                    </Box>
                  )}
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>
        ))}
      </CardContent>
    </Card>
  );

  const renderAdditionalMeasurements = () => (
    mapping.additionalMeasurements && mapping.additionalMeasurements.length > 0 && (
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <MeasureIcon sx={{ mr: 1, color: 'info.main' }} />
            <Typography variant="h6" fontWeight={600}>
              Additional Measurements ({mapping.additionalMeasurements.length})
            </Typography>
          </Box>

          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Value</TableCell>
                  <TableCell>Unit</TableCell>
                  <TableCell>Method</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell>Notes</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {mapping.additionalMeasurements.map((measurement, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <Typography variant="subtitle2" fontWeight={600}>
                        {measurement.name}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="h6" color="primary.main">
                        {measurement.value}
                      </Typography>
                    </TableCell>
                    <TableCell>{measurement.unit}</TableCell>
                    <TableCell>
                      <Chip label={measurement.method} size="small" />
                    </TableCell>
                    <TableCell>{measurement.description}</TableCell>
                    <TableCell>{measurement.notes}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    )
  );

  const renderGeneratedOutputs = () => (
    mapping.generatedOutputs && mapping.generatedOutputs.length > 0 && (
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <CalculateIcon sx={{ mr: 1, color: 'success.main' }} />
            <Typography variant="h6" fontWeight={600}>
              Generated Outputs ({mapping.generatedOutputs.length})
            </Typography>
          </Box>

          <Grid container spacing={3}>
            {mapping.generatedOutputs.map((output, index) => (
              <Grid item xs={12} md={6} lg={4} key={index}>
                <Card variant="outlined">
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                      <Typography variant="subtitle1" fontWeight={600}>
                        {output.outputName}
                      </Typography>
                      <Chip
                        label={output.category?.name || 'Uncategorized'}
                        color={output.category?.name === 'Uncategorized' ? 'default' : 'primary'}
                        size="small"
                      />
                    </Box>
                    
                    <Typography variant="h3" color="primary.main" fontWeight={600} gutterBottom>
                      {output.calculatedValue} {output.unit}
                    </Typography>
                    
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      <strong>Equation:</strong> {output.equation}
                    </Typography>
                    
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      <strong>Resolved:</strong> {output.resolvedEquation}
                    </Typography>
                    
                    <Typography variant="caption" color="text.secondary">
                      Calculated: {new Date(output.calculatedAt).toLocaleString()}
                    </Typography>
                    
                    {output.category?.priority < 999 && (
                      <Box sx={{ mt: 1 }}>
                        <Chip
                          label={`Priority: ${output.category.priority}`}
                          size="small"
                          variant="outlined"
                        />
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>
    )
  );

  const renderApprovalWorkflow = () => (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Typography variant="h6" fontWeight={600} gutterBottom>
          Approval Workflow
        </Typography>

        <Timeline>
          <TimelineItem>
            <TimelineSeparator>
              <TimelineDot color="primary">
                <PersonIcon />
              </TimelineDot>
              <TimelineConnector />
            </TimelineSeparator>
            <TimelineContent>
              <Typography variant="subtitle2" fontWeight={600}>
                Created
              </Typography>
              <Typography variant="body2" color="text.secondary">
                by {mapping.createdBy?.firstName} {mapping.createdBy?.lastName}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {new Date(mapping.createdAt).toLocaleString()}
              </Typography>
            </TimelineContent>
          </TimelineItem>

          {mapping.approvalWorkflow?.submittedAt && (
            <TimelineItem>
              <TimelineSeparator>
                <TimelineDot color="warning">
                  <TimeIcon />
                </TimelineDot>
                <TimelineConnector />
              </TimelineSeparator>
              <TimelineContent>
                <Typography variant="subtitle2" fontWeight={600}>
                  Submitted for Review
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  by {mapping.approvalWorkflow.submittedBy?.firstName} {mapping.approvalWorkflow.submittedBy?.lastName}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {new Date(mapping.approvalWorkflow.submittedAt).toLocaleString()}
                </Typography>
              </TimelineContent>
            </TimelineItem>
          )}

          {mapping.approvalWorkflow?.approvedAt && (
            <TimelineItem>
              <TimelineSeparator>
                <TimelineDot color="success">
                  <ApproveIcon />
                </TimelineDot>
              </TimelineSeparator>
              <TimelineContent>
                <Typography variant="subtitle2" fontWeight={600}>
                  Approved
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  by {mapping.approvalWorkflow.approvedBy?.firstName} {mapping.approvalWorkflow.approvedBy?.lastName}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {new Date(mapping.approvalWorkflow.approvedAt).toLocaleString()}
                </Typography>
                {mapping.qualityChecks?.reviewNotes && (
                  <Typography variant="body2" sx={{ mt: 1, fontStyle: 'italic' }}>
                    "{mapping.qualityChecks.reviewNotes}"
                  </Typography>
                )}
              </TimelineContent>
            </TimelineItem>
          )}

          {mapping.approvalWorkflow?.reviewedAt && mapping.status === 'rejected' && (
            <TimelineItem>
              <TimelineSeparator>
                <TimelineDot color="error">
                  <RejectIcon />
                </TimelineDot>
              </TimelineSeparator>
              <TimelineContent>
                <Typography variant="subtitle2" fontWeight={600}>
                  Rejected
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  by {mapping.approvalWorkflow.reviewedBy?.firstName} {mapping.approvalWorkflow.reviewedBy?.lastName}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {new Date(mapping.approvalWorkflow.reviewedAt).toLocaleString()}
                </Typography>
                {mapping.approvalWorkflow.rejectionReason && (
                  <Typography variant="body2" sx={{ mt: 1, fontStyle: 'italic', color: 'error.main' }}>
                    Reason: "{mapping.approvalWorkflow.rejectionReason}"
                  </Typography>
                )}
              </TimelineContent>
            </TimelineItem>
          )}
        </Timeline>
      </CardContent>
    </Card>
  );

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      {/* Header */}
      <Paper elevation={0} sx={{ p: 3, mb: 3, borderRadius: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <IconButton
              onClick={() => navigate('/cp/device-mapping')}
              sx={{ mr: 2 }}
            >
              <BackIcon />
            </IconButton>
            <Box>
              <Typography variant="h4" fontWeight={600} color="primary.main" gutterBottom>
                Device Mapping Details
              </Typography>
              <Typography variant="h6" color="text.secondary">
                {mapping.mappingNumber}
              </Typography>
            </Box>
          </Box>
          
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              variant="outlined"
              startIcon={<PrintIcon />}
              onClick={() => window.print()}
            >
              Print
            </Button>
            <Button
              variant="outlined"
              startIcon={<DownloadIcon />}
              onClick={() => {
                // Handle export functionality
              }}
            >
              Export
            </Button>
            <Button
              variant="contained"
              startIcon={<EditIcon />}
              onClick={() => navigate(`/cp/device-mapping/${id}/edit`)}
            >
              Edit
            </Button>
          </Box>
        </Box>
      </Paper>

      {/* Basic Information */}
      {renderBasicInfo()}

      {/* Mapping Status */}
      {renderMappingStatus()}

      {/* Input Mappings */}
      {renderInputMappings()}

      {/* Additional Measurements */}
      {renderAdditionalMeasurements()}

      {/* Generated Outputs */}
      {renderGeneratedOutputs()}

      {/* General Notes */}
      {mapping.generalNotes && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              General Notes
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {mapping.generalNotes}
            </Typography>
          </CardContent>
        </Card>
      )}

      {/* Approval Workflow */}
      {renderApprovalWorkflow()}

      {/* Approval Dialog */}
      <Dialog 
        open={showApprovalDialog} 
        onClose={() => setShowApprovalDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {approvalAction === 'approve' ? 'Approve' : 'Reject'} Device Mapping
        </DialogTitle>
        <DialogContent>
          <Typography variant="subtitle2" gutterBottom>
            Mapping: {mapping.mappingNumber}
          </Typography>
          
          {approvalAction === 'approve' ? (
            <TextField
              label="Approval Notes (Optional)"
              multiline
              rows={3}
              value={approvalNotes}
              onChange={(e) => setApprovalNotes(e.target.value)}
              placeholder="Add notes about the approval..."
              fullWidth
              sx={{ mt: 2 }}
            />
          ) : (
            <TextField
              label="Rejection Reason *"
              multiline
              rows={3}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Provide reason for rejection..."
              fullWidth
              required
              sx={{ mt: 2 }}
            />
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowApprovalDialog(false)}>Cancel</Button>
          <Button 
            onClick={handleApprovalAction}
            color={approvalAction === 'approve' ? 'success' : 'error'}
            variant="contained"
            disabled={approvalAction === 'reject' && !rejectionReason.trim()}
          >
            {approvalAction === 'approve' ? 'Approve' : 'Reject'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={hideSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Alert
          onClose={hideSnackbar}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default DeviceMappingDetail;