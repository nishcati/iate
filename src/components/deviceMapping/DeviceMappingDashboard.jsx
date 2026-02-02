// src/components/device-mapping/DeviceMappingDashboard.jsx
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
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Paper,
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
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  InputAdornment,
  Fab,
  Badge
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  MoreVert as MoreVertIcon,
  Visibility as ViewIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  CheckCircle as ApproveIcon,
  Cancel as RejectIcon,
  Download as ExportIcon,
  Refresh as RefreshIcon,
  Person as PersonIcon,
  DeviceHub as DeviceIcon,
  Assignment as AssessmentIcon,
  TrendingUp as StatsIcon,
  Warning as WarningIcon,
  Schedule as PendingIcon,
  Done as CompletedIcon,
  HourglassEmpty as DraftIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import DeviceMappingService from '../../services/deviceMapping.service';

const DeviceMappingDashboard = () => {
  const navigate = useNavigate();

  // State management
  const [mappings, setMappings] = useState([]);
  const [dashboardStats, setDashboardStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Table state
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [totalCount, setTotalCount] = useState(0);

  // Filter state
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    patient: '',
    device: ''
  });

  // UI state
  const [selectedMapping, setSelectedMapping] = useState(null);
  const [actionMenuAnchor, setActionMenuAnchor] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showApprovalDialog, setShowApprovalDialog] = useState(false);
  const [approvalNotes, setApprovalNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

  // Load data on component mount
  useEffect(() => {
    loadMappings();
    loadDashboardStats();
  }, [page, rowsPerPage, filters]);

  const showSnackbar = (message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  };

  const hideSnackbar = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  const loadMappings = async () => {
    setIsLoading(true);
    try {
      const params = {
        page: page + 1,
        limit: rowsPerPage,
        ...filters
      };

      // Remove empty filters
      Object.keys(params).forEach(key => {
        if (params[key] === '') delete params[key];
      });

      const response = await DeviceMappingService.getDeviceMappings(params);
      
      setMappings(response.data || []);
      setTotalCount(response.total || 0);
    } catch (error) {
      showSnackbar(error.message || 'Failed to load device mappings', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const loadDashboardStats = async () => {
    try {
      const response = await DeviceMappingService.getDashboardStats();
      setDashboardStats(response.data);
    } catch (error) {
      console.warn('Failed to load dashboard stats:', error);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([loadMappings(), loadDashboardStats()]);
    setIsRefreshing(false);
    showSnackbar('Data refreshed successfully', 'success');
  };

  const handleFilterChange = (filterName, value) => {
    setFilters(prev => ({ ...prev, [filterName]: value }));
    setPage(0); // Reset to first page when filters change
  };

  const handlePageChange = (event, newPage) => {
    setPage(newPage);
  };

  const handleRowsPerPageChange = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleActionMenuOpen = (event, mapping) => {
    setSelectedMapping(mapping);
    setActionMenuAnchor(event.currentTarget);
  };

  const handleActionMenuClose = () => {
    setActionMenuAnchor(null);
    setSelectedMapping(null);
  };

  const handleDeleteMapping = async () => {
    if (!selectedMapping) return;

    try {
      await DeviceMappingService.deleteDeviceMapping(selectedMapping._id || selectedMapping.id);
      showSnackbar('Device mapping deleted successfully', 'success');
      loadMappings();
    } catch (error) {
      showSnackbar(error.message || 'Failed to delete device mapping', 'error');
    } finally {
      setShowDeleteDialog(false);
      handleActionMenuClose();
    }
  };

  const handleApproveMapping = async () => {
    if (!selectedMapping) return;

    try {
      await DeviceMappingService.approveMapping(
        selectedMapping._id || selectedMapping.id,
        approvalNotes
      );
      showSnackbar('Device mapping approved successfully', 'success');
      loadMappings();
      loadDashboardStats();
    } catch (error) {
      showSnackbar(error.message || 'Failed to approve device mapping', 'error');
    } finally {
      setShowApprovalDialog(false);
      setApprovalNotes('');
      handleActionMenuClose();
    }
  };

  const handleRejectMapping = async () => {
    if (!selectedMapping || !rejectionReason.trim()) {
      showSnackbar('Rejection reason is required', 'warning');
      return;
    }

    try {
      await DeviceMappingService.rejectMapping(
        selectedMapping._id || selectedMapping.id,
        rejectionReason
      );
      showSnackbar('Device mapping rejected', 'success');
      loadMappings();
      loadDashboardStats();
    } catch (error) {
      showSnackbar(error.message || 'Failed to reject device mapping', 'error');
    } finally {
      setShowApprovalDialog(false);
      setRejectionReason('');
      handleActionMenuClose();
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

  const getStatusIcon = (status) => {
    switch (status) {
      case 'draft': return <DraftIcon fontSize="small" />;
      case 'in-progress': return <PendingIcon fontSize="small" />;
      case 'completed': return <CompletedIcon fontSize="small" />;
      case 'approved': return <ApproveIcon fontSize="small" />;
      case 'rejected': return <RejectIcon fontSize="small" />;
      case 'archived': return <WarningIcon fontSize="small" />;
      default: return <PendingIcon fontSize="small" />;
    }
  };

  const renderDashboardStats = () => {
    if (!dashboardStats) return null;

    return (
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="h4" fontWeight={600} color="primary.main">
                    {dashboardStats.total}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Mappings
                  </Typography>
                </Box>
                <StatsIcon sx={{ fontSize: 40, color: 'primary.main', opacity: 0.3 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="h4" fontWeight={600} color="warning.main">
                    {dashboardStats.pending + dashboardStats.inProgress}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Pending Review
                  </Typography>
                </Box>
                <PendingIcon sx={{ fontSize: 40, color: 'warning.main', opacity: 0.3 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="h4" fontWeight={600} color="info.main">
                    {dashboardStats.completed}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Completed
                  </Typography>
                </Box>
                <CompletedIcon sx={{ fontSize: 40, color: 'info.main', opacity: 0.3 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="h4" fontWeight={600} color="success.main">
                    {dashboardStats.approved}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Approved
                  </Typography>
                </Box>
                <ApproveIcon sx={{ fontSize: 40, color: 'success.main', opacity: 0.3 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  };

  const renderFilters = () => (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label="Search"
              placeholder="Search by mapping number or notes..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                )
              }}
            />
          </Grid>

          <Grid item xs={12} md={2}>
            <FormControl fullWidth>
              <InputLabel>Status</InputLabel>
              <Select
                value={filters.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
                label="Status"
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="draft">Draft</MenuItem>
                <MenuItem value="in-progress">In Progress</MenuItem>
                <MenuItem value="completed">Completed</MenuItem>
                <MenuItem value="approved">Approved</MenuItem>
                <MenuItem value="rejected">Rejected</MenuItem>
                <MenuItem value="archived">Archived</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} md={4}>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                variant="outlined"
                onClick={() => setFilters({ search: '', status: '', patient: '', device: '' })}
                startIcon={<RefreshIcon />}
              >
                Clear Filters
              </Button>
              <Button
                variant="outlined"
                onClick={handleRefresh}
                disabled={isRefreshing}
                startIcon={isRefreshing ? <CircularProgress size={16} /> : <RefreshIcon />}
              >
                Refresh
              </Button>
            </Box>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );

  const renderMappingsTable = () => (
    <Card>
      <CardContent sx={{ p: 0 }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Mapping #</TableCell>
                <TableCell>Patient</TableCell>
                <TableCell>Device</TableCell>
                <TableCell>Assessment</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Progress</TableCell>
                <TableCell>Created</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={8} sx={{ textAlign: 'center', py: 4 }}>
                    <CircularProgress />
                    <Typography variant="body2" sx={{ mt: 2 }}>
                      Loading device mappings...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : mappings.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} sx={{ textAlign: 'center', py: 4 }}>
                    <Typography variant="h6" color="text.secondary" gutterBottom>
                      No device mappings found
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Create your first device mapping to get started
                    </Typography>
                    <Button
                      variant="contained"
                      startIcon={<AddIcon />}
                      onClick={() => navigate('/cp/device-mapping/new')}
                      sx={{ mt: 2 }}
                    >
                      Create Device Mapping
                    </Button>
                  </TableCell>
                </TableRow>
              ) : (
                mappings.map((mapping) => (
                  <TableRow
                    key={mapping._id || mapping.id}
                    hover
                    sx={{ cursor: 'pointer' }}
                    onClick={() => navigate(`/cp/device-mapping/${mapping._id || mapping.id}`)}
                  >
                    <TableCell>
                      <Typography variant="subtitle2" fontWeight={600}>
                        {mapping.mappingNumber}
                      </Typography>
                    </TableCell>
                    
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <PersonIcon sx={{ mr: 1, color: 'text.secondary' }} />
                        <Box>
                          <Typography variant="body2" fontWeight={600}>
                            {mapping.patient?.firstName} {mapping.patient?.lastName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            DOB: {mapping.patient?.dateOfBirth ? new Date(mapping.patient.dateOfBirth).toLocaleDateString() : 'N/A'}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <DeviceIcon sx={{ mr: 1, color: 'text.secondary' }} />
                        <Box>
                          <Typography variant="body2" fontWeight={600}>
                            {mapping.device?.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Type: {mapping.device?.type}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <AssessmentIcon sx={{ mr: 1, color: 'text.secondary' }} />
                        <Box>
                          <Typography variant="body2" fontWeight={600}>
                            {mapping.assessment?.assessmentNumber}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {mapping.assessment?.dateOfAssessment ? new Date(mapping.assessment.dateOfAssessment).toLocaleDateString() : 'N/A'}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    
                    <TableCell>
                      <Chip
                        icon={getStatusIcon(mapping.status)}
                        label={mapping.status?.replace('-', ' ')}
                        color={getStatusColor(mapping.status)}
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Box sx={{ width: '60px', height: '4px', bgcolor: 'grey.200', borderRadius: 2 }}>
                          <Box
                            sx={{
                              width: `${mapping.completionMetadata?.completionPercentage || 0}%`,
                              height: '100%',
                              bgcolor: 'primary.main',
                              borderRadius: 2,
                              transition: 'width 0.3s ease'
                            }}
                          />
                        </Box>
                        <Typography variant="caption" color="text.secondary">
                          {mapping.completionMetadata?.completionPercentage || 0}%
                        </Typography>
                      </Box>
                    </TableCell>
                    
                    <TableCell>
                      <Typography variant="body2">
                        {new Date(mapping.createdAt).toLocaleDateString()}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        by {mapping.createdBy?.firstName} {mapping.createdBy?.lastName}
                      </Typography>
                    </TableCell>
                    
                    <TableCell>
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleActionMenuOpen(e, mapping);
                        }}
                      >
                        <MoreVertIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {!isLoading && mappings.length > 0 && (
          <TablePagination
            component="div"
            count={totalCount}
            page={page}
            onPageChange={handlePageChange}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={handleRowsPerPageChange}
            rowsPerPageOptions={[10, 25, 50, 100]}
          />
        )}
      </CardContent>
    </Card>
  );

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      {/* Header */}
      <Paper elevation={0} sx={{ p: 3, mb: 3, borderRadius: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h4" fontWeight={600} color="primary.main" gutterBottom>
              Device Mapping Dashboard
            </Typography>
            <Typography variant="h6" color="text.secondary">
              Manage device mappings and configurations
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/cp/device-mapping/new')}
            size="large"
          >
            New Device Mapping
          </Button>
        </Box>
      </Paper>

      {/* Dashboard Stats */}
      {renderDashboardStats()}

      {/* Filters */}
      {renderFilters()}

      {/* Recent Activity Alert */}
      {dashboardStats?.pendingApprovals?.length > 0 && (
        <Alert severity="info" sx={{ mb: 3 }}>
          <Typography variant="subtitle2" fontWeight={600}>
            {dashboardStats.pendingApprovals.length} device mapping(s) pending approval
          </Typography>
          <Typography variant="body2">
            Review and approve pending device mappings to complete the workflow.
          </Typography>
        </Alert>
      )}

      {/* Mappings Table */}
      {renderMappingsTable()}

      {/* Action Menu */}
      <Menu
        anchorEl={actionMenuAnchor}
        open={Boolean(actionMenuAnchor)}
        onClose={handleActionMenuClose}
      >
        <MenuItem onClick={() => {
          navigate(`/cp/device-mapping/${selectedMapping?._id || selectedMapping?.id}`);
          handleActionMenuClose();
        }}>
          <ViewIcon sx={{ mr: 1 }} fontSize="small" />
          View Details
        </MenuItem>
        
        <MenuItem onClick={() => {
          navigate(`/cp/device-mapping/${selectedMapping?._id || selectedMapping?.id}/edit`);
          handleActionMenuClose();
        }}>
          <EditIcon sx={{ mr: 1 }} fontSize="small" />
          Edit Mapping
        </MenuItem>
        
        {selectedMapping?.status === 'in-progress' && (
          <MenuItem onClick={() => {
            setShowApprovalDialog(true);
            handleActionMenuClose();
          }}>
            <ApproveIcon sx={{ mr: 1 }} fontSize="small" />
            Approve/Reject
          </MenuItem>
        )}
        
        <MenuItem onClick={() => {
          // Handle export functionality
          handleActionMenuClose();
        }}>
          <ExportIcon sx={{ mr: 1 }} fontSize="small" />
          Export
        </MenuItem>
        
        {selectedMapping?.status !== 'approved' && (
          <MenuItem 
            onClick={() => {
              setShowDeleteDialog(true);
              handleActionMenuClose();
            }}
            sx={{ color: 'error.main' }}
          >
            <DeleteIcon sx={{ mr: 1 }} fontSize="small" />
            Delete
          </MenuItem>
        )}
      </Menu>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onClose={() => setShowDeleteDialog(false)}>
        <DialogTitle>Confirm Deletion</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete device mapping "{selectedMapping?.mappingNumber}"? 
            This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowDeleteDialog(false)}>Cancel</Button>
          <Button onClick={handleDeleteMapping} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Approval/Rejection Dialog */}
      <Dialog 
        open={showApprovalDialog} 
        onClose={() => setShowApprovalDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Review Device Mapping</DialogTitle>
        <DialogContent>
          <Typography variant="subtitle2" gutterBottom>
            Mapping: {selectedMapping?.mappingNumber}
          </Typography>
          
          <TextField
            label="Approval Notes (Optional)"
            multiline
            rows={3}
            value={approvalNotes}
            onChange={(e) => setApprovalNotes(e.target.value)}
            placeholder="Add notes about the approval..."
            fullWidth
            sx={{ mt: 2, mb: 2 }}
          />
          
          <TextField
            label="Rejection Reason (if rejecting)"
            multiline
            rows={3}
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="Provide reason for rejection..."
            fullWidth
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowApprovalDialog(false)}>Cancel</Button>
          <Button 
            onClick={handleRejectMapping} 
            color="error"
            disabled={!rejectionReason.trim()}
          >
            Reject
          </Button>
          <Button onClick={handleApproveMapping} color="success" variant="contained">
            Approve
          </Button>
        </DialogActions>
      </Dialog>

      {/* Floating Action Button */}
      <Fab
        color="primary"
        sx={{ position: 'fixed', bottom: 16, right: 16 }}
        onClick={() => navigate('/cp/device-mapping/new')}
      >
        <Badge
          badgeContent={dashboardStats?.pending || 0}
          color="warning"
          max={99}
        >
          <AddIcon />
        </Badge>
      </Fab>
    </Container>
  );
};

export default DeviceMappingDashboard;