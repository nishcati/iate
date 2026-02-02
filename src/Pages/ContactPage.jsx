import React, { useState, useEffect } from 'react';
import {
  AppBar, Toolbar, Typography, Button, Container, Grid, Card,
  CardContent, Box, CssBaseline, TextField, Switch, IconButton,
  useMediaQuery, Drawer, List, ListItem, ListItemText, ListItemIcon,
  Divider, Fade, Grow, Alert, CircularProgress
} from '@mui/material';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import SendIcon from '@mui/icons-material/Send';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import DescriptionIcon from '@mui/icons-material/Description';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import SchoolIcon from '@mui/icons-material/School';
import ForumIcon from '@mui/icons-material/Forum';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import LightbulbIcon from '@mui/icons-material/Lightbulb';

const ContactPage = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [formErrors, setFormErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const isMobile = useMediaQuery('(max-width:768px)');
  const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  useEffect(() => {
    setAnimateIn(true);
  }, []);

  const theme = createTheme({
    palette: {
      mode: darkMode ? 'dark' : 'light',
      primary: { 
        main: '#8338ec',
        contrastText: '#ffffff'
      },
      secondary: { 
        main: '#ff006e',
        contrastText: '#ffffff'
      },
      background: {
        default: darkMode ? '#121212' : '#ffffff',
        paper: darkMode ? '#1e1e1e' : '#ffffff'
      },
      text: {
        primary: darkMode ? '#f1f1f1' : '#2b2d42',
        secondary: darkMode ? '#b0b0b0' : '#8d99ae'
      },
    },
    typography: {
      fontFamily: '"Inter", "Roboto", sans-serif',
      h1: {
        fontSize: 'clamp(2rem, 4vw, 3rem)',
        fontWeight: 600,
        letterSpacing: '-0.025em',
        marginBottom: '1.5rem',
        lineHeight: 1.2
      },
      h2: {
        fontSize: 'clamp(1.5rem, 3vw, 2.5rem)',
        fontWeight: 600,
        letterSpacing: '-0.015em',
        marginBottom: '1rem'
      },
      h3: {
        fontSize: 'clamp(1.25rem, 2.5vw, 1.75rem)',
        fontWeight: 600,
        marginBottom: '0.5rem'
      },
      body1: {
        fontSize: 'clamp(1rem, 2vw, 1.125rem)',
        lineHeight: 1.7
      }
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 6,
            padding: '0.5rem 1.5rem',
            textTransform: 'none',
            fontWeight: 500,
            '&:focus-visible': {
              outline: '3px solid',
              outlineColor: darkMode ? '#90caf9' : '#1976d2',
              outlineOffset: '2px'
            }
          }
        }
      },
      MuiCard: {
        defaultProps: {
          elevation: 0
        },
        styleOverrides: {
          root: {
            border: darkMode ? '1px solid #333' : '1px solid #eaeaea',
            transition: prefersReducedMotion ? 'none' : 'transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out',
            '&:hover': {
              transform: prefersReducedMotion ? 'none' : 'translateY(-2px)',
              boxShadow: darkMode
                ? '0 8px 16px -8px rgba(0,0,0,0.3)'
                : '0 8px 16px -8px rgba(0,0,0,0.1)'
            }
          }
        }
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              '&:focus-within': {
                '& .MuiOutlinedInput-notchedOutline': {
                  borderWidth: '2px',
                }
              }
            }
          }
        }
      },
      MuiAppBar: {
        defaultProps: {
          elevation: 0
        },
        styleOverrides: {
          root: {
            background: darkMode
              ? 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)'
              : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            borderBottom: darkMode ? '1px solid #333' : '1px solid #eaeaea'
          }
        }
      }
    }
  });

  const navigationItems = [
    { name: 'Home', path: '/', icon: <SchoolIcon /> },
    { name: 'About', path: '/about', icon: <ForumIcon /> },
    { name: 'Product Showcase', path: '/product-showcase', icon: <SchoolIcon /> },
    { name: 'Demo Videos', path: '/digital-resources', icon: <MenuBookIcon /> },
    { name: 'Innovation Lab', path: '/innovation-lab', icon: <LightbulbIcon /> }
  ];

  const IATELogo = () => (
    <Box 
      component="a"
      href="/"
      sx={{
        display: 'flex',
        alignItems: 'center',
        cursor: 'pointer',
        textDecoration: 'none',
        '&:focus-visible': {
          outline: '3px solid rgba(255,255,255,0.8)',
          outlineOffset: '2px',
          borderRadius: '4px'
        }
      }}
      aria-label="IATE - Home"
    >
      <Typography
        variant="h4"
        component="span"
        sx={{
          fontWeight: 700,
          background: 'linear-gradient(90deg, #ffffff, #e0e0e0)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontSize: { xs: '1.5rem', md: '2rem' }
        }}
      >
        IATE
      </Typography>
    </Box>
  );

  const MobileNavigation = () => (
    <Drawer
      anchor="right"
      open={mobileMenuOpen}
      onClose={() => setMobileMenuOpen(false)}
      PaperProps={{ sx: { width: 280, backgroundColor: 'background.paper' } }}
    >
      <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">Menu</Typography>
          <IconButton 
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close menu"
          >
            <CloseIcon />
          </IconButton>
        </Box>
      </Box>
      <List>
        {navigationItems.map((item) => (
          <ListItem 
            button 
            key={item.name}
            component="a"
            href={item.path}
            onClick={() => setMobileMenuOpen(false)}
          >
            <ListItemIcon>{item.icon}</ListItemIcon>
            <ListItemText primary={item.name} />
          </ListItem>
        ))}
        <Divider sx={{ my: 1 }} />
        <ListItem>
          <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
            <LightModeIcon sx={{ fontSize: 20, mr: 1 }} />
            <Switch
              checked={darkMode}
              onChange={(e) => setDarkMode(e.target.checked)}
              aria-label="Toggle dark mode"
            />
            <DarkModeIcon sx={{ fontSize: 20, ml: 1 }} />
          </Box>
        </ListItem>
      </List>
    </Drawer>
  );

  const validateForm = () => {
    const errors = {};
    
    if (!formData.name.trim()) {
      errors.name = 'Name is required';
    }
    
    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }
    
    if (!formData.subject.trim()) {
      errors.subject = 'Subject is required';
    }
    
    if (!formData.message.trim()) {
      errors.message = 'Message is required';
    } else if (formData.message.trim().length < 10) {
      errors.message = 'Message should be at least 10 characters long';
    }
    
    return errors;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setIsSubmitting(true);
    setFormErrors({});

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Here you would typically send the form data to your backend
      console.log('Form submitted:', formData);
      
      setSubmitSuccess(true);
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (error) {
      console.error('Submission error:', error);
      setFormErrors({ submit: 'Failed to send message. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      
      {/* Header */}
      <AppBar position="sticky" component="header">
        <Container maxWidth="lg">
          <Toolbar sx={{ justifyContent: 'space-between', py: { xs: 0.5, md: 1 } }}>
            <IATELogo />

            {/* Desktop Navigation */}
            <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center' }}>
              <nav>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  {navigationItems.map((item) => (
                    <Button
                      key={item.name}
                      color="inherit"
                      href={item.path}
                      sx={{ 
                        ml: 2, 
                        color: 'white',
                        textDecoration: item.name === 'Contact' ? 'underline' : 'none'
                      }}
                    >
                      {item.name}
                    </Button>
                  ))}
                  
                  <Box sx={{ display: 'flex', alignItems: 'center', ml: 2 }}>
                    <LightModeIcon sx={{ fontSize: 20, color: darkMode ? 'text.disabled' : 'warning.main' }} />
                    <Switch
                      size="small"
                      checked={darkMode}
                      onChange={(e) => setDarkMode(e.target.checked)}
                      aria-label="Toggle dark mode"
                      sx={{ mx: 1 }}
                    />
                    <DarkModeIcon sx={{ fontSize: 20, color: darkMode ? 'info.main' : 'text.disabled' }} />
                  </Box>
                </Box>
              </nav>
            </Box>

            {/* Mobile menu button */}
            <IconButton
              sx={{ display: { xs: 'flex', md: 'none' }, color: 'white' }}
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
            >
              <MenuIcon />
            </IconButton>
          </Toolbar>
        </Container>
      </AppBar>

      <MobileNavigation />
      
      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
        {/* Hero Section */}
        <Fade in={animateIn} timeout={prefersReducedMotion ? 0 : 1000}>
          <Box sx={{ mb: { xs: 6, md: 8 }, textAlign: 'center' }}>
            <Typography variant="h1" component="h1" gutterBottom>
              Contact Us
            </Typography>
            <Typography variant="h5" color="text.secondary" sx={{ maxWidth: '600px', mx: 'auto' }}>
              We'd love to hear from you. Get in touch with our team for support, partnerships, or just to say hello.
            </Typography>
          </Box>
        </Fade>

        {/* Success Alert */}
        {submitSuccess && (
          <Fade in={submitSuccess}>
            <Alert 
              severity="success" 
              sx={{ mb: 4 }}
              onClose={() => setSubmitSuccess(false)}
            >
              Thank you for your message! We'll get back to you within 2 business days.
            </Alert>
          </Fade>
        )}

        <Grid container spacing={6}>
          {/* Contact Form */}
          <Grid item xs={12} md={8}>
            <Grow in={animateIn} timeout={prefersReducedMotion ? 0 : 1200}>
              <Card sx={{ p: 4 }}>
                <Typography variant="h2" component="h2" gutterBottom>
                  Send us a Message
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                  Fill out the form below and we'll respond as soon as possible.
                </Typography>

                <Box component="form" onSubmit={handleSubmit} noValidate>
                  <Grid container spacing={3}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Full Name"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        required
                        error={!!formErrors.name}
                        helperText={formErrors.name}
                        variant="outlined"
                        disabled={isSubmitting}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Email Address"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                        error={!!formErrors.email}
                        helperText={formErrors.email}
                        variant="outlined"
                        disabled={isSubmitting}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Subject"
                        name="subject"
                        value={formData.subject}
                        onChange={handleInputChange}
                        required
                        error={!!formErrors.subject}
                        helperText={formErrors.subject}
                        variant="outlined"
                        disabled={isSubmitting}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Message"
                        name="message"
                        multiline
                        rows={6}
                        value={formData.message}
                        onChange={handleInputChange}
                        required
                        error={!!formErrors.message}
                        helperText={formErrors.message || "Please describe how we can help you"}
                        variant="outlined"
                        disabled={isSubmitting}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      {formErrors.submit && (
                        <Alert severity="error" sx={{ mb: 2 }}>
                          {formErrors.submit}
                        </Alert>
                      )}
                      <Button
                        type="submit"
                        variant="contained"
                        size="large"
                        disabled={isSubmitting}
                        endIcon={isSubmitting ? <CircularProgress size={20} /> : <SendIcon />}
                        sx={{ px: 4, py: 1.5 }}
                      >
                        {isSubmitting ? 'Sending...' : 'Send Message'}
                      </Button>
                    </Grid>
                  </Grid>
                </Box>
              </Card>
            </Grow>
          </Grid>

          {/* Contact Information */}
          <Grid item xs={12} md={4}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {/* Contact Details */}
              <Grow in={animateIn} timeout={prefersReducedMotion ? 0 : 1400}>
                <Card sx={{ p: 3 }}>
                  <Typography variant="h3" component="h2" gutterBottom>
                    Get in Touch
                  </Typography>
                  <Typography variant="body1" color="text.secondary" paragraph>
                    Our team is here to help. Reach out through any of these channels:
                  </Typography>

                  <List sx={{ p: 0 }}>
                    <ListItem sx={{ px: 0, py: 1 }}>
                      <ListItemIcon>
                        <EmailIcon color="primary" />
                      </ListItemIcon>
                      <ListItemText 
                        primary="Email"
                        secondary={
                          <Box component="a" href="mailto:contact@iate.org" sx={{ color: 'text.secondary', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}>
                            contact@iate.org
                          </Box>
                        }
                      />
                    </ListItem>
                    <ListItem sx={{ px: 0, py: 1 }}>
                      <ListItemIcon>
                        <PhoneIcon color="primary" />
                      </ListItemIcon>
                      <ListItemText 
                        primary="Phone"
                        secondary={
                          <Box component="a" href="tel:+15551234567" sx={{ color: 'text.secondary', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}>
                            +1 (555) 123-4567
                          </Box>
                        }
                      />
                    </ListItem>
                    <ListItem sx={{ px: 0, py: 1 }}>
                      <ListItemIcon>
                        <LocationOnIcon color="primary" />
                      </ListItemIcon>
                      <ListItemText 
                        primary="Address"
                        secondary="123 Innovation Drive, Tech Valley, CA 94000"
                      />
                    </ListItem>
                  </List>
                </Card>
              </Grow>

              {/* Support Hours */}
              <Grow in={animateIn} timeout={prefersReducedMotion ? 0 : 1600}>
                <Card sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <AccessTimeIcon sx={{ color: 'primary.main', mr: 1 }} />
                    <Typography variant="h6">Support Hours</Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    <strong>Monday - Friday:</strong> 9:00 AM - 6:00 PM PST<br />
                    <strong>Saturday:</strong> 10:00 AM - 4:00 PM PST<br />
                    <strong>Sunday:</strong> Closed<br />
                    <br />
                    <em>Emergency support available 24/7 for critical accessibility issues</em>
                  </Typography>
                </Card>
              </Grow>

              {/* Quick Help */}
              <Grow in={animateIn} timeout={prefersReducedMotion ? 0 : 1800}>
                <Card sx={{ p: 3 }}>
                  <Typography variant="h6" gutterBottom>
                    Quick Help
                  </Typography>
                  <List dense sx={{ p: 0 }}>
                    <ListItem 
                      button 
                      component="a" 
                      href="/faq"
                      sx={{ px: 0, borderRadius: 1, '&:hover': { bgcolor: 'action.hover' } }}
                    >
                      <ListItemIcon>
                        <HelpOutlineIcon fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Frequently Asked Questions" />
                    </ListItem>
                    <ListItem 
                      button 
                      component="a" 
                      href="/documentation"
                      sx={{ px: 0, borderRadius: 1, '&:hover': { bgcolor: 'action.hover' } }}
                    >
                      <ListItemIcon>
                        <DescriptionIcon fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Documentation" />
                    </ListItem>
                    <ListItem 
                      button 
                      component="a" 
                      href="/support"
                      sx={{ px: 0, borderRadius: 1, '&:hover': { bgcolor: 'action.hover' } }}
                    >
                      <ListItemIcon>
                        <SupportAgentIcon fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Technical Support" />
                    </ListItem>
                    <ListItem 
                      button 
                      component="a" 
                      href="/training"
                      sx={{ px: 0, borderRadius: 1, '&:hover': { bgcolor: 'action.hover' } }}
                    >
                      <ListItemIcon>
                        <SchoolIcon fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Training Resources" />
                    </ListItem>
                  </List>
                </Card>
              </Grow>
            </Box>
          </Grid>
        </Grid>

        {/* Additional Information */}
        <Fade in={animateIn} timeout={prefersReducedMotion ? 0 : 2000}>
          <Box sx={{ mt: 8, textAlign: 'center' }}>
            <Typography variant="h3" component="h2" gutterBottom>
              Other Ways to Connect
            </Typography>
            <Typography variant="body1" color="text.secondary" paragraph>
              Join our community and stay updated with the latest accessibility innovations
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap', mt: 3 }}>
              <Button variant="outlined" href="https://twitter.com/iate_org" target="_blank" rel="noopener">
                Twitter
              </Button>
              <Button variant="outlined" href="https://linkedin.com/company/iate" target="_blank" rel="noopener">
                LinkedIn
              </Button>
              <Button variant="outlined" href="https://facebook.com/iate.org" target="_blank" rel="noopener">
                Facebook
              </Button>
              <Button variant="outlined" href="/newsletter" rel="noopener">
                Newsletter
              </Button>
            </Box>
          </Box>
        </Fade>
      </Container>

      {/* Footer */}
      <Box
        component="footer"
        sx={{
          py: { xs: 3, md: 4 },
          borderTop: '1px solid',
          borderColor: darkMode ? '#333' : '#eaeaea',
          mt: 4,
          bgcolor: 'background.paper'
        }}
      >
        <Container maxWidth="lg">
          <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
            © 2025 IATE. All rights reserved. Made with accessibility in mind ♿
          </Typography>
        </Container>
      </Box>
    </ThemeProvider>
  );
};

export default ContactPage;