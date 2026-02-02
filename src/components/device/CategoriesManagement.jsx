// src/components/device/CategoriesManagement.jsx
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
  Switch,
  FormControlLabel,
  Tooltip,
  Alert,
  CircularProgress,
  Avatar,
  Divider,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Category as CategoryIcon,
  Rule as RuleIcon,
  Functions as ConditionIcon,
  Remove as RemoveIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Warning as WarningIcon,
  CheckCircle as CheckIcon
} from '@mui/icons-material';
import DeviceService from '../../services/device.service';

const CategoriesManagement = ({ deviceId, outputs = [] }) => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [deletingCategory, setDeletingCategory] = useState(null);

  // Check if outputs are available
  const hasOutputs = outputs && outputs.length > 0;

  // Form state
  const [formData, setFormData] = useState({
    categoryName: '',
    outputField: '',
    priority: 1,
    description: '',
    active: true
  });
  const [conditions, setConditions] = useState([
    { operation: 'lessThan', value: '', upperValue: '' }
  ]);

  // Available operations
  const operations = [
    { value: 'lessThan', label: 'Less Than (<)' },
    { value: 'lessThanOrEqual', label: 'Less Than or Equal (≤)' },
    { value: 'equal', label: 'Equal (=)' },
    { value: 'greaterThan', label: 'Greater Than (>)' },
    { value: 'greaterThanOrEqual', label: 'Greater Than or Equal (≥)' },
    { value: 'between', label: 'Between (inclusive)' },
    { value: 'notEqual', label: 'Not Equal (≠)' }
  ];

  // Fetch device categories
  useEffect(() => {
    if (deviceId) {
      fetchCategories();
    }
  }, [deviceId]);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await DeviceService.getDeviceById(deviceId);
      setCategories(response.data.categories || []);
      setError(null);
    } catch (err) {
      console.error('Error fetching categories:', err);
      setError(err.message || 'Failed to fetch categories');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCategory = () => {
    if (!hasOutputs) {
      setError('Please create output measurements first before adding categories');
      return;
    }
    setEditingCategory(null);
    setFormData({
      categoryName: '',
      outputField: '',
      priority: 1,
      description: '',
      active: true
    });
    setConditions([{ operation: 'lessThan', value: '', upperValue: '' }]);
    setOpenDialog(true);
  };

  const handleEditCategory = (category) => {
    setEditingCategory(category);
    setFormData({
      categoryName: category.categoryName || '',
      outputField: category.outputField || '',
      priority: category.priority || 1,
      description: category.description || '',
      active: category.active !== undefined ? category.active : true
    });
    setConditions(category.conditions || [{ operation: 'lessThan', value: '', upperValue: '' }]);
    setOpenDialog(true);
  };

  const handleDeleteCategory = (category) => {
    setDeletingCategory(category);
    setDeleteDialog(true);
  };

  const handleInputChange = (field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleConditionChange = (index, field) => (event) => {
    const value = event.target.value;
    setConditions(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const addCondition = () => {
    setConditions(prev => [...prev, { operation: 'lessThan', value: '', upperValue: '' }]);
  };

  const removeCondition = (index) => {
    if (conditions.length > 1) {
      setConditions(prev => prev.filter((_, i) => i !== index));
    }
  };

  const validateForm = () => {
    const errors = [];

    if (!formData.categoryName.trim()) {
      errors.push('Category name is required');
    }

    if (!formData.outputField.trim()) {
      errors.push('Output field is required');
    }

    // Validate that referenced output field exists
    const outputExists = outputs.find(output => output.name === formData.outputField);
    if (!outputExists) {
      errors.push('Selected output field does not exist');
    }

    // Validate conditions
    for (let i = 0; i < conditions.length; i++) {
      const condition = conditions[i];
      if (!condition.value && condition.value !== 0) {
        errors.push(`Condition ${i + 1}: Value is required`);
      }
      if (condition.operation === 'between' && (!condition.upperValue && condition.upperValue !== 0)) {
        errors.push(`Condition ${i + 1}: Upper value is required for 'between' operation`);
      }
      if (condition.operation === 'between' && 
          parseFloat(condition.value) >= parseFloat(condition.upperValue)) {
        errors.push(`Condition ${i + 1}: Lower value must be less than upper value`);
      }
    }

    return errors;
  };

  const handleSave = async () => {
    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      setError(validationErrors.join(', '));
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Prepare category data
      const categoryData = {
        ...formData,
        conditions: conditions.map(condition => ({
          operation: condition.operation,
          value: parseFloat(condition.value),
          upperValue: condition.upperValue ? parseFloat(condition.upperValue) : undefined
        }))
      };

      if (editingCategory) {
        // Update existing category
        await DeviceService.updateCategory(deviceId, editingCategory._id, categoryData);
      } else {
        // Create new category
        await DeviceService.addCategories(deviceId, categoryData);
      }

      await fetchCategories();
      setOpenDialog(false);
    } catch (err) {
      console.error('Error saving category:', err);
      setError(err.message || 'Failed to save category');
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = async () => {
    try {
      setLoading(true);
      await DeviceService.deleteCategory(deviceId, deletingCategory._id);
      await fetchCategories();
      setDeleteDialog(false);
      setDeletingCategory(null);
    } catch (err) {
      console.error('Error deleting category:', err);
      setError(err.message || 'Failed to delete category');
    } finally {
      setLoading(false);
    }
  };

  const formatCondition = (condition) => {
    const operationLabels = {
      'lessThan': '<',
      'lessThanOrEqual': '≤',
      'equal': '=',
      'greaterThan': '>',
      'greaterThanOrEqual': '≥',
      'between': 'between',
      'notEqual': '≠'
    };

    if (condition.operation === 'between') {
      return `${condition.value} to ${condition.upperValue}`;
    } else {
      return `${operationLabels[condition.operation]} ${condition.value}`;
    }
  };

  const getPriorityColor = (priority) => {
    if (priority <= 3) return 'error';
    if (priority <= 6) return 'warning';
    return 'success';
  };

  if (loading && categories.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="300px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h6" gutterBottom>
            Output Categories
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Define conditional categories based on output values to automatically classify results.
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleCreateCategory}
          disabled={loading || !hasOutputs}
        >
          Add Category
        </Button>
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* No Outputs Warning */}
      {!hasOutputs && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          <Typography variant="subtitle2" gutterBottom>
            No Output Measurements Found
          </Typography>
          You need to create output measurements first before you can add categories.
          Categories depend on output values to determine classification.
        </Alert>
      )}

      {/* Available Outputs Summary */}
      {hasOutputs && (
        <Paper sx={{ p: 2, mb: 3, bgcolor: 'background.default' }}>
          <Typography variant="subtitle2" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
            <RuleIcon sx={{ mr: 1, fontSize: 18 }} />
            Available Output Fields for Categories
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {outputs.map((output) => (
              <Chip
                key={output._id}
                label={`${output.name} (${output.unit})`}
                size="small"
                color="secondary"
                variant="outlined"
              />
            ))}
          </Box>
        </Paper>
      )}

      {/* Empty State */}
      {categories.length === 0 && !loading && (
        <Card sx={{ textAlign: 'center', py: 6 }}>
          <CardContent>
            <CategoryIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              No Categories Defined
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              {hasOutputs 
                ? 'Create categories to automatically classify output results based on their values. For example, create "Small", "Medium", and "Large" categories based on size measurements.'
                : 'You need to create output measurements first before adding categories.'
              }
            </Typography>
            {hasOutputs && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleCreateCategory}
                size="large"
              >
                Add Your First Category
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Categories Grid */}
      {categories.length > 0 && (
        <Grid container spacing={2}>
          {categories.map((category, index) => {
            const referencedOutput = outputs.find(output => output.name === category.outputField);
            const hasValidReference = !!referencedOutput;

            return (
              <Grid item xs={12} sm={6} md={4} key={category._id || index}>
                <Card 
                  sx={{ 
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'transform 0.2s ease-in-out',
                    border: !hasValidReference ? '2px solid #f44336' : 'none',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: 3
                    }
                  }}
                >
                  <CardContent sx={{ flexGrow: 1 }}>
                    {/* Category Header */}
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <Avatar 
                        sx={{ 
                          bgcolor: !hasValidReference ? 'error.light' : 'primary.light', 
                          mr: 1,
                          width: 32,
                          height: 32
                        }}
                      >
                        {!hasValidReference ? <WarningIcon /> : <CategoryIcon />}
                      </Avatar>
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography variant="h6" component="div" noWrap>
                          {category.categoryName}
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                          <Chip 
                            label={`Priority: ${category.priority}`}
                            size="small"
                            color={getPriorityColor(category.priority)}
                            variant="outlined"
                          />
                          <Chip
                            label={category.active ? 'Active' : 'Inactive'}
                            size="small"
                            color={category.active ? 'success' : 'default'}
                            variant="outlined"
                          />
                        </Box>
                      </Box>
                    </Box>

                    {/* Invalid Reference Warning */}
                    {!hasValidReference && (
                      <Alert severity="error" sx={{ mb: 2 }}>
                        <Typography variant="caption">
                          References output "{category.outputField}" which no longer exists.
                        </Typography>
                      </Alert>
                    )}

                    {/* Category Details */}
                    <Typography variant="body2" color="text.secondary" paragraph>
                      {category.description || 'No description provided'}
                    </Typography>

                    {/* Output Field Reference */}
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="caption" color="text.secondary" gutterBottom>
                        Based on Output:
                      </Typography>
                      <Chip
                        label={category.outputField}
                        size="small"
                        color={hasValidReference ? 'secondary' : 'error'}
                        variant={hasValidReference ? 'outlined' : 'filled'}
                      />
                    </Box>

                    {/* Conditions */}
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center' }}>
                        <ConditionIcon sx={{ mr: 0.5, fontSize: 14 }} />
                        Conditions:
                      </Typography>
                      <List dense sx={{ py: 0 }}>
                        {category.conditions.map((condition, idx) => (
                          <ListItem key={idx} sx={{ py: 0.25, px: 0 }}>
                            <ListItemIcon sx={{ minWidth: 20 }}>
                              <CheckIcon sx={{ fontSize: 16, color: 'success.main' }} />
                            </ListItemIcon>
                            <ListItemText
                              primary={
                                <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                                  {formatCondition(condition)}
                                </Typography>
                              }
                              sx={{ my: 0 }}
                            />
                          </ListItem>
                        ))}
                      </List>
                    </Box>

                    {/* Unit Information */}
                    {hasValidReference && (
                      <Typography variant="caption" color="text.secondary">
                        Unit: {referencedOutput.unit}
                      </Typography>
                    )}
                  </CardContent>

                  <Divider />

                  <CardActions sx={{ justifyContent: 'space-between', px: 2 }}>
                    <Typography variant="caption" color="text.secondary">
                      Priority: {category.priority || 1}
                    </Typography>
                    <Box>
                      <Tooltip title="Edit Category">
                        <IconButton
                          onClick={() => handleEditCategory(category)}
                          size="small"
                          disabled={loading}
                        >
                          <EditIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete Category">
                        <IconButton
                          onClick={() => handleDeleteCategory(category)}
                          size="small"
                          color="error"
                          disabled={loading}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </CardActions>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {/* Create/Edit Category Dialog */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: { minHeight: '600px' }
        }}
      >
        <DialogTitle>
          {editingCategory ? 'Edit Category' : 'Create New Category'}
        </DialogTitle>

        <DialogContent dividers>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {/* Basic Information */}
            <Grid container spacing={2}>
              <Grid item xs={12} sm={8}>
                <TextField
                  label="Category Name"
                  value={formData.categoryName}
                  onChange={handleInputChange('categoryName')}
                  required
                  fullWidth
                  placeholder="e.g., Small, Medium, Large"
                  disabled={loading}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  label="Priority"
                  type="number"
                  value={formData.priority}
                  onChange={handleInputChange('priority')}
                  required
                  fullWidth
                  inputProps={{ min: 1 }}
                  disabled={loading}
                  helperText="Lower numbers = higher priority"
                />
              </Grid>
            </Grid>

            <TextField
              label="Description (Optional)"
              value={formData.description}
              onChange={handleInputChange('description')}
              fullWidth
              multiline
              rows={2}
              placeholder="Describe when this category applies"
              disabled={loading}
            />

            <Grid container spacing={2}>
              <Grid item xs={12} sm={8}>
                <FormControl fullWidth required>
                  <InputLabel>Output Field</InputLabel>
                  <Select
                    value={formData.outputField}
                    onChange={handleInputChange('outputField')}
                    label="Output Field"
                    disabled={loading}
                  >
                    {outputs.map((output) => (
                      <MenuItem key={output._id} value={output.name}>
                        {output.name} ({output.unit})
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={4} sx={{ display: 'flex', alignItems: 'center' }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.active}
                      onChange={handleInputChange('active')}
                      disabled={loading}
                    />
                  }
                  label="Active"
                />
              </Grid>
            </Grid>

            {/* Conditions */}
            <Box>
              <Typography variant="h6" gutterBottom>
                Conditions
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                Define the conditions that must be met for this category to apply.
                Multiple conditions are evaluated with AND logic.
              </Typography>

              {conditions.map((condition, index) => (
                <Paper key={index} sx={{ p: 2, mb: 2, bgcolor: 'grey.50' }}>
                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} sm={4}>
                      <FormControl fullWidth>
                        <InputLabel>Operation</InputLabel>
                        <Select
                          value={condition.operation}
                          onChange={handleConditionChange(index, 'operation')}
                          label="Operation"
                          disabled={loading}
                        >
                          {operations.map((op) => (
                            <MenuItem key={op.value} value={op.value}>
                              {op.label}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    
                    <Grid item xs={12} sm={condition.operation === 'between' ? 3 : 6}>
                      <TextField
                        label={condition.operation === 'between' ? 'Lower Value' : 'Value'}
                        type="number"
                        value={condition.value}
                        onChange={handleConditionChange(index, 'value')}
                        required
                        fullWidth
                        disabled={loading}
                      />
                    </Grid>

                    {condition.operation === 'between' && (
                      <Grid item xs={12} sm={3}>
                        <TextField
                          label="Upper Value"
                          type="number"
                          value={condition.upperValue}
                          onChange={handleConditionChange(index, 'upperValue')}
                          required
                          fullWidth
                          disabled={loading}
                        />
                      </Grid>
                    )}

                    <Grid item xs={12} sm={2}>
                      <IconButton
                        onClick={() => removeCondition(index)}
                        disabled={conditions.length === 1 || loading}
                        color="error"
                      >
                        <RemoveIcon />
                      </IconButton>
                    </Grid>
                  </Grid>
                </Paper>
              ))}

              <Button
                onClick={addCondition}
                startIcon={<AddIcon />}
                variant="outlined"
                disabled={loading}
              >
                Add Condition
              </Button>
            </Box>
          </Box>
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={() => setOpenDialog(false)}
            disabled={loading}
            startIcon={<CancelIcon />}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            variant="contained"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={20} /> : <SaveIcon />}
          >
            {loading ? 'Saving...' : (editingCategory ? 'Update Category' : 'Create Category')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialog} onClose={() => setDeleteDialog(false)}>
        <DialogTitle>Delete Category</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete the category "{deletingCategory?.categoryName}"?
            This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog(false)}>
            Cancel
          </Button>
          <Button
            onClick={confirmDelete}
            color="error"
            variant="contained"
            disabled={loading}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CategoriesManagement;