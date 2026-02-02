import React, { useState, useEffect, useContext } from 'react';
import { 
  Box, 
  Typography, 
  Paper, 
  TextField, 
  Button, 
  Divider, 
  CircularProgress,
  Snackbar,
  Alert,
  Container,
  CssBaseline,
  Fade,
  Zoom,
  Chip,
  IconButton,
  Tooltip,
  InputAdornment,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Avatar,
  Switch,
  FormControlLabel
} from '@mui/material';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { 
  Add as AddIcon,
  Business as BusinessIcon,
  Search as SearchIcon,
  FilterList as FilterListIcon,
  MoreVert as MoreVertIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
  ArrowForward as ArrowForwardIcon,
  Sort as SortIcon,
  LocationOn as LocationOnIcon,
  People as PeopleIcon,
  School as SchoolIcon,
  ArrowUpward as ArrowUpwardIcon,
  ArrowDownward as ArrowDownwardIcon,
  GridView as GridViewIcon,
  ViewList as ViewListIcon,
  LightMode as LightModeIcon,
  DarkMode as DarkModeIcon
} from '@mui/icons-material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../../contexts/AuthContext';
import InstitutionService from '../../../services/institution.service';

const Institutions = () => {
  const { currentUser, hasRole } = useContext(AuthContext);
  const navigate = useNavigate();
  const [institutions, setInstitutions] = useState([]);
  const [filteredInstitutions, setFilteredInstitutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [animateIn, setAnimateIn] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterAnchorEl, setFilterAnchorEl] = useState(null);
  const [sortAnchorEl, setSortAnchorEl] = useState(null);
  const [selectedInstitution, setSelectedInstitution] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  
  // Table pagination state
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  
  // View mode (table is default)
  const [viewMode, setViewMode] = useState('table');
  
  // Action menu state
  const [actionMenuAnchorEl, setActionMenuAnchorEl] = useState(null);
  const [currentInstitutionId, setCurrentInstitutionId] = useState(null);

  // Filter states
  const [filters, setFilters] = useState({
    country: 'all',
    type: 'all',
    status: 'all'
  });
  
  // Sort state
  const [sortBy, setSortBy] = useState('name-asc');
  
  // Theme settings
  const [darkMode, setDarkMode] = useState(() => {
    const savedMode = localStorage.getItem('darkMode');
    return savedMode === 'true';
  });
  
  // Theme creation based on dark/light mode
  const theme = createTheme({
    palette: {
      mode: darkMode ? 'dark' : 'light',
      primary: { main: '#3a86ff' },
      secondary: { main: '#ff006e' },
      background: { 
        default: darkMode ? '#121212' : '#f5f8fc', 
        paper: darkMode ? '#1e1e1e' : '#ffffff' 
      },
      text: { 
        primary: darkMode ? '#f1f1f1' : '#2b2d42', 
        secondary: darkMode ? '#b0b0b0' : '#8d99ae' 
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
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            padding: '0.75rem 1.5rem',
            fontWeight: 600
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
            boxShadow: darkMode 
              ? '0 12px 24px rgba(0,0,0,0.2)' 
              : '0 12px 24px rgba(0,0,0,0.05)'
          }
        }
      },
      MuiTableCell: {
        styleOverrides: {
          root: {
            borderBottom: darkMode ? '1px solid #333' : '1px solid #eaeaea',
            padding: '16px'
          },
          head: {
            fontWeight: 600,
            background: darkMode ? 'rgba(0,0,0,0.2)' : 'rgba(0,0,0,0.02)'
          }
        }
      },
      MuiTableRow: {
        styleOverrides: {
          root: {
            '&:hover': {
              backgroundColor: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)'
            }
          }
        }
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              borderRadius: 8
            }
          }
        }
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 16,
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
  };

// useEffect for fetching data - updated to properly handle API response structure
useEffect(() => {
  const fetchInstitutions = async () => {
    try {
      setLoading(true);
      
      // Call the API service
      const response = await InstitutionService.getAllInstitutions();
      console.log('API Response:', response);
      
      // Check the structure of the response to extract the institutions data
      let institutionsData = [];
      
      if (response && response.data) {
        // The API returns data in a nested structure, likely within data.data
        if (response.data.data && Array.isArray(response.data.data)) {
          institutionsData = response.data.data;
        } 
        // If data is directly in response.data
        else if (Array.isArray(response.data)) {
          institutionsData = response.data;
        }
        // If the API returns success and count properties
        else if (response.data.success && response.data.data) {
          institutionsData = response.data.data;
        }
      }
      
      console.log('Processed institutions data:', institutionsData);
      
      // Transform the data to match your component expectations
      const processedInstitutions = institutionsData.map(institution => {
        // Use location object from backend
        let locationObj = {
          street: '',
          city: '',
          state: '',
          zipcode: '',
          country: 'India'
        };

        if (institution.location && typeof institution.location === 'object') {
          locationObj = {
            street: institution.location.street || '',
            city: institution.location.city || '',
            state: institution.location.state || '',
            zipcode: institution.location.zipcode || '',
            country: institution.location.country || 'India'
          };
        }

        // Debug logo field
        if (institution._id === '68510052b54106e595914d69') {
          console.log('=== AIIM INSTITUTION DEBUG ===');
          console.log('Raw institution data:', institution);
          console.log('logo field:', institution.logo);
          console.log('photo field:', institution.photo);
          console.log('Final logo value:', institution.logo || institution.photo || null);
        }

        // Return a properly structured institution object
        return {
          _id: institution._id,
          name: institution.name,
          description: institution.description || '',
          logo: institution.logo || institution.photo || null,
          address: institution.address || '',
          location: locationObj,
          type: institution.type || 'Research',
          status: institution.status || 'Active',
          email: institution.email || '',
          phone: institution.phone || '',
          website: institution.website || '',
          usersCount: institution.usersCount || 0,
          devicesCount: institution.devicesCount || 0,
          createdAt: institution.createdAt || institution.created_at || new Date()
        };
      });
      
      // Sort by creation date - newest first
      const sortedInstitutions = processedInstitutions.sort((a, b) => {
        const dateA = new Date(a.createdAt || 0);
        const dateB = new Date(b.createdAt || 0);
        return dateB - dateA; // Descending order (newest first)
      });

      setInstitutions(sortedInstitutions);
      setFilteredInstitutions(sortedInstitutions);
      setLoading(false);

      // Trigger animations after data loads
      setAnimateIn(true);
    } catch (err) {
      console.error('Error fetching institutions:', err);
      setError('Failed to fetch institutions. Please try again later.');
      setLoading(false);
    }
  };
  
  fetchInstitutions();
}, []);
  
  // Handle search
  useEffect(() => {
    if (institutions.length > 0) {
      let filtered = [...institutions];

      // Apply search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        filtered = filtered.filter(institution =>
          institution.name.toLowerCase().includes(query) ||
          (institution.location?.city && institution.location.city.toLowerCase().includes(query)) ||
          (institution.location?.country && institution.location.country.toLowerCase().includes(query))
        );
      }

      // Apply dropdown filters
      if (filters.country !== 'all') {
        filtered = filtered.filter(institution =>
          institution.location?.country === filters.country
        );
      }

      if (filters.type !== 'all') {
        filtered = filtered.filter(institution =>
          institution.type === filters.type
        );
      }

      if (filters.status !== 'all') {
        filtered = filtered.filter(institution =>
          institution.status === filters.status
        );
      }

      // Apply sorting
      switch (sortBy) {
        case 'name-asc':
          filtered.sort((a, b) => a.name.localeCompare(b.name));
          break;
        case 'name-desc':
          filtered.sort((a, b) => b.name.localeCompare(a.name));
          break;
        case 'city-asc':
          filtered.sort((a, b) => (a.location?.city || '').localeCompare(b.location?.city || ''));
          break;
        case 'users-desc':
          filtered.sort((a, b) => b.usersCount - a.usersCount);
          break;
        case 'devices-desc':
          filtered.sort((a, b) => b.devicesCount - a.devicesCount);
          break;
        default:
          break;
      }

      setFilteredInstitutions(filtered);
    }
  }, [searchQuery, institutions, filters, sortBy]);
  
  // Handle table pagination
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };
  
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };
  
  // Filter menu handlers
  const handleFilterClick = (event) => {
    setFilterAnchorEl(event.currentTarget);
  };
  
  const handleFilterClose = () => {
    setFilterAnchorEl(null);
  };
  
  const handleFilterChange = (filterKey, value) => {
    setFilters({ ...filters, [filterKey]: value });
    handleFilterClose();
  };
  
  // Sort menu handlers
  const handleSortClick = (event) => {
    setSortAnchorEl(event.currentTarget);
  };
  
  const handleSortClose = () => {
    setSortAnchorEl(null);
  };
  
  const handleSortChange = (value) => {
    setSortBy(value);
    handleSortClose();
  };
  
  // Column sort handler
  const handleColumnSort = (column) => {
    if (column === 'name') {
      setSortBy(sortBy === 'name-asc' ? 'name-desc' : 'name-asc');
    } else if (column === 'city') {
      setSortBy('city-asc');
    } else if (column === 'users') {
      setSortBy('users-desc');
    } else if (column === 'devices') {
      setSortBy('devices-desc');
    }
  };

  // Action menu handlers
  const handleActionMenuOpen = (event, institutionId) => {
    event.stopPropagation();
    setActionMenuAnchorEl(event.currentTarget);
    setCurrentInstitutionId(institutionId);
  };
  
  const handleActionMenuClose = () => {
    setActionMenuAnchorEl(null);
    setCurrentInstitutionId(null);
  };
  
  const handleViewDetails = () => {
    navigate(`/cp/institution/${currentInstitutionId}`);
    handleActionMenuClose();
  };
  
  const handleEditInstitution = () => {
    navigate(`/cp/institution/${currentInstitutionId}/edit`);
    handleActionMenuClose();
  };
  
  const handleDeleteClick = () => {
    const institution = institutions.find(inst => inst._id === currentInstitutionId);
    setSelectedInstitution(institution);
    setDeleteDialogOpen(true);
    handleActionMenuClose();
  };
  
  const handleDeleteConfirm = async () => {
    try {
      // Call the API to delete the organization
      await InstitutionService.deleteInstitution(selectedInstitution._id);

      // Update the institutions list
      setInstitutions(prevInstitutions =>
        prevInstitutions.filter(inst => inst._id !== selectedInstitution._id)
      );

      setSuccess(`Organization "${selectedInstitution.name}" has been deleted successfully.`);
      setDeleteDialogOpen(false);
    } catch (err) {
      console.error('Delete error:', err);
      setError(err.response?.data?.message || 'Failed to delete organization. Please try again.');
    }
  };
  
  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setSelectedInstitution(null);
  };
  
  // Handle creating a new institution
  const handleCreateInstitution = () => {
    navigate('/cp/institutions/create');
  };
  
  // Row click handler
  const handleRowClick = (institutionId) => {
    navigate(`/cp/institution/${institutionId}`);
  };
  
  // Toggle view mode
  const toggleViewMode = () => {
    setViewMode(viewMode === 'table' ? 'grid' : 'table');
  };
  
  // Close snackbar
  const handleCloseSnackbar = () => {
    setSuccess(null);
    setError(null);
  };
  
  if (loading) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Box 
          display="flex" 
          justifyContent="center" 
          alignItems="center" 
          minHeight="80vh"
          sx={{ bgcolor: 'background.default' }}
        >
          <CircularProgress color="primary" size={60} thickness={4} />
        </Box>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ 
        minHeight: '100vh', 
        display: 'flex', 
        flexDirection: 'column',
        bgcolor: 'background.default',
        py: 4
      }}>
        <Container maxWidth="xl">
          {/* Header with title */}
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between', 
            mb: 4
          }}>
            {/* <Fade in={animateIn} timeout={800}> */}
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <BusinessIcon sx={{ 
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
                  Organizations
                </Typography>
              </Box>
            {/* </Fade> */}
            
            <Box sx={{ display: 'flex', gap: 2 }}>
              
              
              {hasRole('admin') && (
                // <Fade in={animateIn} timeout={900}>
                  <Button
                    variant="contained"
                    color="primary"
                    disableElevation
                    startIcon={<AddIcon />}
                    onClick={handleCreateInstitution}
                    sx={{ borderRadius: '50px' }}
                  >
                    Add Organization
                  </Button>
                // </Fade>
              )}
            </Box>
          </Box>
          
          {/* Filter and search section */}
          {/* <Fade in={animateIn} timeout={1000}> */}
            <Paper
              sx={{
                p: 2,
                mb: 4,
                borderRadius: 2,
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 2
              }}
            >
              <TextField
                placeholder="Search organizations..."
                variant="outlined"
                fullWidth
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  )
                }}
                sx={{ maxWidth: { sm: '50%' } }}
              />
              
              <Box sx={{ 
                display: 'flex', 
                gap: 1, 
                width: { xs: '100%', sm: 'auto' },
                justifyContent: { xs: 'space-between', sm: 'flex-end' }
              }}>
                <Button
                  variant="outlined"
                  startIcon={<FilterListIcon />}
                  onClick={handleFilterClick}
                  sx={{ borderRadius: '50px' }}
                >
                  Filter
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<SortIcon />}
                  onClick={handleSortClick}
                  sx={{ borderRadius: '50px' }}
                >
                  Sort
                </Button>
              </Box>
              
              {/* Filter menu */}
              <Menu
                anchorEl={filterAnchorEl}
                open={Boolean(filterAnchorEl)}
                onClose={handleFilterClose}
              >
                <MenuItem disabled>
                  <Typography variant="subtitle2">Filter by Country</Typography>
                </MenuItem>
                <MenuItem 
                  onClick={() => handleFilterChange('country', 'all')}
                  selected={filters.country === 'all'}
                >
                  All Countries
                </MenuItem>
                <MenuItem 
                  onClick={() => handleFilterChange('country', 'India')}
                  selected={filters.country === 'India'}
                >
                  India
                </MenuItem>
                <Divider />
                <MenuItem disabled>
                  <Typography variant="subtitle2">Filter by Type</Typography>
                </MenuItem>
                <MenuItem 
                  onClick={() => handleFilterChange('type', 'all')}
                  selected={filters.type === 'all'}
                >
                  All Types
                </MenuItem>
                <MenuItem 
                  onClick={() => handleFilterChange('type', 'Research')}
                  selected={filters.type === 'Research'}
                >
                  Research
                </MenuItem>
                <MenuItem 
                  onClick={() => handleFilterChange('type', 'Healthcare')}
                  selected={filters.type === 'Healthcare'}
                >
                  Healthcare
                </MenuItem>
                <MenuItem 
                  onClick={() => handleFilterChange('type', 'NGO')}
                  selected={filters.type === 'NGO'}
                >
                  NGO
                </MenuItem>
                <Divider />
                <MenuItem disabled>
                  <Typography variant="subtitle2">Filter by Status</Typography>
                </MenuItem>
                <MenuItem 
                  onClick={() => handleFilterChange('status', 'all')}
                  selected={filters.status === 'all'}
                >
                  All Status
                </MenuItem>
                <MenuItem 
                  onClick={() => handleFilterChange('status', 'Active')}
                  selected={filters.status === 'Active'}
                >
                  Active
                </MenuItem>
                <MenuItem 
                  onClick={() => handleFilterChange('status', 'Inactive')}
                  selected={filters.status === 'Inactive'}
                >
                  Inactive
                </MenuItem>
              </Menu>
              
              {/* Sort menu */}
              <Menu
                anchorEl={sortAnchorEl}
                open={Boolean(sortAnchorEl)}
                onClose={handleSortClose}
              >
                <MenuItem 
                  onClick={() => handleSortChange('name-asc')}
                  selected={sortBy === 'name-asc'}
                >
                  Name (A-Z)
                </MenuItem>
                <MenuItem 
                  onClick={() => handleSortChange('name-desc')}
                  selected={sortBy === 'name-desc'}
                >
                  Name (Z-A)
                </MenuItem>
                <MenuItem 
                  onClick={() => handleSortChange('city-asc')}
                  selected={sortBy === 'city-asc'}
                >
                  City (A-Z)
                </MenuItem>
                <MenuItem 
                  onClick={() => handleSortChange('users-desc')}
                  selected={sortBy === 'users-desc'}
                >
                  Most Users
                </MenuItem>
                <MenuItem 
                  onClick={() => handleSortChange('devices-desc')}
                  selected={sortBy === 'devices-desc'}
                >
                  Most Devices
                </MenuItem>
              </Menu>
            </Paper>
          {/* </Fade> */}
          
          {/* Results summary */}
          {/* <Fade in={animateIn} timeout={1100}> */}
            <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Typography variant="body2" color="text.secondary">
                Showing {filteredInstitutions.length} {filteredInstitutions.length === 1 ? 'organization' : 'organizations'}
              </Typography>
              
              {/* Active filters */}
              <Box sx={{ display: 'flex', gap: 1 }}>
                {filters.country !== 'all' && (
                  <Chip 
                    label={`Country: ${filters.country}`} 
                    size="small" 
                    onDelete={() => handleFilterChange('country', 'all')} 
                  />
                )}
                {filters.type !== 'all' && (
                  <Chip 
                    label={`Type: ${filters.type}`} 
                    size="small" 
                    onDelete={() => handleFilterChange('type', 'all')} 
                  />
                )}
                {filters.status !== 'all' && (
                  <Chip 
                    label={`Status: ${filters.status}`} 
                    size="small" 
                    onDelete={() => handleFilterChange('status', 'all')} 
                  />
                )}
              </Box>
            </Box>
          {/* </Fade> */}
          
          {/* Institutions table */}
          {filteredInstitutions.length > 0 ? (
            // <Zoom in={animateIn} timeout={1200}>
              <Paper sx={{ width: '100%', mb: 4, borderRadius: 2, overflow: 'hidden' }}>
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell width="40%">
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              cursor: 'pointer'
                            }}
                            onClick={() => handleColumnSort('name')}
                          >
                            Organization
                            {sortBy === 'name-asc' && <ArrowUpwardIcon fontSize="small" sx={{ ml: 0.5 }} />}
                            {sortBy === 'name-desc' && <ArrowDownwardIcon fontSize="small" sx={{ ml: 0.5 }} />}
                          </Box>
                        </TableCell>
                        <TableCell width="20%">
                          <Box 
                            sx={{ 
                              display: 'flex', 
                              alignItems: 'center', 
                              cursor: 'pointer' 
                            }}
                            onClick={() => handleColumnSort('city')}
                          >
                            Location
                            {sortBy === 'city-asc' && <ArrowUpwardIcon fontSize="small" sx={{ ml: 0.5 }} />}
                          </Box>
                        </TableCell>
                        <TableCell width="10%">Type</TableCell>
                        <TableCell width="10%">Status</TableCell>
                        <TableCell width="8%" align="center">
                          <Box 
                            sx={{ 
                              display: 'flex', 
                              alignItems: 'center', 
                              justifyContent: 'center', 
                              cursor: 'pointer' 
                            }}
                            onClick={() => handleColumnSort('users')}
                          >
                            Users
                            {sortBy === 'users-desc' && <ArrowDownwardIcon fontSize="small" sx={{ ml: 0.5 }} />}
                          </Box>
                        </TableCell>
                        <TableCell width="8%" align="center">
                          <Box 
                            sx={{ 
                              display: 'flex', 
                              alignItems: 'center', 
                              justifyContent: 'center', 
                              cursor: 'pointer' 
                            }}
                            onClick={() => handleColumnSort('devices')}
                          >
                            Devices
                            {sortBy === 'devices-desc' && <ArrowDownwardIcon fontSize="small" sx={{ ml: 0.5 }} />}
                          </Box>
                        </TableCell>
                        <TableCell width="4%" align="center">Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {(rowsPerPage > 0
                        ? filteredInstitutions.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                        : filteredInstitutions
                      ).map((institution) => (
                        <TableRow 
                          key={institution._id}
                          hover
                          onClick={() => handleRowClick(institution._id)}
                          sx={{ cursor: 'pointer' }}
                        >
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                              {(() => {
                                const apiUrl = process.env.REACT_APP_API_URL_2 || 'http://localhost:5001';
                                // Check if institution has a valid logo
                                const logoFilename = institution.logo || institution.photo;
                                const hasValidLogo = logoFilename &&
                                                    logoFilename !== 'no-photo.jpg' &&
                                                    logoFilename !== '' &&
                                                    logoFilename !== null &&
                                                    logoFilename !== undefined;
                                const logoSrc = hasValidLogo ? `${apiUrl}/uploads/${logoFilename}` : null;

                                return (
                                  <Avatar
                                    {...(logoSrc && { src: logoSrc })}
                                    alt={institution.name}
                                    sx={{
                                      width: 40,
                                      height: 40,
                                      mr: 2,
                                      bgcolor: logoSrc ? 'transparent' : 'primary.main',
                                      fontSize: '1rem',
                                      fontWeight: 600,
                                      ...(logoSrc && {
                                        '& img': {
                                          objectFit: 'cover'
                                        }
                                      })
                                    }}
                                  >
                                    {!logoSrc && institution.name?.charAt(0).toUpperCase()}
                                  </Avatar>
                                );
                              })()}

                              <Typography variant="body1" fontWeight={500}>
                                {institution.name}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                              <LocationOnIcon sx={{ fontSize: 18, mr: 1, color: 'text.secondary' }} />
                              <Typography variant="body2">
                                {institution.location?.city || 'N/A'}, {institution.location?.state || 'N/A'}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Chip 
                              label={institution.type} 
                              size="small"
                              sx={{ 
                                bgcolor: theme.palette.mode === 'dark' ? 'rgba(58, 134, 255, 0.1)' : 'rgba(58, 134, 255, 0.1)',
                                color: 'primary.main',
                                fontWeight: 600
                              }} 
                            />
                          </TableCell>
                          <TableCell>
                            <Chip 
                              label={institution.status} 
                              size="small"
                              sx={{ 
                                bgcolor: institution.status === 'Active' 
                                  ? (theme.palette.mode === 'dark' ? 'rgba(76, 175, 80, 0.1)' : 'rgba(76, 175, 80, 0.1)') 
                                  : (theme.palette.mode === 'dark' ? 'rgba(244, 67, 54, 0.1)' : 'rgba(244, 67, 54, 0.1)'),
                                color: institution.status === 'Active' ? '#4caf50' : '#f44336',
                                fontWeight: 600
                              }} 
                            />
                          </TableCell>
                          <TableCell align="center">
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <PeopleIcon sx={{ fontSize: 16, mr: 0.5, color: 'primary.main' }} />
                              <Typography variant="body2" fontWeight={600} color="primary">
                                {institution.usersCount}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell align="center">
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <SchoolIcon sx={{ fontSize: 16, mr: 0.5, color: 'primary.main' }} />
                              <Typography variant="body2" fontWeight={600} color="primary">
                                {institution.devicesCount}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell align="center">
                            <IconButton 
                              size="small"
                              onClick={(e) => handleActionMenuOpen(e, institution._id)}
                              sx={{ color: 'text.secondary' }}
                            >
                              <MoreVertIcon fontSize="small" />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
                
                {/* Pagination */}
                <TablePagination
                  rowsPerPageOptions={[5, 10, 25, { label: 'All', value: -1 }]}
                  component="div"
                  count={filteredInstitutions.length}
                  rowsPerPage={rowsPerPage}
                  page={page}
                  onPageChange={handleChangePage}
                  onRowsPerPageChange={handleChangeRowsPerPage}
                />
              </Paper>
            // </Zoom>
          ) : (
            <Paper
              sx={{
                p: 4,
                textAlign: 'center',
                borderRadius: 2,
                bgcolor: theme.palette.mode === 'dark' ? 'rgba(58, 134, 255, 0.05)' : 'rgba(58, 134, 255, 0.05)',
              }}
            >
              <Typography variant="h6" gutterBottom>
                No organizations found
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                {searchQuery || (filters.country !== 'all' || filters.type !== 'all' || filters.status !== 'all') ?
                  'Try adjusting your search or filters to find organizations.' :
                  'There are no organizations added to the system yet.'}
              </Typography>
              {hasRole('admin') && (
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<AddIcon />}
                  onClick={handleCreateInstitution}
                >
                  Add Organization
                </Button>
              )}
            </Paper>
          )}
          
          {/* Action menu */}
          <Menu
            anchorEl={actionMenuAnchorEl}
            open={Boolean(actionMenuAnchorEl)}
            onClose={handleActionMenuClose}
          >
            <MenuItem onClick={handleViewDetails}>
              <VisibilityIcon fontSize="small" sx={{ mr: 1 }} />
              View Details
            </MenuItem>
            {hasRole('admin') && (
              <>
                <MenuItem onClick={handleEditInstitution}>
                  <EditIcon fontSize="small" sx={{ mr: 1 }} />
                  Edit Organization
                </MenuItem>
                <MenuItem onClick={handleDeleteClick} sx={{ color: 'error.main' }}>
                  <DeleteIcon fontSize="small" sx={{ mr: 1 }} />
                  Delete Organization
                </MenuItem>
              </>
            )}
          </Menu>
          
          {/* Delete confirmation dialog */}
          <Dialog
            open={deleteDialogOpen}
            onClose={handleDeleteCancel}
          >
            <DialogTitle>Confirm Deletion</DialogTitle>
            <DialogContent>
              <Typography variant="body1">
                Are you sure you want to delete "{selectedInstitution?.name}"? This action cannot be undone.
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                This will permanently remove the organization and all associated data.
              </Typography>
            </DialogContent>
            <DialogActions>
              <Button onClick={handleDeleteCancel}>Cancel</Button>
              <Button 
                onClick={handleDeleteConfirm} 
                color="error"
                variant="contained"
                disableElevation
              >
                Delete
              </Button>
            </DialogActions>
          </Dialog>
        </Container>
        
        {/* Footer */}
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

export default Institutions;