import React, { useState, useEffect } from 'react';
import {
  AppBar, Toolbar, Typography, Button, Container, Grid, Card,
  CardContent, Box, CssBaseline, InputBase, IconButton, Switch,
  Accordion, AccordionSummary, AccordionDetails, TextField,
  CircularProgress, Tooltip, Chip, Divider, Fade, Grow, Zoom, Paper,
  MenuItem, Select, FormControl, InputLabel, Drawer, List, ListItem,
  ListItemText, ListItemIcon, useMediaQuery, ClickAwayListener
} from '@mui/material';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import SearchIcon from '@mui/icons-material/Search';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import AccessibilityNewIcon from '@mui/icons-material/AccessibilityNew';
import ForumIcon from '@mui/icons-material/Forum';
import SchoolIcon from '@mui/icons-material/School';
import TouchAppIcon from '@mui/icons-material/TouchApp';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import Fab from '@mui/material/Fab';
import ChatIcon from '@mui/icons-material/Chat';
import BuildIcon from '@mui/icons-material/Build';
import SkipLinkIcon from '@mui/icons-material/SkipNext';
import videoSrc from '../assets/images/hero.mp4';

const HomePage = () => {
  // State management
  const [darkMode, setDarkMode] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [skipLinkFocused, setSkipLinkFocused] = useState(false);
  
  // Media queries for responsiveness
  const isMobile = useMediaQuery('(max-width:768px)');
  const isTablet = useMediaQuery('(max-width:1024px)');
  const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  // Trigger animations after component mounts
  useEffect(() => {
    setAnimateIn(true);
  }, []);

  // Enhanced theme with better accessibility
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
        fontSize: 'clamp(1.75rem, 4vw, 3.5rem)',
        fontWeight: 600,
        letterSpacing: '-0.025em',
        marginBottom: '1.5rem',
        lineHeight: 1.2
      },
      h4: {
        fontSize: 'clamp(1.5rem, 3vw, 2.5rem)',
        fontWeight: 600,
        letterSpacing: '-0.015em'
      },
      h5: {
        fontSize: 'clamp(1.125rem, 2vw, 1.25rem)',
        fontWeight: 600,
        letterSpacing: '-0.015em'
      },
      body1: {
        fontSize: 'clamp(1rem, 2vw, 1.125rem)',
        lineHeight: 1.7
      },
      body2: {
        fontSize: 'clamp(0.875rem, 1.5vw, 0.95rem)',
        lineHeight: 1.6
      },
      button: {
        textTransform: 'none',
        fontWeight: 500
      }
    },
    shape: {
      borderRadius: 8
    },
    components: {
      // Enhanced focus indicators for accessibility
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 6,
            padding: '0.5rem 1.5rem',
            '&:focus-visible': {
              outline: '3px solid',
              outlineColor: darkMode ? '#90caf9' : '#1976d2',
              outlineOffset: '2px'
            }
          },
          contained: {
            boxShadow: 'none',
            '&:hover': {
              boxShadow: '0 6px 12px -6px rgba(58,134,255,0.3)'
            }
          }
        }
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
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
            },
            '&:focus-within': {
              outline: '3px solid',
              outlineColor: darkMode ? '#90caf9' : '#1976d2',
              outlineOffset: '2px'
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

  // Skip link component for accessibility
  const SkipLink = ({ href, children }) => (
    <Box
      component="a"
      href={href}
      sx={{
        position: 'absolute',
        left: '-9999px',
        zIndex: 9999,
        padding: '8px 16px',
        background: theme.palette.primary.main,
        color: theme.palette.primary.contrastText,
        textDecoration: 'none',
        borderRadius: '0 0 4px 4px',
        '&:focus': {
          left: '50%',
          transform: 'translateX(-50%)',
          top: 0
        }
      }}
      onFocus={() => setSkipLinkFocused(true)}
      onBlur={() => setSkipLinkFocused(false)}
    >
      {children}
    </Box>
  );

  // Enhanced IATE Logo with better accessibility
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
          outline: '3px solid',
          outlineColor: 'rgba(255,255,255,0.8)',
          outlineOffset: '2px',
          borderRadius: '4px'
        }
      }}
      aria-label="IATE - Inclusive Assistive Technology Ecosystem - Home"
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

  // Navigation items
  const navigationItems = [
    { name: 'Product Showcase', path: '/product-showcase', icon: <SchoolIcon /> },
    { name: 'Demo Videos', path: '/digital-resources', icon: <MenuBookIcon /> },
    { name: 'Innovation Lab', path: '/innovation-lab', icon: <LightbulbIcon /> },
    { name: 'About', path: '/about', icon: <ForumIcon /> }
  ];

  // Mobile Navigation Drawer
  const MobileNavigation = () => (
    <Drawer
      anchor="right"
      open={mobileMenuOpen}
      onClose={() => setMobileMenuOpen(false)}
      PaperProps={{
        sx: {
          width: 280,
          backgroundColor: 'background.paper',
        }
      }}
    >
      <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">Menu</Typography>
          <IconButton 
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            sx={{ '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main' } }}
          >
            <CloseIcon />
          </IconButton>
        </Box>
      </Box>
      <List role="navigation" aria-label="Main navigation">
        {navigationItems.map((item) => (
          <ListItem 
            button 
            key={item.name}
            component="a"
            href={item.path}
            onClick={() => setMobileMenuOpen(false)}
            sx={{
              '&:focus-visible': {
                backgroundColor: 'action.focus',
                outline: '2px solid',
                outlineColor: 'primary.main'
              }
            }}
          >
            <ListItemIcon>{item.icon}</ListItemIcon>
            <ListItemText primary={item.name} />
          </ListItem>
        ))}
        <Divider sx={{ my: 1 }} />
        <ListItem>
          <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
            <LightModeIcon sx={{ fontSize: 20, color: darkMode ? 'text.disabled' : 'warning.main', mr: 1 }} />
            <Switch
              checked={darkMode}
              onChange={(e) => setDarkMode(e.target.checked)}
              aria-label="Toggle dark mode"
            />
            <DarkModeIcon sx={{ fontSize: 20, color: darkMode ? 'info.main' : 'text.disabled', ml: 1 }} />
          </Box>
        </ListItem>
      </List>
    </Drawer>
  );

  // Icons for each section
  const sectionIcons = {
    'Assistive Device Configurator Platform': <AccessibilityNewIcon />,
    'Community': <ForumIcon />,
    'FlashCard Platform': <SchoolIcon />,
    'Tactile Learning': <TouchAppIcon />,
    'Innovation Lab': <LightbulbIcon />,
    'Videos Demo': <MenuBookIcon />
  };

  // Sections data
  const sections = [
    { 
      title: 'Assistive Device Configurator Platform', 
      desc: 'Connect with others, share experiences, and find solutions together.', 
      path: '/cp/login' 
    },
    { 
      title: 'FlashCard Platform', 
      desc: 'Interactive learning tools adapted for different learning styles.', 
      path: '/flashcard-login' 
    },
    { 
      title: 'Innovation Lab', 
      desc: 'Join hackathons and workshops to create new accessibility solutions.', 
      path: '/innovation-lab' 
    },
    { 
      title: 'Videos Demo', 
      desc: 'Explore our comprehensive video library showcasing assistive technology solutions.', 
      path: '/videos-demo' 
    },
  ];

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      
      {/* Skip Links for accessibility */}
      <SkipLink href="#main-content">Skip to main content</SkipLink>
      <SkipLink href="#navigation">Skip to navigation</SkipLink>
      
      {/* Reduced motion CSS */}
      <style>
        {`
          html {
            scroll-behavior: ${prefersReducedMotion ? 'auto' : 'smooth'};
          }
          ${prefersReducedMotion ? `
            *, *::before, *::after {
              animation-duration: 0.01ms !important;
              animation-iteration-count: 1 !important;
              transition-duration: 0.01ms !important;
            }
          ` : ''}
          
          @keyframes pulse {
            0%, 100% { opacity: 1; transform: scale(1); }
            50% { opacity: 0.7; transform: scale(1.1); }
          }
          
          @keyframes bounce {
            0%, 20%, 50%, 80%, 100% { transform: translateX(-50%) translateY(0); }
            40% { transform: translateX(-50%) translateY(-10px); }
            60% { transform: translateX(-50%) translateY(-5px); }
          }
        `}
      </style>

      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        {/* Enhanced header with mobile navigation */}
        <AppBar position="sticky" sx={{ zIndex: 1000 }} component="header">
          <Container maxWidth="lg">
            <Toolbar 
              disableGutters 
              sx={{ 
                justifyContent: 'space-between', 
                py: { xs: 0.5, md: 1 },
                minHeight: { xs: 56, md: 64 }
              }}
            >
              <IATELogo />

              {/* Desktop Navigation */}
              <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center' }} id="navigation">
                <nav role="navigation" aria-label="Main navigation">
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    {navigationItems.map((item) => (
                      <Button
                        key={item.name}
                        color="inherit"
                        href={item.path}
                        sx={{ 
                          ml: 2, 
                          fontSize: '0.95rem', 
                          color: 'white',
                          '&:focus-visible': {
                            outline: '2px solid rgba(255,255,255,0.8)',
                            outlineOffset: '2px'
                          }
                        }}
                      >
                        {item.name}
                      </Button>
                    ))}
                    
                    {/* Theme toggle for desktop */}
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
                aria-label="Open navigation menu"
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-navigation"
              >
                <MenuIcon />
              </IconButton>
            </Toolbar>
          </Container>
        </AppBar>

        {/* Mobile Navigation */}
        <div id="mobile-navigation">
          <MobileNavigation />
        </div>

        {/* Hero section with enhanced accessibility */}
        <Box
          component="main"
          id="main-content"
          sx={{
            position: 'relative',
            minHeight: { xs: '70vh', sm: '80vh', md: '90vh' },
            display: 'flex',
            alignItems: 'center',
            overflow: 'hidden'
          }}
        >
          {/* Background Video with accessibility considerations */}
          <Box
            component="video"
            src={videoSrc}
            autoPlay={!prefersReducedMotion}
            loop
            muted
            playsInline
            aria-hidden="true"
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              zIndex: -2,
              display: { xs: 'none', md: 'block' } // Hide on mobile for performance
            }}
          />
          
          {/* Mobile background gradient */}
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              background: {
                xs: darkMode 
                  ? 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)'
                  : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                md: 'none'
              },
              zIndex: -2
            }}
            aria-hidden="true"
          />
          
          {/* Overlay for better text readability */}
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              background: darkMode 
                ? 'rgba(0,0,0,0.7)'
                : 'rgba(0,0,0,0.5)',
              zIndex: -1
            }}
            aria-hidden="true"
          />

          {/* Hero Content */}
          <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
            <Fade in={animateIn} timeout={prefersReducedMotion ? 0 : 1000}>
              <Box sx={{
                maxWidth: { xs: '100%', md: '70%', lg: '60%' },
                textAlign: { xs: 'center', md: 'left' },
                color: 'white',
                px: { xs: 2, sm: 0 }
              }}>
                <Typography 
                  variant="h1" 
                  component="h1"
                  sx={{ 
                    color: 'white',
                    textShadow: '2px 2px 8px rgba(0,0,0,0.8)',
                    lineHeight: 1.2,
                    mb: { xs: 2, md: 3 }
                  }}
                >
                  Inclusive Assistive Technology Ecosystem (IATE)
                </Typography>

                <Typography
                  variant="body1"
                  component="p"
                  sx={{ 
                    mb: { xs: 3, md: 4 },
                    color: 'rgba(255,255,255,0.9)',
                    textShadow: '1px 1px 4px rgba(0,0,0,0.8)',
                    lineHeight: 1.6,
                    maxWidth: '600px'
                  }}
                >
                  We build tools that bridge gaps, connect communities, and create
                  opportunities for everyone to participate fully in education and society.
                </Typography>
                
                <Box sx={{ 
                  display: 'flex', 
                  gap: { xs: 2, sm: 3 }, 
                  flexDirection: { xs: 'column', sm: 'row' },
                  alignItems: { xs: 'center', md: 'flex-start' },
                  justifyContent: { xs: 'center', md: 'flex-start' },
                  mb: { xs: 4, md: 6 }
                }}>
                  <Button
                    variant="contained"
                    size="large"
                    href="#solutions"
                    endIcon={<ArrowForwardIcon />}
                    sx={{
                      px: { xs: 3, sm: 4 },
                      py: { xs: 1, sm: 1.5 },
                      borderRadius: '50px',
                      fontWeight: 600,
                      fontSize: { xs: '1rem', sm: '1.1rem' },
                      background: 'linear-gradient(45deg, #8338ec, #ff006e)',
                      boxShadow: '0 8px 25px rgba(131,56,236,0.4)',
                      minWidth: { xs: '200px', sm: 'auto' },
                      '&:hover': {
                        background: 'linear-gradient(45deg, #6b2bd1, #e91e63)',
                        boxShadow: '0 12px 35px rgba(131,56,236,0.6)',
                        transform: prefersReducedMotion ? 'none' : 'translateY(-2px)'
                      },
                      '&:focus-visible': {
                        outline: '3px solid rgba(255,255,255,0.8)',
                        outlineOffset: '2px'
                      },
                      transition: prefersReducedMotion ? 'none' : 'all 0.3s ease'
                    }}
                  >
                    Explore Products
                  </Button>
                  
                  {/* <Button
                    variant="outlined"
                    size="large"
                    href="/videos-demo"
                    sx={{
                      px: { xs: 3, sm: 4 },
                      py: { xs: 1, sm: 1.5 },
                      borderRadius: '50px',
                      fontWeight: 600,
                      fontSize: { xs: '1rem', sm: '1.1rem' },
                      color: 'white',
                      borderColor: 'rgba(255,255,255,0.5)',
                      backdropFilter: 'blur(10px)',
                      minWidth: { xs: '200px', sm: 'auto' },
                      '&:hover': {
                        borderColor: 'white',
                        backgroundColor: 'rgba(255,255,255,0.1)'
                      },
                      '&:focus-visible': {
                        outline: '3px solid rgba(255,255,255,0.8)',
                        outlineOffset: '2px'
                      }
                    }}
                  >
                    Watch Demo
                  </Button> */}
                </Box>

                {/* Statistics with better responsive layout */}
                <Box 
                  sx={{ 
                    display: 'grid',
                    gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)' },
                    gap: { xs: 2, sm: 4 },
                    maxWidth: '500px',
                    mx: { xs: 'auto', md: 0 }
                  }}
                >
                  {[
                    { value: '10K+', label: 'Students Supported' },
                    { value: '250+', label: 'Accessibility Tools' },
                    { value: '45+', label: 'Partner Organizations' }
                  ].map((stat, index) => (
                    <Zoom 
                      in={animateIn} 
                      timeout={prefersReducedMotion ? 0 : 1200 + (index * 200)} 
                      key={stat.label}
                    >
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography 
                          variant="h3" 
                          component="div"
                          sx={{ 
                            color: 'white',
                            fontWeight: 700,
                            textShadow: '2px 2px 8px rgba(0,0,0,0.8)',
                            fontSize: { xs: '1.5rem', sm: '2rem', md: '2.5rem' }
                          }}
                          aria-label={`${stat.value} ${stat.label}`}
                        >
                          {stat.value}
                        </Typography>
                        <Typography 
                          variant="body2" 
                          component="div"
                          sx={{ 
                            color: 'rgba(255,255,255,0.8)',
                            textShadow: '1px 1px 4px rgba(0,0,0,0.8)',
                            fontSize: { xs: '0.75rem', sm: '0.875rem' }
                          }}
                        >
                          {stat.label}
                        </Typography>
                      </Box>
                    </Zoom>
                  ))}
                </Box>
              </Box>
            </Fade>
          </Container>

          {/* Scroll indicator with accessibility */}
          {!isMobile && (
            <Box
              sx={{
                position: 'absolute',
                bottom: 30,
                left: '50%',
                transform: 'translateX(-50%)',
                color: 'white',
                animation: prefersReducedMotion ? 'none' : 'bounce 2s infinite'
              }}
              aria-hidden="true"
            >
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                  Scroll to explore
                </Typography>
                <KeyboardArrowDownIcon />
              </Box>
            </Box>
          )}
        </Box>

        {/* Solutions section with enhanced accessibility */}
        <Container maxWidth="lg" sx={{ py: { xs: 6, md: 8 } }} id="solutions">
          <Typography 
            variant="h4" 
            component="h2"
            sx={{ 
              mb: { xs: 4, md: 6 }, 
              fontWeight: 500, 
              textAlign: 'center',
              color: 'text.primary'
            }}
          >
            Our Solutions
          </Typography>

          <Grid container spacing={{ xs: 3, md: 4 }}>
            {sections.map((section, index) => (
              <Grid item xs={12} sm={6} key={section.title}>
                <Grow
                  in={animateIn}
                  timeout={prefersReducedMotion ? 0 : 800 + (index * 200)}
                  style={{ transformOrigin: '0 0 0' }}
                >
                  <Card
                    component="article"
                    sx={{
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      p: 1,
                      width: '100%'
                    }}
                    tabIndex={0}
                    role="article"
                    aria-labelledby={`section-title-${index}`}
                  >
                    <CardContent sx={{ flexGrow: 1, p: { xs: 2, sm: 3 } }}>
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 2 }}>
                        <Box sx={{
                          mr: 2,
                          color: 'primary.main',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          mt: 0.5
                        }} aria-hidden="true">
                          {sectionIcons[section.title]}
                        </Box>
                        <Typography 
                          variant="h5" 
                          component="h3"
                          id={`section-title-${index}`}
                          sx={{ lineHeight: 1.3 }}
                        >
                          {section.title}
                        </Typography>
                      </Box>
                      <Typography 
                        variant="body2" 
                        color="text.secondary" 
                        sx={{ mb: 3, lineHeight: 1.6 }}
                      >
                        {section.desc}
                      </Typography>
                      <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <Button
                          size="small"
                          color="primary"
                          href={section.path}
                          endIcon={<ArrowForwardIcon />}
                          aria-label={`Learn more about ${section.title}`}
                        >
                          Learn more
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                </Grow>
              </Grid>
            ))}
          </Grid>
        </Container>

        {/* Featured Resources with improved mobile layout */}
        <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }} id="featured">
          <Typography 
            variant="h4" 
            component="h2"
            sx={{ 
              mb: { xs: 3, md: 4 }, 
              fontWeight: 500, 
              textAlign: 'center' 
            }}
          >
            Featured Resources
          </Typography>
          
          <Grid container spacing={{ xs: 3, md: 4 }}>
            <Grid item xs={12} lg={6}>
              {/* Assistive Device Configurator Platform */}
              <Grow in={animateIn} timeout={prefersReducedMotion ? 0 : 1500}>
                <Box sx={{
                  bgcolor: 'background.paper',
                  borderRadius: 2,
                  overflow: 'hidden',
                  border: darkMode ? '1px solid #333' : '1px solid #eaeaea',
                  boxShadow: theme.palette.mode === 'dark' ? '0 4px 20px rgba(0,0,0,0.5)' : '0 4px 20px rgba(0,0,0,0.05)',
                  height: '100%'
                }}
                role="article"
                aria-labelledby="configurator-title">
                  <Grid container spacing={0} sx={{ height: '100%' }}>
                    <Grid item xs={12} md={6} sx={{ p: { xs: 3, sm: 4 } }}>
                      <Chip
                        label="Featured Resource"
                        color="secondary"
                        size="small"
                        sx={{ mb: 2 }}
                      />
                      <Typography variant="h4" component="h3" id="configurator-title" gutterBottom>
                        Assistive Device Configurator Platform
                      </Typography>
                      <Typography variant="body2" color="text.secondary" paragraph>
                        Our comprehensive platform enables configuration of various assistive devices based on individual user needs and specifications. From mobility aids to communication devices, create customized solutions that enhance accessibility and independence.
                      </Typography>
                      <Box sx={{ mt: 2, display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1 }}>
                        <Button
                          variant="contained"
                          disableElevation
                          href="/cp/login"
                          sx={{ minWidth: { xs: '100%', sm: 'auto' } }}
                        >
                          Configure Device
                        </Button>
                        <Button 
                          sx={{ minWidth: { xs: '100%', sm: 'auto' } }}
                          href="/cp/documentation"
                        >
                          Documentation
                        </Button>
                      </Box>
                    </Grid>
                    <Grid item xs={12} md={6} sx={{
                      bgcolor: darkMode ? 'rgba(58, 134, 255, 0.05)' : 'rgba(58, 134, 255, 0.05)',
                      p: { xs: 3, sm: 4 },
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <Box sx={{ width: '100%', maxWidth: '300px' }}>
                        <Box sx={{
                          p: 2,
                          borderRadius: 1,
                          bgcolor: 'background.paper',
                          border: '1px solid',
                          borderColor: 'primary.light',
                          boxShadow: 1
                        }}>
                          <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600, color: 'primary.main' }}>
                            Device Configuration
                          </Typography>
                          <Grid container spacing={2}>
                            <Grid item xs={12}>
                              <FormControl fullWidth size="small">
                                <InputLabel id="device-type-label">Device Type</InputLabel>
                                <Select
                                  labelId="device-type-label"
                                  defaultValue="mobility"
                                  label="Device Type"
                                  aria-describedby="device-type-desc"
                                >
                                  <MenuItem value="mobility">Mobility Aids</MenuItem>
                                  <MenuItem value="communication">Communication Devices</MenuItem>
                                  <MenuItem value="seating">Seating Systems</MenuItem>
                                  <MenuItem value="sensory">Sensory Aids</MenuItem>
                                </Select>
                              </FormControl>
                            </Grid>
                            <Grid item xs={6}>
                              <TextField
                                fullWidth
                                size="small"
                                label="User Height"
                                variant="outlined"
                                defaultValue="165"
                                type="number"
                                inputProps={{ min: 100, max: 250, 'aria-label': 'User height in centimeters' }}
                                InputProps={{
                                  endAdornment: <Typography variant="caption" component="span">cm</Typography>
                                }}
                              />
                            </Grid>
                            <Grid item xs={6}>
                              <TextField
                                fullWidth
                                size="small"
                                label="User Weight"
                                variant="outlined"
                                defaultValue="70"
                                type="number"
                                inputProps={{ min: 20, max: 200, 'aria-label': 'User weight in kilograms' }}
                                InputProps={{
                                  endAdornment: <Typography variant="caption" component="span">kg</Typography>
                                }}
                              />
                            </Grid>
                            <Grid item xs={12}>
                              <FormControl fullWidth size="small">
                                <InputLabel id="mobility-level-label">Mobility Level</InputLabel>
                                <Select
                                  labelId="mobility-level-label"
                                  defaultValue="moderate"
                                  label="Mobility Level"
                                >
                                  <MenuItem value="independent">Independent</MenuItem>
                                  <MenuItem value="moderate">Moderate Assistance</MenuItem>
                                  <MenuItem value="dependent">Full Assistance</MenuItem>
                                </Select>
                              </FormControl>
                            </Grid>
                            <Grid item xs={12}>
                              <Button
                                variant="contained"
                                size="small"
                                fullWidth
                                sx={{ mt: 1 }}
                                startIcon={<BuildIcon />}
                                href="/cp/login"
                              >
                                Generate Configuration
                              </Button>
                            </Grid>
                          </Grid>
                        </Box>
                      </Box>
                    </Grid>
                  </Grid>
                </Box>
              </Grow>
            </Grid>

            <Grid item xs={12} lg={6}>
              {/* FlashCard Generation Platform */}
              <Grow in={animateIn} timeout={prefersReducedMotion ? 0 : 1800}>
                <Box sx={{
                  bgcolor: 'background.paper',
                  borderRadius: 2,
                  overflow: 'hidden',
                  border: darkMode ? '1px solid #333' : '1px solid #eaeaea',
                  boxShadow: theme.palette.mode === 'dark' ? '0 4px 20px rgba(0,0,0,0.5)' : '0 4px 20px rgba(0,0,0,0.05)',
                  height: '100%'
                }}
                role="article"
                aria-labelledby="flashcard-title">
                  <Grid container spacing={0} sx={{ height: '100%' }}>
                    <Grid item xs={12} md={6} sx={{
                      bgcolor: darkMode ? 'rgba(255, 0, 110, 0.05)' : 'rgba(255, 0, 110, 0.05)',
                      p: { xs: 3, sm: 4 },
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      order: { xs: 2, md: 1 }
                    }}>
                      <Box sx={{ width: '100%', maxWidth: '280px' }}>
                        <Box sx={{
                          bgcolor: 'background.paper',
                          borderRadius: 2,
                          p: { xs: 2, sm: 3 },
                          boxShadow: '0 8px 16px rgba(0,0,0,0.1)',
                          transform: prefersReducedMotion ? 'none' : 'rotate(-3deg)',
                          mb: 2,
                          mx: 'auto'
                        }}>
                          <Typography variant="h6" gutterBottom sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                            What is Echolalia?
                          </Typography>
                          <Divider sx={{ my: 1 }} />
                          <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                            A speech pattern where a person repeats words or phrases they hear, often observed in individuals with autism spectrum disorder.
                          </Typography>
                        </Box>

                        <Box sx={{
                          bgcolor: 'background.paper',
                          borderRadius: 2,
                          p: { xs: 2, sm: 3 },
                          boxShadow: '0 8px 16px rgba(0,0,0,0.1)',
                          transform: prefersReducedMotion ? 'none' : 'rotate(2deg)',
                          mx: 'auto'
                        }}>
                          <Typography variant="h6" gutterBottom sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                            Signs of Dyslexia
                          </Typography>
                          <Divider sx={{ my: 1 }} />
                          <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                            • Difficulty with phonological processing<br/>
                            • Trouble with rapid naming<br/>
                            • Challenges with reading fluency
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>

                    <Grid item xs={12} md={6} sx={{ p: { xs: 3, sm: 4 }, order: { xs: 1, md: 2 } }}>
                      <Chip
                        label="Featured Resource"
                        color="secondary"
                        size="small"
                        sx={{ mb: 2 }}
                      />
                      <Typography variant="h4" component="h3" id="flashcard-title" gutterBottom>
                        FlashCard Generation Platform
                      </Typography>
                      <Typography variant="body2" color="text.secondary" paragraph>
                        Create customized educational flashcards tailored for diverse learning needs. Our platform enables educators and parents to design accessible learning materials with various text sizes, color schemes, and simplified language options.
                      </Typography>
                      <Box sx={{ mt: 2, display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1 }}>
                        <Button
                          variant="contained"
                          disableElevation
                          href="/flashcard/login"
                          sx={{ minWidth: { xs: '100%', sm: 'auto' } }}
                        >
                          Create FlashCards
                        </Button>
                        <Button 
                          sx={{ minWidth: { xs: '100%', sm: 'auto' } }}
                          href="/flashcard/examples"
                        >
                          View Examples
                        </Button>
                      </Box>
                    </Grid>
                  </Grid>
                </Box>
              </Grow>
            </Grid>
          </Grid>
        </Container>

        {/* Accessibility Floating Action Button */}
        <Box sx={{
          position: 'fixed',
          bottom: { xs: 16, md: 20 },
          right: { xs: 16, md: 20 },
          display: 'flex',
          flexDirection: 'column',
          gap: 1,
          zIndex: 1000
        }}>
          <Tooltip title="Contact Support" placement="left">
            <Fab 
              color="primary" 
              size={isMobile ? "small" : "medium"}
              aria-label="Contact support"
              href="/contact"
              sx={{
                '&:focus-visible': {
                  outline: '3px solid',
                  outlineColor: 'primary.light',
                  outlineOffset: '2px'
                }
              }}
            >
              <ChatIcon />
            </Fab>
          </Tooltip>
        </Box>

        {/* Enhanced footer with better structure */}
        <Box
          component="footer"
          role="contentinfo"
          sx={{
            py: { xs: 3, md: 4 },
            borderTop: '1px solid',
            borderColor: darkMode ? '#333' : '#eaeaea',
            mt: 'auto',
            bgcolor: 'background.paper'
          }}
        >
          <Container maxWidth="lg">
            <Grid container spacing={{ xs: 3, md: 4 }}>
              <Grid item xs={12} md={4}>
                <Typography variant="h6" component="h3" gutterBottom sx={{ fontWeight: 600 }}>
                  IATE
                </Typography>
                <Typography variant="body2" color="text.secondary" paragraph>
                  Empowering inclusion through assistive technology and educational resources since 2021.
                </Typography>
              </Grid>
              <Grid item xs={12} md={4}>
                <Typography variant="subtitle1" component="h3" gutterBottom sx={{ fontWeight: 600 }}>
                  Quick Links
                </Typography>
                <Box component="nav" sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                  {[
                    { name: 'About Us', path: '/about-us' },
                    { name: 'Contact', path: '/contact-us' },
                    { name: 'Accessibility Statement', path: '/accessibility' },
                    { name: 'Privacy Policy', path: '/privacy-policy' }
                  ].map(link => (
                    <Button 
                      key={link.name} 
                      href={link.path}
                      sx={{ 
                        p: 0.5, 
                        justifyContent: 'flex-start',
                        fontSize: '0.875rem',
                        '&:focus-visible': {
                          outline: '2px solid',
                          outlineColor: 'primary.main',
                          outlineOffset: '2px'
                        }
                      }}
                    >
                      {link.name}
                    </Button>
                  ))}
                </Box>
              </Grid>
              <Grid item xs={12} md={4}>
                <Typography variant="subtitle1" component="h3" gutterBottom sx={{ fontWeight: 600 }}>
                  Connect With Us
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, mt: 1, flexWrap: 'wrap' }}>
                  {[
                    { name: 'Twitter', url: 'https://twitter.com/iate_org' },
                    { name: 'LinkedIn', url: 'https://linkedin.com/company/iate' },
                    { name: 'Facebook', url: 'https://facebook.com/iate.org' },
                    { name: 'Instagram', url: 'https://instagram.com/iate_org' }
                  ].map(social => (
                    <Button
                      key={social.name}
                      variant="outlined"
                      size="small"
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Visit our ${social.name} page (opens in new tab)`}
                      sx={{
                        minWidth: 'auto',
                        px: 2,
                        '&:focus-visible': {
                          outline: '2px solid',
                          outlineColor: 'primary.main',
                          outlineOffset: '2px'
                        }
                      }}
                    >
                      {social.name}
                    </Button>
                  ))}
                </Box>
              </Grid>
            </Grid>
            <Divider sx={{ my: { xs: 2, md: 3 } }} />
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              flexDirection: { xs: 'column', sm: 'row' },
              gap: 2
            }}>
              <Typography variant="body2" color="text.secondary">
                © 2025 IATE. All rights reserved.
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Made with accessibility in mind ♿
              </Typography>
            </Box>
          </Container>
        </Box>
      </Box>
    </ThemeProvider>
  );
};

export default HomePage;