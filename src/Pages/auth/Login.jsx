// src/Pages/auth/Login.jsx
import React, { useState, useContext, useEffect } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { 
  Box, 
  Button, 
  TextField, 
  Typography, 
  Link, 
  CircularProgress,
  Alert,
  Container,
  Paper,
  Divider,
  IconButton,
  InputAdornment,
  CssBaseline,
  Fade,
  Zoom,
  Grow,
  Switch,
  Tooltip,
  FormControlLabel,
  Checkbox
} from '@mui/material';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../../contexts/AuthContext';

// Icons
import EmailIcon from '@mui/icons-material/Email';
import LockIcon from '@mui/icons-material/Lock';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import TranslateIcon from '@mui/icons-material/Translate';
import LoginIcon from '@mui/icons-material/Login';
import BusinessIcon from '@mui/icons-material/Business';
import SecurityIcon from '@mui/icons-material/Security';
import PersonIcon from '@mui/icons-material/Person';

const Login = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { login, loading, error, clearError, isAuthenticated } = useContext(AuthContext);
  
  // Form state
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });
  
  const [formErrors, setFormErrors] = useState({
    email: '',
    password: ''
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Theme settings
  const [darkMode, setDarkMode] = useState(() => {
    const savedMode = localStorage.getItem('darkMode');
    return savedMode ? JSON.parse(savedMode) : false;
  });
  
  // Language settings
  const languages = [
    { code: 'EN', label: 'English' },
    { code: 'ES', label: 'Español' },
    { code: 'FR', label: 'Français' },
    { code: 'DE', label: 'Deutsch' },
    { code: 'ZH', label: '中文' },
    { code: 'JA', label: '日本語' },
    { code: 'AR', label: 'العربية' }
  ];
  const [currentLang, setCurrentLang] = useState('EN');
  
  // Demo credentials - All use password: Test123!
  const demoCredentials = [
    // SuperAdmin
    { label: 'SuperAdmin', email: 'admin@system.com', password: 'Test123!', role: 'admin', bg: '#ff006e' },

    // Company Admins
    { label: 'Company Admin 1', email: 'john.anderson@meditech.com', password: 'Test123!', role: 'company_admin', bg: '#3a86ff' },
    { label: 'Company Admin 2', email: 'sarah.martinez@mobility-innovations.com', password: 'Test123!', role: 'company_admin', bg: '#3a86ff' },
    { label: 'Company Admin 3', email: 'michael.chen@accessability.com', password: 'Test123!', role: 'company_admin', bg: '#3a86ff' },

    // Company Staff
    { label: 'Company Staff 1', email: 'emily.johnson@meditech.com', password: 'Test123!', role: 'company_staff', bg: '#06a77d' },
    { label: 'Company Staff 2', email: 'jennifer.lee@mobility-innovations.com', password: 'Test123!', role: 'company_staff', bg: '#06a77d' },
    { label: 'Company Staff 3', email: 'maria.rodriguez@accessability.com', password: 'Test123!', role: 'company_staff', bg: '#06a77d' },

    // Institution Admins
    { label: 'Institution Admin 1', email: 'susan.williams@bostonmedical.org', password: 'Test123!', role: 'institution', bg: '#f77f00' },
    { label: 'Institution Admin 2', email: 'thomas.jackson@cali-rehab.org', password: 'Test123!', role: 'institution', bg: '#f77f00' },
    { label: 'Institution Admin 3', email: 'rachel.kim@seattle-at.org', password: 'Test123!', role: 'institution', bg: '#f77f00' },

    // Clinicians
    { label: 'Clinician 1', email: 'emily.patterson@bostonmedical.org', password: 'Test123!', role: 'clinician', bg: '#7209b7' },
    { label: 'Clinician 2', email: 'laura.bennett@cali-rehab.org', password: 'Test123!', role: 'clinician', bg: '#7209b7' },
    { label: 'Clinician 3', email: 'michelle.young@seattle-at.org', password: 'Test123!', role: 'clinician', bg: '#7209b7' },

    // Clinic Users
    { label: 'Clinic User 1', email: 'rachel@downtown-therapy.com', password: 'Test123!', role: 'clinic', bg: '#d90429' },
    { label: 'Clinic User 2', email: 'jonathan@mobility-specialists.com', password: 'Test123!', role: 'clinic', bg: '#d90429' },
    { label: 'Clinic User 3', email: 'samantha@adaptive-care.com', password: 'Test123!', role: 'clinic', bg: '#d90429' }
  ];
  
  // Theme creation based on dark/light mode
  const theme = createTheme({
    palette: {
      mode: darkMode ? 'dark' : 'light',
      primary: { 
        main: '#3a86ff',
        light: '#6ba3ff',
        dark: '#0056d9',
        contrastText: '#fff'
      },
      secondary: { 
        main: '#ff006e',
        light: '#ff4a95',
        dark: '#c6004a',
        contrastText: '#fff'
      },
      success: {
        main: '#4caf50',
        light: '#81c784',
        dark: '#388e3c'
      },
      warning: {
        main: '#ff9800',
        light: '#ffb74d',
        dark: '#f57c00'
      },
      error: {
        main: '#f44336',
        light: '#e57373',
        dark: '#d32f2f'
      },
      info: {
        main: '#2196f3',
        light: '#64b5f6',
        dark: '#1976d2'
      },
      background: { 
        default: darkMode ? '#0f0f0f' : '#f5f8fc', 
        paper: darkMode ? '#1a1a1a' : '#ffffff' 
      },
      text: { 
        primary: darkMode ? '#f1f1f1' : '#2b2d42', 
        secondary: darkMode ? '#b0b0b0' : '#8d99ae' 
      }
    },
    typography: {
      fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
      h1: { 
        fontSize: '2.5rem', 
        fontWeight: 600,
        letterSpacing: '-0.025em',
        marginBottom: '1.5rem'
      },
      h4: {
        fontWeight: 500,
        letterSpacing: '-0.02em'
      },
      h5: { 
        fontSize: '1.25rem', 
        fontWeight: 600,
        letterSpacing: '-0.015em'
      },
      h6: {
        fontWeight: 600,
        fontSize: '1.1rem',
        letterSpacing: '-0.015em'
      },
      body1: { 
        fontSize: '1rem',
        lineHeight: 1.6
      },
      body2: { 
        fontSize: '0.875rem',
        lineHeight: 1.5 
      },
      button: {
        textTransform: 'none',
        fontWeight: 500,
        letterSpacing: '0.02em'
      }
    },
    shape: {
      borderRadius: 12
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            padding: '0.75rem 1.5rem',
            fontWeight: 600,
            fontSize: '0.95rem',
            transition: 'all 0.2s ease-in-out'
          },
          contained: {
            boxShadow: 'none',
            '&:hover': {
              boxShadow: '0 8px 25px -8px rgba(58,134,255,0.4)',
              transform: 'translateY(-1px)'
            },
            '&:active': {
              transform: 'translateY(0px)'
            }
          },
          outlined: {
            borderWidth: '1.5px',
            '&:hover': {
              borderWidth: '1.5px',
              backgroundColor: 'rgba(58,134,255,0.04)'
            }
          }
        }
      },
      MuiPaper: {
        defaultProps: {
          elevation: 0
        },
        styleOverrides: {
          root: {
            border: darkMode ? '1px solid #333' : '1px solid #e1e5e9',
            boxShadow: darkMode 
              ? '0 20px 40px rgba(0,0,0,0.3)' 
              : '0 20px 40px rgba(0,0,0,0.08)',
            backdropFilter: 'blur(10px)',
            background: darkMode 
              ? 'rgba(26, 26, 26, 0.95)' 
              : 'rgba(255, 255, 255, 0.95)'
          }
        }
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              borderRadius: 12,
              transition: 'all 0.2s ease-in-out',
              '&:hover': {
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: darkMode ? '#555' : '#c4c4c4'
                }
              },
              '&.Mui-focused': {
                '& .MuiOutlinedInput-notchedOutline': {
                  borderWidth: '2px'
                }
              }
            }
          }
        }
      },
      MuiLink: {
        styleOverrides: {
          root: {
            textDecoration: 'none',
            fontWeight: 500,
            transition: 'color 0.2s ease-in-out',
            '&:hover': {
              textDecoration: 'underline'
            }
          }
        }
      },
      MuiAlert: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            border: '1px solid',
            borderColor: 'inherit'
          }
        }
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            transition: 'all 0.2s ease-in-out',
            '&:hover': {
              transform: 'scale(1.05)'
            }
          }
        }
      },
      MuiSwitch: {
        styleOverrides: {
          root: {
            '& .MuiSwitch-track': {
              borderRadius: 11
            },
            '& .MuiSwitch-thumb': {
              boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
            }
          }
        }
      }
    }
  });
  
  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/cp/dashboard');
    }
  }, [isAuthenticated, navigate]);
  
  // Toggle dark mode function
  const toggleDarkMode = () => {
    const newValue = !darkMode;
    setDarkMode(newValue);
    localStorage.setItem('darkMode', JSON.stringify(newValue));
    
    // Apply dark mode class to body if you have CSS for it
    if (newValue) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  };
  
  // Show animations when component mounts
  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimateIn(true);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  // Clear auth errors when component unmounts or user starts typing
  useEffect(() => {
    return () => {
      if (clearError) clearError();
    };
  }, [clearError]);

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;
    const newValue = type === 'checkbox' ? checked : value;
    
    setFormData({ ...formData, [name]: newValue });
    
    // Clear errors when user types
    if (formErrors[name]) {
      setFormErrors({ ...formErrors, [name]: '' });
    }
    
    // Clear auth context error when user starts typing
    if (error && clearError) {
      clearError();
    }
  };

  const validate = () => {
    let valid = true;
    const errors = {};
    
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
    } else if (formData.password.length < 6) {
      errors.password = t('validation.passwordTooShort', 'Password must be at least 6 characters');
      valid = false;
    }
    
    setFormErrors(errors);
    return valid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validate()) {
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const result = await login(formData.email, formData.password);
      
      if (result && result.success) {
        // Navigation is handled by the useEffect above when isAuthenticated changes
        console.log('Login successful, will redirect...');
      } else {
        // Error is already set in the context, just focus back to email field
        document.getElementById('email')?.focus();
      }
    } catch (err) {
      console.error('Login submission error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoLogin = (credentials) => {
    setFormData({
      ...formData,
      email: credentials.email,
      password: credentials.password
    });
    
    // Clear any existing errors
    setFormErrors({});
    if (clearError) clearError();
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const cycleLangauge = () => {
    const currentIndex = languages.findIndex(lang => lang.code === currentLang);
    const nextIndex = (currentIndex + 1) % languages.length;
    setCurrentLang(languages[nextIndex].code);
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box
        sx={{
          minHeight: '100vh',
          
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'background.default',
          py: { xs: 4, md: 6 },
          px: { xs: 2, md: 3 },
          position: 'relative',
          // Subtle animated background
          background: darkMode 
            ? 'radial-gradient(ellipse at top, #1a1a1a 0%, #0f0f0f 100%)'
            : 'radial-gradient(ellipse at top, #f5f8fc 0%, #e3f2fd 100%)',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            opacity: 0.1,
            background: darkMode 
              ? 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.1"%3E%3Ccircle cx="30" cy="30" r="2"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")'
              : 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%233a86ff" fill-opacity="0.1"%3E%3Ccircle cx="30" cy="30" r="2"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")'
          }
        }}
      >
        {/* Theme and Language Controls */}
        <Box sx={{ 
          position: 'absolute', 
          top: { xs: 16, md: 24 }, 
          right: { xs: 16, md: 24 }, 
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          zIndex: 10,
          
        }}>
          {/* Theme toggle */}
          {/* <Tooltip title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <LightModeIcon sx={{ 
                fontSize: 20, 
                color: darkMode ? 'text.disabled' : 'warning.main',
                transition: 'color 0.2s ease-in-out'
              }} />
              <Switch 
                size="small"
                checked={darkMode}
                onChange={toggleDarkMode}
                sx={{ mx: 1 }}
              />
              <DarkModeIcon sx={{ 
                fontSize: 20, 
                color: darkMode ? 'info.main' : 'text.disabled',
                transition: 'color 0.2s ease-in-out'
              }} />
            </Box>
          </Tooltip>*/}

          {/* Language selector */}
          {/*<Tooltip title={`Change Language (${languages.find(l => l.code === currentLang)?.label})`}>
            <IconButton 
              size="small"
              onClick={cycleLangauge}
              sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 2
              }}
            >
              <TranslateIcon fontSize="small" />
              <Typography variant="caption" sx={{ ml: 0.5, fontWeight: 600 }}>
                {currentLang}
              </Typography>
            </IconButton>
          </Tooltip> */}
        </Box>
        
        <Container maxWidth="sm" sx={{ position: 'relative', zIndex: 1,  }}>
          {/* Brand Header */}
          <Fade in={animateIn} timeout={800}>
            <Box sx={{ mb: 4, textAlign: 'center' }}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mb: 2,
                  cursor: 'pointer',
                  '&:hover': {
                    opacity: 0.8
                  }
                }}
                onClick={() => navigate('/home')}
              >
                <BusinessIcon
                  sx={{
                    fontSize: { xs: 36, md: 44 },
                    mr: 1.5,
                    color: 'primary.main',
                    filter: 'drop-shadow(0 2px 4px rgba(58,134,255,0.3))'
                  }}
                />
                <Typography
                  variant="h3"
                  component="h1"
                  sx={{
                    fontWeight: 700,
                    fontSize: { xs: '2rem', md: '2.5rem' },
                    background: 'linear-gradient(45deg, #3a86ff, #ff006e)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                    textShadow: 'none'
                  }}
                >
                  IATE
                </Typography>
              </Box>
              {/* <Typography 
                variant="body1" 
                color="text.secondary"
                sx={{ 
                  mt: 1,
                  fontSize: '1.1rem',
                  fontWeight: 400
                }}
              >
                {t('auth.platformDescription', 'Inclusive Assistive Technology Ecosystem')}
              </Typography> */}
            </Box>
          </Fade>
          
          {/* Login Form */}
          <Zoom in={animateIn} timeout={1000}>
            <Paper
              sx={{
                p: { xs: 3, md: 4 },
                borderRadius: 3,
                width: '100%',
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              {/* Form Header */}
              <Box sx={{ textAlign: 'center', mb: 3 }}>
                {/* <PersonIcon 
                  sx={{ 
                    fontSize: 40, 
                    color: 'primary.main', 
                    mb: 1,
                    opacity: 0.8
                  }} 
                /> */}
                <Typography component="h2" variant="h4" gutterBottom fontWeight={600}>
                  {t('auth.loginTitle', 'Welcome Back')}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t('auth.loginSubtitle', 'Please sign in to access your account')}
                </Typography>
              </Box>
              
              {/* Error Alert */}
              {error && (
                <Grow in={!!error}>
                  <Alert 
                    severity="error" 
                    sx={{ 
                      mb: 3,
                      borderRadius: 2 
                    }}
                    onClose={clearError ? () => clearError() : undefined}
                  >
                    {error}
                  </Alert>
                </Grow>
              )}
              
              {/* Login Form */}
              <Box component="form" onSubmit={handleSubmit}>
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  id="email"
                  label={t('auth.email', 'Email Address')}
                  name="email"
                  autoComplete="email"
                  autoFocus
                  value={formData.email}
                  onChange={handleChange}
                  error={!!formErrors.email}
                  helperText={formErrors.email}
                  disabled={loading || isSubmitting}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <EmailIcon color={formErrors.email ? "error" : "action"} />
                      </InputAdornment>
                    )
                  }}
                  sx={{ mb: 2 }}
                />
                
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  name="password"
                  label={t('auth.password', 'Password')}
                  type={showPassword ? "text" : "password"}
                  id="password"
                  autoComplete="current-password"
                  value={formData.password}
                  onChange={handleChange}
                  error={!!formErrors.password}
                  helperText={formErrors.password}
                  disabled={loading || isSubmitting}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockIcon color={formErrors.password ? "error" : "action"} />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label="toggle password visibility"
                          onClick={togglePasswordVisibility}
                          edge="end"
                          disabled={loading || isSubmitting}
                        >
                          {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                        </IconButton>
                      </InputAdornment>
                    )
                  }}
                />
                
                {/* Remember Me & Forgot Password */}
                <Box sx={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  mt: 1,
                  mb: 2
                }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        name="rememberMe"
                        checked={formData.rememberMe}
                        onChange={handleChange}
                        color="primary"
                        size="small"
                        disabled={loading || isSubmitting}
                      />
                    }
                    label={
                      <Typography variant="body2" color="text.secondary">
                        {t('auth.rememberMe', 'Remember me')}
                      </Typography>
                    }
                  />
                  
                  <Link 
                    component={RouterLink} 
                    to="/cp/forgot-password" 
                    variant="body2" 
                    color="primary"
                    sx={{ fontWeight: 500 }}
                  >
                    {t('auth.forgotPassword', 'Forgot password?')}
                  </Link>
                </Box>
                
                {/* Login Button */}
                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  size="large"
                  sx={{ 
                    mt: 2, 
                    mb: 3,
                    py: 1.5,
                    borderRadius: '50px',
                    fontSize: '1rem',
                    fontWeight: 600
                  }}
                  disabled={loading || isSubmitting}
                  startIcon={!loading && !isSubmitting && <LoginIcon />}
                  disableElevation
                >
                  {loading || isSubmitting ? (
                    <CircularProgress size={24} />
                  ) : (
                    t('auth.signIn', 'Sign In')
                  )}
                </Button>
                
                {/* <Divider sx={{ my: 3 }}>
                  <Typography variant="body2" color="text.secondary">
                    {t('auth.or', 'OR')}
                  </Typography> 
                </Divider>*/}
                
                {/* Demo Credentials */}
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary" gutterBottom fontWeight={600} sx={{ mb: 2 }}>
                    {t('auth.demoCredentials', 'Test Credentials - Click to Auto-fill')}
                  </Typography>

                  <Typography
                    variant="caption"
                    color="primary"
                    sx={{
                      display: 'block',
                      mb: 2,
                      fontWeight: 600,
                      fontSize: '0.85rem'
                    }}
                  >
                    All passwords: Test123!
                  </Typography>

                  <Box sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)' },
                    gap: 1,
                    mt: 2,
                    maxHeight: '300px',
                    overflowY: 'auto',
                    p: 1,
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 2,
                    backgroundColor: darkMode ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)'
                  }}>
                    {demoCredentials.map((cred, index) => (
                      <Tooltip
                        key={index}
                        title={cred.email}
                        placement="top"
                      >
                        <Button
                          variant="outlined"
                          size="small"
                          onClick={() => handleDemoLogin(cred)}
                          disabled={loading || isSubmitting}
                          sx={{
                            borderRadius: '8px',
                            textTransform: 'none',
                            fontSize: '0.7rem',
                            px: 1,
                            py: 0.75,
                            borderColor: cred.bg,
                            color: cred.bg,
                            fontWeight: 500,
                            '&:hover': {
                              borderColor: cred.bg,
                              backgroundColor: `${cred.bg}15`,
                              transform: 'scale(1.02)'
                            },
                            transition: 'all 0.2s ease-in-out'
                          }}
                        >
                          {cred.label}
                        </Button>
                      </Tooltip>
                    ))}
                  </Box>

                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{
                      mt: 2,
                      display: 'block',
                      opacity: 0.8
                    }}
                  >
                    <SecurityIcon sx={{ fontSize: 12, mr: 0.5, verticalAlign: 'middle' }} />
                    {t('auth.secureConnection', 'Secure SSL Connection')}
                  </Typography>
                </Box>
              </Box>
            </Paper>
          </Zoom>
        </Container>
        
        {/* Footer */}
        <Fade in={animateIn} timeout={1200}>
          <Box 
            sx={{ 
              mt: 4, 
              textAlign: 'center',
              position: 'relative',
              zIndex: 1
            }}
          >
            <Typography variant="body2" color="text.secondary" sx={{ opacity: 0.8 }}>
              © 2025 IATE. All rights reserved.
            </Typography>
          </Box>
        </Fade>
      </Box>
    </ThemeProvider>
  );
};

export default Login;