// src/pages/auth/ForgotPassword.jsx
import React, { useState, useContext } from 'react';
import { Link as RouterLink } from 'react-router-dom';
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

const ForgotPassword = () => {
  const { t } = useTranslation();
  const { forgotPassword, loading, error } = useContext(AuthContext);
  
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setEmail(e.target.value);
    setEmailError('');
  };

  const validate = () => {
    let valid = true;
    
    if (!email) {
      setEmailError(t('validation.required', 'Email is required'));
      valid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setEmailError(t('validation.invalidEmail', 'Invalid email address'));
      valid = false;
    }
    
    return valid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (validate()) {
      const result = await forgotPassword(email);
      if (result) {
        setSuccess(true);
      }
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1, width: '100%' }}>
      <Typography component="h2" variant="h5" gutterBottom align="center">
        {t('auth.forgotPasswordTitle', 'Forgot Password')}
      </Typography>
      
      {success ? (
        <Box>
          <Alert severity="success" sx={{ mb: 2 }}>
            {t('auth.resetLinkSent', 'Password reset link has been sent to your email')}
          </Alert>
          <Button
            component={RouterLink}
            to="/login"
            fullWidth
            variant="contained"
            sx={{ mt: 3, mb: 2 }}
          >
            {t('auth.backToLogin', 'Back to Login')}
          </Button>
        </Box>
      ) : (
        <>
          <Typography variant="body2" sx={{ mb: 3 }}>
            {t('auth.forgotPasswordInstructions', 'Enter your email address and we\'ll send you a link to reset your password.')}
          </Typography>
          
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          
          <TextField
            margin="normal"
            required
            fullWidth
            id="email"
            label={t('auth.email', 'Email Address')}
            name="email"
            autoComplete="email"
            autoFocus
            value={email}
            onChange={handleChange}
            error={!!emailError}
            helperText={emailError}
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
              t('auth.sendResetLink', 'Send Reset Link')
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

export default ForgotPassword;