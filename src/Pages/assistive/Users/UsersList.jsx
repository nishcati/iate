// src/Pages/assistive/Users/UsersList.jsx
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
  MenuItem,
  Select,
  FormControl,
  InputLabel,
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
  PersonAdd as PersonAddIcon,
  People as PeopleIcon,
  FilterList as FilterListIcon,
  LightMode as LightModeIcon,
  DarkMode as DarkModeIcon,
  Translate as TranslateIcon
} from '@mui/icons-material';
import { Link, useNavigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { AuthContext } from '../../../contexts/AuthContext';
import UserService from '../../../services/user.service';
import DataTable from '../../../components/ui/DataTable';
import UserForm from '../../../components/forms/UserForm';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import AlternateEmailIcon from '@mui/icons-material/AlternateEmail';
const UsersList = () => {
  const { currentUser, hasRole } = useContext(AuthContext);
  const navigate = useNavigate();
  const [allUsers, setAllUsers] = useState([]); // Store all fetched users
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [openForm, setOpenForm] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);
  
  // Theme settings
  const [darkMode, setDarkMode] = useState(() => {
    const savedMode = localStorage.getItem('darkMode');
    return savedMode === 'true';
  });
  
  // Language settings
  const languages = ['EN', 'ES', 'FR', 'DE', 'ZH', 'JA', 'AR'];
  const [currentLang, setCurrentLang] = useState('EN');
  const getChipColor = (role) => {
    switch (role) {
      case 'admin':
        return 'secondary';
      case 'company_admin':
        return 'primary';
      case 'company_staff':
        return 'info';
      case 'institution':
        return 'info';
      case 'clinician':
        return 'success';
      case 'clinic':
        return 'warning';
      case 'staff':
        return 'success';
      case 'user':
        return 'warning';
      default:
        return 'default';
    }
  };
  
  // Pagination state (frontend pagination)
  const [pagination, setPagination] = useState({
    page: 0,
    pageSize: 10
  });
  
  // Filters state
  const [filters, setFilters] = useState({
    search: '',
    role: '',
    active: ''
  });
  
  // Show/hide filters
  const [showFilters, setShowFilters] = useState(true);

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
    localStorage.setItem('darkMode', newValue.toString());
    
    // Apply dark mode class to body if you have CSS for it
    if (newValue) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  };

  // Fetch all users data (without server-side filtering)
  const fetchUsers = async () => {
    try {
      setLoading(true);
      
      // Fetch all users without filters (you may want to set a high limit)
      const response = await UserService.getUsers({ 
        page: 1, 
        limit: 1000 // Adjust based on your expected user count
      });
      
      // Process response data - handle different API response structures
      let userData = [];
      if (response && response.data) {
        if (Array.isArray(response.data)) {
          userData = response.data;
        } else if (response.data.data && Array.isArray(response.data.data)) {
          userData = response.data.data;
        } else if (response.data.success && Array.isArray(response.data.data)) {
          userData = response.data.data;
        }
      }
      
      console.log('Fetched all users:', userData.length); // Debug log
      
      setAllUsers(userData);
      
      // Trigger animations after data loads
      setAnimateIn(true);
    } catch (err) {
      console.error('Error fetching users:', err);
      setError(err.response?.data?.message || err.message || 'Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  // Client-side filtering and searching
  const filteredUsers = useMemo(() => {
    // Filter out admin users AND current user (don't show yourself)
    let filtered = allUsers.filter(user =>
      user.role !== 'admin' && user._id !== currentUser?._id
    );

    // Apply search filter
    if (filters.search && filters.search.trim()) {
      const searchTerm = filters.search.toLowerCase().trim();
      filtered = filtered.filter(user => {
        return (
          user.name?.toLowerCase().includes(searchTerm) ||
          user.email?.toLowerCase().includes(searchTerm) ||
          user.role?.toLowerCase().includes(searchTerm) ||
          (user.institution?.name && user.institution.name.toLowerCase().includes(searchTerm))
        );
      });
    }

    // Apply role filter
    if (filters.role) {
      filtered = filtered.filter(user => user.role === filters.role);
    }

    // Apply status filter
    if (filters.active !== '') {
      const isActive = filters.active === 'true';
      filtered = filtered.filter(user => {
        // Assuming users have an 'active' or 'isActive' field
        // Adjust this based on your user object structure
        return user.active === isActive || user.isActive === isActive;
      });
    }

    return filtered;
  }, [allUsers, filters, currentUser]);

  // Get paginated data from filtered results
  const paginatedUsers = useMemo(() => {
    const startIndex = pagination.page * pagination.pageSize;
    const endIndex = startIndex + pagination.pageSize;
    return filteredUsers.slice(startIndex, endIndex);
  }, [filteredUsers, pagination.page, pagination.pageSize]);

  // Initial data load
  // Check user permissions - only admins can access users list
  useEffect(() => {
    if (currentUser) {
      const allowedRoles = ['admin', 'institution', 'company_admin'];
      if (!allowedRoles.includes(currentUser.role)) {
        navigate('/cp/dashboard', { replace: true });
      }
    }
  }, [currentUser, navigate]);

  useEffect(() => {
    fetchUsers();
  }, []);

  // Reset pagination when filters change
  useEffect(() => {
    setPagination(prev => ({
      ...prev,
      page: 0
    }));
  }, [filters]);

  // Handle filter changes
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Reset filters
  const resetFilters = () => {
    setFilters({
      search: '',
      role: '',
      active: ''
    });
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
      pageSize: parseInt(event.target.value, 10)
    });
  };

  // Open delete confirmation dialog
  const handleOpenDialog = (user) => {
    setSelectedUser(user);
    setOpenDialog(true);
  };

  // Close delete confirmation dialog
  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedUser(null);
  };

  // Delete user
  const handleDeleteUser = async () => {
    try {
      await UserService.deleteUser(selectedUser._id);
      setSuccess('User deleted successfully');
      // Remove user from local state
      setAllUsers(prev => prev.filter(user => user._id !== selectedUser._id));
      handleCloseDialog();
    } catch (err) {
      console.error('Error deleting user:', err);
      setError(err.response?.data?.message || err.message || 'Failed to delete user');
      handleCloseDialog();
    }
  };

  // Open user form for adding new user
  const handleOpenForm = () => {
    setSelectedUser(null);
    setOpenForm(true);
  };

  // Open user form for editing user
  const handleEditUser = (user) => {
    setSelectedUser(user);
    setOpenForm(true);
  };

  // Close user form
  const handleCloseForm = (refresh = false) => {
    setOpenForm(false);
    setSelectedUser(null);
    if (refresh) {
      fetchUsers(); // Refetch to get updated data
    }
  };

  // Close snackbar
  const handleCloseSnackbar = () => {
    setSuccess(null);
    setError(null);
  };

  // Manual refresh function
  const handleRefresh = () => {
    fetchUsers();
  };

  // Define table columns
  const columns = [
    { 
      field: 'name', 
      headerName: 'Name', 
      flex: 2,
      renderCell: (params) => (
        <Link to={`/cp/users/${params.row._id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
          <Box sx={{
            display: 'flex',
            alignItems: 'center',
            fontWeight: 700,
            color: theme.palette.primary.main
          }}>
            {params.value}
          </Box>
        </Link>
      )
    },
    { field: 'email', headerName: 'Email', flex: 2 },
    {
      field: 'role',
      headerName: 'Role',
      flex: 1.5,
      renderCell: (params) => {
        const roleLabels = {
          'company_admin': 'Company Admin',
          'company_staff': 'Company Staff',
          'institution': 'Institution',
          'clinician': 'Clinician',
          'clinic': 'Clinic',
          'staff': 'Staff',
          'user': 'User'
        };
        return (
          <Chip
            label={roleLabels[params.value] || params.value}
            size="small"
            color={getChipColor(params.value)}
            sx={{
              textTransform: 'capitalize',
              fontWeight: 700,
              color: "white",
            }}
          />
        );
      }
    },
    {
      field: 'company',
      headerName: 'Company',
      flex: 1.5,
      renderCell: (params) => (
        <Typography variant="body2">
          {params.row.company?.name || 'N/A'}
        </Typography>
      )
    },
    {
      field: 'institution',
      headerName: 'Institution',
      flex: 1.5,
      renderCell: (params) => (
        <Typography variant="body2">
          {params.value && params.value.name ? params.value.name : 'N/A'}
        </Typography>
      )
    },
    {
      field: 'createdAt',
      headerName: 'Created',
      flex: 1.5,
      renderCell: (params) => (
        <Typography variant="body2" color="black">
          <CalendarMonthIcon size='small'/>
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
          <Tooltip title="Edit User">
            <IconButton
              onClick={() => handleEditUser(params.row)}
              disabled={!(currentUser?.role === 'admin' || currentUser?.role === 'company_admin' || currentUser?.role === 'institution')}
              size="small"
              sx={{ color: theme.palette.primary.main }}
            >
              <EditIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete User">
            <IconButton
              onClick={() => handleOpenDialog(params.row)}
              disabled={!(currentUser?.role === 'admin' || currentUser?.role === 'company_admin' || currentUser?.role === 'institution') || params.row._id === currentUser?._id}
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

  // Get role counts for statistics (from all users, not filtered)
  const getRoleCounts = () => {
    const counts = {
      admin: 0,
      company_admin: 0,
      company_staff: 0,
      institution: 0,
      clinician: 0,
      clinic: 0,
      staff: 0,
      user: 0
    };

    allUsers.forEach(user => {
      if (user.role in counts) {
        counts[user.role]++;
      }
    });

    return counts;
  };

  const roleCounts = getRoleCounts();

  // Check if filters are active
  const hasActiveFilters = filters.search || filters.role || filters.active;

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
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <PeopleIcon sx={{ 
                fontSize: 32, 
                mr: 2, 
                color: 'primary.main' 
              }} />
              <Typography 
                variant="h5" 
                sx={{ 
                  fontWeight: 700, 
                  background: 'linear-gradient(90deg, #3a86ff, #ff006e)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent'
                }}
              >
                Users Management
              </Typography>
            </Box>
           
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              {/* Refresh button */}
              <Tooltip title="Refresh Data">
                <IconButton 
                  onClick={handleRefresh}
                  disabled={loading}
                  size="small"
                  sx={{ 
                    border: '1px solid',
                    borderColor: 'secondary.main',
                    color: 'secondary.main'
                  }}
                >
                  <RefreshIcon />
                </IconButton>
              </Tooltip>
              
              {/* Add user button - Enabled for admin, company_admin, and institution */}
              <Button
                variant="contained"
                color="primary"
                startIcon={<PersonAddIcon />}
                onClick={handleOpenForm}
                disabled={!(currentUser?.role === 'admin' || currentUser?.role === 'company_admin' || currentUser?.role === 'institution')}
                disableElevation
                size='small'
                sx={{
                  borderRadius: '50px',
                  fontWeight: 600
                }}
              >
                Add User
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
                      {allUsers.filter(u => u.role !== 'admin').length}
                    </Typography>
                    <Typography variant="body2" color="text.primary" sx={{fontWeight: 700}}>
                      Total Users
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{ p: 1 }}>
                  <CardContent>
                    <Typography variant="h4" sx={{ mb: 1, fontWeight: 700, color: 'info.main' }}>
                      {roleCounts.company_admin + roleCounts.company_staff}
                    </Typography>
                    <Typography variant="body2" color="text.primary" sx={{fontWeight: 700}}>
                      Company Users
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{ p: 1 }}>
                  <CardContent>
                    <Typography variant="h4" sx={{ mb: 1, fontWeight: 700, color: 'secondary.main' }}>
                      {roleCounts.institution + roleCounts.clinician}
                    </Typography>
                    <Typography variant="body2" color="text.primary" sx={{fontWeight: 700}}>
                      Institution Users
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{ p: 1 }}>
                  <CardContent>
                    <Typography variant="h4" sx={{ mb: 1, fontWeight: 700, color: 'success.main' }}>
                      {roleCounts.clinic + roleCounts.staff}
                    </Typography>
                    <Typography variant="body2" color="text.primary" sx={{fontWeight: 700}}>
                      Clinic & Staff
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
          <Paper 
            elevation={0} 
            sx={{ 
              p: 0, 
              mb: 4,
              overflow: 'hidden',
              borderRadius: 2,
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
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center' }}>
                  <PeopleIcon sx={{ mr: 1 }} />
                  Users List
                  {loading && (
                    <CircularProgress size={16} sx={{ ml: 2 }} />
                  )}
                </Typography>
                {hasActiveFilters && (
                  <Chip 
                    label={`${filteredUsers.length} of ${allUsers.length}`}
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
              <Box sx={{ 
                p: 3, 
                borderBottom: '1px solid', 
                borderColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)'
              }}>
                <Box display="flex" flexWrap="wrap" alignItems="center" gap={2}>
                  <TextField
                    name="search"
                    label="Search users"
                    placeholder="Name, email, role, institution..."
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
                  
                  <FormControl size="small" sx={{ minWidth: 120 }}>
                    <InputLabel id="role-filter-label">Role</InputLabel>
                    <Select
                      labelId="role-filter-label"
                      name="role"
                      value={filters.role}
                      onChange={handleFilterChange}
                      label="Role"
                    >
                      <MenuItem value="">All Roles</MenuItem>
                      <MenuItem value="company_admin">Company Admin</MenuItem>
                      <MenuItem value="company_staff">Company Staff</MenuItem>
                      <MenuItem value="institution">Institution</MenuItem>
                      <MenuItem value="clinician">Clinician</MenuItem>
                      <MenuItem value="clinic">Clinic</MenuItem>
                      <MenuItem value="staff">Staff</MenuItem>
                      <MenuItem value="user">User</MenuItem>
                    </Select>
                  </FormControl>
                  
                  {/* <FormControl size="small" sx={{ minWidth: 120 }}>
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
                  </FormControl> */}
                  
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
            
            {/* Users Table */}
            <Box sx={{ p: 0 }}>
              {loading ? (
                <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                  <CircularProgress color="primary" size={60} thickness={4} />
                </Box>
              ) : filteredUsers.length === 0 ? (
                <Box display="flex" flexDirection="column" justifyContent="center" alignItems="center" minHeight="400px">
                  <PeopleIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    {hasActiveFilters ? 'No users match your filters' : 'No users found'}
                  </Typography>
                  {hasActiveFilters && (
                    <Button 
                      variant="outlined" 
                      onClick={resetFilters}
                      sx={{ mt: 2 }}
                    >
                      Clear Filters
                    </Button>
                  )}
                </Box>
              ) : (
                <DataTable
                  columns={columns}
                  rows={paginatedUsers}
                  rowCount={filteredUsers.length}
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
            <Typography variant="body2" color="text.secondary">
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
          Delete User
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          <DialogContentText>
            Are you sure you want to delete the user{' '}
            <Box component="span" sx={{ fontWeight: 600 }}>
              {selectedUser ? selectedUser.name : ''}
            </Box>?
            This action cannot be undone.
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
            onClick={handleDeleteUser} 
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
      
      {/* User Form Dialog */}
      <Dialog
        open={openForm}
        onClose={() => handleCloseForm()}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            boxShadow: theme.palette.mode === 'dark' ? '0 8px 32px rgba(0,0,0,0.5)' : '0 8px 32px rgba(0,0,0,0.1)',
            p:3
          }
        }}
      >
        <DialogTitle sx={{ 
          background: theme.palette.mode === 'dark' ? 'rgba(58, 134, 255, 0.05)' : 'rgba(58, 134, 255, 0.05)',
          display: 'flex', 
          alignItems: 'center',
          gap: 1
        }}>
          {selectedUser ? <EditIcon color="secondary" /> : <PersonAddIcon color="secondary" />}
          {selectedUser ? 'Edit User' : 'Add New User'}
        </DialogTitle>
        <DialogContent sx={{ p: 0 }}>
          <UserForm 
            user={selectedUser} 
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

export default UsersList;