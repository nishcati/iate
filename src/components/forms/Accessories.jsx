import React, { useState, useEffect } from 'react';
import {
  Box, Button, TextField, Typography, IconButton, Paper, Grid, Alert, AlertTitle,
  Chip, Divider, Stack, CircularProgress, Card, CardContent, CardHeader, CardActions,
  Dialog, DialogTitle, DialogContent, DialogActions, FormControl, InputLabel, 
  Select, MenuItem, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Tooltip, Avatar
} from '@mui/material';
import {
  Add as AddIcon, Delete as DeleteIcon, Edit as EditIcon,
  Save as SaveIcon, Cancel as CancelIcon, Extension as ExtensionIcon,
  Build as BuildIcon, Info as InfoIcon, CheckCircle as CheckCircleIcon,
  Warning as WarningIcon
} from '@mui/icons-material';
import DeviceService from '../../services/device.service';

const Accessories = ({ deviceId }) => {
  // State management
  const [device, setDevice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [accessories, setAccessories] = useState([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingIndex, setEditingIndex] = useState(-1);
  
  // Current accessory being created or edited
  const [currentAccessory, setCurrentAccessory] = useState({
    name: '',
    type: '',
    description: '',
    manufacturer: '',
    model: '',
    partNumber: '',
    isRequired: false,
    isReusable: true,
    cost: '',
    notes: '',
    status: 'available'
  });

  // Form validation errors
  const [formErrors, setFormErrors] = useState({});

  // Accessory types
  const accessoryTypes = [
    { value: 'component', label: 'Component' },
    { value: 'tool', label: 'Tool' },
    { value: 'consumable', label: 'Consumable' },
    { value: 'attachment', label: 'Attachment' },
    { value: 'calibration', label: 'Calibration Equipment' },
    { value: 'safety', label: 'Safety Equipment' },
    { value: 'maintenance', label: 'Maintenance Item' },
    { value: 'other', label: 'Other' }
  ];

  // Status options
  const statusOptions = [
    { value: 'available', label: 'Available', color: 'success' },
    { value: 'in_use', label: 'In Use', color: 'warning' },
    { value: 'maintenance', label: 'Under Maintenance', color: 'info' },
    { value: 'out_of_stock', label: 'Out of Stock', color: 'error' },
    { value: 'discontinued', label: 'Discontinued', color: 'default' }
  ];

  // Load device and accessories
  useEffect(() => {
    const loadDeviceData = async () => {
      try {
        setLoading(true);
        const response = await DeviceService.getDeviceById(deviceId);
        setDevice(response.data);
        
        // Load existing accessories if they exist
        if (response.data.accessories) {
          setAccessories(response.data.accessories);
        }
        
        setLoading(false);
      } catch (err) {
        console.error('Error loading device:', err);
        setError('Failed to load device data. Please try again later.');
        setLoading(false);
      }
    };
    
    loadDeviceData();
  }, [deviceId]);

  // Validate accessory form
  const validateAccessory = () => {
    const errors = {};
    
    if (!currentAccessory.name?.trim()) {
      errors.name = 'Accessory name is required';
    }
    
    if (!currentAccessory.type) {
      errors.type = 'Accessory type is required';
    }
    
    if (!currentAccessory.description?.trim()) {
      errors.description = 'Description is required';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle form input changes
  const handleInputChange = (field, value) => {
    setCurrentAccessory(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear validation error for this field
    if (formErrors[field]) {
      setFormErrors(prev => ({
        ...prev,
        [field]: undefined
      }));
    }
  };

  // Open dialog for adding new accessory
  const handleAddAccessory = () => {
    setIsEditing(false);
    setEditingIndex(-1);
    setCurrentAccessory({
      name: '',
      type: '',
      description: '',
      manufacturer: '',
      model: '',
      partNumber: '',
      isRequired: false,
      isReusable: true,
      cost: '',
      notes: '',
      status: 'available'
    });
    setFormErrors({});
    setIsDialogOpen(true);
  };

  // Open dialog for editing existing accessory
  const handleEditAccessory = (index) => {
    setIsEditing(true);
    setEditingIndex(index);
    setCurrentAccessory({ ...accessories[index] });
    setFormErrors({});
    setIsDialogOpen(true);
  };

  // Close dialog
  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setFormErrors({});
  };

  // Save accessory
  const handleSaveAccessory = () => {
    if (!validateAccessory()) {
      return;
    }

    const accessoryToSave = {
      ...currentAccessory,
      id: isEditing ? currentAccessory.id : Date.now(),
      createdAt: isEditing ? currentAccessory.createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    if (isEditing) {
      const updatedAccessories = [...accessories];
      updatedAccessories[editingIndex] = accessoryToSave;
      setAccessories(updatedAccessories);
      setSuccess('Accessory updated successfully!');
    } else {
      setAccessories([...accessories, accessoryToSave]);
      setSuccess('Accessory added successfully!');
    }

    setIsDialogOpen(false);
  };

  // Delete accessory
  const handleDeleteAccessory = (index) => {
    if (window.confirm('Are you sure you want to delete this accessory?')) {
      const updatedAccessories = [...accessories];
      updatedAccessories.splice(index, 1);
      setAccessories(updatedAccessories);
      setSuccess('Accessory deleted successfully!');
    }
  };

  // Save all accessories to backend
  const handleSaveAllAccessories = async () => {
    try {
      setLoading(true);
      setError(null);

      // Update device with accessories
      const updatedDevice = {
        ...device,
        accessories: accessories
      };

      await DeviceService.updateDevice(deviceId, updatedDevice);
      setSuccess('All accessories saved successfully to database!');
    } catch (err) {
      console.error('Error saving accessories:', err);
      setError(err.message || 'Failed to save accessories. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Get status chip color
  const getStatusChip = (status) => {
    const statusOption = statusOptions.find(opt => opt.value === status);
    return (
      <Chip
        label={statusOption?.label || status}
        color={statusOption?.color || 'default'}
        size="small"
      />
    );
  };

  // Get type icon
  const getTypeIcon = (type) => {
    const iconProps = { fontSize: 'small' };
    switch (type) {
      case 'tool': return <BuildIcon {...iconProps} />;
      case 'component': return <ExtensionIcon {...iconProps} />;
      default: return <InfoIcon {...iconProps} />;
    }
  };

  // Clear messages
  const handleCloseSuccess = () => setSuccess(null);
  const handleCloseError = () => setError(null);

  if (loading && !device) {
    return (
      <Box display="flex" justifyContent="center" p={4}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Error and success alerts */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={handleCloseError}>
          <AlertTitle>Error</AlertTitle>
          {error}
        </Alert>
      )}
      
      {success && (
        <Alert severity="success" sx={{ mb: 3 }} onClose={handleCloseSuccess}>
          <AlertTitle>Success</AlertTitle>
          {success}
        </Alert>
      )}

      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box display="flex" alignItems="center">
          <ExtensionIcon sx={{ mr: 2, color: 'primary.main' }} />
          <Box>
            <Typography variant="h5" component="h2">
              Device Accessories
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Manage accessories, components, and tools for this device
            </Typography>
          </Box>
        </Box>
        
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={handleAddAccessory}
        >
          Add Accessory
        </Button>
      </Box>

      {/* Description */}
      <Typography variant="body1" paragraph>
        Keep track of all accessories, components, tools, and consumables related to this device. 
        This includes required items for operation, optional attachments, maintenance tools, 
        and replacement parts.
      </Typography>

      {/* Accessories List */}
      {accessories.length > 0 ? (
        <>
          <TableContainer component={Paper} sx={{ mb: 3 }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell><strong>Name</strong></TableCell>
                  <TableCell><strong>Type</strong></TableCell>
                  <TableCell><strong>Manufacturer</strong></TableCell>
                  <TableCell><strong>Status</strong></TableCell>
                  <TableCell><strong>Required</strong></TableCell>
                  <TableCell align="center"><strong>Actions</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {accessories.map((accessory, index) => (
                  <TableRow key={accessory.id || index} hover>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Avatar sx={{ width: 32, height: 32, mr: 2, bgcolor: 'primary.light' }}>
                          {getTypeIcon(accessory.type)}
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle2">
                            {accessory.name}
                          </Typography>
                          {accessory.model && (
                            <Typography variant="caption" color="text.secondary">
                              Model: {accessory.model}
                            </Typography>
                          )}
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={accessoryTypes.find(t => t.value === accessory.type)?.label || accessory.type}
                        variant="outlined"
                        size="small"
                      />
                    </TableCell>
                    <TableCell>{accessory.manufacturer || '-'}</TableCell>
                    <TableCell>{getStatusChip(accessory.status)}</TableCell>
                    <TableCell>
                      {accessory.isRequired ? (
                        <Chip label="Required" color="error" size="small" />
                      ) : (
                        <Chip label="Optional" color="default" size="small" />
                      )}
                    </TableCell>
                    <TableCell align="center">
                      <IconButton
                        color="primary"
                        size="small"
                        onClick={() => handleEditAccessory(index)}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        color="error"
                        size="small"
                        onClick={() => handleDeleteAccessory(index)}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Summary Cards */}
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="primary">
                    {accessories.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Accessories
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="error">
                    {accessories.filter(a => a.isRequired).length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Required Items
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="warning.main">
                    {accessories.filter(a => a.status === 'out_of_stock').length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Out of Stock
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="success.main">
                    {accessories.filter(a => a.status === 'available').length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Available
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Save Button */}
          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              variant="contained"
              color="primary"
              onClick={handleSaveAllAccessories}
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} /> : <SaveIcon />}
              size="large"
            >
              {loading ? 'Saving...' : 'Save All Accessories'}
            </Button>
          </Box>
        </>
      ) : (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <ExtensionIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            No Accessories Defined
          </Typography>
          <Typography variant="body1" color="text.secondary" paragraph>
            Start by adding accessories, components, tools, and consumables related to this device.
          </Typography>
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={handleAddAccessory}
          >
            Add First Accessory
          </Button>
        </Paper>
      )}

      {/* Add/Edit Accessory Dialog */}
      <Dialog 
        open={isDialogOpen} 
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: { minHeight: '500px' }
        }}
      >
        <DialogTitle>
          {isEditing ? 'Edit Accessory' : 'Add New Accessory'}
        </DialogTitle>
        
        <DialogContent dividers>
          <Grid container spacing={3}>
            {/* Basic Information */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" color="primary" gutterBottom>
                Basic Information
              </Typography>
              <Divider sx={{ mb: 2 }} />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Accessory Name"
                value={currentAccessory.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                required
                error={!!formErrors.name}
                helperText={formErrors.name}
                placeholder="e.g., Calibration Weight, USB Cable"
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required error={!!formErrors.type}>
                <InputLabel>Type</InputLabel>
                <Select
                  value={currentAccessory.type}
                  onChange={(e) => handleInputChange('type', e.target.value)}
                  label="Type"
                >
                  {accessoryTypes.map((type) => (
                    <MenuItem key={type.value} value={type.value}>
                      {type.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description"
                value={currentAccessory.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                multiline
                rows={3}
                required
                error={!!formErrors.description}
                helperText={formErrors.description}
                placeholder="Describe the accessory and its purpose"
              />
            </Grid>

            {/* Technical Details */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" color="primary" gutterBottom sx={{ mt: 2 }}>
                Technical Details
              </Typography>
              <Divider sx={{ mb: 2 }} />
            </Grid>
            
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Manufacturer"
                value={currentAccessory.manufacturer}
                onChange={(e) => handleInputChange('manufacturer', e.target.value)}
                placeholder="e.g., Acme Corp"
              />
            </Grid>
            
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Model"
                value={currentAccessory.model}
                onChange={(e) => handleInputChange('model', e.target.value)}
                placeholder="e.g., AC-100"
              />
            </Grid>
            
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Part Number"
                value={currentAccessory.partNumber}
                onChange={(e) => handleInputChange('partNumber', e.target.value)}
                placeholder="e.g., P/N: 12345-ABC"
              />
            </Grid>

            {/* Status and Properties */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" color="primary" gutterBottom sx={{ mt: 2 }}>
                Status & Properties
              </Typography>
              <Divider sx={{ mb: 2 }} />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  value={currentAccessory.status}
                  onChange={(e) => handleInputChange('status', e.target.value)}
                  label="Status"
                >
                  {statusOptions.map((status) => (
                    <MenuItem key={status.value} value={status.value}>
                      {status.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Cost"
                value={currentAccessory.cost}
                onChange={(e) => handleInputChange('cost', e.target.value)}
                type="number"
                placeholder="0.00"
                InputProps={{
                  startAdornment: '$'
                }}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Required for Operation</InputLabel>
                <Select
                  value={currentAccessory.isRequired}
                  onChange={(e) => handleInputChange('isRequired', e.target.value)}
                  label="Required for Operation"
                >
                  <MenuItem value={true}>Yes - Required</MenuItem>
                  <MenuItem value={false}>No - Optional</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Reusable</InputLabel>
                <Select
                  value={currentAccessory.isReusable}
                  onChange={(e) => handleInputChange('isReusable', e.target.value)}
                  label="Reusable"
                >
                  <MenuItem value={true}>Yes - Reusable</MenuItem>
                  <MenuItem value={false}>No - Consumable</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Additional Notes"
                value={currentAccessory.notes}
                onChange={(e) => handleInputChange('notes', e.target.value)}
                multiline
                rows={2}
                placeholder="Any additional information, storage requirements, maintenance notes, etc."
              />
            </Grid>
          </Grid>
        </DialogContent>
        
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={handleCloseDialog} startIcon={<CancelIcon />}>
            Cancel
          </Button>
          <Button 
            onClick={handleSaveAccessory}
            variant="contained"
            startIcon={<SaveIcon />}
          >
            {isEditing ? 'Update Accessory' : 'Add Accessory'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Accessories;