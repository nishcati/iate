// src/components/deviceMapping/DeviceMappingList.jsx
import React, { useState, useEffect, useMemo, useContext } from 'react';
import {
  Box,
  Container,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  IconButton,
  Tooltip,
  Menu,
  MenuList,
  MenuItem as MenuItemComponent,
  ListItemIcon,
  ListItemText,
  CircularProgress,
  Snackbar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Checkbox,
  FormControlLabel,
  Collapse,
  LinearProgress,
  Avatar,
  AvatarGroup,
  Fab,
  Badge,
  Divider
} from '@mui/material';
import {
  Visibility as ViewIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  MoreVert as MoreVertIcon,
  FilterList as FilterIcon,
  Search as SearchIcon,
  Refresh as RefreshIcon,
  Download as DownloadIcon,
  Add as AddIcon,
  Person as PersonIcon,
  Assignment as AssignmentIcon,
  Settings as DeviceIcon,
  CheckCircle as CompleteIcon,
  Schedule as PendingIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  Close as CloseIcon,
  ExpandLess as ExpandLessIcon,
  ExpandMore as ExpandMoreIcon,
  Link as MappingIcon,
  Timeline as ProgressIcon,
  ThumbUp as ApproveIcon,
  Info as InfoIcon,
  RateReview as ReviewIcon,
  PlayArrow as CreateMappingIcon,
  ContentCopy as DuplicateIcon,
  GetApp as ExportIcon
} from '@mui/icons-material';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { AuthContext } from '../../contexts/AuthContext'

// Services
import DeviceMappingService from '../../services/deviceMapping.service';

// Utils
import { formatDate, formatDateTime } from '../../utils/device-mapping.utils';

const DeviceMappingList = ({ filterType = null }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { patientId, deviceId, assessmentId } = useParams();
  //const { user } = useContext(AuthContext);
  const user = localStorage.getItem('user_data') ? JSON.parse(localStorage.getItem('user_data')) : null;
  
  // ========================================
  // STATE MANAGEMENT
  // ========================================
  
  const [mappings, setMappings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  
  // Filters
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    priority: '',
    assignedTo: '',
    patient: patientId || '',
    device: deviceId || '',
    assessment: assessmentId || '',
    dateFrom: '',
    dateTo: ''
  });
  
  // UI state
  const [showFilters, setShowFilters] = useState(false);
  const [selectedMappings, setSelectedMappings] = useState([]);
  const [sortBy, setSortBy] = useState('updatedAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedMapping, setSelectedMapping] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  
  // Create Mapping Dialog
  const [showCreateMappingDialog, setShowCreateMappingDialog] = useState(false);
  const [createMappingContext, setCreateMappingContext] = useState(null);
  const [availableDevices, setAvailableDevices] = useState([]);
  const [availableAssessments, setAvailableAssessments] = useState([]);
  
  // Snackbar
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'info'
  });

  // ========================================
  // COMPUTED VALUES
  // ========================================

  const queryParams = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return {
      status: params.get('status') || '',
      priority: params.get('priority') || '',
      assignedToMe: params.get('assignedToMe') === 'true'
    };
  }, [location.search]);

  const pageTitle = useMemo(() => {
    // Handle navigation state title
    if (location.state?.filterBy === 'assessment' && location.state?.patientName) {
      return `Device Mappings - ${location.state.patientName}`;
    }
    
    switch (filterType) {
      case 'patient': return 'Patient Device Mappings';
      case 'device': return 'Device Mappings';
      case 'assessment': return 'Assessment Device Mappings';
      case 'assigned': return 'My Assigned Mappings';
      case 'pending_review': return 'Pending Review';
      default: return 'All Device Mappings';
    }
  }, [filterType, location.state]);

  const renderNavigationInfo = () => {
    if (location.state?.filterBy === 'assessment' && location.state?.patientName) {
        return (
            <Alert severity="info" sx={{ mb: 1 }} icon={<InfoIcon />}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box>
                        <Typography variant="subtitle2" fontWeight={600}>
                            Filtered by Assessment
                        </Typography>
                        <Typography variant="body2">
                            Showing device mappings for {location.state.patientName}'s assessment
                        </Typography>
                    </Box>
                    <Button
                        variant="outlined"
                        size="small"
                        onClick={() => {
                            navigate('/cp/device-mapping/list');
                            setFilters(prev => ({ ...prev, assessment: '' }));
                        }}
                        startIcon={<CloseIcon />}
                    >
                        Clear Filter
                    </Button>
                </Box>
            </Alert>
        );
    }
    return null;
  };

  const canCreateMapping = user?.role === 'ot' || user?.role === 'pt' || 
                          user?.role === 'engineer' || user?.role === 'senior_ot' || 
                          user?.role === 'senior_pt' || user?.role === 'admin';

  const canApprove = user?.role === 'senior_ot' || user?.role === 'senior_pt' || user?.role === 'admin';

  // ========================================
  // EFFECT HOOKS
  // ========================================

  useEffect(() => {
    // Set initial filters based on URL params, filter type, and navigation state
    const initialFilters = { ...filters };
    
    if (queryParams.status) initialFilters.status = queryParams.status;
    if (queryParams.priority) initialFilters.priority = queryParams.priority;
    if (queryParams.assignedToMe) initialFilters.assignedTo = user._id;
    
    // Handle navigation state from AssessmentDetailView
    if (location.state) {
      if (location.state.filterBy === 'assessment' && location.state.assessmentId) {
        initialFilters.assessment = location.state.assessmentId;
      }
    }
    
    if (filterType === 'assigned') {
      initialFilters.assignedTo = user._id;
    } else if (filterType === 'pending_review') {
      initialFilters.status = 'under_review';
    }
    
    setFilters(initialFilters);
  }, [filterType, queryParams, user._id, location.state]);

  useEffect(() => {
    loadMappings();
  }, [filters, page, rowsPerPage, sortBy, sortOrder]);

  // ========================================
  // DATA LOADING FUNCTIONS
  // ========================================

  const loadMappings = async () => {
    setLoading(true);
    try {
      const params = {
        ...filters,
        page: page + 1,
        limit: rowsPerPage,
        sort: sortOrder === 'desc' ? `-${sortBy}` : sortBy
      };

      // Remove empty filters
      Object.keys(params).forEach(key => {
        if (params[key] === '' || params[key] === null || params[key] === undefined) {
          delete params[key];
        }
      });

      let response;
      
      if (filterType === 'patient' && patientId) {
        response = await DeviceMappingService.getMappingsByPatient(patientId);
      } else if (filterType === 'device' && deviceId) {
        response = await DeviceMappingService.getMappingsByDevice(deviceId);
      } else if (filterType === 'assessment' && assessmentId) {
        response = await DeviceMappingService.getMappingsByAssessment(assessmentId);
      } else {
        response = await DeviceMappingService.getDeviceMappings(params);
      }

      setMappings(response.data || []);
      setTotalCount(response.pagination?.total || response.count || 0);
      
    } catch (error) {
      console.error('Error loading mappings:', error);
      showSnackbar('Failed to load device mappings', 'error');
      setMappings([]);
    } finally {
      setLoading(false);
    }
  };

  const loadAvailableOptions = async (context) => {
    try {
      // Load available devices
      const devicesResponse = await DeviceMappingService.getAvailableDevices();
      setAvailableDevices(devicesResponse.data || []);
      
      // Load available assessments for the patient
      if (context.patientId) {
        const assessmentsResponse = await DeviceMappingService.getPatientAssessments(context.patientId);
        setAvailableAssessments(assessmentsResponse.data || []);
      }
    } catch (error) {
      console.error('Error loading available options:', error);
      showSnackbar('Failed to load available options', 'error');
    }
  };

  // ========================================
  // EVENT HANDLERS
  // ========================================

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
    setPage(0); // Reset to first page when filters change
  };

  const handleClearFilters = () => {
    const clearedFilters = {
      search: '',
      status: '',
      priority: '',
      assignedTo: '',
      patient: patientId || '',
      device: deviceId || '',
      assessment: assessmentId || '',
      dateFrom: '',
      dateTo: ''
    };
    
    // Maintain type-specific filters
    if (filterType === 'assigned') {
      clearedFilters.assignedTo = user._id;
    } else if (filterType === 'pending_review') {
      clearedFilters.status = 'under_review';
    }
    
    setFilters(clearedFilters);
    setPage(0);
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  const handleSelectMapping = (mappingId) => {
    setSelectedMappings(prev => {
      if (prev.includes(mappingId)) {
        return prev.filter(id => id !== mappingId);
      } else {
        return [...prev, mappingId];
      }
    });
  };

  const handleSelectAll = () => {
    if (selectedMappings.length === mappings.length) {
      setSelectedMappings([]);
    } else {
      setSelectedMappings(mappings.map(m => m._id));
    }
  };

  const handleMenuClick = (event, mapping) => {
    setAnchorEl(event.currentTarget);
    setSelectedMapping(mapping);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedMapping(null);
  };

  const handleDeleteMapping = async () => {
    if (!selectedMapping) return;
    
    setDeletingId(selectedMapping._id);
    try {
      await DeviceMappingService.deleteDeviceMapping(selectedMapping._id);
      showSnackbar('Device mapping deleted successfully', 'success');
      loadMappings();
      setShowDeleteDialog(false);
    } catch (error) {
      showSnackbar(error.message || 'Failed to delete mapping', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  // ========================================
  // CREATE MAPPING HANDLERS
  // ========================================

  const handleCreateMapping = (mapping = null) => {
    const context = {
      patientId: mapping?.patient?._id || patientId,
      patientName: mapping?.patient ? `${mapping.patient.firstName} ${mapping.patient.lastName}` : '',
      assessmentId: mapping?.assessment?._id || assessmentId,
      assessmentType: mapping?.assessment?.assessmentType,
      deviceId: mapping?.device?._id || deviceId,
      deviceName: mapping?.device?.name,
      sourceMapping: mapping // For duplication
    };
    
    setCreateMappingContext(context);
    loadAvailableOptions(context);
    setShowCreateMappingDialog(true);
  };

  const handleDuplicateMapping = (mapping) => {
    navigate(`/cp/device-mapping/create`, {
      state: {
        duplicateFrom: mapping._id,
        patientId: mapping.patient._id,
        assessmentId: mapping.assessment._id,
        deviceId: mapping.device._id
      }
    });
  };

  const handleConfirmCreateMapping = () => {
    if (!createMappingContext) return;

    const queryParams = new URLSearchParams();
    if (createMappingContext.patientId) queryParams.append('patientId', createMappingContext.patientId);
    if (createMappingContext.assessmentId) queryParams.append('assessmentId', createMappingContext.assessmentId);
    if (createMappingContext.deviceId) queryParams.append('deviceId', createMappingContext.deviceId);

    navigate(`/cp/device-mapping/create?${queryParams.toString()}`, {
      state: {
        context: createMappingContext
      }
    });

    setShowCreateMappingDialog(false);
  };

  const showSnackbar = (message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  };

  // ========================================
  // UTILITY FUNCTIONS
  // ========================================

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return 'success';
      case 'rejected': return 'error';
      case 'under_review': return 'warning';
      case 'validated': return 'info';
      case 'calculated': return 'secondary';
      case 'mapped': return 'primary';
      case 'draft': return 'default';
      default: return 'default';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent': return 'error';
      case 'high': return 'warning';
      case 'medium': return 'info';
      case 'low': return 'success';
      default: return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved': return <CompleteIcon />;
      case 'rejected': return <ErrorIcon />;
      case 'under_review': return <ReviewIcon />;
      case 'validated': return <CompleteIcon />;
      case 'calculated': return <ProgressIcon />;
      case 'mapped': return <MappingIcon />;
      case 'draft': return <PendingIcon />;
      default: return <PendingIcon />;
    }
  };

  // ========================================
  // RENDER FUNCTIONS
  // ========================================

  const renderFilters = () => (
    <Collapse in={showFilters}>
      <Paper sx={{ p: 1, mb: 1 }}>
        <Typography variant="h6" gutterBottom>
          Filters
        </Typography>
        
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              label="Search"
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              placeholder="Search mappings..."
              variant="outlined"
              size="small"
              fullWidth
              InputProps={{
                startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />
              }}
            />
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <FormControl size="small" fullWidth>
              <InputLabel>Status</InputLabel>
              <Select
                value={filters.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
                label="Status"
              >
                <MenuItem value="">All Statuses</MenuItem>
                <MenuItem value="draft">Draft</MenuItem>
                <MenuItem value="mapped">Mapped</MenuItem>
                <MenuItem value="calculated">Calculated</MenuItem>
                <MenuItem value="validated">Validated</MenuItem>
                <MenuItem value="under_review">Under Review</MenuItem>
                <MenuItem value="approved">Approved</MenuItem>
                <MenuItem value="rejected">Rejected</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <FormControl size="small" fullWidth>
              <InputLabel>Priority</InputLabel>
              <Select
                value={filters.priority}
                onChange={(e) => handleFilterChange('priority', e.target.value)}
                label="Priority"
              >
                <MenuItem value="">All Priorities</MenuItem>
                <MenuItem value="low">Low</MenuItem>
                <MenuItem value="medium">Medium</MenuItem>
                <MenuItem value="high">High</MenuItem>
                <MenuItem value="urgent">Urgent</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              label="Date From"
              type="date"
              value={filters.dateFrom}
              onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
              variant="outlined"
              size="small"
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          
          <Grid item xs={12}>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                variant="outlined"
                onClick={handleClearFilters}
                startIcon={<CloseIcon />}
              >
                Clear Filters
              </Button>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={filterType === 'assigned' || filters.assignedTo === user._id}
                    onChange={(e) => handleFilterChange('assignedTo', e.target.checked ? user._id : '')}
                  />
                }
                label="Show only my assignments"
              />
            </Box>
          </Grid>
        </Grid>
      </Paper>
    </Collapse>
  );

  const renderTableHeader = () => (
    <TableHead>
      <TableRow>
        <TableCell padding="checkbox">
          <Checkbox
            checked={selectedMappings.length === mappings.length && mappings.length > 0}
            indeterminate={selectedMappings.length > 0 && selectedMappings.length < mappings.length}
            onChange={handleSelectAll}
          />
        </TableCell>
        <TableCell 
          onClick={() => handleSort('mappingName')}
          sx={{ cursor: 'pointer', fontWeight: 600 }}
        >
          Mapping Details
        </TableCell>
        <TableCell 
          onClick={() => handleSort('status')}
          sx={{ cursor: 'pointer', fontWeight: 600 }}
        >
          Status
        </TableCell>
        <TableCell sx={{ fontWeight: 600 }}>
          Progress
        </TableCell>
        <TableCell sx={{ fontWeight: 600 }}>
          Components
        </TableCell>
        <TableCell 
          onClick={() => handleSort('updatedAt')}
          sx={{ cursor: 'pointer', fontWeight: 600 }}
        >
          Last Updated
        </TableCell>
        <TableCell sx={{ fontWeight: 600 }}>
          Actions
        </TableCell>
      </TableRow>
    </TableHead>
  );

  const renderTableRow = (mapping) => (
    <TableRow
      key={mapping._id}
      hover
      selected={selectedMappings.includes(mapping._id)}
    >
      <TableCell padding="checkbox">
        <Checkbox
          checked={selectedMappings.includes(mapping._id)}
          onChange={() => handleSelectMapping(mapping._id)}
        />
      </TableCell>
      
      <TableCell>
        <Box>
          <Typography variant="subtitle2" fontWeight={600}>
            {mapping.mappingName}
          </Typography>
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
            <Tooltip title="Patient">
              <Chip 
                icon={<PersonIcon />}
                label={`${mapping.patient?.firstName} ${mapping.patient?.lastName}`}
                size="small"
                variant="outlined"
                color="primary"
              />
            </Tooltip>
            
            <Tooltip title="Device">
              <Chip 
                icon={<DeviceIcon />}
                label={mapping.device?.name}
                size="small"
                variant="outlined"
                color="secondary"
              />
            </Tooltip>
          </Box>
          
          {mapping.mappingNumber && (
            <Typography variant="caption" color="text.secondary" display="block">
              ID: {mapping.mappingNumber}
            </Typography>
          )}
        </Box>
      </TableCell>
      
      <TableCell>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {getStatusIcon(mapping.status)}
          <Chip
            label={mapping.status || 'Draft'}
            color={getStatusColor(mapping.status)}
            size="small"
          />
          <Chip
            label={mapping.priority || 'Medium'}
            color={getPriorityColor(mapping.priority)}
            size="small"
            variant="outlined"
          />
        </Box>
      </TableCell>
      
      <TableCell>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <LinearProgress
            variant="determinate"
            value={mapping.completionPercentage || 0}
            sx={{ width: 60, height: 6, borderRadius: 3 }}
          />
          <Typography variant="caption">
            {mapping.completionPercentage || 0}%
          </Typography>
        </Box>
        
        {mapping.validationScore && (
          <Typography variant="caption" color="text.secondary" display="block">
            Validation: {mapping.validationScore}%
          </Typography>
        )}
      </TableCell>
      
      <TableCell>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Tooltip title="Assessment">
            <Chip 
              icon={<AssignmentIcon />}
              label={mapping.assessment?.assessmentType || 'Assessment'}
              size="small"
              variant="outlined"
            />
          </Tooltip>
        </Box>
        
        <Typography variant="caption" color="text.secondary" display="block">
          {mapping.assessment?.dateOfAssessment ? 
            formatDate(mapping.assessment.dateOfAssessment) : 'N/A'}
        </Typography>
      </TableCell>
      
      <TableCell>
        <Typography variant="body2">
          {formatDateTime(mapping.updatedAt)}
        </Typography>
        
        {mapping.assignedTo && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
            <Avatar sx={{ width: 20, height: 20, fontSize: '0.75rem' }}>
              {mapping.assignedTo.firstName?.[0]}{mapping.assignedTo.lastName?.[0]}
            </Avatar>
            <Typography variant="caption" color="text.secondary">
              {mapping.assignedTo.firstName} {mapping.assignedTo.lastName}
            </Typography>
          </Box>
        )}
      </TableCell>
      
      <TableCell>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Tooltip title="View Details">
            <IconButton
              size="small"
              onClick={() => navigate(`/cp/device-mapping/view/${mapping._id}`)}
            >
              <ViewIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          {mapping.status !== 'approved' && (
            <Tooltip title="Edit Mapping">
              <IconButton
                size="small"
                onClick={() => navigate(`/cp/device-mapping/edit/${mapping._id}`)}
              >
                <EditIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}

          {/* NEW: Create New Mapping Button */}
          {canCreateMapping && (
            <Tooltip title="Create New Mapping">
              <IconButton
                size="small"
                onClick={() => handleCreateMapping(mapping)}
                color="success"
              >
                <CreateMappingIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}

          {/* NEW: Duplicate Mapping Button */}
          {canCreateMapping && mapping.status === 'approved' && (
            <Tooltip title="Duplicate Mapping">
              <IconButton
                size="small"
                onClick={() => handleDuplicateMapping(mapping)}
                color="info"
              >
                <DuplicateIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
          
          {canApprove && mapping.status === 'under_review' && (
            <Tooltip title="Review for Approval">
              <IconButton
                size="small"
                onClick={() => navigate(`/cp/device-mapping/review/${mapping._id}`)}
                color="warning"
              >
                <ApproveIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
          
          <IconButton
            size="small"
            onClick={(e) => handleMenuClick(e, mapping)}
          >
            <MoreVertIcon fontSize="small" />
          </IconButton>
        </Box>
      </TableCell>
    </TableRow>
  );

  // NEW: Create Mapping Dialog
  const renderCreateMappingDialog = () => (
    <Dialog 
      open={showCreateMappingDialog} 
      onClose={() => setShowCreateMappingDialog(false)}
      maxWidth="md"
      fullWidth
    >
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <CreateMappingIcon color="primary" />
          Create New Device Mapping
        </Box>
      </DialogTitle>
      <DialogContent>
        {createMappingContext && (
          <Box sx={{ pt: 2 }}>
            <Alert severity="info" sx={{ mb: 3 }}>
              <Typography variant="subtitle2" fontWeight={600}>
                Create a new device mapping based on:
              </Typography>
              <Typography variant="body2">
                {createMappingContext.patientName && `Patient: ${createMappingContext.patientName}`}
                {createMappingContext.assessmentType && ` • Assessment: ${createMappingContext.assessmentType}`}
                {createMappingContext.deviceName && ` • Device: ${createMappingContext.deviceName}`}
              </Typography>
            </Alert>

            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom>
                  📋 Mapping Configuration
                </Typography>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Card sx={{ p: 2, bgcolor: 'primary.50' }}>
                  <Typography variant="subtitle2" color="primary.main" gutterBottom>
                    👤 Patient Information
                  </Typography>
                  <Typography variant="body2">
                    <strong>Name:</strong> {createMappingContext.patientName || 'To be selected'}
                  </Typography>
                  {createMappingContext.patientId && (
                    <Chip 
                      label="Patient Selected" 
                      color="success" 
                      size="small" 
                      sx={{ mt: 1 }} 
                    />
                  )}
                </Card>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Card sx={{ p: 2, bgcolor: 'secondary.50' }}>
                  <Typography variant="subtitle2" color="secondary.main" gutterBottom>
                     Assessment
                  </Typography>
                  <Typography variant="body2">
                    <strong>Type:</strong> {createMappingContext.assessmentType || 'To be selected'}
                  </Typography>
                  {createMappingContext.assessmentId && (
                    <Chip 
                      label="Assessment Selected" 
                      color="success" 
                      size="small" 
                      sx={{ mt: 1 }} 
                    />
                  )}
                </Card>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Card sx={{ p: 2, bgcolor: 'info.50' }}>
                  <Typography variant="subtitle2" color="info.main" gutterBottom>
                    🛠️ Device
                  </Typography>
                  <Typography variant="body2">
                    <strong>Name:</strong> {createMappingContext.deviceName || 'To be selected'}
                  </Typography>
                  {createMappingContext.deviceId && (
                    <Chip 
                      label="Device Selected" 
                      color="success" 
                      size="small" 
                      sx={{ mt: 1 }} 
                    />
                  )}
                </Card>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Card sx={{ p: 2, bgcolor: 'success.50' }}>
                  <Typography variant="subtitle2" color="success.main" gutterBottom>
                    ⚡ Auto-Mapping
                  </Typography>
                  <Typography variant="body2">
                    System will automatically map assessment measurements to device inputs
                  </Typography>
                  <Chip 
                    label="Auto-mapping Enabled" 
                    color="success" 
                    size="small" 
                    sx={{ mt: 1 }} 
                  />
                </Card>
              </Grid>

              {createMappingContext.sourceMapping && (
                <Grid item xs={12}>
                  <Alert severity="success">
                    <Typography variant="subtitle2" fontWeight={600}>
                      🔄 Duplication Mode
                    </Typography>
                    <Typography variant="body2">
                      This will create a new mapping based on the existing mapping: "{createMappingContext.sourceMapping.mappingName}"
                    </Typography>
                  </Alert>
                </Grid>
              )}
            </Grid>
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setShowCreateMappingDialog(false)}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleConfirmCreateMapping}
          startIcon={<CreateMappingIcon />}
          disabled={!createMappingContext}
        >
          Create Mapping
        </Button>
      </DialogActions>
    </Dialog>
  );

  if (loading && mappings.length === 0) {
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
      <Paper elevation={0} sx={{ p: 2, mb: 1, borderRadius: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h4" fontWeight={600} color="primary.main" gutterBottom>
              {pageTitle}
            </Typography>
            <Typography variant="h6" color="text.secondary">
              {totalCount} mapping{totalCount !== 1 ? 's' : ''} found
            </Typography>
          </Box>
          
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="outlined"
              startIcon={showFilters ? <ExpandLessIcon /> : <FilterIcon />}
              onClick={() => setShowFilters(!showFilters)}
            >
              {showFilters ? 'Hide Filters' : 'Show Filters'}
            </Button>
            
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={loadMappings}
              disabled={loading}
            >
              Refresh
            </Button>

            {/* NEW: Quick Create Mapping Button */}
            {canCreateMapping && (
              <Button
                variant="contained"
                startIcon={<CreateMappingIcon />}
                onClick={() => handleCreateMapping()}
                color="success"
              >
                Quick Create
              </Button>
            )}
          </Box>
        </Box>
      </Paper>
      
      {renderNavigationInfo()}
      {renderFilters()}

      {/* Main Table */}
      <Paper>
        <TableContainer>
          <Table>
            {renderTableHeader()}
            <TableBody>
              {mappings.map(renderTableRow)}
              {mappings.length === 0 && !loading && (
                <TableRow>
                  <TableCell colSpan={7} sx={{ textAlign: 'center', py: 4 }}>
                    <MappingIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 1 }} />
                    <Typography variant="h6" color="text.secondary" gutterBottom>
                      No Device Mappings Found
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      {filterType === 'patient' ? 'This patient has no device mappings yet.' :
                       filterType === 'device' ? 'This device has no mappings yet.' :
                       'No mappings match your current filters.'}
                    </Typography>
                    {canCreateMapping && (
                      <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={() => handleCreateMapping()}
                      >
                        Create First Mapping
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        
        <TablePagination
          component="div"
          count={totalCount}
          page={page}
          onPageChange={(event, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(event) => {
            setRowsPerPage(parseInt(event.target.value, 10));
            setPage(0);
          }}
          rowsPerPageOptions={[5, 10, 25, 50]}
        />
      </Paper>

      {/* Enhanced Action Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuList>
          <MenuItemComponent onClick={() => {
            navigate(`/cp/device-mapping/view/${selectedMapping?._id}`);
            handleMenuClose();
          }}>
            <ListItemIcon><ViewIcon /></ListItemIcon>
            <ListItemText>View Details</ListItemText>
          </MenuItemComponent>
          
          {selectedMapping?.status !== 'approved' && (
            <MenuItemComponent onClick={() => {
              navigate(`/cp/device-mapping/edit/${selectedMapping?._id}`);
              handleMenuClose();
            }}>
              <ListItemIcon><EditIcon /></ListItemIcon>
              <ListItemText>Edit Mapping</ListItemText>
            </MenuItemComponent>
          )}

          {/* NEW: Create New Mapping from Menu */}
          {canCreateMapping && (
            <MenuItemComponent onClick={() => {
              handleCreateMapping(selectedMapping);
              handleMenuClose();
            }}>
              <ListItemIcon><CreateMappingIcon color="success" /></ListItemIcon>
              <ListItemText>Create New Mapping</ListItemText>
            </MenuItemComponent>
          )}

          {/* NEW: Duplicate Mapping from Menu */}
          {canCreateMapping && selectedMapping?.status === 'approved' && (
            <>
              <MenuItemComponent onClick={() => {
                handleDuplicateMapping(selectedMapping);
                handleMenuClose();
              }}>
                <ListItemIcon><DuplicateIcon color="info" /></ListItemIcon>
                <ListItemText>Duplicate Mapping</ListItemText>
              </MenuItemComponent>
              <Divider />
            </>
          )}

          {/* NEW: Export Mapping */}
          <MenuItemComponent onClick={() => {
            // Handle export functionality
            handleMenuClose();
          }}>
            <ListItemIcon><ExportIcon /></ListItemIcon>
            <ListItemText>Export Report</ListItemText>
          </MenuItemComponent>
          
          {canApprove && selectedMapping?.status === 'under_review' && (
            <MenuItemComponent onClick={() => {
              navigate(`/cp/device-mapping/review/${selectedMapping?._id}`);
              handleMenuClose();
            }}>
              <ListItemIcon><ApproveIcon /></ListItemIcon>
              <ListItemText>Review & Approve</ListItemText>
            </MenuItemComponent>
          )}
          
          {selectedMapping?.status !== 'approved' && (
            <>
              <Divider />
              <MenuItemComponent 
                onClick={() => {
                  setShowDeleteDialog(true);
                  handleMenuClose();
                }}
                sx={{ color: 'error.main' }}
              >
                <ListItemIcon><DeleteIcon color="error" /></ListItemIcon>
                <ListItemText>Delete Mapping</ListItemText>
              </MenuItemComponent>
            </>
          )}
        </MenuList>
      </Menu>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onClose={() => setShowDeleteDialog(false)}>
        <DialogTitle>Delete Device Mapping</DialogTitle>
        <DialogContent>
          <Alert severity="error" sx={{ mb: 1 }}>
            <Typography variant="subtitle2">
              Are you sure you want to delete this device mapping?
            </Typography>
            <Typography variant="body2">
              This action cannot be undone. All mapping data will be permanently removed.
            </Typography>
          </Alert>
          
          {selectedMapping && (
            <Box sx={{ p: 1, bgcolor: 'grey.50', borderRadius: 1 }}>
              <Typography variant="subtitle2">
                {selectedMapping.mappingName}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Patient: {selectedMapping.patient?.firstName} {selectedMapping.patient?.lastName}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Device: {selectedMapping.device?.name}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowDeleteDialog(false)}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleDeleteMapping}
            disabled={deletingId === selectedMapping?._id}
            startIcon={deletingId === selectedMapping?._id ? <CircularProgress size={16} /> : <DeleteIcon />}
          >
            {deletingId === selectedMapping?._id ? 'Deleting...' : 'Delete Mapping'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* NEW: Create Mapping Dialog */}
      {renderCreateMappingDialog()}

      {/* Enhanced Floating Action Button */}
      {canCreateMapping && (
        <Fab
          color="primary"
          sx={{ position: 'fixed', bottom: 16, right: 16 }}
          onClick={() => handleCreateMapping()}
        >
          <AddIcon />
        </Fab>
      )}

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
    </Container>
  );
};

export default DeviceMappingList;