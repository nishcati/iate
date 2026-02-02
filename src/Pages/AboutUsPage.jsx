import React, { useState, useEffect } from 'react';
import {
  AppBar, Toolbar, Typography, Button, Container, Grid, Card,
  CardContent, Box, CssBaseline, Switch, IconButton, useMediaQuery,
  Drawer, List, ListItem, ListItemText, ListItemIcon, Divider,
  Chip, Avatar, Fade, Grow
} from '@mui/material';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import AccessibilityNewIcon from '@mui/icons-material/AccessibilityNew';
import SchoolIcon from '@mui/icons-material/School';
import BusinessIcon from '@mui/icons-material/Business';
import SecurityIcon from '@mui/icons-material/Security';
import ForumIcon from '@mui/icons-material/Forum';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import LightbulbIcon from '@mui/icons-material/Lightbulb';

const AboutUsPage = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);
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
              transform: prefersReducedMotion ? 'none' : 'translateY(-4px)',
              boxShadow: darkMode
                ? '0 12px 20px -10px rgba(0,0,0,0.3)'
                : '0 12px 20px -10px rgba(0,0,0,0.1)'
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
    { name: 'Product Showcase', path: '/product-showcase', icon: <SchoolIcon /> },
    { name: 'Demo Videos', path: '/digital-resources', icon: <MenuBookIcon /> },
    { name: 'Innovation Lab', path: '/innovation-lab', icon: <LightbulbIcon /> },
    { name: 'Contact', path: '/contact', icon: <ForumIcon /> }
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

  const teamMembers = [
    { 
      name: 'Dr. Sarah Chen', 
      role: 'Founder & CEO', 
      bio: 'Expert in assistive technology with 15+ years in accessibility research.',
      initials: 'SC'
    },
    { 
      name: 'Marcus Rodriguez', 
      role: 'CTO', 
      bio: 'Full-stack developer specializing in inclusive design and web accessibility.',
      initials: 'MR'
    },
    { 
      name: 'Dr. Priya Patel', 
      role: 'Head of Research', 
      bio: 'Clinical psychologist focusing on learning disabilities and adaptive technologies.',
      initials: 'PP'
    },
    { 
      name: 'James Wilson', 
      role: 'Product Manager', 
      bio: 'Former special education teacher with expertise in educational technology.',
      initials: 'JW'
    }
  ];

  const milestones = [
    { year: '2021', event: 'IATE founded with mission to create inclusive technology' },
    { year: '2022', event: 'Launched first assistive device configurator platform' },
    { year: '2023', event: 'Reached 5,000+ students with accessibility tools' },
    { year: '2024', event: 'Expanded to 45+ partner organizations globally' },
    { year: '2025', event: 'Launched comprehensive flashcard generation platform' }
  ];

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
                        textDecoration: item.name === 'Home' ? 'none' : 'none'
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
              About IATE
            </Typography>
            <Typography variant="h5" color="text.secondary" sx={{ maxWidth: '800px', mx: 'auto' }}>
              We're on a mission to create an inclusive world where technology empowers everyone, 
              regardless of their abilities or learning differences.
            </Typography>
          </Box>
        </Fade>

        {/* Mission & Vision */}
        <Grid container spacing={4} sx={{ mb: { xs: 6, md: 8 } }}>
          <Grid item xs={12} md={6}>
            <Grow in={animateIn} timeout={prefersReducedMotion ? 0 : 1200}>
              <Card sx={{ height: '100%', p: 3 }}>
                <Typography variant="h2" component="h2" color="primary" gutterBottom>
                  Our Mission
                </Typography>
                <Typography variant="body1">
                  To bridge the gap between assistive technology and everyday learning by creating 
                  intuitive, accessible tools that adapt to individual needs. We believe that 
                  technology should be a bridge, not a barrier, to full participation in education and society.
                </Typography>
              </Card>
            </Grow>
          </Grid>
          <Grid item xs={12} md={6}>
            <Grow in={animateIn} timeout={prefersReducedMotion ? 0 : 1400}>
              <Card sx={{ height: '100%', p: 3 }}>
                <Typography variant="h2" component="h2" color="secondary" gutterBottom>
                  Our Vision
                </Typography>
                <Typography variant="body1">
                  A world where every individual has access to personalized assistive technology 
                  that enables them to learn, communicate, and thrive. We envision communities 
                  where diversity in abilities is celebrated and supported through innovative solutions.
                </Typography>
              </Card>
            </Grow>
          </Grid>
        </Grid>

        {/* Core Values */}
        <Box sx={{ mb: { xs: 6, md: 8 } }}>
          <Typography variant="h2" component="h2" sx={{ mb: 4, textAlign: 'center' }}>
            Our Core Values
          </Typography>
          <Grid container spacing={3}>
            {[
              { 
                icon: <AccessibilityNewIcon />, 
                title: 'Accessibility First', 
                desc: 'Every solution we create prioritizes universal design and inclusive access.' 
              },
              { 
                icon: <SchoolIcon />, 
                title: 'Educational Excellence', 
                desc: 'We focus on evidence-based approaches that enhance learning outcomes.' 
              },
              { 
                icon: <BusinessIcon />, 
                title: 'Community Driven', 
                desc: 'Our development process involves users, educators, and accessibility experts.' 
              },
              { 
                icon: <SecurityIcon />, 
                title: 'Privacy & Security', 
                desc: 'We protect user data with the highest standards of security and privacy.' 
              }
            ].map((value, index) => (
              <Grid item xs={12} sm={6} md={3} key={index}>
                <Grow in={animateIn} timeout={prefersReducedMotion ? 0 : 1600 + (index * 200)}>
                  <Card sx={{ textAlign: 'center', p: 3, height: '100%' }}>
                    <Box sx={{ color: 'primary.main', mb: 2, fontSize: '2rem' }}>{value.icon}</Box>
                    <Typography variant="h6" gutterBottom>{value.title}</Typography>
                    <Typography variant="body2" color="text.secondary">{value.desc}</Typography>
                  </Card>
                </Grow>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* Team Section */}
        <Box sx={{ mb: { xs: 6, md: 8 } }}>
          <Typography variant="h2" component="h2" sx={{ mb: 4, textAlign: 'center' }}>
            Meet Our Team
          </Typography>
          <Grid container spacing={4}>
            {teamMembers.map((member, index) => (
              <Grid item xs={12} sm={6} md={3} key={index}>
                <Grow in={animateIn} timeout={prefersReducedMotion ? 0 : 2000 + (index * 200)}>
                  <Card sx={{ textAlign: 'center', p: 3 }}>
                    <Avatar
                      sx={{ 
                        width: 80, 
                        height: 80, 
                        mx: 'auto', 
                        mb: 2,
                        bgcolor: 'primary.main',
                        fontSize: '1.5rem',
                        fontWeight: 600
                      }}
                    >
                      {member.initials}
                    </Avatar>
                    <Typography variant="h6" gutterBottom>{member.name}</Typography>
                    <Typography variant="subtitle2" color="primary" gutterBottom>
                      {member.role}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {member.bio}
                    </Typography>
                  </Card>
                </Grow>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* Timeline */}
        <Box sx={{ mb: { xs: 6, md: 8 } }}>
          <Typography variant="h2" component="h2" sx={{ mb: 4, textAlign: 'center' }}>
            Our Journey
          </Typography>
          <Box sx={{ maxWidth: '800px', mx: 'auto' }}>
            {milestones.map((milestone, index) => (
              <Fade in={animateIn} timeout={prefersReducedMotion ? 0 : 2400 + (index * 200)} key={index}>
                <Box sx={{ mb: 3, display: 'flex', alignItems: 'flex-start' }}>
                  <Chip 
                    label={milestone.year} 
                    color="primary" 
                    sx={{ mr: 3, minWidth: '60px', fontWeight: 600 }}
                  />
                  <Typography variant="body1">{milestone.event}</Typography>
                </Box>
              </Fade>
            ))}
          </Box>
        </Box>

        {/* Statistics */}
        <Fade in={animateIn} timeout={prefersReducedMotion ? 0 : 3000}>
          <Box sx={{ 
            textAlign: 'center', 
            py: 6, 
            px: 4,
            bgcolor: 'background.paper', 
            borderRadius: 2,
            border: darkMode ? '1px solid #333' : '1px solid #eaeaea'
          }}>
            <Typography variant="h2" component="h2" sx={{ mb: 4 }}>
              Our Impact
            </Typography>
            <Grid container spacing={4}>
              {[
                { number: '10,000+', label: 'Students Supported' },
                { number: '250+', label: 'Accessibility Tools' },
                { number: '45+', label: 'Partner Organizations' },
                { number: '15+', label: 'Countries Reached' }
              ].map((stat, index) => (
                <Grid item xs={6} md={3} key={index}>
                  <Typography variant="h3" color="primary" gutterBottom sx={{ fontWeight: 700 }}>
                    {stat.number}
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    {stat.label}
                  </Typography>
                </Grid>
              ))}
            </Grid>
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

export default AboutUsPage;