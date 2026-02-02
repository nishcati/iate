import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  Chip,
  Button,
  Divider,
  CircularProgress,
  Avatar,
  IconButton,
  Tooltip,
  Snackbar,
  Alert,
  Tab,
  Tabs,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  LocationOn as LocationOnIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Language as LanguageIcon,
  People as PeopleIcon,
  School as SchoolIcon,
  Business as BusinessIcon,
} from '@mui/icons-material';
import InstitutionService from '../../../services/institution.service';
import UserService from '../../../services/user.service';
import { AuthContext } from '../../../contexts/AuthContext';
import { useContext } from 'react';

const InstitutionProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser, hasRole } = useContext(AuthContext);
  const [institution, setInstitution] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [tabValue, setTabValue] = useState(0);
  const [users, setUsers] = useState([]);
  const [devices, setProjects] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [devicesLoading, setProjectsLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Helper function to format address
  const formatAddress = (address) => {
    if (!address) return '';
    
    if (typeof address === 'string') {
      return address;
    }
    
    const parts = [];
    if (address.street) parts.push(address.street);
    if (address.city) parts.push(address.city);
    if (address.state) parts.push(address.state);
    if (address.postalCode) parts.push(address.postalCode);
    if (address.country) parts.push(address.country);
    
    return parts.join(', ');
  };

  // Fetch institution data
  useEffect(() => {
    const fetchInstitution = async () => {
      try {
        setLoading(true);
        const response = await InstitutionService.getInstitutionById(id);
        console.log('Institution response:', response);
        
        // Extract institution data based on API response structure
        let institutionData = null;
        
        if (response.data) {
          if (response.data.data) {
            institutionData = response.data.data;
          } else if (response.data.success && response.data.data) {
            institutionData = response.data.data;
          } else {
            institutionData = response.data;
          }
        }
        
        if (institutionData) {
          // Normalize address if it's a string
          if (typeof institutionData.address === 'string') {
            const addressParts = institutionData.address.split(', ');
            institutionData.address = {
              street: addressParts[0] || '',
              city: addressParts[1] || '',
              state: addressParts[2] || '',
              postalCode: addressParts[3] || '',
              country: addressParts[4] || ''
            };
          }

          // Handle logo/photo field - use logo if available, otherwise fall back to photo
          if (!institutionData.logo && institutionData.photo && institutionData.photo !== 'no-photo.jpg') {
            institutionData.logo = institutionData.photo;
          }

          setInstitution(institutionData);
        } else {
          setError('Failed to load institution data');
        }
      } catch (err) {
        console.error('Error fetching institution:', err);
        setError(`Failed to load institution data: ${err.message || 'Unknown error'}`);
      } finally {
        setLoading(false);
      }
    };
    
    if (id) {
      fetchInstitution();
    } else {
      setError('No institution ID provided');
      setLoading(false);
    }
  }, [id]);

  // Fetch users when tab changes to Users
  useEffect(() => {
    if (tabValue === 1 && id && !users.length) {
      const fetchUsers = async () => {
        try {
          setUsersLoading(true);
          const response = await InstitutionService.getInstitutionUsers(id);
          console.log('Users response:', response);
          
          let usersData = [];
          if (response.data) {
            if (Array.isArray(response.data)) {
              usersData = response.data;
            } else if (response.data.data && Array.isArray(response.data.data)) {
              usersData = response.data.data;
            }
          }
          
          setUsers(usersData);
        } catch (err) {
          console.error('Error fetching institution users:', err);
        } finally {
          setUsersLoading(false);
        }
      };
      
      fetchUsers();
    }
  }, [tabValue, id, users.length]);

  // Fetch devices when tab changes to Devices
  useEffect(() => {
    if (tabValue === 2 && id && !devices.length) {
      const fetchProjects = async () => {
        try {
          setProjectsLoading(true);
          const response = await InstitutionService.getInstitutionProjects(id);
          console.log('Devices response:', response);
          
          let devicesData = [];
          if (response.data) {
            if (Array.isArray(response.data)) {
              devicesData = response.data;
            } else if (response.data.data && Array.isArray(response.data.data)) {
              devicesData = response.data.data;
            }
          }
          
          setProjects(devicesData);
        } catch (err) {
          console.error('Error fetching institution devices:', err);
        } finally {
          setProjectsLoading(false);
        }
      };
      
      fetchProjects();
    }
  }, [tabValue, id, devices.length]);

  // Fetch statistics
  useEffect(() => {
    if (id && !stats) {
      const fetchStats = async () => {
        try {
          setStatsLoading(true);
          const response = await InstitutionService.getInstitutionStats(id);
          console.log('Stats response:', response);
          
          let statsData = null;
          if (response.data) {
            if (response.data.data) {
              statsData = response.data.data;
            } else {
              statsData = response.data;
            }
          }
          
          setStats(statsData);
        } catch (err) {
          console.error('Error fetching institution stats:', err);
        } finally {
          setStatsLoading(false);
        }
      };
      
      fetchStats();
    }
  }, [id, stats]);

  // Handle tab change
  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  // Go back handler
  const handleGoBack = () => {
    navigate('/cp/institution');
  };

  // Edit institution handler
  const handleEdit = () => {
    navigate(`/cp/institution/${id}/edit`);
  };

  // Open delete confirmation dialog
  const handleDeleteClick = (user) => {
    setUserToDelete(user);
    setDeleteDialogOpen(true);
  };

  // Close delete dialog
  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setUserToDelete(null);
  };

  // Confirm delete user
  const handleDeleteConfirm = async () => {
    if (!userToDelete) return;

    try {
      setDeleting(true);
      await UserService.deleteUser(userToDelete._id);

      // Remove user from the list
      setUsers(prevUsers => prevUsers.filter(u => u._id !== userToDelete._id));

      // Show success message
      setSuccessMessage(`User "${userToDelete.name}" has been deleted successfully`);

      // Close dialog
      setDeleteDialogOpen(false);
      setUserToDelete(null);
    } catch (err) {
      console.error('Error deleting user:', err);
      setError(err.response?.data?.message || 'Failed to delete user. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
        <CircularProgress color="primary" size={60} thickness={4} />
      </Box>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 2 }}>
          <Typography variant="h5" color="error" gutterBottom>
            Error
          </Typography>
          <Typography variant="body1">{error}</Typography>
          <Button
            variant="contained"
            startIcon={<ArrowBackIcon />}
            onClick={handleGoBack}
            sx={{ mt: 3 }}
          >
            Back to Institutions
          </Button>
        </Paper>
      </Container>
    );
  }

  if (!institution) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 2 }}>
          <Typography variant="h5" gutterBottom>
            Institution Not Found
          </Typography>
          <Button
            variant="contained"
            startIcon={<ArrowBackIcon />}
            onClick={handleGoBack}
            sx={{ mt: 3 }}
          >
            Back to Institutions
          </Button>
        </Paper>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Back button */}
      <Box sx={{ mb: 3, display: 'flex', alignItems: 'center' }}>
        <Button 
          startIcon={<ArrowBackIcon />} 
          onClick={handleGoBack}
          variant="outlined"
          sx={{ mr: 2 }}
        >
          Back to Institutions
        </Button>
      </Box>
      
      {/* Institution header */}
      <Paper sx={{ p: 3, mb: 3, borderRadius: 2 }}>
        <Grid container spacing={3}>
          {/* Logo and name */}
          <Grid item xs={12} md={8}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              {(() => {
                const apiUrl = process.env.REACT_APP_API_URL_2 || 'http://localhost:5001';
                const hasLogo = !!(institution.logo || (institution.photo && institution.photo !== 'no-photo.jpg'));
                const logoSrc = hasLogo ? `${apiUrl}/uploads/${institution.logo || institution.photo}` : null;

                return (
                  <Avatar
                    {...(logoSrc && { src: logoSrc })}
                    alt={institution.name}
                    sx={{
                      width: 80,
                      height: 80,
                      mr: 3,
                      bgcolor: hasLogo ? 'transparent' : 'primary.main',
                      fontSize: '2rem',
                      fontWeight: 600,
                      ...(hasLogo && {
                        '& img': {
                          objectFit: 'cover'
                        }
                      })
                    }}
                  >
                    {!hasLogo && institution.name?.charAt(0).toUpperCase()}
                  </Avatar>
                );
              })()}
              <Box>
                <Typography variant="h4" fontWeight={600}>
                  {institution.name}
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                  <Chip 
                    label={institution.type} 
                    size="small"
                    sx={{ 
                      bgcolor: 'rgba(58, 134, 255, 0.1)',
                      color: 'primary.main',
                      fontWeight: 600
                    }} 
                  />
                  <Chip 
                    label={institution.status} 
                    size="small"
                    sx={{ 
                      bgcolor: institution.status === 'Active' 
                        ? 'rgba(76, 175, 80, 0.1)'
                        : 'rgba(244, 67, 54, 0.1)',
                      color: institution.status === 'Active' ? '#4caf50' : '#f44336',
                      fontWeight: 600
                    }} 
                  />
                </Box>
              </Box>
            </Box>
          </Grid>
          
          {/* Actions */}
          <Grid item xs={12} md={4} sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'flex-start' }}>
            <Box sx={{ display: 'flex', gap: 1 }}>
              {/* Only admin and institution roles can edit - company users have read-only access */}
              {(hasRole('admin') || hasRole('institution')) && (
                <Tooltip title="Edit Institution">
                  <IconButton onClick={handleEdit} color="primary">
                    <EditIcon />
                  </IconButton>
                </Tooltip>
              )}
            </Box>
          </Grid>
          
          {/* Description */}
          <Grid item xs={12}>
            <Typography variant="body1" sx={{ mt: 2 }}>
              {institution.description || 'No description provided.'}
            </Typography>
          </Grid>
        </Grid>
      </Paper>
      
      {/* Contact and address information */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: '100%', borderRadius: 2 }}>
            <Typography variant="h6" fontWeight={600} sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
              <BusinessIcon sx={{ mr: 1 }} />
              Contact Information
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {institution.email && (
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <EmailIcon sx={{ mr: 2, color: 'text.secondary' }} />
                  <Typography variant="body1">
                    <a href={`mailto:${institution.email}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                      {institution.email}
                    </a>
                  </Typography>
                </Box>
              )}
              {institution.phone && (
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <PhoneIcon sx={{ mr: 2, color: 'text.secondary' }} />
                  <Typography variant="body1">
                    <a href={`tel:${institution.phone}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                      {institution.phone}
                    </a>
                  </Typography>
                </Box>
              )}
              {institution.website && (
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <LanguageIcon sx={{ mr: 2, color: 'text.secondary' }} />
                  <Typography variant="body1">
                    <a 
                      href={institution.website.startsWith('http') ? institution.website : `https://${institution.website}`} 
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ textDecoration: 'none', color: 'inherit' }}
                    >
                      {institution.website}
                    </a>
                  </Typography>
                </Box>
              )}
            </Box>
          </Paper>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: '100%', borderRadius: 2 }}>
            <Typography variant="h6" fontWeight={600} sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
              <LocationOnIcon sx={{ mr: 1 }} />
              Address
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Typography variant="body1">
              {formatAddress(institution.address) || 'No address provided.'}
            </Typography>
          </Paper>
        </Grid>
      </Grid>
      
      {/* Statistics */}
      <Paper sx={{ p: 3, mb: 3, borderRadius: 2 }}>
        <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
          Statistics
        </Typography>
        <Divider sx={{ mb: 2 }} />
        
        {statsLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
            <CircularProgress size={30} />
          </Box>
        ) : (
          <Grid container spacing={3}>
            <Grid item xs={6} md={3}>
              <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'rgba(58, 134, 255, 0.05)' }}>
                <PeopleIcon sx={{ fontSize: 32, color: 'primary.main', mb: 1 }} />
                <Typography variant="h5" fontWeight={600} color="primary.main">
                  {stats?.userCount || institution.usersCount || 0}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Users
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={6} md={3}>
              <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'rgba(76, 175, 80, 0.05)' }}>
                <SchoolIcon sx={{ fontSize: 32, color: '#4caf50', mb: 1 }} />
                <Typography variant="h5" fontWeight={600} color="#4caf50">
                  {stats?.deviceCount || institution.devicesCount || 0}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Devices
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={6} md={3}>
              <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'rgba(255, 152, 0, 0.05)' }}>
                <SchoolIcon sx={{ fontSize: 32, color: '#ff9800', mb: 1 }} />
                <Typography variant="h5" fontWeight={600} color="#ff9800">
                  {stats?.activeProjectCount || 0}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Active Devices
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={6} md={3}>
              <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'rgba(156, 39, 176, 0.05)' }}>
                <SchoolIcon sx={{ fontSize: 32, color: '#9c27b0', mb: 1 }} />
                <Typography variant="h5" fontWeight={600} color="#9c27b0">
                  {stats?.completedProjectCount || 0}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Completed Devices
                </Typography>
              </Paper>
            </Grid>
          </Grid>
        )}
      </Paper>
      
      {/* Tabs for Users and Devices */}
      <Paper sx={{ borderRadius: 2 }}>
        <Tabs 
          value={tabValue} 
          onChange={handleTabChange}
          variant="fullWidth" 
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab label="Overview" />
          <Tab label="Users" />
          <Tab label="Devices" />
        </Tabs>
        
        {/* Tab panels */}
        <Box sx={{ p: 3 }}>
          {/* Overview panel */}
          {tabValue === 0 && (
            <Box>
              <Typography variant="h6" gutterBottom>
                About {institution.name}
              </Typography>
              <Typography variant="body1">
                {institution.description || 'No detailed information available.'}
              </Typography>
            </Box>
          )}
          
          {/* Users panel */}
          {tabValue === 1 && (
            <Box>
              {usersLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
                  <CircularProgress size={30} />
                </Box>
              ) : users.length > 0 ? (
                <Box>
                  <Typography variant="h6" gutterBottom sx={{ mb: 3 }}>
                    Institution Users ({users.length})
                  </Typography>
                  <Box sx={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr style={{ borderBottom: '2px solid #e0e0e0' }}>
                          <th style={{ textAlign: 'left', padding: '12px', fontWeight: 600 }}>Name</th>
                          <th style={{ textAlign: 'left', padding: '12px', fontWeight: 600 }}>Email</th>
                          <th style={{ textAlign: 'left', padding: '12px', fontWeight: 600 }}>Role</th>
                          <th style={{ textAlign: 'left', padding: '12px', fontWeight: 600 }}>Status</th>
                          <th style={{ textAlign: 'left', padding: '12px', fontWeight: 600 }}>Joined</th>
                          <th style={{ textAlign: 'center', padding: '12px', fontWeight: 600 }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((user, index) => (
                          <tr key={user._id || index} style={{ borderBottom: '1px solid #e0e0e0' }}>
                            <td style={{ padding: '12px' }}>
                              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <Avatar sx={{ width: 32, height: 32, mr: 2, bgcolor: 'primary.main', fontSize: '0.875rem' }}>
                                  {user.name?.charAt(0).toUpperCase() || 'U'}
                                </Avatar>
                                <Typography variant="body2">{user.name || 'N/A'}</Typography>
                              </Box>
                            </td>
                            <td style={{ padding: '12px' }}>
                              <Typography variant="body2">{user.email || 'N/A'}</Typography>
                            </td>
                            <td style={{ padding: '12px' }}>
                              <Chip
                                label={user.role || 'user'}
                                size="small"
                                sx={{
                                  bgcolor: 'rgba(58, 134, 255, 0.1)',
                                  color: 'primary.main',
                                  fontWeight: 500
                                }}
                              />
                            </td>
                            <td style={{ padding: '12px' }}>
                              <Chip
                                label={user.status || 'active'}
                                size="small"
                                sx={{
                                  bgcolor: user.status === 'active' ? 'rgba(76, 175, 80, 0.1)' : 'rgba(244, 67, 54, 0.1)',
                                  color: user.status === 'active' ? '#4caf50' : '#f44336',
                                  fontWeight: 500
                                }}
                              />
                            </td>
                            <td style={{ padding: '12px' }}>
                              <Typography variant="body2" color="text.secondary">
                                {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                              </Typography>
                            </td>
                            <td style={{ padding: '12px', textAlign: 'center' }}>
                              <Tooltip title="Delete User">
                                <IconButton
                                  size="small"
                                  onClick={() => handleDeleteClick(user)}
                                  sx={{ color: 'error.main' }}
                                >
                                  <DeleteIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </Box>
                </Box>
              ) : (
                <Box sx={{ textAlign: 'center', py: 3 }}>
                  <Typography variant="body1">
                    No users found for this institution.
                  </Typography>
                </Box>
              )}
            </Box>
          )}
          
          {/* Devices panel */}
          {tabValue === 2 && (
            <Box>
              {devicesLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
                  <CircularProgress size={30} />
                </Box>
              ) : devices.length > 0 ? (
                <Box>
                  <Typography variant="h6" gutterBottom sx={{ mb: 3 }}>
                    Institution Devices ({devices.length})
                  </Typography>
                  <Box sx={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr style={{ borderBottom: '2px solid #e0e0e0' }}>
                          <th style={{ textAlign: 'left', padding: '12px', fontWeight: 600 }}>Device Name</th>
                          <th style={{ textAlign: 'left', padding: '12px', fontWeight: 600 }}>Type</th>
                          <th style={{ textAlign: 'left', padding: '12px', fontWeight: 600 }}>Status</th>
                          <th style={{ textAlign: 'left', padding: '12px', fontWeight: 600 }}>Serial Number</th>
                          <th style={{ textAlign: 'left', padding: '12px', fontWeight: 600 }}>Created</th>
                        </tr>
                      </thead>
                      <tbody>
                        {devices.map((device, index) => (
                          <tr key={device._id || index} style={{ borderBottom: '1px solid #e0e0e0' }}>
                            <td style={{ padding: '12px' }}>
                              <Typography variant="body2" fontWeight={500}>
                                {device.name || device.deviceName || 'N/A'}
                              </Typography>
                            </td>
                            <td style={{ padding: '12px' }}>
                              <Chip
                                label={device.type || device.deviceType || 'Unknown'}
                                size="small"
                                sx={{
                                  bgcolor: 'rgba(156, 39, 176, 0.1)',
                                  color: '#9c27b0',
                                  fontWeight: 500
                                }}
                              />
                            </td>
                            <td style={{ padding: '12px' }}>
                              <Chip
                                label={device.status || 'unknown'}
                                size="small"
                                sx={{
                                  bgcolor: device.status === 'active'
                                    ? 'rgba(76, 175, 80, 0.1)'
                                    : device.status === 'completed'
                                    ? 'rgba(33, 150, 243, 0.1)'
                                    : 'rgba(158, 158, 158, 0.1)',
                                  color: device.status === 'active'
                                    ? '#4caf50'
                                    : device.status === 'completed'
                                    ? '#2196f3'
                                    : '#9e9e9e',
                                  fontWeight: 500
                                }}
                              />
                            </td>
                            <td style={{ padding: '12px' }}>
                              <Typography variant="body2" color="text.secondary">
                                {device.serialNumber || device.deviceId || 'N/A'}
                              </Typography>
                            </td>
                            <td style={{ padding: '12px' }}>
                              <Typography variant="body2" color="text.secondary">
                                {device.createdAt ? new Date(device.createdAt).toLocaleDateString() : 'N/A'}
                              </Typography>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </Box>
                </Box>
              ) : (
                <Box sx={{ textAlign: 'center', py: 3 }}>
                  <Typography variant="body1">
                    No devices found for this institution.
                  </Typography>
                </Box>
              )}
            </Box>
          )}
        </Box>
      </Paper>
      
      {/* Error snackbar */}
      <Snackbar
        open={!!error}
        autoHideDuration={6000}
        onClose={() => setError(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="error" onClose={() => setError(null)}>
          {error}
        </Alert>
      </Snackbar>

      {/* Success snackbar */}
      <Snackbar
        open={!!successMessage}
        autoHideDuration={4000}
        onClose={() => setSuccessMessage(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="success" onClose={() => setSuccessMessage(null)}>
          {successMessage}
        </Alert>
      </Snackbar>

      {/* Delete confirmation dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={handleDeleteCancel}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Confirm Delete User</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete the user <strong>{userToDelete?.name}</strong>?
            This action cannot be undone and will permanently remove the user from the system.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteCancel} disabled={deleting}>
            Cancel
          </Button>
          <Button
            onClick={handleDeleteConfirm}
            color="error"
            variant="contained"
            disabled={deleting}
            startIcon={deleting ? <CircularProgress size={16} /> : <DeleteIcon />}
          >
            {deleting ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default InstitutionProfile;