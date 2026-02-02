// src/components/assessments/AssessmentList.jsx
import React, { useState, useEffect, useContext } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  TextField,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Chip,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
  Tooltip,
  Card,
  CardContent,
  useTheme,
  InputAdornment,
  Menu,
  ListItemIcon,
  ListItemText
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

// Context
import { AuthContext } from '../../contexts/AuthContext';

// Services
import AssessmentService from '../../services/assessment.service';
import PatientService from '../../services/patient.service';

// Icons
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import FilterListIcon from '@mui/icons-material/FilterList';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import WarningIcon from '@mui/icons-material/Warning';
import AssignmentIcon from '@mui/icons-material/Assignment';
import PersonIcon from '@mui/icons-material/Person';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import DevicesIcon from '@mui/icons-material/Devices';
import ClearIcon from '@mui/icons-material/Clear';

const AssessmentList = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const navigate = useNavigate();
  const { currentUser } = useContext(AuthContext);

  // Check if user is admin (hide actions for super admins)
  const isAdmin = currentUser?.role === 'admin';
  
  const [assessments, setAssessments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    status: '',
    assessmentType: '',
    patient: '',
    expired: '',
    expiringSoon: '',
    priority: ''
  });
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedAssessment, setSelectedAssessment] = useState(null);

  const assessmentTypes = [
    { value: 'wheelchair', label: 'Wheelchair' },
    { value: 'cp_chair', label: 'CP Chair' },
    { value: 'walker', label: 'Walker' },
    { value: 'standing_frame', label: 'Standing Frame' },
    { value: 'seating_system', label: 'Seating System' },
    { value: 'other', label: 'Other' }
  ];

  const statusOptions = [
    { value: 'active', label: 'Active', color: 'success' },
    { value: 'completed', label: 'Completed', color: 'primary' },
    { value: 'expired', label: 'Expired', color: 'error' },
    { value: 'cancelled', label: 'Cancelled', color: 'default' }
  ];

  const priorityOptions = [
    { value: 'low', label: 'Low', color: 'default' },
    { value: 'medium', label: 'Medium', color: 'primary' },
    { value: 'high', label: 'High', color: 'warning' },
    { value: 'urgent', label: 'Urgent', color: 'error' }
  ];

  // Fetch assessments and patients
  useEffect(() => {
    fetchAssessments();
    fetchPatients();
  }, [page, rowsPerPage, searchTerm, filters]);

  const fetchAssessments = async () => {
    try {
      setIsLoading(true);
      
      const params = {
        page: page + 1,
        limit: rowsPerPage,
        ...filters
      };

      if (searchTerm.trim()) {
        params.search = searchTerm.trim();
      }

      const response = await AssessmentService.getAssessments(params);
      
      if (response.success) {
        setAssessments(response.data || []);
        setTotalCount(response.total || 0);
      } else {
        setAssessments([]);
        setTotalCount(0);
      }
    } catch (err) {
      console.error('Error fetching assessments:', err);
      setError(err.message || 'Failed to load assessments');
      setAssessments([]);
      setTotalCount(0);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchPatients = async () => {
    try {
      const response = await PatientService.getPatients({ active: true });
      setPatients(response.data || []);
    } catch (err) {
      console.error('Error fetching patients:', err);
    }
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
    setPage(0);
  };

  const handleFilterChange = (field) => (event) => {
    setFilters({
      ...filters,
      [field]: event.target.value
    });
    setPage(0);
  };

  const handleClearFilters = () => {
    setFilters({
      status: '',
      assessmentType: '',
      patient: '',
      expired: '',
      expiringSoon: '',
      priority: ''
    });
    setSearchTerm('');
    setPage(0);
  };

  const handleCreateNew = () => {
    navigate('/cp/assessments/new');
  };

  const handleViewAssessment = (assessmentId) => {
    navigate(`/cp/assessments/${assessmentId}`);
  };

  const handleEditAssessment = (assessmentId) => {
    navigate(`/cp/assessments/${assessmentId}/edit`);
  };

  const handleMenuOpen = (event, assessment) => {
    setAnchorEl(event.currentTarget);
    setSelectedAssessment(assessment);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedAssessment(null);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString();
  };

  const getStatusColor = (status) => {
    const statusOption = statusOptions.find(option => option.value === status);
    return statusOption ? statusOption.color : 'default';
  };

  const getPriorityColor = (priority) => {
    const priorityOption = priorityOptions.find(option => option.value === priority);
    return priorityOption ? priorityOption.color : 'default';
  };

  const isExpired = (expiryDate) => {
    return new Date(expiryDate) < new Date();
  };

  const isExpiringSoon = (expiryDate) => {
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    return new Date(expiryDate) <= thirtyDaysFromNow && new Date(expiryDate) > new Date();
  };

  const getPatientName = (patientData) => {
    if (patientData && typeof patientData === 'object' && patientData.firstName) {
      return `${patientData.firstName} ${patientData.lastName}`;
    }
    return 'Unknown Patient';
  };

  const hasActiveFilters = Object.values(filters).some(value => value) || searchTerm;

  return (
    <Container maxWidth="xl" sx={{ py: 1}}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1}}>
        <Typography variant="h5" fontWeight={600}>
          {t('assessments.title', 'Assessments')}
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleCreateNew}
        >
          {t('assessments.createNew', 'New Assessment')}
        </Button>
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Summary Cards */}
      <Grid container spacing={2} sx={{ mb: 1}}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ backgroundColor: theme.palette.success.light, color: 'white' }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <AssignmentIcon sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h6" fontWeight={600}>
                {assessments.filter(a => a.status === 'active').length}
              </Typography>
              <Typography variant="body2">
                {t('assessments.active', 'Active')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ backgroundColor: theme.palette.warning.light, color: 'white' }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <WarningIcon sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h6" fontWeight={600}>
                {assessments.filter(a => isExpiringSoon(a.expiryDate)).length}
              </Typography>
              <Typography variant="body2">
                {t('assessments.expiringSoon', 'Expiring Soon')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ backgroundColor: theme.palette.error.light, color: 'white' }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <AccessTimeIcon sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h6" fontWeight={600}>
                {assessments.filter(a => isExpired(a.expiryDate)).length}
              </Typography>
              <Typography variant="body2">
                {t('assessments.expired', 'Expired')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ backgroundColor: theme.palette.primary.light, color: 'white' }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <AssignmentIcon sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h6" fontWeight={600}>
                {assessments.filter(a => a.status === 'completed').length}
              </Typography>
              <Typography variant="body2">
                {t('assessments.completed', 'Completed')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters and Search */}
      <Paper elevation={1} sx={{ p: 2, mb: 1 }}>
        <Grid container spacing={2}>
          {/* Search Bar - Full width on mobile, half on desktop */}
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              size="small"
              placeholder={t('assessments.searchPlaceholder', 'Search assessments...')}
              value={searchTerm}
              onChange={handleSearchChange}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
                endAdornment: searchTerm && (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => setSearchTerm('')}>
                      <ClearIcon />
                    </IconButton>
                  </InputAdornment>
                )
              }}
            />
          </Grid>

          {/* Expiring Soon Button */}
          <Grid item xs={12} sm={6} md={3}>
            <Button
              variant="outlined"
              size="small"
              fullWidth
              onClick={() => setFilters({ ...filters, expiringSoon: filters.expiringSoon ? '' : 'true' })}
              color={filters.expiringSoon ? 'warning' : 'inherit'}
              startIcon={<WarningIcon />}
              sx={{ height: '40px' }}
            >
              {t('assessments.expiringSoon', 'Expiring Soon')}
            </Button>
          </Grid>

          {/* Clear Filters Button */}
          {hasActiveFilters && (
            <Grid item xs={12} sm={6} md={3}>
              <Button
                variant="text"
                size="small"
                fullWidth
                onClick={handleClearFilters}
                startIcon={<ClearIcon />}
                sx={{ height: '40px' }}
              >
                {t('common.clearFilters', 'Clear Filters')}
              </Button>
            </Grid>
          )}

          {/* Second Row - Dropdowns */}
          <Grid item xs={12} sm={4} md={4}>
            <FormControl fullWidth size="small">
              <InputLabel>{t('assessments.status', 'Status')}</InputLabel>
              <Select
                value={filters.status}
                onChange={handleFilterChange('status')}
                label={t('assessments.status', 'Status')}
              >
                <MenuItem value="">
                  <em>{t('common.all', 'All')}</em>
                </MenuItem>
                {statusOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    <Chip
                      size="small"
                      label={option.label}
                      color={option.color}
                      sx={{ minWidth: 70 }}
                    />
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={4} md={4}>
            <FormControl fullWidth size="small">
              <InputLabel>{t('assessments.type', 'Type')}</InputLabel>
              <Select
                value={filters.assessmentType}
                onChange={handleFilterChange('assessmentType')}
                label={t('assessments.type', 'Type')}
              >
                <MenuItem value="">
                  <em>{t('common.all', 'All')}</em>
                </MenuItem>
                {assessmentTypes.map((type) => (
                  <MenuItem key={type.value} value={type.value}>
                    {type.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={4} md={4}>
            <FormControl fullWidth size="small">
              <InputLabel>{t('assessments.priority', 'Priority')}</InputLabel>
              <Select
                value={filters.priority}
                onChange={handleFilterChange('priority')}
                label={t('assessments.priority', 'Priority')}
              >
                <MenuItem value="">
                  <em>{t('common.all', 'All')}</em>
                </MenuItem>
                {priorityOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    <Chip
                      size="small"
                      label={option.label}
                      color={option.color}
                      sx={{ minWidth: 70 }}
                    />
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      {/* Assessment Table */}
      <Paper elevation={1}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>{t('assessments.patient', 'Patient')}</TableCell>
                <TableCell>{t('assessments.type', 'Type')}</TableCell>
                <TableCell>{t('assessments.assessmentDate', 'Assessment Date')}</TableCell>
                <TableCell>{t('assessments.expiryDate', 'Expiry Date')}</TableCell>
                <TableCell>{t('assessments.diagnosis', 'Diagnosis')}</TableCell>
                <TableCell>{t('assessments.status', 'Status')}</TableCell>
                <TableCell>{t('assessments.priority', 'Priority')}</TableCell>
                <TableCell>{t('assessments.devices', 'Devices')}</TableCell>
                {!isAdmin && <TableCell align="center">{t('common.actions', 'Actions')}</TableCell>}
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={isAdmin ? 8 : 9} align="center" sx={{ py: 4 }}>
                    <CircularProgress />
                  </TableCell>
                </TableRow>
              ) : assessments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={isAdmin ? 8 : 9} align="center" sx={{ py: 4 }}>
                    <Typography variant="body2" color="text.secondary">
                      {hasActiveFilters
                        ? t('assessments.noFilterResults', 'No assessments found matching your filters')
                        : t('assessments.noAssessments', 'No assessments found')
                      }
                    </Typography>
                    {!hasActiveFilters && (
                      <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={handleCreateNew}
                        sx={{ mt: 2 }}
                      >
                        {t('assessments.createFirst', 'Create First Assessment')}
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ) : (
                assessments.map((assessment) => (
                  <TableRow 
                    key={assessment._id} 
                    hover
                    sx={{ 
                      cursor: 'pointer',
                      backgroundColor: isExpired(assessment.expiryDate) 
                        ? theme.palette.error.light + '20' 
                        : isExpiringSoon(assessment.expiryDate) 
                        ? theme.palette.warning.light + '20' 
                        : 'inherit'
                    }}
                    onClick={() => handleViewAssessment(assessment._id)}
                  >
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <PersonIcon sx={{ mr: 1, color: 'text.secondary' }} />
                        <Typography variant="body2" fontWeight={500}>
                          {getPatientName(assessment.patient)}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip 
                        size="small" 
                        label={assessmentTypes.find(t => t.value === assessment.assessmentType)?.label || assessment.assessmentType}
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <CalendarTodayIcon sx={{ mr: 1, color: 'text.secondary', fontSize: 16 }} />
                        <Typography variant="body2">
                          {formatDate(assessment.dateOfAssessment)}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <AccessTimeIcon sx={{ mr: 1, color: 'text.secondary', fontSize: 16 }} />
                        <Typography variant="body2">
                          {formatDate(assessment.expiryDate)}
                        </Typography>
                        {isExpired(assessment.expiryDate) && (
                          <Tooltip title="Assessment Expired">
                            <WarningIcon color="error" sx={{ ml: 1, fontSize: 16 }} />
                          </Tooltip>
                        )}
                        {isExpiringSoon(assessment.expiryDate) && !isExpired(assessment.expiryDate) && (
                          <Tooltip title="Expires Soon">
                            <WarningIcon color="warning" sx={{ ml: 1, fontSize: 16 }} />
                          </Tooltip>
                        )}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" noWrap sx={{ maxWidth: 150 }}>
                        {assessment.identifyingInfo.primaryDiagnosis}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip 
                        size="small" 
                        label={assessment.status} 
                        color={getStatusColor(assessment.status)}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip 
                        size="small" 
                        label={assessment.priority} 
                        color={getPriorityColor(assessment.priority)}
                      />
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <DevicesIcon sx={{ mr: 1, color: 'text.secondary', fontSize: 16 }} />
                        <Typography variant="body2">
                          {assessment.deviceAssignments?.length || 0}
                        </Typography>
                      </Box>
                    </TableCell>
                    {!isAdmin && (
                      <TableCell align="center" onClick={(e) => e.stopPropagation()}>
                        <IconButton
                          size="small"
                          onClick={() => handleViewAssessment(assessment._id)}
                        >
                          <VisibilityIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => handleEditAssessment(assessment._id)}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={(e) => handleMenuOpen(e, assessment)}
                        >
                          <MoreVertIcon fontSize="small" />
                        </IconButton>
                      </TableCell>
                    )}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Pagination */}
        {!isLoading && assessments.length > 0 && (
          <TablePagination
            component="div"
            count={totalCount}
            page={page}
            onPageChange={handleChangePage}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            rowsPerPageOptions={[5, 10, 25, 50]}
          />
        )}
      </Paper>

      {/* Action Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => {
          handleViewAssessment(selectedAssessment?._id);
          handleMenuClose();
        }}>
          <ListItemIcon>
            <VisibilityIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>{t('common.view', 'View')}</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => {
          handleEditAssessment(selectedAssessment?._id);
          handleMenuClose();
        }}>
          <ListItemIcon>
            <EditIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>{t('common.edit', 'Edit')}</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => {
          navigate(`/cp/patients/${selectedAssessment?.patient._id || selectedAssessment?.patient}`);
          handleMenuClose();
        }}>
          <ListItemIcon>
            <PersonIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>{t('assessments.viewPatient', 'View Patient')}</ListItemText>
        </MenuItem>
      </Menu>
    </Container>
  );
};

export default AssessmentList;