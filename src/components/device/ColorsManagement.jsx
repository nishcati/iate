// src/components/device/ColorsManagement.jsx
import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  CardActions,
  Grid,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Switch,
  FormControlLabel,
  Alert,
  CircularProgress,
  Paper
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Palette as PaletteIcon,
  CheckCircle as CheckIcon,
  Cancel as CancelIcon
} from '@mui/icons-material';
import DeviceService from '../../services/device.service';

const ColorsManagement = ({ deviceId }) => {
  const [colors, setColors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingColor, setEditingColor] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [deletingColor, setDeletingColor] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    hexCode: '#000000',
    available: true
  });

  // Fetch device colors
  useEffect(() => {
    if (deviceId) {
      fetchColors();
    }
  }, [deviceId]);

  const fetchColors = async () => {
    try {
      setLoading(true);
      const response = await DeviceService.getDeviceById(deviceId);
      setColors(response.data.colors || []);
      setError(null);
    } catch (err) {
      console.error('Error fetching colors:', err);
      setError(err.message || 'Failed to fetch colors');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateColor = () => {
    setEditingColor(null);
    setFormData({
      name: '',
      hexCode: '#000000',
      available: true
    });
    setOpenDialog(true);
  };

  const handleEditColor = (color) => {
    setEditingColor(color);
    setFormData({
      name: color.name || '',
      hexCode: color.hexCode || '#000000',
      available: color.available !== undefined ? color.available : true
    });
    setOpenDialog(true);
  };

  const handleDeleteColor = (color) => {
    setDeletingColor(color);
    setDeleteDialog(true);
  };

  const handleInputChange = (field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingColor(null);
    setFormData({
      name: '',
      hexCode: '#000000',
      available: true
    });
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      setError(null);

      if (!formData.name.trim()) {
        setError('Color name is required');
        setLoading(false);
        return;
      }

      if (editingColor) {
        await DeviceService.updateColor(deviceId, editingColor._id, formData);
        setSuccess('Color updated successfully!');
      } else {
        await DeviceService.addColor(deviceId, formData);
        setSuccess('Color added successfully!');
      }

      await fetchColors();
      handleCloseDialog();
    } catch (err) {
      console.error('Error saving color:', err);
      setError(err.message || 'Failed to save color');
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = async () => {
    try {
      setLoading(true);
      setError(null);
      await DeviceService.deleteColor(deviceId, deletingColor._id);
      await fetchColors();
      setDeleteDialog(false);
      setDeletingColor(null);
      setSuccess('Color deleted successfully!');
    } catch (err) {
      console.error('Error deleting color:', err);
      setError(err.message || 'Failed to delete color');
    } finally {
      setLoading(false);
    }
  };

  const handleCloseSuccess = () => {
    setSuccess(null);
  };

  if (loading && colors.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="200px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box p={3}>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <PaletteIcon /> Colors
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage available colors for this device
          </Typography>
        </Box>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={handleCreateColor}
          disabled={loading}
        >
          Add Color
        </Button>
      </Box>

      {/* Alerts */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={handleCloseSuccess}>
          {success}
        </Alert>
      )}

      {/* Colors Grid */}
      {colors.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center', bgcolor: 'background.default' }}>
          <PaletteIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No Colors Added
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={2}>
            Add colors to show what options are available for this device
          </Typography>
          <Button
            variant="outlined"
            startIcon={<AddIcon />}
            onClick={handleCreateColor}
          >
            Add First Color
          </Button>
        </Paper>
      ) : (
        <Grid container spacing={2}>
          {colors.map((color) => (
            <Grid item xs={12} sm={6} md={4} key={color._id}>
              <Card>
                <CardContent>
                  <Box display="flex" alignItems="center" gap={2} mb={2}>
                    <Box
                      sx={{
                        width: 48,
                        height: 48,
                        borderRadius: '8px',
                        backgroundColor: color.hexCode || '#CCCCCC',
                        border: '2px solid',
                        borderColor: 'divider'
                      }}
                    />
                    <Box flex={1}>
                      <Typography variant="h6" gutterBottom>
                        {color.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {color.hexCode || 'No color code'}
                      </Typography>
                    </Box>
                  </Box>

                  <Box display="flex" alignItems="center" justifyContent="space-between" mt={2}>
                    <Chip
                      label={color.available ? 'Available' : 'Unavailable'}
                      size="small"
                      color={color.available ? 'success' : 'default'}
                      icon={color.available ? <CheckIcon /> : <CancelIcon />}
                    />
                  </Box>
                </CardContent>
                <CardActions sx={{ justifyContent: 'flex-end', pt: 0 }}>
                  <IconButton
                    size="small"
                    onClick={() => handleEditColor(color)}
                    disabled={loading}
                  >
                    <EditIcon fontSize="small" />
                  </IconButton>
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => handleDeleteColor(color)}
                    disabled={loading}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingColor ? 'Edit Color' : 'Add New Color'}
        </DialogTitle>
        <DialogContent>
          <Box pt={2}>
            <TextField
              fullWidth
              label="Color Name"
              value={formData.name}
              onChange={handleInputChange('name')}
              placeholder="e.g., Midnight Blue, Crimson Red"
              sx={{ mb: 2 }}
              required
            />

            <Box mb={2}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Color Code
              </Typography>
              <Box display="flex" gap={2} alignItems="center">
                <input
                  type="color"
                  value={formData.hexCode}
                  onChange={(e) => setFormData(prev => ({ ...prev, hexCode: e.target.value }))}
                  style={{
                    width: '60px',
                    height: '40px',
                    border: '1px solid #ccc',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                />
                <TextField
                  label="Hex Code"
                  value={formData.hexCode}
                  onChange={handleInputChange('hexCode')}
                  placeholder="#000000"
                  sx={{ flex: 1 }}
                />
              </Box>
            </Box>

            <FormControlLabel
              control={
                <Switch
                  checked={formData.available}
                  onChange={handleInputChange('available')}
                />
              }
              label="Available"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog} disabled={loading}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            color="primary"
            disabled={loading}
          >
            {loading ? <CircularProgress size={24} /> : (editingColor ? 'Update' : 'Add')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialog} onClose={() => setDeleteDialog(false)}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete the color "{deletingColor?.name}"?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog(false)} disabled={loading}>
            Cancel
          </Button>
          <Button
            onClick={confirmDelete}
            color="error"
            variant="contained"
            disabled={loading}
          >
            {loading ? <CircularProgress size={24} /> : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ColorsManagement;
