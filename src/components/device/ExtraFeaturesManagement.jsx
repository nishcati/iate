// src/components/device/ExtraFeaturesManagement.jsx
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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Extension as FeatureIcon,
  Label as LabelIcon
} from '@mui/icons-material';
import DeviceService from '../../services/device.service';

const ExtraFeaturesManagement = ({ deviceId }) => {
  const [features, setFeatures] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingFeature, setEditingFeature] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [deletingFeature, setDeletingFeature] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    key: '',
    value: '',
    category: 'Other'
  });

  // Available categories
  const categories = [
    'Technical',
    'Comfort',
    'Safety',
    'Aesthetic',
    'Functional',
    'Other'
  ];

  // Category colors
  const categoryColors = {
    'Technical': 'primary',
    'Comfort': 'secondary',
    'Safety': 'error',
    'Aesthetic': 'info',
    'Functional': 'success',
    'Other': 'default'
  };

  // Fetch device extra features
  useEffect(() => {
    if (deviceId) {
      fetchFeatures();
    }
  }, [deviceId]);

  const fetchFeatures = async () => {
    try {
      setLoading(true);
      const response = await DeviceService.getDeviceById(deviceId);
      setFeatures(response.data.extraFeatures || []);
      setError(null);
    } catch (err) {
      console.error('Error fetching extra features:', err);
      setError(err.message || 'Failed to fetch extra features');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateFeature = () => {
    setEditingFeature(null);
    setFormData({
      key: '',
      value: '',
      category: 'Other'
    });
    setOpenDialog(true);
  };

  const handleEditFeature = (feature) => {
    setEditingFeature(feature);
    setFormData({
      key: feature.key || '',
      value: feature.value || '',
      category: feature.category || 'Other'
    });
    setOpenDialog(true);
  };

  const handleDeleteFeature = (feature) => {
    setDeletingFeature(feature);
    setDeleteDialog(true);
  };

  const handleInputChange = (field) => (event) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value
    }));
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingFeature(null);
    setFormData({
      key: '',
      value: '',
      category: 'Other'
    });
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      setError(null);

      if (!formData.key.trim() || !formData.value.trim()) {
        setError('Both key and value are required');
        setLoading(false);
        return;
      }

      if (editingFeature) {
        await DeviceService.updateExtraFeature(deviceId, editingFeature._id, formData);
        setSuccess('Extra feature updated successfully!');
      } else {
        await DeviceService.addExtraFeature(deviceId, formData);
        setSuccess('Extra feature added successfully!');
      }

      await fetchFeatures();
      handleCloseDialog();
    } catch (err) {
      console.error('Error saving extra feature:', err);
      setError(err.message || 'Failed to save extra feature');
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = async () => {
    try {
      setLoading(true);
      setError(null);
      await DeviceService.deleteExtraFeature(deviceId, deletingFeature._id);
      await fetchFeatures();
      setDeleteDialog(false);
      setDeletingFeature(null);
      setSuccess('Extra feature deleted successfully!');
    } catch (err) {
      console.error('Error deleting extra feature:', err);
      setError(err.message || 'Failed to delete extra feature');
    } finally {
      setLoading(false);
    }
  };

  const handleCloseSuccess = () => {
    setSuccess(null);
  };

  if (loading && features.length === 0) {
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
            <FeatureIcon /> Extra Features
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage additional key-value features for this device
          </Typography>
        </Box>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={handleCreateFeature}
          disabled={loading}
        >
          Add Feature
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

      {/* Features Table */}
      {features.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center', bgcolor: 'background.default' }}>
          <FeatureIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No Extra Features Added
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={2}>
            Add extra features to provide additional information about this device
          </Typography>
          <Button
            variant="outlined"
            startIcon={<AddIcon />}
            onClick={handleCreateFeature}
          >
            Add First Feature
          </Button>
        </Paper>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell><strong>Key</strong></TableCell>
                <TableCell><strong>Value</strong></TableCell>
                <TableCell><strong>Category</strong></TableCell>
                <TableCell align="right"><strong>Actions</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {features.map((feature) => (
                <TableRow key={feature._id} hover>
                  <TableCell>
                    <Box display="flex" alignItems="center" gap={1}>
                      <LabelIcon fontSize="small" color="action" />
                      <Typography variant="body2" fontWeight={600}>
                        {feature.key}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {feature.value}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={feature.category}
                      size="small"
                      color={categoryColors[feature.category] || 'default'}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <IconButton
                      size="small"
                      onClick={() => handleEditFeature(feature)}
                      disabled={loading}
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => handleDeleteFeature(feature)}
                      disabled={loading}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingFeature ? 'Edit Extra Feature' : 'Add New Extra Feature'}
        </DialogTitle>
        <DialogContent>
          <Box pt={2}>
            <TextField
              fullWidth
              label="Feature Key"
              value={formData.key}
              onChange={handleInputChange('key')}
              placeholder="e.g., Light, Motor Power, Warranty"
              sx={{ mb: 2 }}
              required
            />

            <TextField
              fullWidth
              label="Feature Value"
              value={formData.value}
              onChange={handleInputChange('value')}
              placeholder="e.g., Extra light at front, 250W, 2 years"
              multiline
              rows={3}
              sx={{ mb: 2 }}
              required
            />

            <FormControl fullWidth>
              <InputLabel>Category</InputLabel>
              <Select
                value={formData.category}
                onChange={handleInputChange('category')}
                label="Category"
              >
                {categories.map((cat) => (
                  <MenuItem key={cat} value={cat}>
                    {cat}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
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
            {loading ? <CircularProgress size={24} /> : (editingFeature ? 'Update' : 'Add')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialog} onClose={() => setDeleteDialog(false)}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete the feature "{deletingFeature?.key}"?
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

export default ExtraFeaturesManagement;
