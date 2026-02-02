// src/Pages/flashcard/users/CreateUserDialog.jsx
import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Alert,
  Grid,
  Typography,
  FormControlLabel,
  Switch,
  Divider
} from '@mui/material';

const CreateUserDialog = ({ 
  open, 
  onClose, 
  onSuccess, 
  user = null, 
  isEdit = false,
  userService 
}) => {
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'teacher',
    department: '',
    // Teacher specific
    permissions: {
      canUpload: false,
      canDownload: true,
      canEdit: false,
      canDelete: false
    },
    // Parent specific
    childName: '',
    childAge: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Initialize form with user data if editing
  useEffect(() => {
    if (isEdit && user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        password: '', // Don't populate password for edits
        confirmPassword: '',
        role: user.role || 'teacher',
        department: user.department || '',
        permissions: {
          canUpload: user.permissions?.canUpload || false,
          canDownload: user.permissions?.canDownload || true,
          canEdit: user.permissions?.canEdit || false,
          canDelete: user.permissions?.canDelete || false
        },
        childName: user.childName || '',
        childAge: user.childAge || ''
      });
    } else {
      // Reset form for new user
      setFormData({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'teacher',
        department: '',
        permissions: {
          canUpload: false,
          canDownload: true,
          canEdit: false,
          canDelete: false
        },
        childName: '',
        childAge: ''
      });
    }
    setError('');
  }, [isEdit, user, open]);

  // Handle input changes
  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle permission changes
  const handlePermissionChange = (event) => {
    const { name, checked } = event.target;
    setFormData(prev => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [name]: checked
      }
    }));
  };

  // Validate form
  const validateForm = () => {
    if (!formData.name.trim()) {
      setError('Name is required');
      return false;
    }

    if (!formData.email.trim()) {
      setError('Email is required');
      return false;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid email address');
      return false;
    }

    // Password validation for new users
    if (!isEdit) {
      if (!formData.password) {
        setError('Password is required');
        return false;
      }

      if (formData.password.length < 6) {
        setError('Password must be at least 6 characters long');
        return false;
      }

      if (formData.password !== formData.confirmPassword) {
        setError('Passwords do not match');
        return false;
      }
    }

    // Role-specific validations
    if (formData.role === 'student' || formData.role === 'parent') {
      if (!formData.childName.trim()) {
        setError('Child name is required for parents');
        return false;
      }

      if (!formData.childAge || formData.childAge < 1 || formData.childAge > 18) {
        setError('Child age must be between 1 and 18 years');
        return false;
      }
    }

    return true;
  };

  // Handle form submission
  const handleSubmit = async (event) => {
    event.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    if (!userService) {
      setError('Service not available. Please refresh the page and try again.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Prepare data based on role
      const userData = {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        role: formData.role,
        department: formData.department.trim()
      };

      // Add password for new users or if password is provided for edits
      if (!isEdit || formData.password) {
        userData.password = formData.password;
      }

      // Role-specific data
      if (formData.role === 'teacher') {
        userData.permissions = formData.permissions;
      } else if (formData.role === 'student' || formData.role === 'parent') {
        userData.childName = formData.childName.trim();
        userData.childAge = parseInt(formData.childAge);
        userData.permissions = {
          canView: true,
          canDownload: true
        };
      }

      console.log('Submitting user data:', { ...userData, password: userData.password ? '[HIDDEN]' : 'N/A' });

      let response;
      if (isEdit) {
        response = await userService.updateUser(user._id, userData, user.role);
      } else {
        response = await userService.createUser(userData);
      }

      if (response.status === 'success') {
        console.log(`User ${isEdit ? 'updated' : 'created'} successfully`);
        onSuccess();
        onClose();
      } else {
        throw new Error(response.message || `Failed to ${isEdit ? 'update' : 'create'} user`);
      }

    } catch (err) {
      console.error(`Error ${isEdit ? 'updating' : 'creating'} user:`, err);
      setError(err.message || `Failed to ${isEdit ? 'update' : 'create'} user`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="md" 
      fullWidth
      PaperProps={{
        sx: { maxHeight: '90vh' }
      }}
    >
      <DialogTitle>
        {isEdit ? `Edit User - ${user?.name}` : 'Create New User'}
      </DialogTitle>

      <form onSubmit={handleSubmit}>
        <DialogContent dividers>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Grid container spacing={2}>
            {/* Basic Information */}
            <Grid item xs={12}>
              <Typography variant="h6" sx={{ mb: 1 }}>
                Basic Information
              </Typography>
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                name="name"
                label="Full Name"
                value={formData.name}
                onChange={handleInputChange}
                fullWidth
                required
                disabled={loading}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                name="email"
                label="Email Address"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
                fullWidth
                required
                disabled={loading}
              />
            </Grid>

            {/* Password fields */}
            {!isEdit && (
              <>
                <Grid item xs={12} sm={6}>
                  <TextField
                    name="password"
                    label="Password"
                    type="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    fullWidth
                    required
                    disabled={loading}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    name="confirmPassword"
                    label="Confirm Password"
                    type="password"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    fullWidth
                    required
                    disabled={loading}
                  />
                </Grid>
              </>
            )}

            <Grid item xs={12} sm={6}>
              <FormControl fullWidth required>
                <InputLabel>Role</InputLabel>
                <Select
                  name="role"
                  value={formData.role}
                  onChange={handleInputChange}
                  label="Role"
                  disabled={loading}
                >
                  <MenuItem value="teacher">Teacher</MenuItem>
                  <MenuItem value="student">Parent</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                name="department"
                label="Department"
                value={formData.department}
                onChange={handleInputChange}
                fullWidth
                disabled={loading}
              />
            </Grid>

            {/* Teacher Permissions */}
            {formData.role === 'teacher' && (
              <>
                <Grid item xs={12}>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="h6" sx={{ mb: 2 }}>
                    Teacher Permissions
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        name="canUpload"
                        checked={formData.permissions.canUpload}
                        onChange={handlePermissionChange}
                        disabled={loading}
                      />
                    }
                    label="Can Upload Content"
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        name="canDownload"
                        checked={formData.permissions.canDownload}
                        onChange={handlePermissionChange}
                        disabled={loading}
                      />
                    }
                    label="Can Download Content"
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        name="canEdit"
                        checked={formData.permissions.canEdit}
                        onChange={handlePermissionChange}
                        disabled={loading}
                      />
                    }
                    label="Can Edit Content"
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        name="canDelete"
                        checked={formData.permissions.canDelete}
                        onChange={handlePermissionChange}
                        disabled={loading}
                      />
                    }
                    label="Can Delete Content"
                  />
                </Grid>
              </>
            )}

            {/* Parent Information */}
            {(formData.role === 'student' || formData.role === 'parent') && (
              <>
                <Grid item xs={12}>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="h6" sx={{ mb: 2 }}>
                    Child Information
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    name="childName"
                    label="Child's Name"
                    value={formData.childName}
                    onChange={handleInputChange}
                    fullWidth
                    required
                    disabled={loading}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    name="childAge"
                    label="Child's Age"
                    type="number"
                    value={formData.childAge}
                    onChange={handleInputChange}
                    fullWidth
                    required
                    disabled={loading}
                    inputProps={{ min: 1, max: 18 }}
                  />
                </Grid>
              </>
            )}
          </Grid>
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={loading}
            sx={{
              bgcolor: '#FF6B6B',
              '&:hover': { bgcolor: '#FF5252' }
            }}
          >
            {loading ? 'Saving...' : (isEdit ? 'Update User' : 'Create User')}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default CreateUserDialog;