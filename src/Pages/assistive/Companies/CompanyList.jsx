// src/Pages/assistive/Companies/CompanyList.jsx
import React, { useState, useEffect, useContext, useMemo } from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
  IconButton,
  CircularProgress,
  Tooltip,
  TextField,
  InputAdornment,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Snackbar,
  Alert,
  Container,
  CssBaseline,
  Chip,
  Card,
  CardContent,
  Grid
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Refresh as RefreshIcon,
  Business as BusinessIcon,
  FilterList as FilterListIcon
} from '@mui/icons-material';
import { Link, useNavigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { AuthContext } from '../../../contexts/AuthContext';
import CompanyService from '../../../services/company.service';
import DataTable from '../../../components/ui/DataTable';
import CompanyForm from './CompanyForm';

const CompanyList = () => {
  const { currentUser, hasRole } = useContext(AuthContext);
  const navigate = useNavigate();
  const [allCompanies, setAllCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [openForm, setOpenForm] = useState(false);

  // Theme settings
  const [darkMode, setDarkMode] = useState(() => {
    const savedMode = localStorage.getItem('darkMode');
    return savedMode ? JSON.parse(savedMode) : false;
  });

  // Pagination state
  const [pagination, setPagination] = useState({
    page: 0,
    pageSize: 10
  });

  // Filters state
  const [filters, setFilters] = useState({
    search: '',
    status: ''
  });

  const [showFilters, setShowFilters] = useState(true);

  // Theme creation
  const theme = createTheme({
    palette: {
      mode: darkMode ? 'dark' : 'light',
      primary: { main: '#3a86ff' },
      secondary: { main: '#ff006e' },
      background: {
        default: darkMode ? '#121212' : '#ffffff',
        paper: darkMode ? '#1e1e1e' : '#ffffff'
      }
    }
  });

  // Fetch companies
  const fetchCompanies = async () => {
    try {
      setLoading(true);
      const response = await CompanyService.getAllCompanies({ limit: 1000 });

      let companyData = [];
      if (response && response.data) {
        if (Array.isArray(response.data)) {
          companyData = response.data;
        } else if (response.data.data && Array.isArray(response.data.data)) {
          companyData = response.data.data;
        }
      }

      setAllCompanies(companyData);
    } catch (err) {
      console.error('Error fetching companies:', err);
      setError(err.response?.data?.message || err.message || 'Failed to fetch companies');
    } finally {
      setLoading(false);
    }
  };

  // Client-side filtering
  const filteredCompanies = useMemo(() => {
    let filtered = [...allCompanies];

    if (filters.search && filters.search.trim()) {
      const searchTerm = filters.search.toLowerCase().trim();
      filtered = filtered.filter(company => {
        return (
          company.name?.toLowerCase().includes(searchTerm) ||
          company.contactInfo?.email?.toLowerCase().includes(searchTerm) ||
          company.contactInfo?.phone?.toLowerCase().includes(searchTerm)
        );
      });
    }

    if (filters.status) {
      filtered = filtered.filter(company => company.status === filters.status);
    }

    return filtered;
  }, [allCompanies, filters]);

  // Paginated data
  const paginatedCompanies = useMemo(() => {
    const startIndex = pagination.page * pagination.pageSize;
    const endIndex = startIndex + pagination.pageSize;
    return filteredCompanies.slice(startIndex, endIndex);
  }, [filteredCompanies, pagination.page, pagination.pageSize]);

  useEffect(() => {
    fetchCompanies();
  }, []);

  useEffect(() => {
    setPagination(prev => ({ ...prev, page: 0 }));
  }, [filters]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const resetFilters = () => {
    setFilters({ search: '', status: '' });
  };

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  const handleRowsPerPageChange = (event) => {
    setPagination({ page: 0, pageSize: parseInt(event.target.value, 10) });
  };

  const handleOpenDialog = (company) => {
    setSelectedCompany(company);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedCompany(null);
  };

  const handleDeleteCompany = async () => {
    try {
      await CompanyService.deleteCompany(selectedCompany._id);
      setSuccess('Company deleted successfully');
      setAllCompanies(prev => prev.filter(company => company._id !== selectedCompany._id));
      handleCloseDialog();
    } catch (err) {
      console.error('Error deleting company:', err);
      setError(err.response?.data?.message || err.message || 'Failed to delete company');
      handleCloseDialog();
    }
  };

  const handleOpenForm = () => {
    setSelectedCompany(null);
    setOpenForm(true);
  };

  const handleEditCompany = (company) => {
    setSelectedCompany(company);
    setOpenForm(true);
  };

  const handleCloseForm = (refresh = false) => {
    setOpenForm(false);
    setSelectedCompany(null);
    if (refresh) {
      fetchCompanies();
    }
  };

  const handleRefresh = () => {
    fetchCompanies();
  };

  // Table columns
  const columns = [
    {
      field: 'name',
      headerName: 'Company Name',
      flex: 2,
      renderCell: (params) => (
        <Link to={`/cp/companies/${params.row._id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', fontWeight: 700, color: theme.palette.primary.main }}>
            {params.value}
          </Box>
        </Link>
      )
    },
    {
      field: 'contactInfo',
      headerName: 'Contact Email',
      flex: 2,
      renderCell: (params) => (
        <Typography variant="body2">
          {params.value?.email || 'N/A'}
        </Typography>
      )
    },
    {
      field: 'contactPhone',
      headerName: 'Phone',
      flex: 1.5,
      renderCell: (params) => (
        <Typography variant="body2">
          {params.row.contactInfo?.phone || 'N/A'}
        </Typography>
      )
    },
    {
      field: 'status',
      headerName: 'Status',
      flex: 1,
      renderCell: (params) => (
        <Chip
          label={params.value}
          size="small"
          color={params.value === 'Active' ? 'success' : params.value === 'Pending' ? 'warning' : 'default'}
          sx={{ fontWeight: 700, color: "white" }}
        />
      )
    },
    {
      field: 'createdAt',
      headerName: 'Created',
      flex: 1.5,
      renderCell: (params) => (
        <Typography variant="body2">
          {new Date(params.value).toLocaleDateString()}
        </Typography>
      )
    },
    {
      field: 'actions',
      headerName: 'Actions',
      flex: 1,
      sortable: false,
      renderCell: (params) => (
        <Box>
          <Tooltip title="Edit Company">
            <IconButton
              onClick={() => handleEditCompany(params.row)}
              disabled={!hasRole('admin')}
              size="small"
              sx={{ color: theme.palette.primary.main }}
            >
              <EditIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete Company">
            <IconButton
              onClick={() => handleOpenDialog(params.row)}
              disabled={!hasRole('admin')}
              color="error"
              size="small"
            >
              <DeleteIcon />
            </IconButton>
          </Tooltip>
        </Box>
      )
    }
  ];

  const hasActiveFilters = filters.search || filters.status;

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
        <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 }, flexGrow: 1 }}>
          {/* Header */}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <BusinessIcon sx={{ fontSize: 32, mr: 2, color: 'primary.main' }} />
              <Typography
                variant="h5"
                sx={{
                  fontWeight: 700,
                  background: 'linear-gradient(90deg, #3a86ff, #ff006e)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent'
                }}
              >
                Company Management
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Tooltip title="Refresh Data">
                <IconButton
                  onClick={handleRefresh}
                  disabled={loading}
                  size="small"
                  sx={{ border: '1px solid', borderColor: 'secondary.main', color: 'secondary.main' }}
                >
                  <RefreshIcon />
                </IconButton>
              </Tooltip>

              <Button
                variant="contained"
                color="primary"
                startIcon={<AddIcon />}
                onClick={handleOpenForm}
                disabled={!hasRole('admin')}
                disableElevation
                size='small'
                sx={{ borderRadius: '50px', fontWeight: 600 }}
              >
                Add Company
              </Button>
            </Box>
          </Box>

          {/* Stats cards */}
          <Box sx={{ mb: 4 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{ p: 1 }}>
                  <CardContent>
                    <Typography variant="h4" sx={{ mb: 1, fontWeight: 700, color: 'primary.main' }}>
                      {allCompanies.length}
                    </Typography>
                    <Typography variant="body2" color="text.primary" sx={{ fontWeight: 700 }}>
                      Total Companies
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{ p: 1 }}>
                  <CardContent>
                    <Typography variant="h4" sx={{ mb: 1, fontWeight: 700, color: 'success.main' }}>
                      {allCompanies.filter(c => c.status === 'Active').length}
                    </Typography>
                    <Typography variant="body2" color="text.primary" sx={{ fontWeight: 700 }}>
                      Active
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{ p: 1 }}>
                  <CardContent>
                    <Typography variant="h4" sx={{ mb: 1, fontWeight: 700, color: 'warning.main' }}>
                      {allCompanies.filter(c => c.status === 'Pending').length}
                    </Typography>
                    <Typography variant="body2" color="text.primary" sx={{ fontWeight: 700 }}>
                      Pending
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{ p: 1 }}>
                  <CardContent>
                    <Typography variant="h4" sx={{ mb: 1, fontWeight: 700, color: 'error.main' }}>
                      {allCompanies.filter(c => c.status === 'Inactive').length}
                    </Typography>
                    <Typography variant="body2" color="text.primary" sx={{ fontWeight: 700 }}>
                      Inactive
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Box>

          {/* Success or error alerts */}
          {(error || success) && (
            <Alert
              severity={error ? "error" : "success"}
              sx={{ mb: 3, borderRadius: 2 }}
              onClose={() => error ? setError(null) : setSuccess(null)}
            >
              {error || success}
            </Alert>
          )}

          {/* Main content */}
          <Paper elevation={0} sx={{ p: 0, mb: 4, overflow: 'hidden', borderRadius: 2 }}>
            {/* Table header */}
            <Box
              sx={{
                bgcolor: theme.palette.mode === 'dark' ? 'rgba(58, 134, 255, 0.05)' : 'rgba(58, 134, 255, 0.05)',
                p: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottom: '1px solid',
                borderColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center' }}>
                  <BusinessIcon sx={{ mr: 1 }} />
                  Companies List
                  {loading && <CircularProgress size={16} sx={{ ml: 2 }} />}
                </Typography>
                {hasActiveFilters && (
                  <Chip
                    label={`${filteredCompanies.length} of ${allCompanies.length}`}
                    size="small"
                    color="primary"
                    sx={{ ml: 2 }}
                  />
                )}
              </Box>

              <Button
                startIcon={<FilterListIcon />}
                onClick={() => setShowFilters(!showFilters)}
                size="small"
                sx={{ borderRadius: '50px' }}
              >
                {showFilters ? 'Hide Filters' : 'Show Filters'}
              </Button>
            </Box>

            {/* Filters */}
            {showFilters && (
              <Box sx={{ p: 3, borderBottom: '1px solid', borderColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' }}>
                <Box display="flex" flexWrap="wrap" alignItems="center" gap={2}>
                  <TextField
                    name="search"
                    label="Search companies"
                    placeholder="Name, email, phone..."
                    variant="outlined"
                    size="small"
                    value={filters.search}
                    onChange={handleFilterChange}
                    sx={{ flexGrow: 1, minWidth: 250 }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon />
                        </InputAdornment>
                      ),
                    }}
                  />

                  {hasActiveFilters && (
                    <Button
                      variant="outlined"
                      onClick={resetFilters}
                      startIcon={<RefreshIcon />}
                      size="small"
                      sx={{ borderRadius: '30px' }}
                    >
                      Clear Filters
                    </Button>
                  )}
                </Box>
              </Box>
            )}

            {/* Table */}
            <Box sx={{ p: 0 }}>
              {loading ? (
                <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                  <CircularProgress color="primary" size={60} thickness={4} />
                </Box>
              ) : filteredCompanies.length === 0 ? (
                <Box display="flex" flexDirection="column" justifyContent="center" alignItems="center" minHeight="400px">
                  <BusinessIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    {hasActiveFilters ? 'No companies match your filters' : 'No companies found'}
                  </Typography>
                  {hasActiveFilters && (
                    <Button variant="outlined" onClick={resetFilters} sx={{ mt: 2 }}>
                      Clear Filters
                    </Button>
                  )}
                </Box>
              ) : (
                <DataTable
                  columns={columns}
                  rows={paginatedCompanies}
                  rowCount={filteredCompanies.length}
                  page={pagination.page}
                  pageSize={pagination.pageSize}
                  onPageChange={handlePageChange}
                  onPageSizeChange={handleRowsPerPageChange}
                  disableColumnMenu
                />
              )}
            </Box>
          </Paper>
        </Container>
      </Box>

      {/* Delete Confirmation Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog}>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <DeleteIcon color="error" />
          Delete Company
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete the company{' '}
            <Box component="span" sx={{ fontWeight: 600 }}>
              {selectedCompany ? selectedCompany.name : ''}
            </Box>?
            This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={handleCloseDialog} variant="outlined" sx={{ borderRadius: '50px' }}>
            Cancel
          </Button>
          <Button onClick={handleDeleteCompany} color="error" variant="contained" disableElevation startIcon={<DeleteIcon />} sx={{ borderRadius: '50px', fontWeight: 600 }}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Company Form Dialog */}
      <Dialog open={openForm} onClose={() => handleCloseForm()} maxWidth="md" fullWidth>
        <DialogTitle>
          {selectedCompany ? <EditIcon color="secondary" /> : <AddIcon color="secondary" />}
          {selectedCompany ? 'Edit Company' : 'Add New Company'}
        </DialogTitle>
        <DialogContent sx={{ p: 0 }}>
          <CompanyForm
            company={selectedCompany}
            onSubmitSuccess={() => handleCloseForm(true)}
            onCancel={() => handleCloseForm()}
          />
        </DialogContent>
      </Dialog>

      {/* Snackbar notifications */}
      <Snackbar open={!!error} autoHideDuration={6000} onClose={() => setError(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert onClose={() => setError(null)} severity="error" elevation={6} variant="filled">
          {error}
        </Alert>
      </Snackbar>

      <Snackbar open={!!success} autoHideDuration={6000} onClose={() => setSuccess(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert onClose={() => setSuccess(null)} severity="success" elevation={6} variant="filled">
          {success}
        </Alert>
      </Snackbar>
    </ThemeProvider>
  );
};

export default CompanyList;
