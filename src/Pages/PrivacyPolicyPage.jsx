import React, { useState, useEffect } from 'react';
import {
  AppBar, Toolbar, Typography, Button, Container, Grid, Card,
  CardContent, Box, CssBaseline, Switch, IconButton, useMediaQuery,
  Drawer, List, ListItem, ListItemText, ListItemIcon, Divider,
  Fade, Grow, Accordion, AccordionSummary, AccordionDetails,
  Chip, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, Paper, Alert, Stepper, Step, StepLabel
} from '@mui/material';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import DataUsageIcon from '@mui/icons-material/DataUsage';
import PersonIcon from '@mui/icons-material/Person';
import SecurityIcon from '@mui/icons-material/Security';
import PolicyIcon from '@mui/icons-material/Policy';
import ChildCareIcon from '@mui/icons-material/ChildCare';
import CookieIcon from '@mui/icons-material/Cookie';
import ShareIcon from '@mui/icons-material/Share';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import VisibilityIcon from '@mui/icons-material/Visibility';
import GetAppIcon from '@mui/icons-material/GetApp';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import SchoolIcon from '@mui/icons-material/School';
import ForumIcon from '@mui/icons-material/Forum';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import LightbulbIcon from '@mui/icons-material/Lightbulb';

const PrivacyPolicyPage = () => {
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
      warning: {
        main: '#ff9800',
        contrastText: '#ffffff'
      },
      info: {
        main: '#2196f3',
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

  const privacySections = [
    {
      title: 'Information We Collect',
      icon: <DataUsageIcon />,
      content: [
        'Personal information you provide (name, email, phone number)',
        'Usage data (pages visited, time spent, interactions)',
        'Device information (browser type, operating system, IP address)',
        'Accessibility preferences and assistive technology settings',
        'Educational progress and performance data (with explicit consent)',
        'Location data (approximate, for localized content and services)'
      ]
    },
    {
      title: 'How We Use Your Information',
      icon: <PersonIcon />,
      content: [
        'Provide and improve our accessibility services',
        'Personalize your learning experience and assistive tools',
        'Send important updates and educational content',
        'Conduct research to improve accessibility solutions',
        'Ensure security and prevent fraud',
        'Comply with legal obligations'
      ]
    },
    {
      title: 'Information Sharing',
      icon: <ShareIcon />,
      content: [
        'We do not sell your personal information to third parties',
        'Educational partners and institutions (with explicit consent)',
        'Service providers who assist our operations (under strict agreements)',
        'Legal compliance when required by law',
        'Anonymous, aggregated data for accessibility research',
        'Emergency situations to protect safety'
      ]
    },
    {
      title: 'Data Security',
      icon: <SecurityIcon />,
      content: [
        'End-to-end encryption of sensitive data',
        'Regular security audits and penetration testing',
        'Limited access on a need-to-know basis with multi-factor authentication',
        'Comprehensive incident response procedures',
        'Compliance with SOC 2 Type II and ISO 27001 standards',
        'Secure data centers with physical access controls'
      ]
    }
  ];

  const handleAccordionChange = (panel) => (event, isExpanded) => {
    setExpandedAccordion(isExpanded ? panel : false);
  };

  const userRightsSteps = [
    'Request access to your personal data',
    'Correct or update your information',
    'Request deletion of your data',
    'Opt-out of marketing communications',
    'Data portability (export your data)'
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
              Privacy Policy
            </Typography>
            <Typography variant="h5" color="text.secondary" sx={{ maxWidth: '800px', mb: 3 }}>
              Your privacy is important to us. This policy explains how we collect, use, and protect 
              your personal information when you use IATE's services.
            </Typography>
            
            {/* Last Updated */}
            <Alert 
              severity="info" 
              icon={<PolicyIcon />}
              sx={{ maxWidth: '600px' }}
            >
              <Typography variant="body2">
                <strong>Last Updated:</strong> January 15, 2025 | 
                <strong> Effective Date:</strong> January 15, 2025
              </Typography>
            </Alert>
          </Box>
        </Fade>

        {/* Privacy Overview */}
        <Grow in={animateIn} timeout={prefersReducedMotion ? 0 : 1200}>
          <Card sx={{ p: 4, mb: 6, bgcolor: 'primary.main', color: 'primary.contrastText' }}>
            <Typography variant="h2" component="h2" gutterBottom sx={{ color: 'inherit' }}>
              Our Privacy Commitment
            </Typography>
            <Typography variant="body1" paragraph sx={{ color: 'inherit' }}>
              At IATE, we understand that accessibility and privacy go hand in hand. We are committed to 
              protecting your personal information while providing personalized assistive technology solutions.
            </Typography>
            <Typography variant="body1" sx={{ color: 'inherit' }}>
              We may update this Privacy Policy from time to time. We will notify you of any material 
              changes by posting the new Privacy Policy on this page and updating the "Last Updated" date. 
              For significant changes, we will provide at least 30 days' notice.
            </Typography>
          </Card>
        </Grow>

        {/* Privacy Sections */}
        <Box sx={{ mb: 6 }}>
          <Typography variant="h2" component="h2" sx={{ mb: 4, textAlign: 'center' }}>
            How We Handle Your Data
          </Typography>
          <Grid container spacing={4}>
            {privacySections.map((section, index) => (
              <Grid item xs={12} md={6} key={index}>
                <Grow in={animateIn} timeout={prefersReducedMotion ? 0 : 1400 + (index * 200)}>
                  <Card sx={{ p: 3, height: '100%' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <Box sx={{ color: 'primary.main', mr: 2, fontSize: '2rem' }}>{section.icon}</Box>
                      <Typography variant="h3" component="h3">{section.title}</Typography>
                    </Box>
                    <List sx={{ p: 0 }}>
                      {section.content.map((item, itemIndex) => (
                        <ListItem key={itemIndex} sx={{ px: 0, py: 0.5, alignItems: 'flex-start' }}>
                          <ListItemText 
                            primary={`• ${item}`}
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

        {/* Your Rights */}
        <Fade in={animateIn} timeout={prefersReducedMotion ? 0 : 2000}>
          <Card sx={{ p: 4, mb: 6 }}>
            <Typography variant="h2" component="h2" gutterBottom>
              Your Rights and Choices
            </Typography>
            <Typography variant="body1" paragraph>
              You have several important rights regarding your personal information. Here's what you can do:
            </Typography>
            
            <Box sx={{ mt: 3, mb: 4 }}>
              <Stepper activeStep={-1} orientation={isMobile ? 'vertical' : 'horizontal'}>
                {userRightsSteps.map((step, index) => (
                  <Step key={index}>
                    <StepLabel>
                      <Typography variant="body2">{step}</Typography>
                    </StepLabel>
                  </Step>
                ))}
              </Stepper>
            </Box>

            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <VisibilityIcon sx={{ mr: 2, color: 'primary.main' }} />
                  <Typography variant="h6">Access & Portability</Typography>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  Request a copy of your personal data in a structured, commonly used format. 
                  This includes your profile information, learning progress, and preferences.
                </Typography>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <EditIcon sx={{ mr: 2, color: 'primary.main' }} />
                  <Typography variant="h6">Correction & Updates</Typography>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  Update your personal information at any time through your account settings 
                  or by contacting our support team.
                </Typography>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <DeleteIcon sx={{ mr: 2, color: 'primary.main' }} />
                  <Typography variant="h6">Deletion</Typography>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  Request deletion of your personal data, subject to certain legal and 
                  legitimate business requirements. Some information may be retained for security purposes.
                </Typography>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <GetAppIcon sx={{ mr: 2, color: 'primary.main' }} />
                  <Typography variant="h6">Opt-out</Typography>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  Opt out of marketing communications at any time. Essential service 
                  communications may still be sent for account security and service updates.
                </Typography>
              </Grid>
            </Grid>
          </Card>
        </Fade>

        {/* Cookies and Tracking */}
        <Fade in={animateIn} timeout={prefersReducedMotion ? 0 : 2200}>
          <Card sx={{ p: 4, mb: 6 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <CookieIcon sx={{ mr: 2, color: 'warning.main', fontSize: '2rem' }} />
              <Typography variant="h2" component="h2">
                Cookies and Tracking Technologies
              </Typography>
            </Box>
            <Typography variant="body1" paragraph>
              We use cookies and similar technologies to enhance your experience and provide personalized accessibility features:
            </Typography>
            
            <TableContainer component={Paper} sx={{ mt: 3, border: darkMode ? '1px solid #333' : '1px solid #eaeaea' }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell><strong>Cookie Type</strong></TableCell>
                    <TableCell><strong>Purpose</strong></TableCell>
                    <TableCell><strong>Duration</strong></TableCell>
                    <TableCell><strong>Required</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow>
                    <TableCell>Essential</TableCell>
                    <TableCell>Required for basic site functionality and security</TableCell>
                    <TableCell>Session</TableCell>
                    <TableCell><Chip label="Yes" color="error" size="small" /></TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Accessibility</TableCell>
                    <TableCell>Remember your accessibility preferences and settings</TableCell>
                    <TableCell>1 year</TableCell>
                    <TableCell><Chip label="Optional" color="warning" size="small" /></TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Analytics</TableCell>
                    <TableCell>Understand usage patterns to improve accessibility</TableCell>
                    <TableCell>2 years</TableCell>
                    <TableCell><Chip label="Optional" color="success" size="small" /></TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Educational</TableCell>
                    <TableCell>Track learning progress and adapt content</TableCell>
                    <TableCell>Until account deletion</TableCell>
                    <TableCell><Chip label="With Consent" color="info" size="small" /></TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
            
            <Alert severity="info" sx={{ mt: 3 }}>
              <Typography variant="body2">
                You can manage your cookie preferences at any time through your browser settings or our Cookie Preference Center.
              </Typography>
            </Alert>
          </Card>
        </Fade>

        {/* Detailed Sections in Accordions */}
        <Box sx={{ mb: 6 }}>
          <Typography variant="h2" component="h2" sx={{ mb: 3 }}>
            Additional Privacy Information
          </Typography>
          
          <Accordion 
            expanded={expandedAccordion === 'children-privacy'} 
            onChange={handleAccordionChange('children-privacy')}
            sx={{ mb: 2 }}
          >
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <ChildCareIcon sx={{ mr: 2, color: 'secondary.main' }} />
                <Typography variant="h6">Children's Privacy (COPPA Compliance)</Typography>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <Typography variant="body1" paragraph>
                We take special care to protect the privacy of children under 13, especially those using our accessibility tools:
              </Typography>
              <List>
                <ListItem>
                  <ListItemText 
                    primary="Verifiable Parental Consent"
                    secondary="We obtain documented consent from parents or guardians before collecting information from children under 13, using multiple verification methods."
                  />
                </ListItem>
                <ListItem>
                  <ListItemText 
                    primary="Minimal Data Collection"
                    secondary="We collect only the minimum information necessary for educational and accessibility purposes, with no behavioral profiling."
                  />
                </ListItem>
                <ListItem>
                  <ListItemText 
                    primary="No Marketing to Children"
                    secondary="We do not send marketing communications to children or use their data for advertising purposes."
                  />
                </ListItem>
                <ListItem>
                  <ListItemText 
                    primary="Enhanced Parental Rights"
                    secondary="Parents can review, modify, or delete their child's information at any time and receive regular reports on data usage."
                  />
                </ListItem>
                <ListItem>
                  <ListItemText 
                    primary="Educational Partner Oversight"
                    secondary="When working with schools, we ensure proper authorization and oversight of all data collection activities."
                  />
                </ListItem>
              </List>
            </AccordionDetails>
          </Accordion>

          <Accordion 
            expanded={expandedAccordion === 'data-retention'} 
            onChange={handleAccordionChange('data-retention')}
            sx={{ mb: 2 }}
          >
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="h6">Data Retention and Deletion</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography variant="body1" paragraph>
                We retain your personal information only as long as necessary to provide our services and comply with legal obligations:
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle1" gutterBottom><strong>Account Data</strong></Typography>
                  <Typography variant="body2" color="text.secondary" paragraph>
                    Active accounts: Retained while account is active plus 90 days after deactivation.
                    Inactive accounts: Automatically deleted after 3 years of inactivity.
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle1" gutterBottom><strong>Educational Data</strong></Typography>
                  <Typography variant="body2" color="text.secondary" paragraph>
                    Learning progress: Retained for 5 years or until graduation, whichever is longer.
                    Assessment data: Retained per educational institution requirements.
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle1" gutterBottom><strong>Technical Data</strong></Typography>
                  <Typography variant="body2" color="text.secondary" paragraph>
                    Server logs: 1 year for security analysis.
                    Analytics data: 2 years in aggregated form only.
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle1" gutterBottom><strong>Legal Compliance</strong></Typography>
                  <Typography variant="body2" color="text.secondary" paragraph>
                    Some data may be retained longer if required by law or for legitimate business purposes.
                  </Typography>
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>

          <Accordion 
            expanded={expandedAccordion === 'international-transfers'} 
            onChange={handleAccordionChange('international-transfers')}
            sx={{ mb: 2 }}
          >
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="h6">International Data Transfers</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography variant="body1" paragraph>
                Your information may be transferred to and processed in countries other than your own:
              </Typography>
              <List>
                <ListItem>
                  <ListItemText 
                    primary="Adequate Protection"
                    secondary="We only transfer data to countries with adequate data protection laws or under approved transfer mechanisms."
                  />
                </ListItem>
                <ListItem>
                  <ListItemText 
                    primary="Safeguards in Place"
                    secondary="All international transfers are protected by appropriate safeguards such as Standard Contractual Clauses or adequacy decisions."
                  />
                </ListItem>
                <ListItem>
                  <ListItemText 
                    primary="EU/UK Data"
                    secondary="European and UK user data is primarily processed within the EU/UK, with limited transfers only when necessary for service provision."
                  />
                </ListItem>
              </List>
            </AccordionDetails>
          </Accordion>

          <Accordion 
            expanded={expandedAccordion === 'breach-response'} 
            onChange={handleAccordionChange('breach-response')}
            sx={{ mb: 2 }}
          >
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="h6">Data Breach Response</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography variant="body1" paragraph>
                In the unlikely event of a data breach, we have comprehensive response procedures:
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle1" gutterBottom><strong>Immediate Response</strong></Typography>
                  <Typography variant="body2" color="text.secondary">
                    • Contain the breach within 1 hour<br/>
                    • Assess impact within 4 hours<br/>
                    • Begin user notification within 24 hours<br/>
                    • Report to authorities within 72 hours (when required)
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle1" gutterBottom><strong>User Support</strong></Typography>
                  <Typography variant="body2" color="text.secondary">
                    • Direct communication to affected users<br/>
                    • Free identity monitoring services<br/>
                    • Dedicated support hotline<br/>
                    • Regular updates on investigation progress
                  </Typography>
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>
        </Box>

        {/* Contact Information */}
        <Fade in={animateIn} timeout={prefersReducedMotion ? 0 : 2800}>
          <Card sx={{ p: 4, bgcolor: 'secondary.main', color: 'secondary.contrastText' }}>
            <Typography variant="h2" component="h2" gutterBottom sx={{ color: 'inherit' }}>
              Privacy Questions?
            </Typography>
            <Typography variant="body1" paragraph sx={{ color: 'inherit' }}>
              If you have questions about this Privacy Policy or how we handle your personal information, 
              please contact our Data Protection Officer:
            </Typography>
            
            <Grid container spacing={3} sx={{ mt: 2 }}>
              <Grid item xs={12} md={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <EmailIcon sx={{ mr: 2, color: 'inherit' }} />
                  <Box>
                    <Typography variant="body1" sx={{ color: 'inherit' }}>
                      <strong>Email:</strong> privacy@iate.org
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                      Encrypted email available upon request
                    </Typography>
                  </Box>
                </Box>
                
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <PhoneIcon sx={{ mr: 2, color: 'inherit' }} />
                  <Box>
                    <Typography variant="body1" sx={{ color: 'inherit' }}>
                      <strong>Phone:</strong> +1 (555) 123-4567 ext. 3
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                      Available Monday-Friday, 9 AM - 5 PM PST
                    </Typography>
                  </Box>
                </Box>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Typography variant="h6" gutterBottom sx={{ color: 'inherit' }}>
                  Data Protection Officer
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                  IATE Privacy Officer<br/>
                  123 Innovation Drive<br/>
                  Tech Valley, CA 94000<br/>
                  United States
                </Typography>
                
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)', mt: 2 }}>
                  <strong>Response Time:</strong> We aim to respond to all privacy inquiries within 2 business days.
                </Typography>
              </Grid>
            </Grid>
          </Card>
        </Fade>

        {/* Regulatory Information */}
        <Fade in={animateIn} timeout={prefersReducedMotion ? 0 : 3000}>
          <Box sx={{ mt: 6, textAlign: 'center', p: 3, bgcolor: 'background.paper', borderRadius: 2, border: darkMode ? '1px solid #333' : '1px solid #eaeaea' }}>
            <Typography variant="h6" gutterBottom>
              Regulatory Compliance
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              This privacy policy complies with applicable data protection regulations including:
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Chip label="GDPR (EU)" variant="outlined" />
              <Chip label="CCPA (California)" variant="outlined" />
              <Chip label="COPPA (Children)" variant="outlined" />
              <Chip label="PIPEDA (Canada)" variant="outlined" />
              <Chip label="LGPD (Brazil)" variant="outlined" />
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

export default PrivacyPolicyPage;