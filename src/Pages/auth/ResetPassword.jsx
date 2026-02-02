// src/pages/auth/ResetPassword.jsx
import React, { useState, useContext } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { 
  Box, 
  Button, 
  TextField, 
  Typography, 
  Link, 
  CircularProgress,
  Alert
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../../contexts/AuthContext';

const ResetPassword = () => {
  const { t } = useTranslation();
  const { token } = useParams();
  const { resetPassword, loading, error } = useContext(AuthContext);
  
  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: ''
  });
  
  const [formErrors, setFormErrors] = useState({
    password: '',
    confirmPassword: ''
  });
  
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    // Clear errors when user types
    setFormErrors({ ...formErrors, [name]: '' });
  };

  const validate = () => {
    let valid = true;
    const errors = { ...formErrors };
    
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (validate()) {
      const result = await resetPassword(
        token,
        formData.password,
        formData.confirmPassword
      );
      
      if (result) {
        setSuccess(true);
      }
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1, width: '100%' }}>
      <Typography component="h2" variant="h5" gutterBottom align="center">
        {t('auth.resetPasswordTitle', 'Reset Password')}
      </Typography>
      
      {success ? (
        <Box>
          <Alert severity="success" sx={{ mb: 2 }}>
            {t('auth.passwordResetSuccess', 'Your password has been reset successfully')}
          </Alert>
          <Button
            component={RouterLink}
            to="/login"
            fullWidth
            variant="contained"
            sx={{ mt: 3, mb: 2 }}
          >
            {t('auth.goToLogin', 'Go to Login')}
          </Button>
        </Box>
      ) : (
        <>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          
          <TextField
            margin="normal"
            required
            fullWidth
            name="password"
            label={t('auth.newPassword', 'New Password')}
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
          
          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{ mt: 3, mb: 2 }}
            disabled={loading}
          >
            {loading ? (
              <CircularProgress size={24} />
            ) : (
              t('auth.resetPassword', 'Reset Password')
            )}
          </Button>
          
          <Box mt={2} textAlign="center">
            <Link component={RouterLink} to="/login" variant="body2">
              {t('auth.backToLogin', 'Back to Login')}
            </Link>
          </Box>
        </>
      )}
    </Box>
  );
};

export default ResetPassword;