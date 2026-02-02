import React, { useState, useEffect } from 'react';
import {
  AppBar, Toolbar, Typography, Button, Container, Grid, Card,
  CardContent, Box, CssBaseline, Switch, IconButton, useMediaQuery,
  Drawer, List, ListItem, ListItemText, ListItemIcon, Divider,
  Fade, Grow, Accordion, AccordionSummary, AccordionDetails,
  Chip, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, Paper, Alert
} from '@mui/material';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import VisibilityIcon from '@mui/icons-material/Visibility';
import HearingIcon from '@mui/icons-material/Hearing';
import TouchAppIcon from '@mui/icons-material/TouchApp';
import SchoolIcon from '@mui/icons-material/School';
import AccessibilityNewIcon from '@mui/icons-material/AccessibilityNew';
import SecurityIcon from '@mui/icons-material/Security';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import ForumIcon from '@mui/icons-material/Forum';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import LightbulbIcon from '@mui/icons-material/Lightbulb';

const AccessibilityStatementPage = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);
  const [expandedAccordion, setExpandedAccordion] = useState(false);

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
      success: {
        main: '#4caf50',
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
      MuiAccordion: {
        styleOverrides: {
          root: {
            border: darkMode ? '1px solid #333' : '1px solid #eaeaea',
            '&:before': {
              display: 'none',
            },
            '&.Mui-expanded': {
              margin: 'auto',
            },
          },
        },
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
    { name: 'Contact', path: '/contact', icon: <ForumIcon /> },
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

  const accessibilityFeatures = [
    {
      icon: <VisibilityIcon />,
      title: 'Visual Accessibility',
      features: [
        'High contrast color schemes with 4.5:1 minimum contrast ratio',
        'Scalable text up to 200% without loss of functionality',
        'Alternative text for all meaningful images and graphics',
        'Color is never the only means of conveying information',
        'Focus indicators clearly visible on all interactive elements',
        'Support for Windows High Contrast mode'
      ]
    },
    {
      icon: <HearingIcon />,
      title: 'Auditory Accessibility',
      features: [
        'Closed captions and transcripts for all video content',
        'Audio descriptions available for visual content',
        'Visual indicators for all audio alerts and notifications',
        'No auto-playing audio without user control',
        'Sign language interpretation available for key content',
        'Adjustable playback speed for audio content'
      ]
    },
    {
      icon: <TouchAppIcon />,
      title: 'Motor Accessibility',
      features: [
        'Full keyboard navigation support with logical tab order',
        'Large click/touch targets (minimum 44x44 pixels)',
        'No time-based interactions without alternatives or extensions',
        'Drag and drop alternatives always provided',
        'Support for voice recognition software',
        'Customizable interface for different motor abilities'
      ]
    },
    {
      icon: <SchoolIcon />,
      title: 'Cognitive Accessibility',
      features: [
        'Clear and simple language throughout the interface',
        'Consistent navigation and predictable layouts',
        'Error prevention with clear, helpful error messages',
        'Multiple ways to find and access content',
        'Content can be paused, stopped, or hidden when moving',
        'Reading assistance tools and plain language options'
      ]
    }
  ];

  const handleAccordionChange = (panel) => (event, isExpanded) => {
    setExpandedAccordion(isExpanded ? panel : false);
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
                        color: 'white'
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
          <Box sx={{ mb: { xs: 6, md: 8 } }}>
            <Typography variant="h1" component="h1" gutterBottom>
              Accessibility Statement
            </Typography>
            <Typography variant="h5" color="text.secondary" sx={{ maxWidth: '800px', mb: 3 }}>
              IATE is committed to ensuring digital accessibility for people with disabilities. 
              We continually improve the user experience for everyone and apply relevant accessibility standards.
            </Typography>
            
            {/* Last Updated */}
            <Alert 
              severity="info" 
              icon={<CheckCircleIcon />}
              sx={{ maxWidth: '600px' }}
            >
              <Typography variant="body2">
                <strong>Last Updated:</strong> January 15, 2025 | 
                <strong> Next Review:</strong> July 15, 2025
              </Typography>
            </Alert>
          </Box>
        </Fade>

        {/* Commitment Section */}
        <Grow in={animateIn} timeout={prefersReducedMotion ? 0 : 1200}>
          <Card sx={{ p: 4, mb: 6, bgcolor: 'primary.main', color: 'primary.contrastText' }}>
            <Typography variant="h2" component="h2" gutterBottom sx={{ color: 'inherit' }}>
              Our Commitment
            </Typography>
            <Typography variant="body1" paragraph sx={{ color: 'inherit' }}>
              At IATE, accessibility isn't an afterthought—it's fundamental to our mission. We believe that 
              technology should be inclusive and usable by everyone, regardless of their abilities or disabilities.
            </Typography>
            <Typography variant="body1" sx={{ color: 'inherit' }}>
              We are committed to conforming with the <strong>Web Content Accessibility Guidelines (WCAG) 2.1 Level AA</strong> 
              standards and continuously work to exceed these requirements wherever possible. Our goal is to create 
              an inclusive digital environment that empowers all users.
            </Typography>
          </Card>
        </Grow>

        {/* Accessibility Features */}
        <Box sx={{ mb: 6 }}>
          <Typography variant="h2" component="h2" sx={{ mb: 4, textAlign: 'center' }}>
            Our Accessibility Features
          </Typography>
          <Grid container spacing={4}>
            {accessibilityFeatures.map((category, index) => (
              <Grid item xs={12} md={6} key={index}>
                <Grow in={animateIn} timeout={prefersReducedMotion ? 0 : 1400 + (index * 200)}>
                  <Card sx={{ p: 3, height: '100%' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <Box sx={{ color: 'primary.main', mr: 2, fontSize: '2rem' }}>{category.icon}</Box>
                      <Typography variant="h3" component="h3">{category.title}</Typography>
                    </Box>
                    <List sx={{ p: 0 }}>
                      {category.features.map((feature, fIndex) => (
                        <ListItem key={fIndex} sx={{ px: 0, py: 0.5, alignItems: 'flex-start' }}>
                          <ListItemIcon sx={{ minWidth: 32, mt: 0.5 }}>
                            <CheckCircleIcon fontSize="small" color="success" />
                          </ListItemIcon>
                          <ListItemText 
                            primary={feature}
                            primaryTypographyProps={{ variant: 'body2' }}
                          />
                        </ListItem>
                      ))}
                    </List>
                  </Card>
                </Grow>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* Standards Compliance */}
        <Fade in={animateIn} timeout={prefersReducedMotion ? 0 : 2000}>
          <Card sx={{ p: 4, mb: 6 }}>
            <Typography variant="h2" component="h2" gutterBottom>
              Standards and Compliance
            </Typography>
            <Typography variant="body1" paragraph>
              Our website aims to conform to the following accessibility standards and guidelines:
            </Typography>
            
            <TableContainer component={Paper} sx={{ mt: 3, border: darkMode ? '1px solid #333' : '1px solid #eaeaea' }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell><strong>Standard</strong></TableCell>
                    <TableCell><strong>Level</strong></TableCell>
                    <TableCell><strong>Status</strong></TableCell>
                    <TableCell><strong>Description</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow>
                    <TableCell>WCAG 2.1</TableCell>
                    <TableCell>
                      <Chip label="AA" color="success" size="small" />
                    </TableCell>
                    <TableCell>
                      <Chip label="Compliant" color="success" size="small" />
                    </TableCell>
                    <TableCell>Web Content Accessibility Guidelines from W3C</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Section 508</TableCell>
                    <TableCell>
                      <Chip label="Full" color="success" size="small" />
                    </TableCell>
                    <TableCell>
                      <Chip label="Compliant" color="success" size="small" />
                    </TableCell>
                    <TableCell>U.S. federal accessibility requirements</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>ADA</TableCell>
                    <TableCell>
                      <Chip label="Title III" color="success" size="small" />
                    </TableCell>
                    <TableCell>
                      <Chip label="Compliant" color="success" size="small" />
                    </TableCell>
                    <TableCell>Americans with Disabilities Act standards</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>EN 301 549</TableCell>
                    <TableCell>
                      <Chip label="Full" color="success" size="small" />
                    </TableCell>
                    <TableCell>
                      <Chip label="Compliant" color="success" size="small" />
                    </TableCell>
                    <TableCell>European accessibility standard</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </Fade>

        {/* Known Issues and User Rights - Accordion Section */}
        <Box sx={{ mb: 6 }}>
          <Typography variant="h2" component="h2" sx={{ mb: 3 }}>
            Additional Information
          </Typography>
          
          <Accordion 
            expanded={expandedAccordion === 'known-issues'} 
            onChange={handleAccordionChange('known-issues')}
            sx={{ mb: 2 }}
          >
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="h6">Known Issues and Limitations</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography variant="body1" paragraph>
                We regularly audit our website for accessibility issues. Currently known limitations include:
              </Typography>
              <List>
                <ListItem>
                  <ListItemText 
                    primary="Third-party embedded content"
                    secondary="Some content from external sources may not meet our accessibility standards. We're working with providers to address these issues and provide alternatives where possible."
                  />
                </ListItem>
                <ListItem>
                  <ListItemText 
                    primary="Legacy PDF documents"
                    secondary="Older PDF files are being converted to accessible formats. Alternative formats (HTML, text) are available upon request for any inaccessible documents."
                  />
                </ListItem>
                <ListItem>
                  <ListItemText 
                    primary="Complex interactive elements"
                    secondary="Some advanced interactive features may require additional assistive technology setup. Contact us for personalized assistance."
                  />
                </ListItem>
              </List>
            </AccordionDetails>
          </Accordion>

          <Accordion 
            expanded={expandedAccordion === 'assistive-tech'} 
            onChange={handleAccordionChange('assistive-tech')}
            sx={{ mb: 2 }}
          >
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="h6">Assistive Technology Compatibility</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography variant="body1" paragraph>
                Our website is designed to be compatible with a wide range of assistive technologies:
              </Typography>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle1" gutterBottom><strong>Screen Readers</strong></Typography>
                  <List dense>
                    <ListItem><ListItemText primary="JAWS (Windows)" /></ListItem>
                    <ListItem><ListItemText primary="NVDA (Windows)" /></ListItem>
                    <ListItem><ListItemText primary="VoiceOver (macOS/iOS)" /></ListItem>
                    <ListItem><ListItemText primary="TalkBack (Android)" /></ListItem>
                    <ListItem><ListItemText primary="Dragon NaturallySpeaking" /></ListItem>
                  </List>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle1" gutterBottom><strong>Other Assistive Tools</strong></Typography>
                  <List dense>
                    <ListItem><ListItemText primary="Voice recognition software" /></ListItem>
                    <ListItem><ListItemText primary="Switch navigation devices" /></ListItem>
                    <ListItem><ListItemText primary="Eye-tracking systems" /></ListItem>
                    <ListItem><ListItemText primary="Screen magnification software" /></ListItem>
                    <ListItem><ListItemText primary="Alternative keyboards" /></ListItem>
                  </List>
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>

          <Accordion 
            expanded={expandedAccordion === 'feedback-process'} 
            onChange={handleAccordionChange('feedback-process')}
            sx={{ mb: 2 }}
          >
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="h6">Feedback and Continuous Improvement</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography variant="body1" paragraph>
                We are committed to continuous improvement of our digital accessibility:
              </Typography>
              <List>
                <ListItem>
                  <ListItemText 
                    primary="Regular accessibility audits"
                    secondary="We conduct comprehensive accessibility testing every quarter using both automated tools and manual testing with real users."
                  />
                </ListItem>
                <ListItem>
                  <ListItemText 
                    primary="User feedback integration"
                    secondary="All accessibility feedback is reviewed within 48 hours and addressed according to severity and impact."
                  />
                </ListItem>
                <ListItem>
                  <ListItemText 
                    primary="Staff training"
                    secondary="Our development and content teams receive regular accessibility training and certification updates."
                  />
                </ListItem>
                <ListItem>
                  <ListItemText 
                    primary="Community involvement"
                    secondary="We work closely with disability advocacy groups and accessibility experts to ensure our solutions meet real-world needs."
                  />
                </ListItem>
              </List>
            </AccordionDetails>
          </Accordion>
        </Box>

        {/* Contact for Accessibility Issues */}
        <Fade in={animateIn} timeout={prefersReducedMotion ? 0 : 2400}>
          <Card sx={{ p: 4, bgcolor: 'secondary.main', color: 'secondary.contrastText' }}>
            <Typography variant="h2" component="h2" gutterBottom sx={{ color: 'inherit' }}>
              Accessibility Support
            </Typography>
            <Typography variant="body1" paragraph sx={{ color: 'inherit' }}>
              We welcome your feedback on the accessibility of our website. If you encounter any 
              accessibility barriers or have suggestions for improvement, please contact our dedicated accessibility team:
            </Typography>
            
            <Grid container spacing={3} sx={{ mt: 2 }}>
              <Grid item xs={12} md={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <EmailIcon sx={{ mr: 2, color: 'inherit' }} />
                  <Box>
                    <Typography variant="body1" sx={{ color: 'inherit' }}>
                      <strong>Email:</strong> accessibility@iate.org
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                      Preferred method for detailed accessibility reports
                    </Typography>
                  </Box>
                </Box>
                
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <PhoneIcon sx={{ mr: 2, color: 'inherit' }} />
                  <Box>
                    <Typography variant="body1" sx={{ color: 'inherit' }}>
                      <strong>Phone:</strong> +1 (555) 123-4567 ext. 2
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                      TTY/TDD compatible, available 9 AM - 5 PM PST
                    </Typography>
                  </Box>
                </Box>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Typography variant="h6" gutterBottom sx={{ color: 'inherit' }}>
                  Response Commitment
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                  • <strong>Emergency accessibility issues:</strong> Same day response<br/>
                  • <strong>High priority issues:</strong> Within 1 business day<br/>
                  • <strong>General feedback:</strong> Within 2 business days<br/>
                  • <strong>Resolution timeframe:</strong> Based on complexity, typically 1-14 days
                </Typography>
              </Grid>
            </Grid>
          </Card>
        </Fade>

        {/* Alternative Formats */}
        <Fade in={animateIn} timeout={prefersReducedMotion ? 0 : 2600}>
          <Box sx={{ mt: 6, textAlign: 'center', p: 3, bgcolor: 'background.paper', borderRadius: 2, border: darkMode ? '1px solid #333' : '1px solid #eaeaea' }}>
            <Typography variant="h6" gutterBottom>
              Alternative Formats Available
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              This accessibility statement is available in multiple formats upon request:
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Button variant="outlined" size="small" href="/accessibility-statement.pdf">
                PDF Version
              </Button>
              <Button variant="outlined" size="small" href="/accessibility-statement.txt">
                Plain Text
              </Button>
              <Button variant="outlined" size="small" href="/accessibility-statement-audio">
                Audio Version
              </Button>
              <Button variant="outlined" size="small" href="/accessibility-statement-large-print">
                Large Print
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

export default AccessibilityStatementPage;