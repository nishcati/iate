import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Container,
  InputAdornment,
  IconButton,
  Alert,
  CircularProgress,
  Checkbox,
  FormControlLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import { Visibility, VisibilityOff, Close } from '@mui/icons-material';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useFlashcardAuth } from '../../../contexts/FlashcardAuthContext';
import logo_nish from '../../../assets/images/logo_nish.png';

// Fixed colors for flashcard section (no dark mode)
const colors = {
  primary: '#6B46C1',
  primaryDark: '#553C9A',
  primaryLight: '#8B5CF6',
  background: '#FFFFFF',
  lightBg: '#F7FAFC',
  text: '#2D3748',
  textSecondary: '#718096',
  error: '#E53E3E',
  success: '#38A169',
  warning: '#D69E2E',
};

const validationSchema = yup.object({
  email: yup
    .string()
    .email('Enter a valid email')
    .required('Email is required'),
  password: yup
    .string()
    .min(6, 'Password should be of minimum 6 characters length')
    .required('Password is required'),
});

const FlashcardLogin = () => {

  const navigate = useNavigate();
  const {
    login,
    isLoading,
    error: authError,
    isAuthenticated,
    isInitialized,
    token,
    clearError,
    createSampleUser,
    forgotPassword
  } = useFlashcardAuth();

  const [showPassword, setShowPassword] = React.useState(false);
  const [error, setError] = React.useState(null);
  const [forgotPasswordOpen, setForgotPasswordOpen] = React.useState(false);
  const [forgotPasswordEmail, setForgotPasswordEmail] = React.useState('');
  const [forgotPasswordError, setForgotPasswordError] = React.useState(null);
  const [forgotPasswordSuccess, setForgotPasswordSuccess] = React.useState(null);
  const [forgotPasswordLoading, setForgotPasswordLoading] = React.useState(false);

  // Use ref to prevent multiple navigation attempts
  const hasNavigated = useRef(false);

  useEffect(() => {
    if (!isInitialized || hasNavigated.current) {
      return;
    }

    const isActuallyAuthenticated = isAuthenticated && token && 
      token !== 'null' && token !== 'undefined' && token.trim() !== '';

    if (isActuallyAuthenticated) {
      hasNavigated.current = true;
      navigate('/flashcard/dashboard', { replace: true });
    }
  }, [isAuthenticated, isInitialized, token, navigate]);

  useEffect(() => {
    clearError();
    setError(null);
    hasNavigated.current = false;
  }, []);

  const formik = useFormik({
    initialValues: {
      email: '',
      password: '',
      remember: false,
    },
    validationSchema: validationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        setError(null);
        clearError();

        console.log('Attempting login with:', { email: values.email, rememberMe: values.remember });

        const result = await login({
          email: values.email,
          password: values.password,
          rememberMe: values.remember
        });

        console.log('Login successful:', result);
      } catch (err) {
        console.error('Login error:', err);
        const errorMessage = err instanceof Error
          ? err.message
          : 'Failed to sign in. Please check your credentials.';
        setError(errorMessage);
      } finally {
        setSubmitting(false);
      }
    },
  });

  const handleCreateSampleUser = async () => {
    try {
      setError(null);
      clearError();
      
      const result = await createSampleUser();
      console.log('Sample user created:', result);
      
      formik.setValues({
        email: 'test@example.com',
        password: 'password123',
        remember: false
      });
      
      setError(null);
      alert('Sample user created! You can now login with the pre-filled credentials.');
    } catch (err) {
      console.error('Error creating sample user:', err);
      const errorMessage = err instanceof Error 
        ? err.message 
        : 'Failed to create sample user.';
      setError(errorMessage);
    }
  };

  const handleDemoLogin = () => {
    formik.setValues({
      email: 'demo@teacher.com',
      password: 'password123',
      remember: false
    });
  };

  const handleForgotPasswordOpen = () => {
    setForgotPasswordOpen(true);
    setForgotPasswordError(null);
    setForgotPasswordSuccess(null);
    setForgotPasswordEmail('');
  };

  const handleForgotPasswordClose = () => {
    setForgotPasswordOpen(false);
    setForgotPasswordError(null);
    setForgotPasswordSuccess(null);
    setForgotPasswordEmail('');
  };

  const handleForgotPasswordSubmit = async () => {
    setForgotPasswordError(null);
    setForgotPasswordSuccess(null);

    // Validate email
    if (!forgotPasswordEmail || !forgotPasswordEmail.trim()) {
      setForgotPasswordError('Please enter your email address');
      return;
    }

    const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(forgotPasswordEmail)) {
      setForgotPasswordError('Please enter a valid email address');
      return;
    }

    try {
      setForgotPasswordLoading(true);
      await forgotPassword(forgotPasswordEmail);
      setForgotPasswordSuccess('A new temporary password has been sent to your email. Please check your inbox.');

      // Close dialog after 3 seconds
      setTimeout(() => {
        handleForgotPasswordClose();
      }, 3000);
    } catch (err) {
      console.error('Forgot password error:', err);
      const errorMessage = err instanceof Error
        ? err.message
        : 'Failed to send reset email. Please try again.';
      setForgotPasswordError(errorMessage);
    } finally {
      setForgotPasswordLoading(false);
    }
  };

  // Show loading during initialization
  if (!isInitialized) {
    return (
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '100vh',
        bgcolor: colors.lightBg,
      }}>
        <CircularProgress size={40} sx={{ color: colors.primary }} />
      </Box>
    );
  }

  return (
    <Box
      data-flashcard-section="true"
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: `${colors.lightBg} !important`,
        position: 'relative',
        overflow: 'hidden',
        py: { xs: 2, sm: 3, md: 4 },
        px: { xs: 2, sm: 3 },
        // Force override any dark mode styles
        '& *': {
          colorScheme: 'light !important',
        },
        // Reset any global dark mode text colors
        color: `${colors.text} !important`,
      }}
    >
      {/* Decorative curved shapes - Responsive with Theme */}
      <Box
        sx={{
          position: 'absolute',
          top: { xs: -50, sm: -75, md: -100 },
          left: { xs: -50, sm: -75, md: -100 },
          width: { xs: '200px', sm: '300px', md: '400px' },
          height: { xs: '200px', sm: '300px', md: '400px' },
          borderRadius: '50%',
          background: `linear-gradient(45deg, ${colors.primary} 30%, ${colors.primaryLight} 90%)`,
          opacity: 0.1,
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          bottom: { xs: -50, sm: -75, md: -100 },
          right: { xs: -50, sm: -75, md: -100 },
          width: { xs: '250px', sm: '350px', md: '500px' },
          height: { xs: '250px', sm: '350px', md: '500px' },
          borderRadius: '50%',
          background: `linear-gradient(45deg, ${colors.primaryLight} 30%, ${colors.primary} 90%)`,
          opacity: 0.1,
        }}
      />

      <Container 
        maxWidth="lg"
        sx={{
          px: { xs: 0, sm: 2 },
        }}
      >
        <Paper
          elevation={3}
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            borderRadius: { xs: 2, sm: 3, md: 4 },
            overflow: 'hidden',
            bgcolor: colors.primary,
            color: 'white',
            position: 'relative',
            maxWidth: { xs: '100%', sm: '540px', md: '100%' },
            mx: 'auto',
          }}
        >
          {/* Left section - Brand Information */}
          <Box
            sx={{
              width: { xs: '100%', md: '50%' },
              p: { xs: 3, sm: 4, md: 6 },
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: { xs: 'center', md: 'flex-start' },
              textAlign: { xs: 'center', md: 'left' },
            }}
          >
            <Box
              component="img"
              src={logo_nish}
              alt="Logo"
              sx={{
                width: { xs: 70, sm: 80, md: 100 },
                height: 'auto',
                mb: { xs: 2, sm: 3, md: 4 },
                filter: 'brightness(0) invert(1)',
              }}
            />
            
            <Typography 
              variant="h4" 
              gutterBottom 
              sx={{ 
                fontWeight: 600,
                fontSize: { xs: '1.5rem', sm: '1.75rem', md: '2.125rem' },
              }}
            >
              Welcome to IATE
            </Typography>
            
            <Typography 
              variant="h4" 
              gutterBottom 
              sx={{ 
                fontWeight: 600,
                fontSize: { xs: '1.5rem', sm: '1.75rem', md: '2.125rem' },
              }}
            >
              Flashcard Platform
            </Typography>
            
            <Typography 
              variant="h4" 
              sx={{ 
                color: 'rgba(255, 255, 255, 0.8)', 
                fontWeight: 600, 
                mb: { xs: 2, sm: 3, md: 4 },
                fontSize: { xs: '1.25rem', sm: '1.5rem', md: '2.125rem' },
              }}
            >
              For Teachers & Parents
            </Typography>

            <Typography 
              variant="body1" 
              sx={{ 
                mb: { xs: 3, sm: 3, md: 4 }, 
                opacity: 0.9,
                fontSize: { xs: '0.875rem', sm: '1rem' },
                maxWidth: { xs: '100%', md: '90%' },
              }}
            >
              Create engaging flashcards, worksheets, and activity cards for early intervention programs and kids' learning.
            </Typography>

            <Box 
              sx={{ 
                display: 'flex', 
                gap: { xs: 1, sm: 1.5, md: 2 }, 
                mt: { xs: 1, sm: 2 }, 
                flexWrap: 'wrap',
                justifyContent: { xs: 'center', md: 'flex-start' },
                width: '100%',
              }}
            >
              <Button
                variant="outlined"
                sx={{
                  color: 'white',
                  borderColor: 'rgba(255,255,255,0.3)',
                  fontSize: { xs: '0.75rem', sm: '0.875rem' },
                  px: { xs: 2, sm: 3 },
                  py: { xs: 0.75, sm: 1 },
                  '&:hover': {
                    borderColor: 'white',
                    bgcolor: 'rgba(255,255,255,0.1)',
                  },
                }}
              >
                Platform Features
              </Button>
              
              <Button
                variant="outlined"
                onClick={() => navigate('/flashcard-about')}
                sx={{
                  color: 'white',
                  borderColor: 'rgba(255,255,255,0.3)',
                  fontSize: { xs: '0.75rem', sm: '0.875rem' },
                  px: { xs: 2, sm: 3 },
                  py: { xs: 0.75, sm: 1 },
                  '&:hover': {
                    borderColor: 'white',
                    bgcolor: 'rgba(255,255,255,0.1)',
                  },
                }}
              >
                Learn More
              </Button>
              
              {/* Development helper buttons */}
              {process.env.NODE_ENV === 'development' && (
                <>
                  <Button
                    variant="outlined"
                    onClick={handleDemoLogin}
                    sx={{
                      color: 'white',
                      borderColor: 'rgba(255,255,255,0.3)',
                      fontSize: { xs: '0.75rem', sm: '0.875rem' },
                      px: { xs: 2, sm: 3 },
                      py: { xs: 0.75, sm: 1 },
                      '&:hover': {
                        borderColor: 'white',
                        bgcolor: 'rgba(255,255,255,0.1)',
                      },
                    }}
                  >
                    Demo Login
                  </Button>
                  <Button
                    variant="outlined"
                    onClick={handleCreateSampleUser}
                    disabled={isLoading}
                    sx={{
                      color: 'white',
                      borderColor: 'rgba(255,255,255,0.3)',
                      fontSize: { xs: '0.75rem', sm: '0.875rem' },
                      px: { xs: 2, sm: 3 },
                      py: { xs: 0.75, sm: 1 },
                      '&:hover': {
                        borderColor: 'white',
                        bgcolor: 'rgba(255,255,255,0.1)',
                      },
                    }}
                  >
                    Create Sample User
                  </Button>
                </>
              )}
            </Box>
          </Box>

          {/* Right section - Login form */}
          <Box
            sx={{
              width: { xs: '100%', md: '50%' },
              p: { xs: 3, sm: 4, md: 6 },
              bgcolor: colors.primaryDark,
              borderRadius: { 
                xs: 0, 
                md: '30px 0 0 30px' 
              },
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }}
          >
            <Typography
              variant="h5"
              gutterBottom
              sx={{
                color: 'white !important',
                mb: { xs: 2, sm: 3, md: 4 },
                fontSize: { xs: '1.25rem', sm: '1.5rem' },
                textAlign: { xs: 'center', md: 'left' },
              }}
            >
              Login to IATE Platform
            </Typography>

            {(error || authError) && (
              <Alert 
                severity="error" 
                sx={{ 
                  mb: 2,
                  '& .MuiAlert-message': {
                    color: colors.error,
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                  }
                }}
                onClose={() => {
                  setError(null);
                  clearError();
                }}
              >
                {error || authError}
              </Alert>
            )}

            <Box
              component="form"
              onSubmit={formik.handleSubmit}
              noValidate
            >
              {/* Email Field */}
              <Typography
                sx={{
                  color: 'white !important',
                  mb: 1,
                  fontSize: { xs: '0.875rem', sm: '1rem' },
                }}
              >
                Your Email
              </Typography>
              <TextField
                fullWidth
                id="email"
                name="email"
                autoComplete="email"
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.email && Boolean(formik.errors.email)}
                helperText={formik.touched.email && formik.errors.email}
                placeholder="Enter your email address"
                sx={{
                  mb: { xs: 2, sm: 3 },
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: 'rgba(255,255,255,0.1)',
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                    '& fieldset': {
                      borderColor: 'rgba(255,255,255,0.3)',
                    },
                    '&:hover fieldset': {
                      borderColor: 'rgba(255,255,255,0.5)',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: colors.primaryLight,
                    },
                  },
                  '& .MuiInputBase-input': {
                    color: 'white !important',
                    py: { xs: 1.5, sm: 1.75 },
                    '&::placeholder': {
                      color: 'rgba(255,255,255,0.5) !important',
                      fontSize: { xs: '0.875rem', sm: '1rem' },
                    },
                  },
                  '& .MuiInputLabel-root': {
                    color: 'rgba(255,255,255,0.7)',
                  },
                  '& .MuiFormHelperText-root': {
                    color: colors.primaryLight,
                    fontSize: { xs: '0.75rem', sm: '0.875rem' },
                  },
                }}
              />

              {/* Password Field */}
              <Typography
                sx={{
                  color: 'white !important',
                  mb: 1,
                  fontSize: { xs: '0.875rem', sm: '1rem' },
                }}
              >
                Your Password
              </Typography>
              <TextField
                fullWidth
                name="password"
                type={showPassword ? 'text' : 'password'}
                id="password"
                autoComplete="current-password"
                value={formik.values.password}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.password && Boolean(formik.errors.password)}
                helperText={formik.touched.password && formik.errors.password}
                placeholder="Enter your password"
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                        sx={{ 
                          color: 'rgba(255,255,255,0.7)',
                          p: { xs: 1, sm: 1.5 },
                        }}
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={{
                  mb: { xs: 1.5, sm: 2 },
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: 'rgba(255,255,255,0.1)',
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                    '& fieldset': {
                      borderColor: 'rgba(255,255,255,0.3)',
                    },
                    '&:hover fieldset': {
                      borderColor: 'rgba(255,255,255,0.5)',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: colors.primaryLight,
                    },
                  },
                  '& .MuiInputBase-input': {
                    color: 'white !important',
                    py: { xs: 1.5, sm: 1.75 },
                    '&::placeholder': {
                      color: 'rgba(255,255,255,0.5) !important',
                      fontSize: { xs: '0.875rem', sm: '1rem' },
                    },
                  },
                  '& .MuiFormHelperText-root': {
                    color: colors.primaryLight,
                    fontSize: { xs: '0.75rem', sm: '0.875rem' },
                  },
                }}
              />

              {/* Remember Me & Forgot Password */}
              <Box 
                sx={{ 
                  display: 'flex', 
                  flexDirection: { xs: 'column', sm: 'row' },
                  justifyContent: 'space-between', 
                  mb: { xs: 2, sm: 3 }, 
                  alignItems: { xs: 'flex-start', sm: 'center' },
                  gap: { xs: 1, sm: 0 },
                }}
              >
                <FormControlLabel
                  control={
                    <Checkbox
                      name="remember"
                      checked={formik.values.remember}
                      onChange={formik.handleChange}
                      sx={{
                        color: 'rgba(255,255,255,0.7)',
                        '&.Mui-checked': {
                          color: colors.primaryLight,
                        },
                        p: { xs: 0.5, sm: 1 },
                      }}
                    />
                  }
                  label="Remember me"
                  sx={{
                    color: 'rgba(255,255,255,0.7) !important',
                    '& .MuiFormControlLabel-label': {
                      fontSize: { xs: '0.875rem', sm: '1rem' },
                      color: 'rgba(255,255,255,0.7) !important',
                    },
                  }}
                />
                <Button
                  onClick={handleForgotPasswordOpen}
                  sx={{
                    color: colors.primaryLight,
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                    px: { xs: 1, sm: 2 },
                    py: { xs: 0.5, sm: 1 },
                    minWidth: 'auto',
                    '&:hover': {
                      bgcolor: 'rgba(255,255,255,0.1)',
                    },
                  }}
                >
                  Forgot Password?
                </Button>
              </Box>

              {/* Login Button */}
              <Button
                fullWidth
                type="submit"
                variant="contained"
                disabled={isLoading || formik.isSubmitting}
                sx={{
                  height: { xs: 44, sm: 48 },
                  bgcolor: colors.primaryLight,
                  color: 'white',
                  fontSize: { xs: '0.875rem', sm: '1rem' },
                  fontWeight: 600,
                  boxShadow: 'none',
                  '&:hover': {
                    bgcolor: colors.primary,
                    boxShadow: `0 4px 12px ${colors.primary}40`,
                  },
                  '&:disabled': {
                    bgcolor: 'rgba(139,92,246,0.5)',
                    color: 'rgba(255,255,255,0.5)',
                  },
                }}
              >
                {(isLoading || formik.isSubmitting) ? (
                  <CircularProgress size={24} color="inherit" />
                ) : (
                  'Login to Platform'
                )}
              </Button>
            </Box>
          </Box>
        </Paper>
      </Container>

      {/* Forgot Password Dialog */}
      <Dialog
        open={forgotPasswordOpen}
        onClose={handleForgotPasswordClose}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            bgcolor: colors.background,
          }
        }}
      >
        <DialogTitle
          sx={{
            bgcolor: colors.primary,
            color: 'white',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            py: 2,
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Forgot Password
          </Typography>
          <IconButton
            onClick={handleForgotPasswordClose}
            sx={{ color: 'white' }}
            size="small"
          >
            <Close />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ pt: 3, pb: 2 }}>
          <Typography sx={{ mb: 3, color: colors.text }}>
            Enter your email address and we'll send you a new temporary password.
          </Typography>

          {forgotPasswordError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {forgotPasswordError}
            </Alert>
          )}

          {forgotPasswordSuccess && (
            <Alert severity="success" sx={{ mb: 2 }}>
              {forgotPasswordSuccess}
            </Alert>
          )}

          <TextField
            fullWidth
            label="Email Address"
            type="email"
            value={forgotPasswordEmail}
            onChange={(e) => setForgotPasswordEmail(e.target.value)}
            placeholder="Enter your email address"
            disabled={forgotPasswordLoading || forgotPasswordSuccess}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && !forgotPasswordLoading && !forgotPasswordSuccess) {
                handleForgotPasswordSubmit();
              }
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                '&.Mui-focused fieldset': {
                  borderColor: colors.primary,
                },
              },
              '& .MuiInputLabel-root.Mui-focused': {
                color: colors.primary,
              },
            }}
          />
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button
            onClick={handleForgotPasswordClose}
            disabled={forgotPasswordLoading}
            sx={{
              color: colors.text,
              '&:hover': {
                bgcolor: colors.lightBg,
              },
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleForgotPasswordSubmit}
            variant="contained"
            disabled={forgotPasswordLoading || forgotPasswordSuccess}
            sx={{
              bgcolor: colors.primary,
              color: 'white',
              px: 3,
              '&:hover': {
                bgcolor: colors.primaryDark,
              },
              '&:disabled': {
                bgcolor: 'rgba(107,70,193,0.5)',
                color: 'rgba(255,255,255,0.5)',
              },
            }}
          >
            {forgotPasswordLoading ? (
              <CircularProgress size={24} color="inherit" />
            ) : (
              'Send Reset Email'
            )}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default FlashcardLogin;