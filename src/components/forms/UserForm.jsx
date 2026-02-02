// src/components/forms/UserForm.jsx
import React, { useState, useEffect, useContext } from 'react';
import {
  Box,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  Grid,
  Switch,
  FormControlLabel,
  Typography,
  Divider,
  Paper,
  Alert
} from '@mui/material';
import { Save as SaveIcon, Cancel as CancelIcon } from '@mui/icons-material';
import UserService from '../../services/user.service';
import InstitutionService from '../../services/institution.service';
import CompanyService from '../../services/company.service';
import { AuthContext } from '../../contexts/AuthContext';

const UserForm = ({ user, onSubmitSuccess, onCancel }) => {
  const { currentUser } = useContext(AuthContext);

  // Set initial role based on current user's permissions
  const getInitialRole = () => {
    const userRole = currentUser?.role;
    if (userRole === 'company_admin') return 'company_staff';
    if (userRole === 'institution') return 'clinician';
    return 'staff';
  };

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: getInitialRole(),
    password: '',
    confirmPassword: '',
    institution: '',
    company: '',
    clinicName: '',
    clinicianTags: [],
    active: true
  });

  const [institutions, setInstitutions] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formErrors, setFormErrors] = useState({});

  // Available clinician tags
  const clinicianTagOptions = [
    'Intake Coordinator',
    'Occupational Therapist',
    'Physical Therapist',
    'Engineering Assistant',
    'Technician'
  ];

  // Get allowed roles based on current user's role
  const getAllowedRoles = () => {
    const userRole = currentUser?.role;

    if (userRole === 'admin') {
      // SuperAdmin can create all roles except admin
      return [
        { value: 'company_admin', label: 'Company Admin' },
        { value: 'company_staff', label: 'Company Staff' },
        { value: 'institution', label: 'Institution Admin' },
        { value: 'clinician', label: 'Clinician' },
        { value: 'clinic', label: 'Clinic' },
        { value: 'staff', label: 'Staff Member' },
        { value: 'user', label: 'Regular User' }
      ];
    } else if (userRole === 'company_admin') {
      // Company admins can only create company_staff
      return [
        { value: 'company_staff', label: 'Company Staff' }
      ];
    } else if (userRole === 'institution') {
      // Institution admins can only create clinicians
      return [
        { value: 'clinician', label: 'Clinician' }
      ];
    }

    // Default: empty (no roles allowed)
    return [];
  };

  // Determine if we're in edit mode
  const isEditMode = !!user;

  // Fetch institutions and companies for dropdowns
  useEffect(() => {
    const fetchInstitutions = async () => {
      try {
        const response = await InstitutionService.getAllInstitutions();
        let institutionsData = [];

        if (response.data) {
          if (Array.isArray(response.data)) {
            institutionsData = response.data;
          } else if (response.data.data && Array.isArray(response.data.data)) {
            institutionsData = response.data.data;
          }
        }

        setInstitutions(institutionsData);
      } catch (err) {
        console.error('Error fetching institutions:', err);
      }
    };

    const fetchCompanies = async () => {
      try {
        const response = await CompanyService.getAllCompanies();
        let companiesData = [];

        if (response.data) {
          if (Array.isArray(response.data)) {
            companiesData = response.data;
          } else if (response.data.data && Array.isArray(response.data.data)) {
            companiesData = response.data.data;
          }
        }

        setCompanies(companiesData);
      } catch (err) {
        console.error('Error fetching companies:', err);
      }
    };

    fetchInstitutions();
    fetchCompanies();
  }, []);

  // Populate form with user data when editing
  useEffect(() => {
    if (isEditMode && user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        role: user.role || 'staff',
        password: '',
        confirmPassword: '',
        institution: user.institution?._id || user.institution || '',
        company: user.company?._id || user.company || '',
        clinicName: user.clinicName || '',
        clinicianTags: user.clinicianTags || [],
        active: user.active !== undefined ? user.active : true
      });
    }
  }, [user, isEditMode]);

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear validation error when field is edited
    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: null
      }));
    }
  };

  // Handle switch toggle
  const handleToggle = (e) => {
    const { name, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: checked
    }));
  };

  // Check if institution is required for the current role
  const isInstitutionRequired = (role) => {
    return ['staff', 'institution', 'user', 'clinician'].includes(role);
  };

  // Check if institution field should be shown for the current role
  const shouldShowInstitution = (role) => {
    const userRole = currentUser?.role;

    // Institution admins don't see institution field (auto-assigned)
    if (userRole === 'institution') {
      return false;
    }

    // For super admin, show for institution-related roles
    return ['staff', 'institution', 'user', 'clinician'].includes(role);
  };

  // Check if company is required for the current role
  const isCompanyRequired = (role) => {
    return ['company_admin', 'company_staff'].includes(role);
  };

  // Check if company field should be shown
  const shouldShowCompany = (role) => {
    const userRole = currentUser?.role;

    // Company admins don't see company field (auto-assigned)
    if (userRole === 'company_admin') {
      return false;
    }

    // For super admin, show for company-related roles
    return ['company_admin', 'company_staff'].includes(role);
  };

  // Check if clinic name is required
  const isClinicNameRequired = (role) => {
    return role === 'clinic';
  };

  // Check if clinician tags are required
  const isClinicianTagsRequired = (role) => {
    return role === 'clinician';
  };

  // Validate form
  const validateForm = () => {
    const errors = {};

    if (!formData.name.trim()) {
      errors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(formData.email)) {
      errors.email = 'Invalid email address';
    }

    // Only validate password fields when NOT in edit mode
    if (!isEditMode) {
      if (!formData.password) {
        errors.password = 'Password is required for new users';
      } else if (formData.password.length < 6) {
        errors.password = 'Password must be at least 6 characters';
      }

      if (formData.password && formData.password !== formData.confirmPassword) {
        errors.confirmPassword = 'Passwords do not match';
      }
    }

    // Institution validation based on role (only if field is shown)
    if (shouldShowInstitution(formData.role) && isInstitutionRequired(formData.role) && !formData.institution) {
      errors.institution = 'Institution is required for this role';
    }

    // Company validation based on role (only if field is shown)
    if (shouldShowCompany(formData.role) && isCompanyRequired(formData.role) && !formData.company) {
      errors.company = 'Company is required for this role';
    }

    // Clinic name validation
    if (isClinicNameRequired(formData.role) && !formData.clinicName.trim()) {
      errors.clinicName = 'Clinic name is required for clinic users';
    }

    // Clinician tags validation
    if (isClinicianTagsRequired(formData.role) && (!formData.clinicianTags || formData.clinicianTags.length === 0)) {
      errors.clinicianTags = 'At least one clinician tag is required';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Prepare data for API
      const userData = {
        name: formData.name,
        email: formData.email,
        role: formData.role
      };

      // Only include password if provided and NOT in edit mode
      if (!isEditMode && formData.password) {
        userData.password = formData.password;
      }

      // Include institution if selected and role requires it
      if (formData.institution && shouldShowInstitution(formData.role)) {
        userData.institution = formData.institution;
      }

      // Include company if selected and role requires it
      if (formData.company && shouldShowCompany(formData.role)) {
        userData.company = formData.company;
      }

      // Include clinic name if role is clinic
      if (formData.clinicName && isClinicNameRequired(formData.role)) {
        userData.clinicName = formData.clinicName;
      }

      // Include clinician tags if role is clinician
      if (formData.clinicianTags && isClinicianTagsRequired(formData.role)) {
        userData.clinicianTags = formData.clinicianTags;
      }

      // Include active status
      userData.active = formData.active;

      let response;

      if (isEditMode) {
        // Update existing user
        response = await UserService.updateUser(user._id, userData);
      } else {
        // Create new user
        response = await UserService.createUser(userData);
      }

      // Call success callback
      if (onSubmitSuccess) {
        onSubmitSuccess(response.data);
      }
    } catch (err) {
      console.error('Error saving user:', err);
      setError(err.response?.data?.message || err.message || 'Failed to save user');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Paper elevation={0} sx={{ p: 0 }}>
      <Box
        component="form"
        onSubmit={handleSubmit}
        noValidate
        sx={{ p: 3 }}
      >
        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <Grid container spacing={3} sx={{p:2}}>
          {/* User Information Section */}
          <Grid item xs={12} >
            <Typography variant="h6" gutterBottom>
              User Information
            </Typography>
            <Divider sx={{ mb: 2 }} />
          </Grid>
        </Grid>    
        <Grid container spacing={3} sx={{p:2}}>
          {/* Name Field */}
          <Grid item xs={12} md={6}>
            <TextField
                size='small'
              fullWidth
              label="Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              error={!!formErrors.name}
              helperText={formErrors.name}
              required
              autoFocus
              InputLabelProps={{
                shrink: true,
              }}
            />
          </Grid>

          {/* Email Field */}
          <Grid item xs={12} md={6}>
            <TextField
                size='small'
              fullWidth
              label="Email Address"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              error={!!formErrors.email}
              helperText={formErrors.email}
              required
              InputLabelProps={{
                shrink: true,
              }}
            />
          </Grid>

          {/* Role Selection */}
          <Grid item xs={12} md={6}>
            <FormControl fullWidth error={!!formErrors.role} size="small">
              <InputLabel id="role-label">Role</InputLabel>
              <Select
                labelId="role-label"
                name="role"
                value={formData.role}
                onChange={handleChange}
                label="Role"
                required
              >
                {getAllowedRoles().map((roleOption) => (
                  <MenuItem key={roleOption.value} value={roleOption.value}>
                    {roleOption.label}
                  </MenuItem>
                ))}
              </Select>
              {formErrors.role && <FormHelperText>{formErrors.role}</FormHelperText>}
              {!formErrors.role && getAllowedRoles().length === 1 && (
                <FormHelperText>
                  You can only create {getAllowedRoles()[0].label} users
                  {currentUser?.role === 'company_admin' && ' (will be assigned to your company)'}
                  {currentUser?.role === 'institution' && ' (will be assigned to your institution)'}
                </FormHelperText>
              )}
            </FormControl>
          </Grid>

          {/* Company Selection - Show for company roles */}
          {shouldShowCompany(formData.role) && (
            <Grid item xs={12} md={6}>
              <FormControl fullWidth error={!!formErrors.company} size="small">
                <InputLabel id="company-label">Company</InputLabel>
                <Select
                  labelId="company-label"
                  name="company"
                  value={formData.company}
                  onChange={handleChange}
                  label="Company"
                  disabled={loading}
                  required={isCompanyRequired(formData.role)}
                >
                  <MenuItem value="">
                    <em>Select a company</em>
                  </MenuItem>
                  {companies.map((company) => (
                    <MenuItem key={company._id} value={company._id}>
                      {company.name}
                    </MenuItem>
                  ))}
                </Select>
                {formErrors.company && <FormHelperText>{formErrors.company}</FormHelperText>}
                {!formErrors.company && isCompanyRequired(formData.role) && (
                  <FormHelperText>
                    {formData.role === 'company_admin' ? 'Select the company to manage' : 'Select your company'}
                  </FormHelperText>
                )}
              </FormControl>
            </Grid>
          )}

          {/* Institution Selection - Show for institution roles */}
          {shouldShowInstitution(formData.role) && (
            <Grid item xs={12} md={6}>
              <FormControl fullWidth error={!!formErrors.institution} size="small">
                <InputLabel id="institution-label">Institution</InputLabel>
                <Select
                  labelId="institution-label"
                  name="institution"
                  value={formData.institution}
                  onChange={handleChange}
                  label="Institution"
                  disabled={loading}
                  required={isInstitutionRequired(formData.role)}
                >
                  <MenuItem value="">
                    <em>Select an institution</em>
                  </MenuItem>
                  {institutions.map((institution) => (
                    <MenuItem key={institution._id} value={institution._id}>
                      {institution.name}
                    </MenuItem>
                  ))}
                </Select>
                {formErrors.institution && <FormHelperText>{formErrors.institution}</FormHelperText>}
                {!formErrors.institution && isInstitutionRequired(formData.role) && (
                  <FormHelperText>
                    {formData.role === 'institution' ? 'Select the institution to manage' :
                     formData.role === 'clinician' ? 'Select your affiliated institution' :
                     formData.role === 'staff' ? 'Select your affiliated institution' :
                     'Select your institution'}
                  </FormHelperText>
                )}
              </FormControl>
            </Grid>
          )}

          {/* Clinic Name Field - Show for clinic role */}
          {isClinicNameRequired(formData.role) && (
            <Grid item xs={12} md={6}>
              <TextField
                size="small"
                fullWidth
                label="Clinic Name"
                name="clinicName"
                value={formData.clinicName}
                onChange={handleChange}
                error={!!formErrors.clinicName}
                helperText={formErrors.clinicName || 'Enter the name of the clinic'}
                required
                InputLabelProps={{
                  shrink: true,
                }}
              />
            </Grid>
          )}

          {/* Clinician Tags - Show for clinician role */}
          {isClinicianTagsRequired(formData.role) && (
            <Grid item xs={12}>
              <FormControl fullWidth error={!!formErrors.clinicianTags} size="small">
                <InputLabel id="clinician-tags-label">Clinician Tags</InputLabel>
                <Select
                  labelId="clinician-tags-label"
                  name="clinicianTags"
                  multiple
                  value={formData.clinicianTags}
                  onChange={handleChange}
                  label="Clinician Tags"
                  required
                  renderValue={(selected) => selected.join(', ')}
                >
                  {clinicianTagOptions.map((tag) => (
                    <MenuItem key={tag} value={tag}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <input
                          type="checkbox"
                          checked={formData.clinicianTags.indexOf(tag) > -1}
                          readOnly
                          style={{ marginRight: 8 }}
                        />
                        {tag}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
                {formErrors.clinicianTags && <FormHelperText>{formErrors.clinicianTags}</FormHelperText>}
                {!formErrors.clinicianTags && (
                  <FormHelperText>
                    Select one or more specializations for this clinician
                  </FormHelperText>
                )}
              </FormControl>
            </Grid>
          )}

          {/* Active Status Toggle */}
          <Grid item xs={12}>
            <FormControlLabel
              control={
                <Switch
                  checked={formData.active}
                  onChange={handleToggle}
                  name="active"
                  color="primary"
                   size='small'
                />
              }
              label="Active Account"
            />
          </Grid>
        </Grid>

        {/* Password Section - Only show when NOT in edit mode */}
        {!isEditMode && (
          <>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                  Password
                </Typography>
                <Divider sx={{ mb: 2 }} />
              </Grid>
            </Grid>
            <Grid container spacing={3} sx={{p:2}}>
              {/* Password Fields */}
              <Grid item xs={12} md={6}>
                <TextField
                size='small'
                  fullWidth
                  label="Password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                  error={!!formErrors.password}
                  helperText={formErrors.password}
                  required
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                size='small'
                  fullWidth
                  label="Confirm Password"
                  name="confirmPassword"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  error={!!formErrors.confirmPassword}
                  helperText={formErrors.confirmPassword}
                  required
                />
              </Grid>
            </Grid>
          </>
        )}

        {/* Form Actions */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 4, gap: 2 }}>
          <Button
            variant="outlined"
            onClick={onCancel}
            color='secondary'
            size='small'
            disabled={loading}
            startIcon={<CancelIcon />}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            color="primary"
            size='small'
            disabled={loading}
            startIcon={<SaveIcon />}
            sx={{ fontWeight: 'bold' }}
          >
            {loading ? 'Saving...' : isEditMode ? 'Update User' : 'Create User'}
          </Button>
        </Box>
      </Box>
    </Paper>
  );
};

export default UserForm;