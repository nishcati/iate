// src/components/patients/PatientsList.jsx
import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Button, 
  Typography, 
  Container, 
  Paper, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow, 
  TablePagination,
  TextField,
  InputAdornment,
  CircularProgress,
  IconButton,
  Tooltip,
  Alert,
  Card,
  CardContent,
  Grid,
  Chip,
  alpha,
  useTheme,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Snackbar,
  Badge
} from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Icons
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import SearchIcon from '@mui/icons-material/Search';
import EditIcon from '@mui/icons-material/Edit';
import VisibilityIcon from '@mui/icons-material/Visibility';
import DeleteIcon from '@mui/icons-material/Delete';
import PersonIcon from '@mui/icons-material/Person';
import MaleIcon from '@mui/icons-material/Male';
import FemaleIcon from '@mui/icons-material/Female';
import WcIcon from '@mui/icons-material/Wc';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import FilterListIcon from '@mui/icons-material/FilterList';
import ClearIcon from '@mui/icons-material/Clear';
import BadgeIcon from '@mui/icons-material/Badge';
import BusinessIcon from '@mui/icons-material/Business';
import WarningIcon from '@mui/icons-material/Warning';
import AssignmentIcon from '@mui/icons-material/Assignment';
import AddIcon from '@mui/icons-material/Add';
import AccessTimeIcon from '@mui/icons-material/AccessTime';

// Services
import PatientService from '../../../services/patient.service';
import AssessmentService from '../../../services/assessment.service';

// Context
import { AuthContext } from '../../../contexts/AuthContext';

const PatientsList = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const navigate = useNavigate();
  const { currentUser } = React.useContext(AuthContext);

  // Check if user should see actions (hide for superAdmin and institution admin)
  const shouldShowActions = !(currentUser?.role === 'superAdmin' || currentUser?.role === 'institution');
  
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [total, setTotal] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    diagnosis: '',
    gender: '',
    clinic: ''
  });
  
  // Assessment-related state
  const [assessmentStats, setAssessmentStats] = useState({
    totalActive: 0,
    expiringSoon: 0,
    expired: 0
  });
  
  // Delete confirmation dialog state
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    patientId: null,
    patientName: ''
  });
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  
  // Extract unique values for filter dropdowns
  const [filterOptions, setFilterOptions] = useState({
    diagnosis: [],
    clinic: []
  });
  
  // Get gender icon based on gender
  const getGenderIcon = (gender) => {
    switch (gender?.toLowerCase()) {
      case 'male':
        return {
          icon: <MaleIcon sx={{ color: 'blue', fontWeight: '700' }} />,
          color: 'primary'
        };
      case 'female':
        return {
          icon: <FemaleIcon sx={{ color: 'deeppink', fontWeight: '700' }} />,
          color: 'secondary'
        };
      default:
        return {
          icon: <WcIcon />,
          color: 'default'
        };
    }
  };
  
  // Check if assessment is expiring soon
  const isAssessmentExpiringSoon = (expiryDate) => {
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    return new Date(expiryDate) <= thirtyDaysFromNow && new Date(expiryDate) > new Date();
  };

  // Check if assessment is expired
  const isAssessmentExpired = (expiryDate) => {
    return new Date(expiryDate) < new Date();
  };
  
  // Fetch patients from API
  useEffect(() => {
    const fetchPatients = async () => {
      setLoading(true);
      try {
        const response = await PatientService.getPatients({
          page: page + 1, // API is 1-indexed, while MUI is 0-indexed
          limit: rowsPerPage,
          search: searchQuery,
          ...filters
        });
        
        // Handle different API response structures
        let patientsData = [];
        let totalCount = 0;
        
        if (response.data) {
          patientsData = response.data;
          totalCount = response.total || response.data.length;
        } else if (Array.isArray(response)) {
          patientsData = response;
          totalCount = response.length;
        } else if (response.success && response.data) {
          patientsData = response.data;
          totalCount = response.total || response.count || response.data.length;
        }
        
        setPatients(patientsData);
        setTotal(totalCount);
        
        // Extract unique diagnosis and clinic values for filters
        const diagnoses = [...new Set(patientsData.map(p => p.diagnosis).filter(Boolean))];
        const clinics = [...new Set(patientsData.map(p => p.clinic).filter(Boolean))];
        
        setFilterOptions({
          diagnosis: diagnoses,
          clinic: clinics
        });
      } catch (err) {
        console.error('Error fetching patients:', err);
        setError(err.message || 'Failed to load patients. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchPatients();
  }, [page, rowsPerPage, searchQuery, filters]);

  // Fetch assessment statistics
  useEffect(() => {
    const fetchAssessmentStats = async () => {
      try {
        const [activeResponse, expiringSoonResponse, expiredResponse] = await Promise.all([
          AssessmentService.getAssessments({ status: 'active' }),
          AssessmentService.getExpiringSoonAssessments(),
          AssessmentService.getExpiredAssessments()
        ]);

        setAssessmentStats({
          totalActive: activeResponse.total || activeResponse.data?.length || 0,
          expiringSoon: expiringSoonResponse.total || expiringSoonResponse.data?.length || 0,
          expired: expiredResponse.total || expiredResponse.data?.length || 0
        });
      } catch (err) {
        console.error('Error fetching assessment stats:', err);
      }
    };

    fetchAssessmentStats();
  }, []);
  
  // Handle page change
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };
  
  // Handle rows per page change
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };
  
  // Handle search input
  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setPage(0); // Reset to first page when search changes
  };
  
  // Handle filter changes
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
    setPage(0);
  };
  
  // Clear all filters
  const handleClearFilters = () => {
    setFilters({
      diagnosis: '',
      gender: '',
      clinic: ''
    });
    setSearchQuery('');
    setPage(0);
  };
  
  // Toggle filter visibility
  const handleToggleFilters = () => {
    setShowFilters(!showFilters);
  };
  
  // Navigate to add patient form
  const handleAddPatient = () => {
    navigate('/cp/patients/new');
  };
  
  // Navigate to patient details
  const handleViewPatient = (id) => {
    navigate(`/cp/patients/${id}`);
  };
  
  // Navigate to edit patient form
  const handleEditPatient = (id, e) => {
    e.stopPropagation(); // Prevent triggering row click
    navigate(`/cp/patients/${id}/edit`);
  };

  // Navigate to create assessment for patient
  const handleCreateAssessment = (patientId, e) => {
    e.stopPropagation(); // Prevent triggering row click
    navigate(`/cp/assessments/new?patient=${patientId}`);
  };

  // Navigate to patient assessments
  const handleViewAssessments = (patientId, e) => {
    e.stopPropagation(); // Prevent triggering row click
    navigate(`/cp/assessments?patient=${patientId}`);
  };
  
  // Handle delete patient - Open confirmation dialog
  const handleDeletePatient = (id, e) => {
    e.stopPropagation(); // Prevent triggering row click
    
    // Find the patient to get their name for the confirmation dialog
    const patient = patients.find(p => (p._id || p.id) === id);
    const patientName = patient ? `${patient.firstName} ${patient.lastName}` : 'this patient';
    
    setDeleteDialog({
      open: true,
      patientId: id,
      patientName: patientName
    });
  };
  
  // Confirm patient deletion
  const handleConfirmDelete = async () => {
    if (!deleteDialog.patientId) return;
    
    setDeleteLoading(true);
    
    try {
      await PatientService.deletePatient(deleteDialog.patientId);
      
      // Remove the deleted patient from the local state
      setPatients(prevPatients => 
        prevPatients.filter(patient => 
          (patient._id || patient.id) !== deleteDialog.patientId
        )
      );
      
      // Update total count
      setTotal(prevTotal => prevTotal - 1);
      
      // Show success message
      setSuccessMessage(
        t('patients.deleteSuccess', `Patient "${deleteDialog.patientName}" has been successfully deleted.`)
      );
      
      // Close the dialog
      setDeleteDialog({
        open: false,
        patientId: null,
        patientName: ''
      });
      
      // If this was the last patient on the current page and we're not on page 0,
      // go to the previous page
      if (patients.length === 1 && page > 0) {
        setPage(page - 1);
      }
      
    } catch (err) {
      console.error('Error deleting patient:', err);
      setError(err.message || 'Failed to delete patient. Please try again.');
      
      // Close the dialog even on error
      setDeleteDialog({
        open: false,
        patientId: null,
        patientName: ''
      });
    } finally {
      setDeleteLoading(false);
    }
  };
  
  // Cancel patient deletion
  const handleCancelDelete = () => {
    setDeleteDialog({
      open: false,
      patientId: null,
      patientName: ''
    });
  };
  
  // Calculate age from date of birth
  const calculateAge = (dateOfBirth) => {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  };

  // Get assessment status for patient
  const getPatientAssessmentStatus = (patient) => {
    if (!patient.assessments || patient.assessments.length === 0) {
      return { status: 'none', count: 0 };
    }

    const activeAssessments = patient.assessments.filter(a => a.status === 'active');
    const expiredCount = activeAssessments.filter(a => isAssessmentExpired(a.expiryDate)).length;
    const expiringSoonCount = activeAssessments.filter(a => isAssessmentExpiringSoon(a.expiryDate) && !isAssessmentExpired(a.expiryDate)).length;

    if (expiredCount > 0) {
      return { status: 'expired', count: expiredCount };
    } else if (expiringSoonCount > 0) {
      return { status: 'expiring_soon', count: expiringSoonCount };
    } else if (activeAssessments.length > 0) {
      return { status: 'active', count: activeAssessments.length };
    }

    return { status: 'completed', count: patient.assessments.length };
  };
  
  return (
    <Container maxWidth="lg">
      {/* Page Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography 
            variant="h4" 
            component="h1" 
            fontWeight={700}
            sx={{ 
              backgroundImage: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              mb: 1, mt: 2,
            }}
          >
            {t('patients.patientsList', 'Patients')}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {t('patients.managePatients', 'View and manage all patient records')}
          </Typography>
        </Box>
        
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            startIcon={<AssignmentIcon />}
            onClick={() => navigate('/cp/assessments')}
            sx={{ 
              borderRadius: 3,
              px: 3,
              py: 1,
              fontWeight: 600
            }}
          >
            {t('assessments.viewAll', 'View Assessments')}
          </Button>
          <Button
            variant="contained"
            color="primary"
            startIcon={<PersonAddIcon />}
            onClick={handleAddPatient}
            sx={{ 
              borderRadius: 3,
              px: 3,
              py: 1,
              fontWeight: 600,
              boxShadow: `0 4px 14px ${alpha(theme.palette.primary.main, 0.4)}`
            }}
            disableElevation
          >
            {t('patients.addPatient', 'Add Patient')}
          </Button>
        </Box>
      </Box>
      
      {/* Statistics Cards */}
      <Grid container spacing={1}>
        <Grid item xs={12} sm={6} md={2.4}>
          <Card 
            elevation={0} 
            sx={{ 
              borderRadius: 3,
              border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              boxShadow: `0 4px 20px ${alpha(theme.palette.common.black, 0.05)}`,
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <PersonIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="h5" fontWeight={600}>
                  {total}
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                {t('patients.totalPatients', 'Total Patients')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={2.4}>
          <Card 
            elevation={0} 
            sx={{ 
              borderRadius: 3,
              border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              boxShadow: `0 4px 20px ${alpha(theme.palette.common.black, 0.05)}`,
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <AssignmentIcon color="success" sx={{ mr: 1 }} />
                <Typography variant="h5" fontWeight={600}>
                  {assessmentStats.totalActive}
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                {t('assessments.activeAssessments', 'Active Assessments')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={2.4}>
          <Card 
            elevation={0} 
            sx={{ 
              borderRadius: 3,
              border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              boxShadow: `0 4px 20px ${alpha(theme.palette.common.black, 0.05)}`,
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <WarningIcon color="warning" sx={{ mr: 1 }} />
                <Typography variant="h5" fontWeight={600}>
                  {assessmentStats.expiringSoon}
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                {t('assessments.expiringSoon', 'Expiring Soon')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={2.4}>
          <Card 
            elevation={0} 
            sx={{ 
              borderRadius: 3,
              border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              boxShadow: `0 4px 20px ${alpha(theme.palette.common.black, 0.05)}`,
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <AccessTimeIcon color="error" sx={{ mr: 1 }} />
                <Typography variant="h5" fontWeight={600}>
                  {assessmentStats.expired}
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                {t('assessments.expired', 'Expired')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={2.4}>
          <Card 
            elevation={0} 
            sx={{ 
              borderRadius: 3,
              border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              boxShadow: `0 4px 20px ${alpha(theme.palette.common.black, 0.05)}`,
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <MedicalServicesIcon color="info" sx={{ mr: 1 }} />
                <Typography variant="h5" fontWeight={600}>
                  {patients.filter(p => p.diagnosis).length}
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                {t('patients.withDiagnosis', 'With Diagnosis')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      
      {/* Search and filters */}
      <Paper 
        elevation={0}
        sx={{ 
          p: 2, 
          mb: 1,
          borderRadius: 3,
          border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
          boxShadow: `0 4px 20px ${alpha(theme.palette.common.black, 0.05)}`,
        }}
      >
        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2 }}>
          <TextField
            fullWidth
            variant="outlined"
            placeholder={t('patients.searchPlaceholder', 'Search patients by name, case no, diagnosis...')}
            value={searchQuery}
            onChange={handleSearchChange}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              )
            }}
            sx={{ 
              flexGrow: 1,
              '& .MuiOutlinedInput-root': {
                borderRadius: 2
              }
            }}
          />
          
          <Button
            variant="outlined"
            color="primary"
            startIcon={showFilters ? <ClearIcon /> : <FilterListIcon />}
            onClick={handleToggleFilters}
            sx={{ borderRadius: 2 }}
          >
            {showFilters ? t('common.hideFilters', 'Hide Filters') : t('common.showFilters', 'Show Filters')}
          </Button>
        </Box>
        
        {/* Additional filters */}
        {showFilters && (
          <Box sx={{ mt: 2, display: 'flex', flexWrap: 'wrap', gap: 2 }}>
            <FormControl variant="outlined" sx={{ minWidth: 180 }}>
              <InputLabel>{t('patients.gender', 'Gender')}</InputLabel>
              <Select
                name="gender"
                value={filters.gender}
                onChange={handleFilterChange}
                label={t('patients.gender', 'Gender')}
                size="small"
              >
                <MenuItem value="">
                  <em>{t('common.all', 'All')}</em>
                </MenuItem>
                <MenuItem value="male">{t('patients.genderMale', 'Male')}</MenuItem>
                <MenuItem value="female">{t('patients.genderFemale', 'Female')}</MenuItem>
                <MenuItem value="other">{t('patients.genderOther', 'Other')}</MenuItem>
              </Select>
            </FormControl>
            
            <FormControl variant="outlined" sx={{ minWidth: 180 }}>
              <InputLabel>{t('patients.diagnosis', 'Diagnosis')}</InputLabel>
              <Select
                name="diagnosis"
                value={filters.diagnosis}
                onChange={handleFilterChange}
                label={t('patients.diagnosis', 'Diagnosis')}
                size="small"
              >
                <MenuItem value="">
                  <em>{t('common.all', 'All')}</em>
                </MenuItem>
                {filterOptions.diagnosis.map((diagnosis, index) => (
                  <MenuItem key={index} value={diagnosis}>{diagnosis}</MenuItem>
                ))}
              </Select>
            </FormControl>
            
            <FormControl variant="outlined" sx={{ minWidth: 180 }}>
              <InputLabel>{t('patients.clinic', 'Clinic')}</InputLabel>
              <Select
                name="clinic"
                value={filters.clinic}
                onChange={handleFilterChange}
                label={t('patients.clinic', 'Clinic')}
                size="small"
              >
                <MenuItem value="">
                  <em>{t('common.all', 'All')}</em>
                </MenuItem>
                {filterOptions.clinic.map((clinic, index) => (
                  <MenuItem key={index} value={clinic}>{clinic}</MenuItem>
                ))}
              </Select>
            </FormControl>
            
            <Button
              variant="outlined"
              color="primary"
              startIcon={<ClearIcon />}
              onClick={handleClearFilters}
              sx={{ borderRadius: 2, height: 40 }}
            >
              {t('common.clearFilters', 'Clear Filters')}
            </Button>
          </Box>
        )}
      </Paper>
      
      {/* Error message */}
      {error && (
        <Alert 
          severity="error" 
          sx={{ 
            mb: 1,
            borderRadius: 2,
            boxShadow: theme.shadows[2]
          }}
          onClose={() => setError(null)}
        >
          {error}
        </Alert>
      )}
      
      {/* Patients Table */}
      <Paper 
        elevation={0}
        sx={{ 
          borderRadius: 3,
          border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
          boxShadow: `0 4px 20px ${alpha(theme.palette.common.black, 0.05)}`,
          overflow: 'hidden'
        }}
      >
        {/* Pagination */}
        <TablePagination
          component="div"
          count={total}
          page={page}
          onPageChange={handleChangePage}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          rowsPerPageOptions={[5, 10, 25, 50]}
        />
        <TableContainer>
          <Table>
            <TableHead sx={{ bgcolor: alpha(theme.palette.primary.main, 0.03) }}>
              <TableRow>
                <TableCell width="25%">
                  <Typography variant="subtitle2" fontWeight={600}>
                    {t('patients.name', 'Name')}
                  </Typography>
                </TableCell>
                <TableCell width="10%">
                  <Typography variant="subtitle2" fontWeight={600}>
                    {t('patients.age', 'Age')}
                  </Typography>
                </TableCell>
                <TableCell width="10%">
                  <Typography variant="subtitle2" fontWeight={600}>
                    {t('patients.gender', 'Gender')}
                  </Typography>
                </TableCell>
                <TableCell width="15%">
                  <Typography variant="subtitle2" fontWeight={600}>
                    {t('patients.clinicalInfo', 'Clinical Info')}
                  </Typography>
                </TableCell>
                <TableCell width="15%">
                  <Typography variant="subtitle2" fontWeight={600}>
                    {t('assessments.title', 'Assessments')}
                  </Typography>
                </TableCell>
                {shouldShowActions && (
                  <TableCell width="25%" align="right">
                    <Typography variant="subtitle2" fontWeight={600}>
                      {t('common.actions', 'Actions')}
                    </Typography>
                  </TableCell>
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={shouldShowActions ? 6 : 5} align="center" sx={{ py: 4 }}>
                    <CircularProgress color="primary" />
                  </TableCell>
                </TableRow>
              ) : patients.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={shouldShowActions ? 6 : 5} align="center" sx={{ py: 4 }}>
                    <Typography variant="body1" color="text.secondary">
                      {searchQuery || filters.diagnosis || filters.gender || filters.clinic
                        ? t('patients.noSearchResults', 'No patients found matching your search criteria')
                        : t('patients.noPatients', 'No patients available')}
                    </Typography>
                    {shouldShowActions && (
                      <Button
                        variant="contained"
                        startIcon={<PersonAddIcon />}
                        onClick={handleAddPatient}
                        sx={{ mt: 2 }}
                      >
                        {t('patients.addPatient', 'Add Patient')}
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ) : (
                patients.map((patient) => {
                  const { icon, color } = getGenderIcon(patient.gender);
                  const assessmentStatus = getPatientAssessmentStatus(patient);
                  
                  return (
                    <TableRow 
                      key={patient._id || patient.id} 
                      hover 
                      onClick={() => handleViewPatient(patient._id || patient.id)}
                      sx={{ cursor: 'pointer' }}
                    >
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Box
                            sx={{
                              width: 40,
                              height: 40,
                              borderRadius: '50%',
                              bgcolor: alpha(theme.palette.primary.main, 0.1),
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              mr: 2
                            }}
                          >
                            <PersonIcon color="primary" />
                          </Box>
                          <Box>
                            <Typography variant="body1" fontWeight={500}>
                              {patient.firstName} {patient.lastName}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {patient.contactInfo?.phone}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        {patient.dateOfBirth ? (
                          <Chip
                            label={`${calculateAge(patient.dateOfBirth)} ${t('patients.years', 'years')}`}
                            size="small"
                            color="success"
                            sx={{
                              fontSize: '0.75rem',
                              height: 22,
                              borderRadius: 1,
                              fontWeight: 500,
                            }}
                          />
                        ) : (
                          <Typography variant="body2" color="text.secondary">
                            {t('common.notAvailable', 'N/A')}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Chip
                          icon={icon}
                          label={t(`patients.gender${patient.gender?.charAt(0).toUpperCase() + patient.gender?.slice(1)}`, patient.gender)}
                          size="small"
                          variant="contained"
                          color={color}
                          sx={{ 
                            borderRadius: 2,
                            textTransform: 'capitalize'
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <Box>
                          {patient.diagnosis && (
                            <Typography variant="body2" fontWeight={500}>
                              {patient.diagnosis}
                            </Typography>
                          )}
                          {patient.clinic && (
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                              <BusinessIcon fontSize="small" sx={{ mr: 0.5, color: theme.palette.text.secondary }} />
                              <Typography variant="caption" color="text.secondary">
                                {patient.clinic}
                              </Typography>
                            </Box>
                          )}
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {assessmentStatus.status === 'none' ? (
                            <Chip
                              label={t('assessments.noAssessments', 'No Assessments')}
                              size="small"
                              variant="outlined"
                              color="default"
                            />
                          ) : (
                            <Badge badgeContent={assessmentStatus.count} color="primary">
                              <Chip
                                label={
                                  assessmentStatus.status === 'expired' ? t('assessments.expired', 'Expired') :
                                  assessmentStatus.status === 'expiring_soon' ? t('assessments.expiringSoon', 'Expiring Soon') :
                                  assessmentStatus.status === 'active' ? t('assessments.active', 'Active') :
                                  t('assessments.completed', 'Completed')
                                }
                                size="small"
                                color={
                                  assessmentStatus.status === 'expired' ? 'error' :
                                  assessmentStatus.status === 'expiring_soon' ? 'warning' :
                                  assessmentStatus.status === 'active' ? 'success' :
                                  'primary'
                                }
                                icon={assessmentStatus.status === 'expired' || assessmentStatus.status === 'expiring_soon' ? <WarningIcon /> : <AssignmentIcon />}
                              />
                            </Badge>
                          )}
                        </Box>
                      </TableCell>
                      {shouldShowActions && (
                        <TableCell align="right">
                          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
                            <Tooltip title={t('common.view', 'View')}>
                              <IconButton
                                size="small"
                                color="primary"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleViewPatient(patient._id || patient.id);
                                }}
                              >
                                <VisibilityIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>

                            <Tooltip title={t('assessments.createNew', 'New Assessment')}>
                              <IconButton
                                size="small"
                                color="success"
                                onClick={(e) => handleCreateAssessment(patient._id || patient.id, e)}
                              >
                                <AddIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>

                            <Tooltip title={t('assessments.viewAll', 'View Assessments')}>
                              <IconButton
                                size="small"
                                color="info"
                                onClick={(e) => handleViewAssessments(patient._id || patient.id, e)}
                              >
                                <AssignmentIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>

                            <Tooltip title={t('common.edit', 'Edit')}>
                              <IconButton
                                size="small"
                                color="primary"
                                onClick={(e) => handleEditPatient(patient._id || patient.id, e)}
                              >
                                <EditIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>

                            <Tooltip title={t('common.delete', 'Delete')}>
                              <IconButton
                                size="small"
                                color="error"
                                onClick={(e) => handleDeletePatient(patient._id || patient.id, e)}
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </TableCell>
                      )}
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
        
        {/* Pagination */}
        <TablePagination
          component="div"
          count={total}
          page={page}
          onPageChange={handleChangePage}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          rowsPerPageOptions={[5, 10, 25, 50]}
        />
      </Paper>
      
      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialog.open}
        onClose={handleCancelDelete}
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle 
          id="delete-dialog-title"
          sx={{ 
            display: 'flex', 
            alignItems: 'center',
            color: theme.palette.error.main 
          }}
        >
          <WarningIcon sx={{ mr: 1 }} />
          {t('patients.confirmDelete', 'Confirm Delete')}
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="delete-dialog-description">
            {t('patients.deleteConfirmMessage', 
              `Are you sure you want to delete "${deleteDialog.patientName}"? This action cannot be undone and will permanently remove all patient data, including medical records and associated information.`
            )}
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button 
            onClick={handleCancelDelete}
            variant="outlined"
            sx={{ borderRadius: 2 }}
            disabled={deleteLoading}
          >
            {t('common.cancel', 'Cancel')}
          </Button>
          <Button 
            onClick={handleConfirmDelete}
            variant="contained"
            color="error"
            startIcon={deleteLoading ? <CircularProgress size={20} color="inherit" /> : <DeleteIcon />}
            sx={{ borderRadius: 2 }}
            disabled={deleteLoading}
          >
            {deleteLoading 
              ? t('common.deleting', 'Deleting...') 
              : t('common.delete', 'Delete')
            }
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Success Snackbar */}
      <Snackbar
        open={!!successMessage}
        autoHideDuration={6000}
        onClose={() => setSuccessMessage('')}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={() => setSuccessMessage('')} 
          severity="success" 
          sx={{ width: '100%' }}
        >
          {successMessage}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default PatientsList;