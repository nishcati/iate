// src/Pages/assistive/Devices/DeviceList.jsx
import React, { useState, useEffect, useContext } from 'react';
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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Snackbar,
  Alert,
  Chip,
  Container,
  CssBaseline,
  Fade,
  Grow,
  Zoom,
  Card,
  CardContent,
  Avatar,
  Switch,
  Grid
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Refresh as RefreshIcon,
  Visibility as ViewIcon,
  FolderSpecial as ProjectIcon,
  FilterList as FilterListIcon,
  LightMode as LightModeIcon,
  DarkMode as DarkModeIcon,
  Translate as TranslateIcon,
  DateRange as DateRangeIcon,
  AccountTree as TreeIcon,
  Build as BuildIcon,
  AccountTree as AccountTreeIcon
} from '@mui/icons-material';
import { Link, useNavigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { AuthContext } from '../../../contexts/AuthContext';
import DeviceService from '../../../services/device.service';
import DataTable from '../../../components/ui/DataTable';
import ProjectForm from '../../../components/forms/ProjectForm';

const DeviceList = () => {
  const { currentUser, hasRole } = useContext(AuthContext);
  const navigate = useNavigate();
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [openForm, setOpenForm] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);
  
  // Theme settings
  const [darkMode, setDarkMode] = useState(() => {
    const savedMode = localStorage.getItem('darkMode');
    return savedMode ? JSON.parse(savedMode) : false;
  });
  
  // Language settings
  const languages = ['EN', 'ES', 'FR', 'DE', 'ZH', 'JA', 'AR'];
  const [currentLang, setCurrentLang] = useState('EN');
  
  // Show/hide filters
  const [showFilters, setShowFilters] = useState(true);
  
  // Pagination state
  const [pagination, setPagination] = useState({
    page: 0,
    pageSize: 10,
    total: 0
  });
  
  // Filters state
  const [filters, setFilters] = useState({
    search: '',
    active: ''
  });

  // Theme creation based on dark/light mode
  const theme = createTheme({
    palette: {
      mode: darkMode ? 'dark' : 'light',
      primary: { main: '#3a86ff' },
      secondary: { main: '#ff006e' },
      background: { 
        default: darkMode ? '#121212' : '#ffffff', 
        paper: darkMode ? '#1e1e1e' : '#ffffff' 
      },
      text: { 
        primary: darkMode ? '#f1f1f1' : '#2b2d42', 
        secondary: darkMode ? '#b0b0b0' : '#8d99ae' 
      },
      success: {
        main: '#4caf50',
        light: '#81c784'
      },
      error: {
        main: '#f44336',
        light: '#e57373'
      },
      info: {
        main: '#2196f3',
        light: '#64b5f6'
      }
    },
    typography: {
      fontFamily: '"Inter", "Roboto", sans-serif',
      h1: { 
        fontSize: '2.5rem', 
        fontWeight: 600,
        letterSpacing: '-0.025em',
        marginBottom: '1.5rem'
      },
      h4: {
        fontWeight: 500
      },
      h5: { 
        fontSize: '1.25rem', 
        fontWeight: 600,
        letterSpacing: '-0.015em'
      },
      h6: {
        fontWeight: 600,
        fontSize: '1.1rem',
        letterSpacing: '-0.015em'
      },
      body1: { 
        fontSize: '1.125rem',
        lineHeight: 1.7
      },
      body2: { 
        fontSize: '0.95rem',
        lineHeight: 1.6 
      },
      button: {
        textTransform: 'none',
        fontWeight: 500
      }
    },
    shape: {
      borderRadius: 8
    },
    components: {
      MuiAppBar: {
        defaultProps: {
          elevation: 0
        },
        styleOverrides: {
          root: {
            borderBottom: darkMode ? '1px solid #333' : '1px solid #eaeaea'
          }
        }
      },
      MuiCard: {
        defaultProps: {
          elevation: 0
        },
        styleOverrides: {
          root: {
            border: darkMode ? '1px solid #333' : '1px solid #eaeaea',
            transition: 'transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: darkMode 
                ? '0 12px 20px -10px rgba(0,0,0,0.3)' 
                : '0 12px 20px -10px rgba(0,0,0,0.1)'
            }
          }
        }
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 6,
            padding: '0.5rem 1.5rem'
          },
          contained: {
            boxShadow: 'none',
            '&:hover': {
              boxShadow: '0 6px 12px -6px rgba(58,134,255,0.3)'
            }
          }
        }
      },
      MuiPaper: {
        defaultProps: {
          elevation: 0
        },
        styleOverrides: {
          root: {
            border: darkMode ? '1px solid #333' : '1px solid #eaeaea',
          }
        }
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              borderRadius: 6
            }
          }
        }
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 6
          }
        }
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: 12,
            boxShadow: darkMode 
              ? '0 12px 40px rgba(0,0,0,0.5)' 
              : '0 12px 40px rgba(0,0,0,0.1)'
          }
        }
      },
      MuiDialogTitle: {
        styleOverrides: {
          root: {
            padding: '20px 24px',
            fontSize: '1.25rem',
            fontWeight: 600
          }
        }
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 6,
            fontWeight: 500
          }
        }
      }
    }
  });
  
  // Toggle dark mode function
  const toggleDarkMode = () => {
    const newValue = !darkMode;
    setDarkMode(newValue);
    localStorage.setItem('darkMode', JSON.stringify(newValue));
    
    // Apply dark mode class to body if you have CSS for it
    if (newValue) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  };

  // Fetch devices data
  const fetchDevices = async () => {
    try {
      setLoading(true);
      const params = {
        page: pagination.page + 1, // API uses 1-based indexing
        limit: pagination.pageSize,
        search: filters.search || undefined,
        active: filters.active === 'true' ? true : 
               filters.active === 'false' ? false : undefined
      };
      
      const response = await DeviceService.getDevices(params);
      setDevices(response.data);
      console.log('Fetched devices:', response.data);
      
      setPagination(prev => ({
        ...prev,
        total: response.total
      }));
      setLoading(false);
      
      // Trigger animations after data loads
      setAnimateIn(true);
    } catch (err) {
      setError(err.message || 'Failed to fetch devices');
      setLoading(false);
    }
  };

  // Initial data load
  useEffect(() => {
    fetchDevices();
  }, [pagination.page, pagination.pageSize]);

  // Handle search and filter changes
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Apply filters
  const applyFilters = () => {
    setPagination(prev => ({
      ...prev,
      page: 0 // Reset to first page when filtering
    }));
    fetchDevices();
  };

  // Reset filters
  const resetFilters = () => {
    setFilters({
      search: '',
      active: ''
    });
    setPagination(prev => ({
      ...prev,
      page: 0
    }));
    fetchDevices();
  };

  // Handle page change
  const handlePageChange = (newPage) => {
    setPagination(prev => ({
      ...prev,
      page: newPage
    }));
  };

  // Handle rows per page change
  const handleRowsPerPageChange = (event) => {
    setPagination({
      page: 0,
      pageSize: parseInt(event.target.value, 10),
      total: pagination.total
    });
  };

  // Open delete confirmation dialog
  const handleOpenDialog = (device) => {
    setSelectedDevice(device);
    setOpenDialog(true);
  };

  // Close delete confirmation dialog
  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedDevice(null);
  };

  // Delete device
  const handleDeleteDevice = async () => {
    try {
      await DeviceService.deleteDevice(selectedDevice._id);
      setSuccess('Device deleted successfully');
      fetchDevices();
      handleCloseDialog();
    } catch (err) {
      setError(err.message || 'Failed to delete device');
      handleCloseDialog();
    }
  };

  // Open device form for adding new device
  const handleOpenForm = () => {
    setSelectedDevice(null);
    setOpenForm(true);
  };

  // Open device form for editing device
  const handleEditDevice = (device) => {
    setSelectedDevice(device);
    setOpenForm(true);
  };

  // Close device form
  const handleCloseForm = (refresh = false) => {
    setOpenForm(false);
    setSelectedDevice(null);
    if (refresh) {
      fetchDevices();
    }
  };

  // Navigate to device details
  const handleViewDevice = (id) => {
    navigate(`/devices/${id}`);
  };

  // Close snackbar
  const handleCloseSnackbar = () => {
    setSuccess(null);
    setError(null);
  };

  // Get device type counts
  const getDeviceTypeCounts = () => {
    const counts = {};
    devices.forEach(device => {
      counts[device.deviceType] = (counts[device.deviceType] || 0) + 1;
    });
    console.log('Device type counts:', counts);
    
    return counts;
  };

  // Get device status counts
  const getStatusCounts = () => {
    return {
      active: devices.filter(p => p.active).length,
      inactive: devices.filter(p => !p.active).length
    };
  };

  // Define table columns
  const columns = [
    {
      field: 'name',
      headerName: 'Device Name',
      flex: 2,
      renderCell: (params) => {
        const canViewDetails = hasRole('admin') || hasRole('institution') || hasRole('company_admin');

        if (canViewDetails) {
          return (
            <Link to={`/cp/devices/${params.row._id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
              <Box sx={{
                display: 'flex',
                alignItems: 'center',
                fontWeight: 800,
                color: theme.palette.primary.main,
                cursor: 'pointer'
              }}>
                <ProjectIcon sx={{ mr: 1, fontSize: 20 }} />
                {params.value}
              </Box>
            </Link>
          );
        }

        return (
          <Box sx={{
            display: 'flex',
            alignItems: 'center',
            fontWeight: 800,
            color: theme.palette.text.primary
          }}>
            <ProjectIcon sx={{ mr: 1, fontSize: 20 }} />
            {params.value}
          </Box>
        );
      }
    },
    { 
      field: 'type', 
      headerName: 'Device Type', 
      flex: 1.5,
      renderCell: (params) => (
        <Chip 
          label={params.value} 
          size="small" 
          color="primary" 
          variant="contained"
          icon={<BuildIcon />}
          sx={{ fontWeight: 700 }}
        />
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
          color={params.value ? 'success' : 'error'}
          variant="outlined"
          icon={<AccountTreeIcon />}
          sx={{ fontWeight: 800 }}
        />
      )
    },
    {
      field: 'inputs',
      headerName: 'Inputs',
      flex: 1,
      renderCell: (params) => (
        <Box sx={{ 
          display: 'flex', 
          alignItems: 'center',
          color: theme.palette.info.main,
          fontWeight: 800
        }}>
          {params.value ? params.value.length : 0}
        </Box>
      )
    },
    {
      field: 'outputs',
      headerName: 'Outputs',
      flex: 1,
      renderCell: (params) => (
        <Box sx={{ 
          display: 'flex', 
          alignItems: 'center',
          color: theme.palette.secondary.main,
          fontWeight: 800
        }}>
          {params.value ? params.value.length : 0}
        </Box>
      )
    },
    {
      field: 'createdAt',
      headerName: 'Created',
      flex: 1.5,
      renderCell: (params) => (
        <Box sx={{ 
          display: 'flex', 
          alignItems: 'center'
        }}>
          <DateRangeIcon sx={{ mr: 1, fontSize: 18, color: 'black' }} />
          <Typography variant="body2" color="black">
            {new Date(params.value).toLocaleDateString()}
          </Typography>
        </Box>
      )
    },
    {
      field: 'actions',
      headerName: 'Actions',
      flex: 1.5,
      sortable: false,
      renderCell: (params) => {
        const canEdit = hasRole('admin') || hasRole('institution') || hasRole('company_admin');
        const canDelete = hasRole('admin');

        return (
          <Box>
            {canEdit && (
              <Tooltip title="Edit Device">
                <IconButton
                  onClick={() => handleEditDevice(params.row)}
                  size="small"
                  sx={{ color: theme.palette.secondary.main }}
                >
                  <EditIcon />
                </IconButton>
              </Tooltip>
            )}
            {canDelete && (
              <Tooltip title="Delete Device">
                <IconButton
                  onClick={() => handleOpenDialog(params.row)}
                  color="error"
                  size="small"
                >
                  <DeleteIcon />
                </IconButton>
              </Tooltip>
            )}
          </Box>
        );
      }
    }
  ];

  const deviceCounts = getDeviceTypeCounts();
  const statusCounts = getStatusCounts();

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ 
        minHeight: '100vh', 
        display: 'flex', 
        flexDirection: 'column',
        bgcolor: 'background.default'
      }}>
        <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 }, flexGrow: 1 }}>
          {/* Header with title and controls */}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 4 }}>
            {/* <Fade in={animateIn} timeout={800}> */}
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <TreeIcon sx={{ 
                  fontSize: 32, 
                  mr: 2, 
                  color: 'primary.main' 
                }} />
                <Typography 
                  variant="h4" 
                  sx={{ 
                    fontWeight: 700, 
                    background: 'linear-gradient(90deg, #3a86ff, #ff006e)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent'
                  }}
                >
                  Devices Management
                </Typography>
              </Box>
            {/* </Fade> */}
            
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
             
              
              {/* Create device button */}
              {/* <Zoom in={animateIn} timeout={1000}> */}
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<AddIcon />}
                  onClick={handleOpenForm}
                  disabled={!hasRole('admin')}
                  disableElevation
                  sx={{ 
                    borderRadius: '50px',
                    fontWeight: 600
                  }}
                >
                  Create Device
                </Button>
              {/* </Zoom> */}
            </Box>
          </Box>
          
          {/* Stats cards */}
          {/* <Grow in={animateIn} timeout={1000}> */}
            <Box sx={{ mb: 1 }}>
              <Grid container spacing={1}>
                <Grid item xs={12} sm={6} md={3}>
                  <Card sx={{ p: 1 }}>
                    <CardContent>
                      <Typography variant="h4" sx={{  fontWeight: 700, color: 'primary.main' }}>
                        {pagination.total}
                      </Typography>
                      <Typography variant="body2" color="black">
                        Total Devices
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                
                <Grid item xs={12} sm={6} md={3}>
                  <Card sx={{ p: 1 }}>
                    <CardContent>
                      <Typography variant="h4" sx={{  fontWeight: 700, color: 'success.main' }}>
                        {statusCounts.active}
                      </Typography>
                      <Typography variant="body2" color="black">
                        Active Devices
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                
                <Grid item xs={12} sm={6} md={3}>
                  <Card sx={{ p: 1 }}>
                    <CardContent>
                      <Typography variant="h4" sx={{  fontWeight: 700, color: 'error.main' }}>
                        {statusCounts.inactive}
                      </Typography>
                      <Typography variant="body2" color="black">
                        Inactive Devices
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                
                <Grid item xs={12} sm={6} md={3}>
                  <Card sx={{ p: 1 }}>
                    <CardContent>
                      <Typography variant="h4" sx={{  fontWeight: 700, color: 'info.main' }}>
                        {Object.keys(deviceCounts).length}
                      </Typography>
                      <Typography variant="body2" color="black">
                        Device Types
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </Box>
          {/* </Grow> */}
          
          {/* Success or error alerts */}
          {(error || success) && (
       
              <Alert 
                severity={error ? "error" : "success"} 
                sx={{ 
                  mb: 3,
                  borderRadius: 2,
                  boxShadow: theme.palette.mode === 'dark' ? '0 4px 12px rgba(0,0,0,0.3)' : '0 4px 12px rgba(0,0,0,0.1)'
                }}
                onClose={() => error ? setError(null) : setSuccess(null)}
              >
                {error || success}
              </Alert>
          )}
          
          {/* Main content */}
          {/* <Zoom in={animateIn} timeout={1200}> */}
            <Paper 
              elevation={0} 
              sx={{ 
                p: 0, 
                mb: 4,
                overflow: 'hidden',
                borderRadius: 2,
                boxShadow: theme.palette.mode === 'dark' ? '0 4px 20px rgba(0,0,0,0.5)' : '0 4px 20px rgba(0,0,0,0.05)'
              }}
            >
              {/* Table header with filter controls */}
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
                <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center' }}>
                  <ProjectIcon sx={{ mr: 1 }} />
                  Devices List
                </Typography>
                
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
              {/* <Fade in={showFilters}> */}
                <Box sx={{ 
                  p: 3, 
                  borderBottom: '1px solid', 
                  borderColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)'
                }}>
                  <Box display="flex" flexWrap="wrap" alignItems="center" gap={2}>
                    <TextField
                      name="search"
                      label="Search by name or device type"
                      placeholder="Enter keywords..."
                      variant="outlined"
                      size="small"
                      value={filters.search}
                      onChange={handleFilterChange}
                      sx={{ flexGrow: 1, minWidth: 200 }}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <SearchIcon />
                          </InputAdornment>
                        ),
                      }}
                    />
                    
                    <FormControl size="small" sx={{ minWidth: 120 }}>
                      <InputLabel id="status-filter-label">Status</InputLabel>
                      <Select
                        labelId="status-filter-label"
                        name="active"
                        value={filters.active}
                        onChange={handleFilterChange}
                        label="Status"
                      >
                        <MenuItem value="">All Status</MenuItem>
                        <MenuItem value="true">Active</MenuItem>
                        <MenuItem value="false">Inactive</MenuItem>
                      </Select>
                    </FormControl>
                    
                    <Button 
                      variant="contained" 
                      onClick={applyFilters}
                      startIcon={<SearchIcon />}
                      size="small"
                      disableElevation
                      sx={{ borderRadius: '50px' }}
                    >
                      Apply
                    </Button>
                    
                    <Button 
                      variant="outlined" 
                      onClick={resetFilters}
                      startIcon={<RefreshIcon />}
                      size="small"
                      sx={{ borderRadius: '50px' }}
                    >
                      Reset
                    </Button>
                  </Box>
                </Box>
              {/* </Fade> */}
              
              {/* Devices Table */}
              <Box sx={{ p: 0 }}>
                {loading ? (
                  <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                    <CircularProgress color="primary" size={60} thickness={4} />
                  </Box>
                ) : (
                  <DataTable
                    columns={columns}
                    rows={devices}
                    rowCount={pagination.total}
                    page={pagination.page}
                    pageSize={pagination.pageSize}
                    onPageChange={handlePageChange}
                    onPageSizeChange={handleRowsPerPageChange}
                    disableColumnMenu
                    sx={{
                      '& .MuiDataGrid-columnHeaders': {
                        backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)',
                        borderColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'
                      },
                      '& .MuiDataGrid-cell': {
                        py: 1.5
                      }
                    }}
                  />
                )}
              </Box>
            </Paper>
          {/* </Zoom> */}
          
          {/* Device Types Summary */}
          {/* <Fade in={animateIn} timeout={1400}> */}
            {/* <Box sx={{ mb: 4 }}>
              <Typography variant="h6" gutterBottom sx={{ 
                mb: 2, 
                display: 'flex', 
                alignItems: 'center' 
              }}>
                <BuildIcon sx={{ mr: 1 }} />
                Device Types Summary
              </Typography>
              
              <Grid container spacing={2}>
                {Object.entries(deviceCounts).map(([type, count]) => (
                  <Grid item xs={6} sm={4} md={3} key={type}>
                    <Card sx={{ p: 1 }}>
                      <CardContent>
                        <Chip 
                          label="Device Type"
                          color="primary" 
                          variant="outlined" 
                          size="small" 
                          icon={<BuildIcon />}
                          sx={{ mb: 1 }}
                        />
                        <Typography variant="h6" sx={{ fontWeight: 600 }}>
                          {count} {count === 1 ? 'Device' : 'Devices'}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Box> */}
          {/* </Fade> */}
        </Container>
        
        {/* Minimal Footer */}
        <Box 
          component="footer" 
          sx={{ 
            py: 3, 
            textAlign: 'center',
            borderTop: '1px solid',
            borderColor: darkMode ? '#333' : '#eaeaea',
            mt: 'auto'
          }}
        >
          <Container maxWidth="lg">
            <Typography variant="body2" color="black">
              © 2025 IATE. All rights reserved.
            </Typography>
          </Container>
        </Box>
      </Box>
      
      {/* Delete Confirmation Dialog */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        PaperProps={{
          sx: {
            borderRadius: 3,
            boxShadow: theme.palette.mode === 'dark' ? '0 8px 32px rgba(0,0,0,0.5)' : '0 8px 32px rgba(0,0,0,0.1)'
          }
        }}
      >
        <DialogTitle sx={{ 
          background: 'linear-gradient(90deg, rgba(244, 67, 54, 0.05), rgba(244, 67, 54, 0.1))',
          display: 'flex', 
          alignItems: 'center',
          gap: 1
        }}>
          <DeleteIcon color="error" />
          Delete Device
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          <DialogContentText>
            Are you sure you want to delete the device{' '}
            <Box component="span" sx={{ fontWeight: 600 }}>
              {selectedDevice ? `${selectedDevice.name}` : ''}
            </Box>?
            This action cannot be undone. Any patients assigned to this device will be affected.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button 
            onClick={handleCloseDialog} 
            variant="outlined"
            sx={{ borderRadius: '50px' }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleDeleteDevice} 
            color="error"
            variant="contained"
            disableElevation
            startIcon={<DeleteIcon />}
            sx={{ borderRadius: '50px', fontWeight: 600 }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
      
 {/* Device Form Dialog - UNCOMMENTED AND FIXED */}
<Dialog
  open={openForm}
  onClose={() => handleCloseForm()}
  maxWidth="md"
  fullWidth
  PaperProps={{
    sx: {
      borderRadius: 3,
      boxShadow: theme.palette.mode === 'dark' ? '0 8px 32px rgba(0,0,0,0.5)' : '0 8px 32px rgba(0,0,0,0.1)'
    }
  }}
>
  <DialogTitle sx={{ 
    background: theme.palette.mode === 'dark' ? 'rgba(58, 134, 255, 0.05)' : 'rgba(58, 134, 255, 0.05)',
    display: 'flex', 
    alignItems: 'center',
    gap: 1
  }}>
    {selectedDevice ? <EditIcon color="primary" /> : <AddIcon color="primary" />}
    {selectedDevice ? 'Edit Device' : 'Create New Device'}
  </DialogTitle>
  <DialogContent sx={{ p: 3 }}>
    <ProjectForm
      device={selectedDevice}
      onSubmitSuccess={() => handleCloseForm(true)}
      onCancel={() => handleCloseForm()}
    />
  </DialogContent>
</Dialog>
      
      {/* Snackbar notifications */}
      <Snackbar 
        open={!!error} 
        autoHideDuration={6000} 
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity="error" 
          elevation={6} 
          variant="filled"
          sx={{ borderRadius: 2 }}
        >
          {error}
        </Alert>
      </Snackbar>
      
      <Snackbar 
        open={!!success} 
        autoHideDuration={6000} 
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity="success" 
          elevation={6} 
          variant="filled"
          sx={{ borderRadius: 2 }}
        >
          {success}
        </Alert>
      </Snackbar>
    </ThemeProvider>
  );
};

export default DeviceList;