// src/Pages/assistive/Devices/DeviceDetails.jsx
import React, { useState, useEffect, useCallback, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box, Button, Card, CardContent, Container, Typography,
  Paper, IconButton, Alert, AlertTitle, CircularProgress,
  Tab, Tabs, Grid, TextField
} from '@mui/material';
import {
  Edit as EditIcon, Save as SaveIcon, Cancel as CancelIcon,
  ArrowBackIos as BackIcon
} from '@mui/icons-material';
import DeviceService from '../../../services/device.service';
import { a11yProps, TabPanel } from '../../../components/ui/TabPanel';
import InputsManagement from '../../../components/device/InputsManagement';
import OutputsManagement from '../../../components/device/OutputsManagement';
import AccessoriesManagement from '../../../components/device/AccessoriesManagement';
import CategoriesManagement from '../../../components/device/CategoriesManagement';
import ColorsManagement from '../../../components/device/ColorsManagement';
import ExtraFeaturesManagement from '../../../components/device/ExtraFeaturesManagement';
import { AuthContext } from '../../../contexts/AuthContext';

const DeviceDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useContext(AuthContext);
  
  // State management
  const [device, setDevice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tabValue, setTabValue] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [editedDevice, setEditedDevice] = useState({});
  const [success, setSuccess] = useState(null);

  // Check user permissions - only admins can access device details
  useEffect(() => {
    if (currentUser) {
      const allowedRoles = ['admin', 'institution', 'company_admin'];
      if (!allowedRoles.includes(currentUser.role)) {
        navigate('/cp/dashboard', { replace: true });
      }
    }
  }, [currentUser, navigate]);

  // Fetch device details
  const fetchDevice = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await DeviceService.getDeviceById(id);
      setDevice(response.data);
      setEditedDevice(response.data);
    } catch (err) {
      console.error('Error fetching device:', err);
      setError(err.message || 'Failed to fetch device details');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDevice();
  }, [fetchDevice]);

  // Tab change handler
  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  // Toggle edit mode
  const handleEditToggle = () => {
    if (isEditing) {
      setEditedDevice(device);
    }
    setIsEditing(!isEditing);
  };

  // Handle device basic info changes
  const handleDeviceChange = (e) => {
    const { name, value } = e.target;
    setEditedDevice(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Save device changes
  const handleSaveDevice = async () => {
    try {
      setLoading(true);
      await DeviceService.updateDevice(id, editedDevice);
      setDevice(editedDevice);
      setIsEditing(false);
      setError(null);
      setSuccess('Device basic information updated successfully!');
    } catch (err) {
      console.error('Error updating device:', err);
      setError(err.message || 'Failed to update device');
    } finally {
      setLoading(false);
    }
  };

  // Handle inputs change (refresh device data)
  const handleInputsChange = () => {
    fetchDevice();
  };

  // Handle device deletion
  const handleDeleteDevice = async () => {
    if (window.confirm('Are you sure you want to delete this device? This action cannot be undone.')) {
      try {
        setLoading(true);
        await DeviceService.deleteDevice(id);
        navigate('/cp/devices');
      } catch (err) {
        console.error('Error deleting device:', err);
        setError(err.message || 'Failed to delete device');
        setLoading(false);
      }
    }
  };

  // Close success message
  const handleCloseSuccess = () => {
    setSuccess(null);
  };

  if (loading && !device) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error && !device) {
    return (
      <Alert severity="error">
        <AlertTitle>Error</AlertTitle>
        {error}
      </Alert>
    );
  }

  return (
    <Container>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          <AlertTitle>Error</AlertTitle>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={handleCloseSuccess}>
          <AlertTitle>Success</AlertTitle>
          {success}
        </Alert>
      )}
      
      <Box display="flex" alignItems="center" mb={3}>
        <IconButton onClick={() => navigate(-1)} size="small" sx={{ mr: 1 }} title="Go back">
          <BackIcon />
        </IconButton>
        <Typography variant="h4" component="h1">
          {device?.name || 'Device Details'}
        </Typography>
      </Box>
      
      {device && (
        <>
          <Card sx={{ mb: 3 }}>
            <CardContent sx={{ p: 2 }}>
              {/* Header with edit controls */}
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6" component="h2" sx={{ 
                  fontWeight: 600,
                  color: 'primary.main',
                  fontSize: '1.1rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1
                }}>
                  📋 Basic Information
                </Typography>
                <Box display="flex" gap={1}>
                  <Button
                    size="small"
                    startIcon={isEditing ? <CancelIcon /> : <EditIcon />}
                    onClick={handleEditToggle}
                    color={isEditing ? 'error' : 'primary'}
                    variant={isEditing ? 'outlined' : 'text'}
                    sx={{ 
                      borderRadius: '20px',
                      textTransform: 'none',
                      fontWeight: 500,
                      px: 2,
                      py: 0.5,
                      minHeight: '32px'
                    }}
                  >
                    {isEditing ? 'Cancel' : 'Edit'}
                  </Button>
                  {isEditing && (
                    <Button
                      size="small"
                      startIcon={<SaveIcon />}
                      onClick={handleSaveDevice}
                      variant="contained"
                      color="primary"
                      disabled={loading}
                      sx={{ 
                        borderRadius: '20px',
                        textTransform: 'none',
                        fontWeight: 500,
                        px: 2,
                        py: 0.5,
                        minHeight: '32px'
                      }}
                    >
                      Save
                    </Button>
                  )}
                </Box>
              </Box>
              
              {/* Row 1: Main device info */}
              <Grid container spacing={2} alignItems="center" mb={1.5}>
                {/* Device Name */}
                <Grid item xs={12} sm={4}>
                  {isEditing ? (
                    <TextField
                      fullWidth
                      size="small"
                      label="Device Name"
                      name="name"
                      value={editedDevice.name || ''}
                      onChange={handleDeviceChange}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: '8px',
                          height: '36px'
                        }
                      }}
                    />
                  ) : (
                    <Box>
                      <Typography variant="caption" color="text.secondary" sx={{ 
                        fontWeight: 500,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        fontSize: '0.65rem'
                      }}>
                        Device Name
                      </Typography>
                      <Typography variant="body1" sx={{ 
                        fontWeight: 600,
                        fontSize: '0.95rem',
                        color: 'text.primary',
                        lineHeight: 1.2
                      }}>
                        {device.name}
                      </Typography>
                    </Box>
                  )}
                </Grid>

                {/* Device Type */}
                <Grid item xs={12} sm={3}>
                  {isEditing ? (
                    <TextField
                      fullWidth
                      size="small"
                      label="Device Type"
                      name="deviceType"
                      value={editedDevice.deviceType || ''}
                      onChange={handleDeviceChange}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: '8px',
                          height: '36px'
                        }
                      }}
                    />
                  ) : (
                    <Box>
                      <Typography variant="caption" color="text.secondary" sx={{ 
                        fontWeight: 500,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        fontSize: '0.65rem'
                      }}>
                        Device Type
                      </Typography>
                      <Typography variant="body2" sx={{ 
                        fontWeight: 600,
                        fontSize: '0.85rem',
                        color: 'text.primary',
                        lineHeight: 1.2
                      }}>
                        {device.deviceType || 'Not specified'}
                      </Typography>
                    </Box>
                  )}
                </Grid>

                {/* Status */}
                <Grid item xs={12} sm={2}>
                  <Box>
                    <Typography variant="caption" color="text.secondary" sx={{ 
                      fontWeight: 500,
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                      fontSize: '0.65rem'
                    }}>
                      Status
                    </Typography>
                    <Box sx={{ mt: 0.25 }}>
                      <Box
                        sx={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 0.5,
                          px: 1.5,
                          py: 0.5,
                          borderRadius: '12px',
                          fontSize: '0.7rem',
                          backgroundColor: device.status === 'Completed' ? 'success.light' :
                                         device.status === 'In Progress' ? 'warning.light' :
                                         device.status === 'Planning' ? 'info.light' : 'grey.200',
                          color: device.status === 'Completed' ? 'success.dark' :
                                 device.status === 'In Progress' ? 'warning.dark' :
                                 device.status === 'Planning' ? 'info.dark' : 'grey.700'
                        }}
                      >
                        <Box
                          sx={{
                            width: 5,
                            height: 5,
                            borderRadius: '50%',
                            backgroundColor: 'currentColor'
                          }}
                        />
                        <Typography variant="caption" sx={{ 
                          fontWeight: 600, 
                          fontSize: '0.65rem',
                          lineHeight: 1,
                          color:'white'
                        }}>
                          {device.status || 'Planning'}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                </Grid>

                {/* Configuration count */}
                <Grid item xs={12} sm={3}>
                  <Box>
                    <Typography variant="caption" color="text.secondary" sx={{ 
                      fontWeight: 500,
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                      fontSize: '0.65rem'
                    }}>
                      Configuration
                    </Typography>
                    <Typography variant="body2" sx={{ 
                      fontWeight: 500,
                      fontSize: '0.8rem',
                      color: 'text.primary',
                      lineHeight: 1.2
                    }}>
                      {(device.inputs?.length || 0)} inputs, {(device.outputs?.length || 0)} outputs
                    </Typography>
                  </Box>
                </Grid>
              </Grid>

              {/* Row 2: Description and metadata */}
              <Grid container spacing={2} alignItems="center">
                {/* Description */}
                <Grid item xs={12} sm={8}>
                  {isEditing ? (
                    <TextField
                      fullWidth
                      size="small"
                      multiline
                      rows={1}
                      label="Description"
                      name="description"
                      value={editedDevice.description || ''}
                      onChange={handleDeviceChange}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: '8px'
                        }
                      }}
                    />
                  ) : (
                    <Box>
                      <Typography variant="caption" color="text.secondary" sx={{ 
                        fontWeight: 500,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        fontSize: '0.65rem'
                      }}>
                        Description
                      </Typography>
                      <Typography variant="body2" sx={{ 
                        fontSize: '0.8rem',
                        color: 'text.secondary',
                        lineHeight: 1.3,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden'
                      }}>
                        {device.description || 'No description provided'}
                      </Typography>
                    </Box>
                  )}
                </Grid>

                {/* Created Date */}
                <Grid item xs={12} sm={4}>
                  <Box>
                    <Typography variant="caption" color="text.secondary" sx={{ 
                      fontWeight: 500,
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                      fontSize: '0.65rem'
                    }}>
                      Created
                    </Typography>
                    <Typography variant="body2" sx={{ 
                      fontWeight: 500,
                      fontSize: '0.8rem',
                      color: 'text.primary',
                      lineHeight: 1.2
                    }}>
                      {device.createdAt ? new Date(device.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      }) : 'Unknown'}
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          <Paper sx={{ mb: 4 }}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <Tabs
                value={tabValue}
                onChange={handleTabChange}
                aria-label="device configuration tabs"
                variant="scrollable"
                scrollButtons="auto"
              >
                <Tab label="Inputs" {...a11yProps(0)} />
                <Tab label="Outputs" {...a11yProps(1)} disabled={!device.inputs || device.inputs.length === 0} />
                <Tab label="Accessories" {...a11yProps(2)} />
                <Tab label="Categories" {...a11yProps(3)} disabled={!device.outputs || device.outputs.length === 0} />
                <Tab label="Colors" {...a11yProps(4)} />
                <Tab label="Extra Features" {...a11yProps(5)} />
              </Tabs>
            </Box>

            <TabPanel value={tabValue} index={0}>
              <InputsManagement
                deviceId={id}
                onInputsChange={handleInputsChange}
              />
            </TabPanel>

            <TabPanel value={tabValue} index={1}>
              <OutputsManagement
                deviceId={id}
                inputs={device.inputs || []}
              />
            </TabPanel>

            <TabPanel value={tabValue} index={2}>
              <AccessoriesManagement
                deviceId={id}
              />
            </TabPanel>

            <TabPanel value={tabValue} index={3}>
              <CategoriesManagement
                deviceId={id}
                outputs={device.outputs || []}
              />
            </TabPanel>

            <TabPanel value={tabValue} index={4}>
              <ColorsManagement
                deviceId={id}
              />
            </TabPanel>

            <TabPanel value={tabValue} index={5}>
              <ExtraFeaturesManagement
                deviceId={id}
              />
            </TabPanel>
          </Paper>
          
          <Box display="flex" justifyContent="flex-end" mt={4} mb={2}>
            <Button
              variant="outlined"
              color="error"
              onClick={handleDeleteDevice}
              disabled={loading}
            >
              Delete Device
            </Button>
          </Box>
        </>
      )}
    </Container>
  );
};

export default DeviceDetails;