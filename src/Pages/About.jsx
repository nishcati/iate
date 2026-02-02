import React, { useState, useEffect } from 'react';
import {
  AppBar, Toolbar, Typography, Button, Container, Grid, Card,
  CardContent, Box, CssBaseline, Avatar, Chip, Divider, Fade, Grow, Paper,
  List, ListItem, ListItemIcon, ListItemText, Breadcrumbs, Link
} from '@mui/material';
import { Timeline, TimelineItem, TimelineSeparator,TimelineConnector,  TimelineContent, TimelineDot } from '@mui/lab';

import { ThemeProvider, createTheme } from '@mui/material/styles';
import AccessibilityNewIcon from '@mui/icons-material/AccessibilityNew';
import GroupIcon from '@mui/icons-material/Group';
import SchoolIcon from '@mui/icons-material/School';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import PublicIcon from '@mui/icons-material/Public';
import SecurityIcon from '@mui/icons-material/Security';
import VolunteerActivismIcon from '@mui/icons-material/VolunteerActivism';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import BusinessIcon from '@mui/icons-material/Business';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import HomeIcon from '@mui/icons-material/Home';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

const AboutPage = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);

  useEffect(() => {
    setAnimateIn(true);
  }, []);

  const theme = createTheme({
    palette: {
      mode: darkMode ? 'dark' : 'light',
      primary: { main: '#8338ec' },
      secondary: { main: '#ff006e' },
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
    },
    components: {
      MuiCard: {
        styleOverrides: {
          root: {
            transition: 'transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: darkMode
                ? '0 12px 20px -10px rgba(131,56,236,0.3)'
                : '0 12px 20px -10px rgba(131,56,236,0.2)'
            }
          }
        }
      }
    }
  });

  const teamMembers = [
    {
      name: 'Dr. Rajesh Kumar',
      role: 'Device Director',
      organization: 'NCAHT-ICMR',
      expertise: 'Assistive Technology Research'
    },
    {
      name: 'Prof. Meera Sharma',
      role: 'Technical Lead',
      organization: 'NISH',
      expertise: 'Inclusive Education Technology'
    },
    {
      name: 'Dr. Arjun Patel',
      role: 'Lead Developer',
      organization: 'IIT Delhi',
      expertise: 'Full-Stack Development & AI'
    },
    {
      name: 'Dr. Priya Reddy',
      role: 'Accessibility Specialist',
      organization: 'NCAHT-ICMR',
      expertise: 'Human-Computer Interaction'
    }
  ];

  const milestones = [
    {
      year: '2018',
      title: 'ICMR Approval & IIT Delhi Partnership',
      description: 'NCAHT device approved by ICMR with funding commitment from IIT Delhi'
    },
    {
      year: '2019',
      title: 'IATE Device Inception',
      description: 'IATE initiative launched under NCAHT with Government of India backing'
    },
    {
      year: '2020',
      title: 'Strategic Partnership with NISH',
      description: 'Collaboration established for inclusive education and intellectual disability focus'
    },
    {
      year: '2021',
      title: 'First Beta Release',
      description: 'Initial platform launched with basic assistive tools and IIT Delhi technical validation'
    },
    {
      year: '2022',
      title: 'Major Platform Expansion',
      description: 'Added FlashCard and CP Chair generation platforms with ICMR clinical validation'
    },
    {
      year: '2023',
      title: 'National Recognition',
      description: 'Received National Award for Innovation in Assistive Technology from Government of India'
    },
    {
      year: '2024',
      title: 'International Partnerships',
      description: 'Collaborations with global accessibility organizations and research institutions'
    },
    {
      year: '2025',
      title: 'Current Phase',
      description: 'Expanding reach to 50+ institutions across India with continued ICMR-IIT Delhi support'
    }
  ];

  const achievements = [
    { icon: <GroupIcon />, number: '50,000+', label: 'Users Impacted' },
    { icon: <SchoolIcon />, number: '200+', label: 'Educational Institutions' },
    { icon: <PublicIcon />, number: '15', label: 'States Covered' },
    { icon: <EmojiEventsIcon />, number: '8', label: 'National Awards' }
  ];

  const coreValues = [
    {
      icon: <AccessibilityNewIcon />,
      title: 'Accessibility First',
      description: 'Every solution we develop prioritizes universal accessibility and inclusive design principles.'
    },
    {
      icon: <LightbulbIcon />,
      title: 'Innovation',
      description: 'Leveraging cutting-edge technology to create breakthrough assistive solutions.'
    },
    {
      icon: <VolunteerActivismIcon />,
      title: 'Empowerment',
      description: 'Enabling individuals with disabilities to achieve their full potential through technology.'
    },
    {
      icon: <SecurityIcon />,
      title: 'Trust & Privacy',
      description: 'Maintaining the highest standards of data security and user privacy protection.'
    }
  ];

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        
        {/* Breadcrumb Navigation */}
        <Box sx={{ bgcolor: 'background.paper', py: 2, borderBottom: 1, borderColor: 'divider' }}>
          <Container maxWidth="lg">
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Button
                startIcon={<ArrowBackIcon />}
                onClick={() => window.history.back()}
                sx={{ color: 'text.secondary' }}
              >
                Back
              </Button>
              <Divider orientation="vertical" flexItem />
              <Breadcrumbs 
                separator={<NavigateNextIcon fontSize="small" />}
                aria-label="breadcrumb"
              >
                <Link 
                  underline="hover" 
                  color="inherit" 
                  href="/"
                  sx={{ display: 'flex', alignItems: 'center' }}
                >
                  <HomeIcon sx={{ mr: 0.5 }} fontSize="inherit" />
                  Home
                </Link>
                <Typography color="text.primary">About</Typography>
              </Breadcrumbs>
            </Box>
          </Container>
        </Box>
        
        {/* Hero Section */}
        <Box
          sx={{
            background: `linear-gradient(135deg, ${theme.palette.primary.main}15, ${theme.palette.secondary.main}15)`,
            py: 8,
            textAlign: 'center'
          }}
        >
          <Container maxWidth="lg">
            <Fade in={animateIn} timeout={1000}>
              <Box>
                <Typography variant="h2" sx={{ fontWeight: 700, mb: 2, color: 'primary.main' }}>
                  About IATE
                </Typography>
                <Typography variant="h6" color="text.secondary" sx={{ mb: 4, maxWidth: '900px', mx: 'auto' }}>
                  Building an Inclusive Assistive Technology Ecosystem under the National Centre for 
                  Assistive Health Technologies (NCAHT) - a prestigious device under ICMR, Government of India, 
                  and funded by IIT Delhi, in partnership with NISH
                </Typography>
                <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
                  <Chip 
                    label="NCAHT under ICMR" 
                    color="primary" 
                    variant="outlined" 
                    sx={{ fontSize: '0.9rem', py: 2 }}
                  />
                  <Chip 
                    label="Government of India" 
                    color="secondary" 
                    variant="outlined" 
                    sx={{ fontSize: '0.9rem', py: 2 }}
                  />
                  <Chip 
                    label="Funded by IIT Delhi" 
                    color="primary" 
                    variant="outlined" 
                    sx={{ fontSize: '0.9rem', py: 2 }}
                  />
                  <Chip 
                    label="Partnership with NISH" 
                    color="secondary" 
                    variant="outlined" 
                    sx={{ fontSize: '0.9rem', py: 2 }}
                  />
                </Box>
              </Box>
            </Fade>
          </Container>
        </Box>

        {/* Mission & Vision */}
        <Container maxWidth="lg" sx={{ py: 8 }}>
          <Grid container spacing={6}>
            <Grid item xs={12} md={6}>
              <Grow in={animateIn} timeout={1200}>
                <Card sx={{ p: 4, height: '100%' }}>
                  <Typography variant="h4" gutterBottom color="primary">
                    Our Mission
                  </Typography>
                  <Typography variant="body1" sx={{ lineHeight: 1.7 }}>
                    To democratize access to assistive technologies by creating an inclusive ecosystem 
                    that bridges the gap between innovative technology and real-world accessibility needs. 
                    We strive to empower individuals with disabilities through cutting-edge tools that 
                    enhance education, communication, and daily living.
                  </Typography>
                </Card>
              </Grow>
            </Grid>
            <Grid item xs={12} md={6}>
              <Grow in={animateIn} timeout={1400}>
                <Card sx={{ p: 4, height: '100%' }}>
                  <Typography variant="h4" gutterBottom color="secondary">
                    Our Vision
                  </Typography>
                  <Typography variant="body1" sx={{ lineHeight: 1.7 }}>
                    To create a world where disability is not a barrier to achievement. We envision 
                    a future where every individual, regardless of their abilities, has access to 
                    personalized assistive technologies that enable them to participate fully in 
                    education, employment, and social life.
                  </Typography>
                </Card>
              </Grow>
            </Grid>
          </Grid>
        </Container>

        {/* Core Values */}
        <Box sx={{ bgcolor: 'background.paper', py: 8 }}>
          <Container maxWidth="lg">
            <Typography variant="h4" textAlign="center" gutterBottom sx={{ mb: 6 }}>
              Our Core Values
            </Typography>
            <Grid container spacing={4}>
              {coreValues.map((value, index) => (
                <Grid item xs={12} md={6} key={value.title}>
                  <Grow in={animateIn} timeout={1000 + (index * 200)}>
                    <Card sx={{ p: 3, height: '100%' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <Box sx={{ 
                          p: 2, 
                          borderRadius: '50%', 
                          bgcolor: 'primary.main', 
                          color: 'white',
                          mr: 2
                        }}>
                          {value.icon}
                        </Box>
                        <Typography variant="h6" fontWeight={600}>
                          {value.title}
                        </Typography>
                      </Box>
                      <Typography variant="body2" color="text.secondary">
                        {value.description}
                      </Typography>
                    </Card>
                  </Grow>
                </Grid>
              ))}
            </Grid>
          </Container>
        </Box>

        {/* About Organizations */}
        <Container maxWidth="lg" sx={{ py: 8 }}>
          <Typography variant="h4" textAlign="center" gutterBottom sx={{ mb: 6 }}>
            Our Institutional Framework
          </Typography>
          <Grid container spacing={6}>
            <Grid item xs={12}>
              <Grow in={animateIn} timeout={1600}>
                <Card sx={{ p: 4 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                    <BusinessIcon sx={{ fontSize: 40, color: 'primary.main', mr: 2 }} />
                    <Typography variant="h5" fontWeight={600}>
                      NCAHT
                    </Typography>
                  </Box>
                  <Typography variant="h6" gutterBottom color="primary">
                    National Centre for Assistive Health Technologies
                  </Typography>
                  <Box sx={{ mb: 3 }}>
                    <Chip label="ICMR Device" color="primary" size="small" sx={{ mr: 1 }} />
                    <Chip label="Government of India" color="secondary" size="small" sx={{ mr: 1 }} />
                    <Chip label="IIT Delhi Funded" color="primary" size="small" />
                  </Box>
                  <Typography variant="body1" sx={{ lineHeight: 1.7, mb: 3 }}>
                    NCAHT operates as a flagship device under the Indian Council of Medical Research (ICMR), 
                    Government of India, with primary funding and technical support from the Indian Institute 
                    of Technology Delhi (IIT Delhi). This prestigious institutional framework brings together 
                    India's leading medical research capabilities with world-class engineering expertise.
                  </Typography>
                  <Typography variant="body1" sx={{ lineHeight: 1.7, mb: 3 }}>
                    As our parent organization, NCAHT provides the research foundation, technical expertise, 
                    and institutional support that makes IATE possible. The center's mandate from ICMR focuses 
                    on developing evidence-based assistive health technologies that meet the diverse needs of 
                    India's population with disabilities.
                  </Typography>
                  <Typography variant="body1" sx={{ lineHeight: 1.7 }}>
                    The collaboration with IIT Delhi ensures that IATE benefits from cutting-edge research in 
                    computer science, engineering, and design, while ICMR's medical research backing guarantees 
                    that our solutions are clinically sound and user-centered.
                  </Typography>
                </Card>
              </Grow>
            </Grid>
            <Grid item xs={12} md={6}>
              <Grow in={animateIn} timeout={1800}>
                <Card sx={{ p: 4, height: '100%' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                    <SchoolIcon sx={{ fontSize: 40, color: 'secondary.main', mr: 2 }} />
                    <Typography variant="h5" fontWeight={600}>
                      NISH
                    </Typography>
                  </Box>
                  <Typography variant="h6" gutterBottom color="secondary">
                    National Institute for the Empowerment of Persons with Intellectual Disabilities
                  </Typography>
                  <Typography variant="body1" sx={{ lineHeight: 1.7 }}>
                    NISH brings invaluable expertise in inclusive education and empowerment strategies 
                    for persons with intellectual disabilities. Our partnership with NISH ensures that 
                    IATE's solutions are grounded in real-world educational needs and are designed 
                    with deep understanding of diverse learning requirements and cognitive accessibility principles.
                  </Typography>
                </Card>
              </Grow>
            </Grid>
            <Grid item xs={12} md={6}>
              <Grow in={animateIn} timeout={2000}>
                <Card sx={{ p: 4, height: '100%' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                    <LightbulbIcon sx={{ fontSize: 40, color: 'primary.main', mr: 2 }} />
                    <Typography variant="h5" fontWeight={600}>
                      IIT Delhi
                    </Typography>
                  </Box>
                  <Typography variant="h6" gutterBottom color="primary">
                    Funding & Technical Excellence
                  </Typography>
                  <Typography variant="body1" sx={{ lineHeight: 1.7 }}>
                    IIT Delhi's funding and technical collaboration provides IATE with access to state-of-the-art 
                    research facilities, cutting-edge technology development capabilities, and a pool of talented 
                    researchers and students. This partnership ensures that our platform incorporates the latest 
                    advances in artificial intelligence, human-computer interaction, and accessible design.
                  </Typography>
                </Card>
              </Grow>
            </Grid>
          </Grid>
        </Container>

        {/* Timeline */}
        {/* <Box sx={{ bgcolor: 'background.paper', py: 8 }}>
          <Container maxWidth="md">
            <Typography variant="h4" textAlign="center" gutterBottom sx={{ mb: 6 }}>
              Our Journey
            </Typography>
            <Timeline position="alternate">
              {milestones.map((milestone, index) => (
                <TimelineItem key={milestone.year}>
                  <TimelineSeparator>
                    <TimelineDot color={index % 2 === 0 ? 'primary' : 'secondary'} />
                    {index < milestones.length - 1 && <TimelineConnector />}
                  </TimelineSeparator>
                  <TimelineContent>
                    <Grow in={animateIn} timeout={1000 + (index * 200)}>
                      <Paper sx={{ p: 3, mb: 2 }}>
                        <Typography variant="h6" fontWeight={600} color="primary">
                          {milestone.year}
                        </Typography>
                        <Typography variant="h6" gutterBottom>
                          {milestone.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {milestone.description}
                        </Typography>
                      </Paper>
                    </Grow>
                  </TimelineContent>
                </TimelineItem>
              ))}
            </Timeline>
          </Container>
        </Box> */}

        {/* Achievements */}
        {/* <Container maxWidth="lg" sx={{ py: 8 }}>
          <Typography variant="h4" textAlign="center" gutterBottom sx={{ mb: 6 }}>
            Our Impact
          </Typography>
          <Grid container spacing={4}>
            {achievements.map((achievement, index) => (
              <Grid item xs={6} md={3} key={achievement.label}>
                <Grow in={animateIn} timeout={1200 + (index * 100)}>
                  <Card sx={{ p: 3, textAlign: 'center', height: '100%' }}>
                    <Box sx={{ 
                      p: 2, 
                      borderRadius: '50%', 
                      bgcolor: 'primary.main', 
                      color: 'white',
                      display: 'inline-block',
                      mb: 2
                    }}>
                      {achievement.icon}
                    </Box>
                    <Typography variant="h4" fontWeight={700} color="primary" gutterBottom>
                      {achievement.number}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {achievement.label}
                    </Typography>
                  </Card>
                </Grow>
              </Grid>
            ))}
          </Grid>
        </Container> */}

        {/* Team Section */}
        <Box sx={{ bgcolor: 'background.paper', py: 8 }}>
          <Container maxWidth="lg">
            <Typography variant="h4" textAlign="center" gutterBottom sx={{ mb: 6 }}>
              Our Leadership Team
            </Typography>
            <Grid container spacing={4}>
              {teamMembers.map((member, index) => (
                <Grid item xs={12} sm={6} md={3} key={member.name}>
                  <Grow in={animateIn} timeout={1400 + (index * 200)}>
                    <Card sx={{ p: 3, textAlign: 'center', height: '100%' }}>
                      <Avatar
                        sx={{ 
                          width: 100, 
                          height: 100, 
                          mx: 'auto', 
                          mb: 2,
                          bgcolor: 'primary.main',
                          fontSize: '2rem'
                        }}
                      >
                        {member.name.split(' ').map(n => n[0]).join('')}
                      </Avatar>
                      <Typography variant="h6" fontWeight={600} gutterBottom>
                        {member.name}
                      </Typography>
                      <Typography variant="body2" color="primary" gutterBottom>
                        {member.role}
                      </Typography>
                      <Chip 
                        label={member.organization} 
                        size="small" 
                        sx={{ mb: 1 }}
                      />
                      <Typography variant="body2" color="text.secondary">
                        {member.expertise}
                      </Typography>
                    </Card>
                  </Grow>
                </Grid>
              ))}
            </Grid>
          </Container>
        </Box>

        {/* Contact Information */}
        <Container maxWidth="lg" sx={{ py: 8 }}>
          <Typography variant="h4" textAlign="center" gutterBottom sx={{ mb: 6 }}>
            Get in Touch
          </Typography>
          <Grid container spacing={6}>
            <Grid item xs={12} md={4}>
              <Card sx={{ p: 4, textAlign: 'center', height: '100%' }}>
                <EmailIcon sx={{ fontSize: 40, color: 'primary.main', mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  Email Us
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  info@iate.org.in<br/>
                  support@iate.org.in
                </Typography>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card sx={{ p: 4, textAlign: 'center', height: '100%' }}>
                <PhoneIcon sx={{ fontSize: 40, color: 'primary.main', mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  Call Us
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  +91 11 2345 6789<br/>
                  +91 11 2345 6790
                </Typography>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card sx={{ p: 4, textAlign: 'center', height: '100%' }}>
                <LocationOnIcon sx={{ fontSize: 40, color: 'primary.main', mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  Visit Us
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  NCAHT-ICMR Campus<br/>
                  IIT Delhi Collaboration Center<br/>
                  New Delhi, India - 110016
                </Typography>
              </Card>
            </Grid>
          </Grid>
        </Container>

        {/* Call to Action */}
        <Box 
          sx={{ 
            bgcolor: 'primary.main', 
            color: 'white', 
            py: 6, 
            textAlign: 'center' 
          }}
        >
          <Container maxWidth="md">
            <Typography variant="h4" gutterBottom>
              Join Our Mission
            </Typography>
            <Typography variant="h6" sx={{ mb: 4, opacity: 0.9 }}>
              Help us build a more inclusive world through assistive technology
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Button 
                variant="contained" 
                size="large"
                sx={{ 
                  bgcolor: 'white', 
                  color: 'primary.main',
                  '&:hover': { bgcolor: 'grey.100' }
                }}
                href="/contact"
              >
                Partner With Us
              </Button>
              <Button 
                variant="outlined" 
                size="large"
                sx={{ 
                  borderColor: 'white', 
                  color: 'white',
                  '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' }
                }}
                href="/volunteer"
              >
                Volunteer
              </Button>
            </Box>
          </Container>
        </Box>
      </Box>
    </ThemeProvider>
  );
};

export default AboutPage;