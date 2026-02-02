// src/pages/auth/Register.jsx
import React, { useState, useContext } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { 
  Box, 
  Button, 
  TextField, 
  Typography, 
  Link, 
  CircularProgress,
  Alert,
  Stepper,
  Step,
  StepLabel
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../../contexts/AuthContext';

const Register = () => {
  const { t } = useTranslation();
  const { register, loading, error } = useContext(AuthContext);
  const [activeStep, setActiveStep] = useState(0);
  
  const steps = [
    t('auth.institutionInfo', 'Institution Information'),
    t('auth.adminInfo', 'Admin Information')
  ];
  
  const [formData, setFormData] = useState({
    institutionName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  
  const [formErrors, setFormErrors] = useState({
    institutionName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    // Clear errors when user types
    setFormErrors({ ...formErrors, [name]: '' });
  };

  const validateInstitutionStep = () => {
    let valid = true;
    const errors = { ...formErrors };
    
    if (!formData.institutionName) {
      errors.institutionName = t('validation.required', 'Institution name is required');
      valid = false;
    }
    
    setFormErrors(errors);
    return valid;
  };

  const validateAdminStep = () => {
    let valid = true;
    const errors = { ...formErrors };
    
    if (!formData.email) {
      errors.email = t('validation.required', 'Email is required');
      valid = false;
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = t('validation.invalidEmail', 'Invalid email address');
      valid = false;
    }
    
    if (!formData.password) {
      errors.password = t('validation.required', 'Password is required');
      valid = false;
    } else if (formData.password.length < 8) {
      errors.password = t('validation.passwordLength', 'Password must be at least 8 characters');
      valid = false;
    }
    
    if (!formData.confirmPassword) {
      errors.confirmPassword = t('validation.required', 'Please confirm your password');
      valid = false;
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = t('validation.passwordsNotMatch', 'Passwords do not match');
      valid = false;
    }
    
    setFormErrors(errors);
    return valid;
  };

  const handleNext = () => {
    if (activeStep === 0 && validateInstitutionStep()) {
      setActiveStep((prevStep) => prevStep + 1);
    }
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('Form Data:', formData);
    
    if (activeStep === 1 && validateAdminStep()) {
      await register(
        formData.institutionName,
        formData.email,
        formData.password,
        formData.confirmPassword
      );
    }
  };

  return (
    <Box sx={{ width: '100%', mt: 1 }}>
      <Typography component="h2" variant="h5" gutterBottom align="center">
        {t('auth.registerTitle', 'Register Institution')}
      </Typography>
      
      <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
        {steps.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>
      
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      
      <Box component="form" onSubmit={handleSubmit}>
        {activeStep === 0 ? (
          <Box>
            <TextField
              margin="normal"
              required
              fullWidth
              id="institutionName"
              label={t('auth.institutionName', 'Institution Name')}
              name="institutionName"
              autoFocus
              value={formData.institutionName}
              onChange={handleChange}
              error={!!formErrors.institutionName}
              helperText={formErrors.institutionName}
            />
            
            <Button
              fullWidth
              variant="contained"
              sx={{ mt: 3, mb: 2 }}
              onClick={handleNext}
            >
              {t('common.next', 'Next')}
            </Button>
          </Box>
        ) : (
          <Box>
            <TextField
              margin="normal"
              required
              fullWidth
              id="email"
              label={t('auth.email', 'Admin Email Address')}
              name="email"
              autoComplete="email"
              value={formData.email}
              onChange={handleChange}
              error={!!formErrors.email}
              helperText={formErrors.email}
            />
            
            <TextField
              margin="normal"
              required
              fullWidth
              name="password"
              label={t('auth.password', 'Password')}
              type="password"
              id="password"
              value={formData.password}
              onChange={handleChange}
              error={!!formErrors.password}
              helperText={formErrors.password}
            />
            
            <TextField
              margin="normal"
              required
              fullWidth
              name="confirmPassword"
              label={t('auth.confirmPassword', 'Confirm Password')}
              type="password"
              id="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              error={!!formErrors.confirmPassword}
              helperText={formErrors.confirmPassword}
            />
            
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3, mb: 2 }}>
              <Button
                variant="outlined"
                onClick={handleBack}
              >
                {t('common.back', 'Back')}
              </Button>
              
              <Button
                type="submit"
                variant="contained"
                disabled={loading}
              >
                {loading ? (
                  <CircularProgress size={24} />
                ) : (
                  t('auth.register', 'Register')
                )}
              </Button>
            </Box>
          </Box>
        )}
        
        <Box mt={2} textAlign="center">
          <Link component={RouterLink} to="/login" variant="body2">
            {t('auth.haveAccount', 'Already have an account? Sign In')}
          </Link>
        </Box>
      </Box>
    </Box>
  );
};

export default Register;