import React from 'react';
import { 
  Container, Box, Typography, Button, Grid, 
  Paper, Divider, Card, CardContent, Accordion, 
  AccordionSummary, AccordionDetails, List, ListItem, 
  ListItemIcon, ListItemText
} from '@mui/material';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import InfoIcon from '@mui/icons-material/Info';
import AccessibilityNewIcon from '@mui/icons-material/AccessibilityNew';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import EngineeringIcon from '@mui/icons-material/Engineering';
import SquareFootIcon from '@mui/icons-material/SquareFoot';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import ContactSupportIcon from '@mui/icons-material/ContactSupport';
import SupportIcon from '@mui/icons-material/Support';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import DesignServicesIcon from '@mui/icons-material/DesignServices';
import jan from '../../assets/images/jan.jpeg';
import chair from '../../assets/images/ISOMETRIC.jpg';

// Using the same theme as the configurator for consistency
const theme = createTheme({
  palette: {
    primary: { main: '#3a86ff' },
    secondary: { main: '#ff006e' },
    background: { default: '#ffffff', paper: '#ffffff' },
    text: { primary: '#2b2d42', secondary: '#8d99ae' },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", sans-serif',
  },
  shape: {
    borderRadius: 8
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 500,
        }
      }
    }
  }
});

const LearnMorePage = () => {
  return (
    <ThemeProvider theme={theme}>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Header Section */}
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
          <Button 
            startIcon={<ArrowBackIcon />}
            sx={{ mr: 2 }}
            href="/configurator"
          >
            Back to Configurator
          </Button>
          <Typography variant="h4" sx={{ fontWeight: 600 }}>
            About CP Chair Customization
          </Typography>
        </Box>
        
        {/* Hero Section */}
        <Paper 
          elevation={0} 
          sx={{ 
            p: 4, 
            mb: 6, 
            border: '1px solid #eaeaea',
            borderRadius: 2,
            background: 'linear-gradient(to right, #e6f2ff, #f8f9fa)'
          }}
        >
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={7}>
              <Typography variant="h4" gutterBottom sx={{ fontWeight: 700, color: 'primary.main' }}>
                Why Custom Chairs Matter for CP
              </Typography>
              <Typography variant="body1" paragraph>
                For individuals with cerebral palsy, a properly fitted chair is not just furniture—it's
                essential assistive technology that can significantly improve quality of life and promote
                independence, proper posture, and comfort.
              </Typography>
              <Typography variant="body1" paragraph>
                Unlike mass-produced seating, our custom CP chairs address the unique postural needs,
                muscle tone variations, and specific support requirements of each individual.
              </Typography>
              <Button 
                variant="contained" 
                size="large"
                href="/configurator"
                disableElevation
                sx={{ mt: 2 }}
              >
                Start Designing Your Chair
              </Button>
            </Grid>
            <Grid item xs={12} md={5} sx={{ textAlign: 'center' }}>
              <Box 
                component="img"
                alt="Custom CP Chair Illustration"
                src={chair}
                sx={{ 
                  maxWidth: '100%', 
                  height: 'auto', 
                  borderRadius: 1,
                  boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
                }}
              />
            </Grid>
          </Grid>
        </Paper>
        
        {/* Benefits Section */}
        <Box sx={{ mb: 6 }}>
          <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
            Benefits of Custom-Designed CP Chairs
          </Typography>
          
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Card variant="outlined" sx={{ height: '100%' }}>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                    <SupportIcon sx={{ fontSize: 50, color: 'primary.main' }} />
                  </Box>
                  <Typography variant="h6" gutterBottom sx={{ textAlign: 'center' }}>
                    Enhanced Postural Support
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Custom chairs provide targeted support for the specific postural challenges associated
                    with cerebral palsy, helping to prevent complications and deformities while
                    promoting better body alignment.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <Card variant="outlined" sx={{ height: '100%' }}>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                    <AutoAwesomeIcon sx={{ fontSize: 50, color: 'primary.main' }} />
                  </Box>
                  <Typography variant="h6" gutterBottom sx={{ textAlign: 'center' }}>
                    Increased Comfort & Function
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Precise measurements ensure optimal comfort, reducing pain and discomfort during
                    extended sitting periods. Improved positioning also enhances functional abilities
                    for daily activities.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <Card variant="outlined" sx={{ height: '100%' }}>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                    <DesignServicesIcon sx={{ fontSize: 50, color: 'primary.main' }} />
                  </Box>
                  <Typography variant="h6" gutterBottom sx={{ textAlign: 'center' }}>
                    Adaptability & Growth
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Our custom chairs are designed with adjustable components and growth allowances,
                    ensuring they remain suitable as the user grows or as their needs change over time.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Box>
        
        {/* Key Features Section */}
        <Box sx={{ mb: 6 }}>
          <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
            Key Features of Our CP Chairs
          </Typography>
          
          <Grid container spacing={4}>
            <Grid item xs={12} md={6}>
              <List>
                <ListItem>
                  <ListItemIcon>
                    <CheckCircleIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Precise Body Measurements" 
                    secondary="Every dimension is tailored to the individual's exact body proportions" 
                  />
                </ListItem>
                <Divider component="li" />
                
                <ListItem>
                  <ListItemIcon>
                    <CheckCircleIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Adjustable Components" 
                    secondary="Headrests, footrests, and armrests that can be positioned for optimal support" 
                  />
                </ListItem>
                <Divider component="li" />
                
                <ListItem>
                  <ListItemIcon>
                    <CheckCircleIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Pressure Distribution" 
                    secondary="Specialized cushioning that helps prevent pressure sores and discomfort" 
                  />
                </ListItem>
                <Divider component="li" />
                
                <ListItem>
                  <ListItemIcon>
                    <CheckCircleIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Pelvic Positioning" 
                    secondary="Features to maintain optimal hip alignment and prevent sliding" 
                  />
                </ListItem>
              </List>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <List>
                <ListItem>
                  <ListItemIcon>
                    <CheckCircleIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Lateral Supports" 
                    secondary="Adjustable side supports to maintain trunk alignment" 
                  />
                </ListItem>
                <Divider component="li" />
                
                <ListItem>
                  <ListItemIcon>
                    <CheckCircleIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Customizable Angles" 
                    secondary="Seat and back angles that can be tailored to each user's specific needs" 
                  />
                </ListItem>
                <Divider component="li" />
                
                <ListItem>
                  <ListItemIcon>
                    <CheckCircleIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Durable Construction" 
                    secondary="High-quality materials designed for longevity and daily use" 
                  />
                </ListItem>
                <Divider component="li" />
                
                <ListItem>
                  <ListItemIcon>
                    <CheckCircleIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="DIY-Friendly Design" 
                    secondary="Construction plans that can be implemented with commonly available materials" 
                  />
                </ListItem>
              </List>
            </Grid>
          </Grid>
        </Box>
        
        {/* How It Works Section */}
        <Paper elevation={0} sx={{ p: 4, mb: 6, border: '1px solid #eaeaea', borderRadius: 2 }}>
          <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
            How Our Chair Configurator Works
          </Typography>
          
          <Grid container spacing={3}>
            <Grid item xs={12} md={3}>
              <Box sx={{ textAlign: 'center', p: 2 }}>
                <Box 
                  sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    width: 60, 
                    height: 60, 
                    borderRadius: '50%', 
                    backgroundColor: 'primary.main',
                    color: 'white',
                    margin: '0 auto 16px'
                  }}
                >
                  <Typography variant="h5" sx={{ fontWeight: 700 }}>1</Typography>
                </Box>
                <Typography variant="h6" gutterBottom>
                  Measurement Input
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Enter precise body measurements using our guided form
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={12} md={3}>
              <Box sx={{ textAlign: 'center', p: 2 }}>
                <Box 
                  sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    width: 60, 
                    height: 60, 
                    borderRadius: '50%', 
                    backgroundColor: 'primary.main',
                    color: 'white',
                    margin: '0 auto 16px'
                  }}
                >
                  <Typography variant="h5" sx={{ fontWeight: 700 }}>2</Typography>
                </Box>
                <Typography variant="h6" gutterBottom>
                  Custom Preferences
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Specify support features and adjustments based on individual needs
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={12} md={3}>
              <Box sx={{ textAlign: 'center', p: 2 }}>
                <Box 
                  sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    width: 60, 
                    height: 60, 
                    borderRadius: '50%', 
                    backgroundColor: 'primary.main',
                    color: 'white',
                    margin: '0 auto 16px'
                  }}
                >
                  <Typography variant="h5" sx={{ fontWeight: 700 }}>3</Typography>
                </Box>
                <Typography variant="h6" gutterBottom>
                  Automatic Calculation
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Our system generates precise specifications based on your inputs
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={12} md={3}>
              <Box sx={{ textAlign: 'center', p: 2 }}>
                <Box 
                  sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    width: 60, 
                    height: 60, 
                    borderRadius: '50%', 
                    backgroundColor: 'primary.main',
                    color: 'white',
                    margin: '0 auto 16px'
                  }}
                >
                  <Typography variant="h5" sx={{ fontWeight: 700 }}>4</Typography>
                </Box>
                <Typography variant="h6" gutterBottom>
                  Detailed Plans
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Download complete construction plans and material lists
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </Paper>
        
        {/* FAQ Section */}
        <Box sx={{ mb: 6 }}>
          <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
            Frequently Asked Questions
          </Typography>
          
          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="subtitle1" sx={{ fontWeight: 500 }}>
                Who can benefit from a custom CP chair?
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography variant="body2" color="text.secondary">
                Our custom CP chairs are designed for individuals with cerebral palsy of all ages, from
                children to adults. They are particularly beneficial for those who spend extended periods
                sitting, have specific postural challenges, or have found that standard chairs don't
                provide adequate support for their unique needs.
              </Typography>
            </AccordionDetails>
          </Accordion>
          
          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="subtitle1" sx={{ fontWeight: 500 }}>
                How difficult is it to build a custom chair from the plans?
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography variant="body2" color="text.secondary">
                Our plans are designed to be as accessible as possible, using commonly available
                materials and straightforward construction techniques. Basic woodworking and assembly
                skills are helpful, but the plans include detailed step-by-step instructions. Many families
                have successfully built chairs with the help of a local carpenter, technical school,
                or community workshop if they don't have the tools or experience themselves.
              </Typography>
            </AccordionDetails>
          </Accordion>
          
          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="subtitle1" sx={{ fontWeight: 500 }}>
                How often should measurements be updated as a child grows?
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography variant="body2" color="text.secondary">
                For children, we generally recommend reassessing measurements every 6-12 months during
                periods of rapid growth. Our configurator includes a growth allowance feature to
                accommodate some growth, but significant changes in height or weight may require
                adjustments or a new chair design. For adults, measurements typically need less frequent
                updates unless there are changes in body composition or postural needs.
              </Typography>
            </AccordionDetails>
          </Accordion>
          
          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="subtitle1" sx={{ fontWeight: 500 }}>
                Can healthcare professionals review my chair design?
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography variant="body2" color="text.secondary">
                Yes! We strongly encourage involving physical or occupational therapists in the process.
                Our downloadable plans can be shared with healthcare professionals for review and
                recommendations. Many therapists are happy to provide guidance on positioning and
                features that would be most beneficial for the specific needs of the individual.
              </Typography>
            </AccordionDetails>
          </Accordion>
          
          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="subtitle1" sx={{ fontWeight: 500 }}>
                What materials are recommended for building the chair?
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography variant="body2" color="text.secondary">
                Our standard plans recommend lightweight, durable materials such as aluminum tubing
                for the frame, high-density foam for cushioning, and durable, washable fabrics for covers.
                However, the materials list includes alternatives based on availability and budget
                considerations. All recommended materials have been selected for their durability,
                safety, and suitability for daily use.
              </Typography>
            </AccordionDetails>
          </Accordion>
        </Box>
        
        {/* Professional Support Section */}
        <Paper elevation={0} sx={{ p: 4, mb: 6, border: '1px solid #eaeaea', borderRadius: 2, bgcolor: '#f8f9fa' }}>
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={7}>
              <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                Professional Support Available
              </Typography>
              <Typography variant="body1" paragraph>
                While our configurator provides detailed plans for DIY construction, we understand
                that some users may prefer professional assistance. We can connect you with:
              </Typography>
              <List>
                <ListItem>
                  <ListItemIcon>
                    <EngineeringIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Qualified Local Fabricators" 
                    secondary="Craftspeople experienced in assistive technology construction" 
                  />
                </ListItem>
                
                <ListItem>
                  <ListItemIcon>
                    <AutoFixHighIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Assistive Technology Specialists" 
                    secondary="Professionals who can customize your design with additional features" 
                  />
                </ListItem>
                
                <ListItem>
                  <ListItemIcon>
                    <AccessibilityNewIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Therapist Consultation" 
                    secondary="Assistance finding OTs and PTs who can review your design" 
                  />
                </ListItem>
              </List>
              <Button 
                variant="contained" 
                color="secondary"
                disableElevation
                sx={{ mt: 1 }}
              >
                Request Professional Assistance
              </Button>
            </Grid>
            <Grid item xs={12} md={5} sx={{ textAlign: 'center' }}>
              <Box 
                component="img"
                alt="Professional Support"
                src={jan}
                sx={{ 
                  maxWidth: '100%', 
                  height: 'auto', 
                  borderRadius: 1,
                  boxShadow: '0 5px 15px rgba(0,0,0,0.08)'
                }}
              />
            </Grid>
          </Grid>
        </Paper>
        
        {/* Testimonials Section - Brief version */}
        <Box sx={{ mb: 6 }}>
          <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
            What Families Are Saying
          </Typography>
          
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Card variant="outlined" sx={{ height: '100%' }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="body1" paragraph sx={{ fontStyle: 'italic' }}>
                    "The chair we built using these plans has been life-changing for our daughter. 
                    She's more comfortable, engaged, and can finally sit at the table with us for 
                    family meals."
                  </Typography>
                  <Typography variant="subtitle2">
                    - Maria J., mother of 8-year-old with CP
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <Card variant="outlined" sx={{ height: '100%' }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="body1" paragraph sx={{ fontStyle: 'italic' }}>
                    "As an OT, I've recommended this configurator to multiple families. The measurements
                    are precise and the resulting chairs provide excellent support that would cost
                    thousands from commercial providers."
                  </Typography>
                  <Typography variant="subtitle2">
                    - Dr. Thomas L., Occupational Therapist
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <Card variant="outlined" sx={{ height: '100%' }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="body1" paragraph sx={{ fontStyle: 'italic' }}>
                    "I was hesitant about building something myself, but the plans were so clear that
                    my neighbor and I completed it in a weekend. My son loves his chair and the 
                    difference in his posture is remarkable."
                  </Typography>
                  <Typography variant="subtitle2">
                    - Robert K., father of 12-year-old with CP
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Box>
        
        {/* Call to Action */}
        <Box 
          sx={{ 
            p: 4, 
            textAlign: 'center', 
            borderRadius: 2,
            bgcolor: 'primary.main',
            color: 'white'
          }}
        >
          <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
            Ready to Create Your Custom CP Chair?
          </Typography>
          <Typography variant="body1" paragraph sx={{ maxWidth: 700, mx: 'auto', mb: 3 }}>
            Start the design process today with our step-by-step configurator. Your custom chair
            specifications are just a few clicks away.
          </Typography>
          <Button 
            variant="contained" 
            size="large"
            href="/configurator"
            sx={{ 
              bgcolor: 'white', 
              color: 'primary.main',
              '&:hover': {
                bgcolor: 'rgba(255,255,255,0.9)'
              },
              px: 4,
              py: 1.5
            }}
          >
            Start Your Chair Design
          </Button>
        </Box>
        
        {/* Footer with additional resources */}
        <Box sx={{ mt: 6, pt: 4, borderTop: '1px solid #eaeaea' }}>
          <Typography variant="h6" gutterBottom>
            Additional Resources
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={3}>
              <Button 
                startIcon={<HelpOutlineIcon />}
                sx={{ justifyContent: 'flex-start' }}
              >
                Measurement Guide
              </Button>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Button 
                startIcon={<SquareFootIcon />}
                sx={{ justifyContent: 'flex-start' }}
              >
                Materials Guide
              </Button>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Button 
                startIcon={<InfoIcon />}
                sx={{ justifyContent: 'flex-start' }}
              >
                Research & Articles
              </Button>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Button 
                startIcon={<ContactSupportIcon />}
                sx={{ justifyContent: 'flex-start' }}
              >
                Contact Support
              </Button>
            </Grid>
          </Grid>
        </Box>
      </Container>
    </ThemeProvider>
  );
};

export default LearnMorePage;