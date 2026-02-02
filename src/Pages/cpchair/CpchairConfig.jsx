import React, { useState } from 'react';
import { 
  Container, Box, Typography, TextField, Button, Grid, 
  Paper, Divider, Slider, InputAdornment, Stepper, Step, 
  StepLabel, Card, CardContent, Tab, Tabs, Chip, Alert
} from '@mui/material';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import AccessibilityNewIcon from '@mui/icons-material/AccessibilityNew';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import TuneIcon from '@mui/icons-material/Tune';
import DescriptionIcon from '@mui/icons-material/Description';
import SquareFootIcon from '@mui/icons-material/SquareFoot';
import LocalPrintshopIcon from '@mui/icons-material/LocalPrintshop';
import SaveAltIcon from '@mui/icons-material/SaveAlt';
import ThreeDRotationIcon from '@mui/icons-material/ThreeDRotation';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import InfoIcon from '@mui/icons-material/Info';
import Chair  from '../cpchair/Chair';
// Similar theme as homepage for consistency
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

const ChairConfiguratorPage = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [tabValue, setTabValue] = useState(0);
  const [measurements, setMeasurements] = useState({
    // User measurements
    hipWidth: 35,
    thighLength: 40,
    backHeight: 48,
    lowerLegLength: 42,
    shoulderWidth: 38,
    weight: 25,
    
    // Additional preferences
    seatAngle: 5,
    backAngle: 10,
    cushionType: 'Medium-Firm',
    footrestAdjustable: true,
    headrestRequired: true,
    armrestType: 'Adjustable',
    
    // Growth allowance
    growthAllowance: 3
  });
  
  // Computed chair specifications based on measurements
  const chairSpecs = {
    seatWidth: measurements.hipWidth + measurements.growthAllowance,
    seatDepth: Math.round(measurements.thighLength * 0.85),
    backHeight: measurements.backHeight + 5,
    seatHeight: measurements.lowerLegLength,
    frameWidth: measurements.shoulderWidth + 10,
    maxUserWeight: Math.round(measurements.weight * 2),
    seatAngle: measurements.seatAngle,
    backAngle: measurements.backAngle,
    cushionType: measurements.cushionType,
    footrestAdjustable: measurements.footrestAdjustable,
    headrestRequired: measurements.headrestRequired,
    armrestType: measurements.armrestType,
    materialRequirements: [
      { name: 'Aluminum Tubing', quantity: '3m', diameter: '25mm' },
      { name: 'Foam Padding', area: '0.75m²', thickness: '5cm' },
      { name: 'Fabric Cover', area: '1.2m²', type: 'Durable, Washable' },
      { name: 'Fasteners Set', quantity: '1 kit', type: 'Stainless Steel' },
      { name: 'Wheel Assembly', type: '8" Front, 12" Rear', quantity: '1 set' }
    ]
  };
  
  const steps = [
    'Introduction',
    'Basic Measurements',
    'Additional Preferences',
    'Chair Specifications',
    'Finalize & Generate'
  ];
  
  const handleMeasurementChange = (prop) => (event) => {
    const value = event.target.type === 'checkbox' 
      ? event.target.checked 
      : Number(event.target.value);
    
    setMeasurements({ ...measurements, [prop]: value });
  };
  
  const handleSliderChange = (prop) => (_, newValue) => {
    setMeasurements({ ...measurements, [prop]: newValue });
  };
  
  const handleNext = () => {
    setActiveStep((prevStep) => prevStep + 1);
  };
  
  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };
  
  const handleTabChange = (_, newValue) => {
    setTabValue(newValue);
  };
  
  // Chair diagram scaling factor
  const scale = 0.5;
  
  return (
    <ThemeProvider theme={theme}>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Header Section */}
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
          <Button 
            startIcon={<ArrowBackIcon />}
            sx={{ mr: 2 }}
            href="/"
          >
            Back to Home
          </Button>
          <Typography variant="h4" sx={{ fontWeight: 600 }}>
            CP Chair Configurator
          </Typography>
        </Box>
        
        {/* Stepper */}
        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
        
        {/* Content based on current step */}
        <Paper elevation={0} sx={{ p: 3, border: '1px solid #eaeaea', mb: 4 }}>
          {activeStep === 0 && (
            <>
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <AccessibilityNewIcon sx={{ fontSize: 80, color: 'primary.main', mb: 2 }} />
                
                <Typography variant="h4" gutterBottom sx={{ fontWeight: 600 }}>
                  Welcome to the CP Chair Configurator
                </Typography>
                
                <Typography variant="body1" color="text.secondary" paragraph sx={{ maxWidth: 800, mx: 'auto', mb: 4 }}>
                  Design a custom chair specifically tailored for individuals with cerebral palsy. 
                  Our configurator helps you create a chair with the perfect dimensions and support features
                  based on precise body measurements and specific needs.
                </Typography>
                
                <Grid container spacing={4} sx={{ maxWidth: 900, mx: 'auto', mb: 6 }}>
                  <Grid item xs={12} md={4}>
                    <Card variant="outlined" sx={{ height: '100%' }}>
                      <CardContent sx={{ p: 3 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                          <TuneIcon sx={{ fontSize: 40, color: 'primary.main' }} />
                        </Box>
                        <Typography variant="h6" gutterBottom sx={{ textAlign: 'center' }}>
                          Precise Measurements
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Input exact body measurements to ensure optimal comfort and proper support
                          for the user's specific needs.
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                  
                  <Grid item xs={12} md={4}>
                    <Card variant="outlined" sx={{ height: '100%' }}>
                      <CardContent sx={{ p: 3 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                          <SquareFootIcon sx={{ fontSize: 40, color: 'primary.main' }} />
                        </Box>
                        <Typography variant="h6" gutterBottom sx={{ textAlign: 'center' }}>
                          Customizable Features
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Choose from various adjustable components like headrests, footrests, and
                          cushion types to meet individual requirements.
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                  
                  <Grid item xs={12} md={4}>
                    <Card variant="outlined" sx={{ height: '100%' }}>
                      <CardContent sx={{ p: 3 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                          <DescriptionIcon sx={{ fontSize: 40, color: 'primary.main' }} />
                        </Box>
                        <Typography variant="h6" gutterBottom sx={{ textAlign: 'center' }}>
                          Detailed Plans
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Get complete specifications and construction plans that can be downloaded,
                          shared with professionals, or used for fabrication.
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                </Grid>
                
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 2 }}>
                  <Button
                    variant="contained"
                    size="large"
                    onClick={handleNext}
                    startIcon={<PlayArrowIcon />}
                    sx={{ px: 4, py: 1.5 }}
                    disableElevation
                  >
                    Start Configuration
                  </Button>
                  
                  <Button
                    variant="outlined"
                    startIcon={<InfoIcon />}
                    sx={{ px: 3 }}
                    href="/learn-more"
                  >
                    Learn More
                  </Button>
                </Box>
              </Box>
            </>
          )}
          
          {activeStep === 1 && (
            <>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                Basic Measurements
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                Enter the precise body measurements (in cm) of the person who will use the chair.
                These measurements are essential for creating a properly fitted CP chair.
              </Typography>
              
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Box sx={{ mb: 4 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Hip Width (cm)
                    </Typography>
                    <Slider
                      value={measurements.hipWidth}
                      onChange={handleSliderChange('hipWidth')}
                      min={20}
                      max={50}
                      step={0.5}
                      valueLabelDisplay="auto"
                      sx={{ mb: 1 }}
                    />
                    <TextField 
                      fullWidth
                      size="small"
                      value={measurements.hipWidth}
                      onChange={handleMeasurementChange('hipWidth')}
                      InputProps={{
                        endAdornment: <InputAdornment position="end">cm</InputAdornment>,
                      }}
                    />
                  </Box>
                  
                  <Box sx={{ mb: 4 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Thigh Length (cm)
                    </Typography>
                    <Slider
                      value={measurements.thighLength}
                      onChange={handleSliderChange('thighLength')}
                      min={25}
                      max={60}
                      step={0.5}
                      valueLabelDisplay="auto"
                      sx={{ mb: 1 }}
                    />
                    <TextField 
                      fullWidth
                      size="small"
                      value={measurements.thighLength}
                      onChange={handleMeasurementChange('thighLength')}
                      InputProps={{
                        endAdornment: <InputAdornment position="end">cm</InputAdornment>,
                      }}
                    />
                  </Box>
                  
                  <Box sx={{ mb: 4 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Lower Leg Length (cm)
                    </Typography>
                    <Slider
                      value={measurements.lowerLegLength}
                      onChange={handleSliderChange('lowerLegLength')}
                      min={25}
                      max={60}
                      step={0.5}
                      valueLabelDisplay="auto"
                      sx={{ mb: 1 }}
                    />
                    <TextField 
                      fullWidth
                      size="small"
                      value={measurements.lowerLegLength}
                      onChange={handleMeasurementChange('lowerLegLength')}
                      InputProps={{
                        endAdornment: <InputAdornment position="end">cm</InputAdornment>,
                      }}
                    />
                  </Box>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <Box sx={{ mb: 4 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Back Height (cm)
                    </Typography>
                    <Slider
                      value={measurements.backHeight}
                      onChange={handleSliderChange('backHeight')}
                      min={30}
                      max={70}
                      step={0.5}
                      valueLabelDisplay="auto"
                      sx={{ mb: 1 }}
                    />
                    <TextField 
                      fullWidth
                      size="small"
                      value={measurements.backHeight}
                      onChange={handleMeasurementChange('backHeight')}
                      InputProps={{
                        endAdornment: <InputAdornment position="end">cm</InputAdornment>,
                      }}
                    />
                  </Box>
                  
                  <Box sx={{ mb: 4 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Shoulder Width (cm)
                    </Typography>
                    <Slider
                      value={measurements.shoulderWidth}
                      onChange={handleSliderChange('shoulderWidth')}
                      min={25}
                      max={55}
                      step={0.5}
                      valueLabelDisplay="auto"
                      sx={{ mb: 1 }}
                    />
                    <TextField 
                      fullWidth
                      size="small"
                      value={measurements.shoulderWidth}
                      onChange={handleMeasurementChange('shoulderWidth')}
                      InputProps={{
                        endAdornment: <InputAdornment position="end">cm</InputAdornment>,
                      }}
                    />
                  </Box>
                  
                  <Box sx={{ mb: 4 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Weight (kg)
                    </Typography>
                    <Slider
                      value={measurements.weight}
                      onChange={handleSliderChange('weight')}
                      min={10}
                      max={100}
                      step={1}
                      valueLabelDisplay="auto"
                      sx={{ mb: 1 }}
                    />
                    <TextField 
                      fullWidth
                      size="small"
                      value={measurements.weight}
                      onChange={handleMeasurementChange('weight')}
                      InputProps={{
                        endAdornment: <InputAdornment position="end">kg</InputAdornment>,
                      }}
                    />
                  </Box>
                </Grid>
              </Grid>
            </>
          )}
          
          {activeStep === 2 && (
            <>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                Additional Preferences
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                Customize the chair with specific preferences and adjustments for optimal comfort and support.
              </Typography>
              
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Box sx={{ mb: 4 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Seat Angle (degrees)
                    </Typography>
                    <Slider
                      value={measurements.seatAngle}
                      onChange={handleSliderChange('seatAngle')}
                      min={0}
                      max={15}
                      step={1}
                      valueLabelDisplay="auto"
                      marks={[
                        { value: 0, label: '0°' },
                        { value: 5, label: '5°' },
                        { value: 10, label: '10°' },
                        { value: 15, label: '15°' }
                      ]}
                    />
                  </Box>
                  
                  <Box sx={{ mb: 4 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Back Angle (degrees)
                    </Typography>
                    <Slider
                      value={measurements.backAngle}
                      onChange={handleSliderChange('backAngle')}
                      min={0}
                      max={20}
                      step={1}
                      valueLabelDisplay="auto"
                      marks={[
                        { value: 0, label: '0°' },
                        { value: 10, label: '10°' },
                        { value: 20, label: '20°' }
                      ]}
                    />
                  </Box>
                  
                  <Box sx={{ mb: 4 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Growth Allowance (cm)
                    </Typography>
                    <Slider
                      value={measurements.growthAllowance}
                      onChange={handleSliderChange('growthAllowance')}
                      min={0}
                      max={10}
                      step={0.5}
                      valueLabelDisplay="auto"
                      marks={[
                        { value: 0, label: '0' },
                        { value: 5, label: '5' },
                        { value: 10, label: '10' }
                      ]}
                    />
                    <Typography variant="caption" color="text.secondary">
                      Additional space to accommodate growth over time
                    </Typography>
                  </Box>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <Card variant="outlined" sx={{ mb: 3 }}>
                    <CardContent>
                      <Typography variant="subtitle2" gutterBottom>
                        Cushion Type
                      </Typography>
                      <Tabs 
                        value={tabValue} 
                        onChange={handleTabChange}
                        variant="fullWidth"
                        sx={{ mb: 2 }}
                      >
                        <Tab label="Soft" />
                        <Tab label="Medium-Firm" />
                        <Tab label="Firm" />
                      </Tabs>
                      <Typography variant="body2" color="text.secondary">
                        {tabValue === 0 && 'Provides gentle support suitable for users with sensitivity issues.'}
                        {tabValue === 1 && 'Balanced support that helps with positioning while maintaining comfort.'}
                        {tabValue === 2 && 'Maximum support for users who need significant postural assistance.'}
                      </Typography>
                    </CardContent>
                  </Card>
                  
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Card variant="outlined">
                      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="body1">Adjustable Footrest</Typography>
                          <Chip 
                            label={measurements.footrestAdjustable ? "Included" : "Not Included"}
                            color={measurements.footrestAdjustable ? "primary" : "default"}
                            size="small"
                            onClick={() => setMeasurements({
                              ...measurements,
                              footrestAdjustable: !measurements.footrestAdjustable
                            })}
                          />
                        </Box>
                      </CardContent>
                    </Card>
                    
                    <Card variant="outlined">
                      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="body1">Headrest Support</Typography>
                          <Chip 
                            label={measurements.headrestRequired ? "Included" : "Not Included"}
                            color={measurements.headrestRequired ? "primary" : "default"}
                            size="small"
                            onClick={() => setMeasurements({
                              ...measurements,
                              headrestRequired: !measurements.headrestRequired
                            })}
                          />
                        </Box>
                      </CardContent>
                    </Card>
                    
                    <Card variant="outlined">
                      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="body1">Armrest Type</Typography>
                          <Chip 
                            label={measurements.armrestType}
                            color="primary"
                            size="small"
                            onClick={() => {
                              const types = ['Fixed', 'Adjustable', 'Removable'];
                              const currentIndex = types.indexOf(measurements.armrestType);
                              const nextIndex = (currentIndex + 1) % types.length;
                              setMeasurements({
                                ...measurements,
                                armrestType: types[nextIndex]
                              });
                            }}
                          />
                        </Box>
                      </CardContent>
                    </Card>
                  </Box>
                </Grid>
              </Grid>
            </>
          )}
          
          {activeStep === 3 && (
            <>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                Chair Specifications
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                Based on your measurements and preferences, here are the calculated specifications for the custom CP chair.
              </Typography>
              
              <Grid container spacing={4}>
                <Grid item xs={12} md={6}>
                  <Card variant="outlined" sx={{ mb: 3 }}>
                    <CardContent>
                      <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                        <SquareFootIcon sx={{ mr: 1, verticalAlign: 'text-bottom' }} />
                        Dimensions
                      </Typography>
                      <Divider sx={{ mb: 2 }} />
                      
                      <Grid container spacing={2}>
                        <Grid item xs={6}>
                          <Typography variant="body2" color="text.secondary">Seat Width:</Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="body2">{chairSpecs.seatWidth} cm</Typography>
                        </Grid>
                        
                        <Grid item xs={6}>
                          <Typography variant="body2" color="text.secondary">Seat Depth:</Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="body2">{chairSpecs.seatDepth} cm</Typography>
                        </Grid>
                        
                        <Grid item xs={6}>
                          <Typography variant="body2" color="text.secondary">Back Height:</Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="body2">{chairSpecs.backHeight} cm</Typography>
                        </Grid>
                        
                        <Grid item xs={6}>
                          <Typography variant="body2" color="text.secondary">Seat Height:</Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="body2">{chairSpecs.seatHeight} cm</Typography>
                        </Grid>
                        
                        <Grid item xs={6}>
                          <Typography variant="body2" color="text.secondary">Overall Width:</Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="body2">{chairSpecs.frameWidth} cm</Typography>
                        </Grid>
                      </Grid>
                    </CardContent>
                  </Card>
                  
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                        <TuneIcon sx={{ mr: 1, verticalAlign: 'text-bottom' }} />
                        Configuration
                      </Typography>
                      <Divider sx={{ mb: 2 }} />
                      
                      <Grid container spacing={2}>
                        <Grid item xs={6}>
                          <Typography variant="body2" color="text.secondary">Seat Angle:</Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="body2">{chairSpecs.seatAngle}°</Typography>
                        </Grid>
                        
                        <Grid item xs={6}>
                          <Typography variant="body2" color="text.secondary">Back Angle:</Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="body2">{chairSpecs.backAngle}°</Typography>
                        </Grid>
                        
                        <Grid item xs={6}>
                          <Typography variant="body2" color="text.secondary">Weight Capacity:</Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="body2">{chairSpecs.maxUserWeight} kg</Typography>
                        </Grid>
                        
                        <Grid item xs={6}>
                          <Typography variant="body2" color="text.secondary">Cushion Type:</Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="body2">{chairSpecs.cushionType}</Typography>
                        </Grid>
                        
                        <Grid item xs={6}>
                          <Typography variant="body2" color="text.secondary">Footrest:</Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="body2">
                            {chairSpecs.footrestAdjustable ? "Adjustable" : "Fixed"}
                          </Typography>
                        </Grid>
                        
                        <Grid item xs={6}>
                          <Typography variant="body2" color="text.secondary">Headrest:</Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="body2">
                            {chairSpecs.headrestRequired ? "Included" : "Not Included"}
                          </Typography>
                        </Grid>
                        
                        <Grid item xs={6}>
                          <Typography variant="body2" color="text.secondary">Armrests:</Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="body2">{chairSpecs.armrestType}</Typography>
                        </Grid>
                      </Grid>
                    </CardContent>
                  </Card>
                </Grid>
                
                <Grid item xs={12} md={6}>
                <Chair props={{ chairSpecs, measurements }} />
               
</Grid>
</Grid>
</>
)}

{activeStep === 4 && (
<>
<Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
  Finalize & Generate
</Typography>
<Typography variant="body2" color="text.secondary" paragraph>
  Your custom CP chair specifications have been generated. You can now download the specifications
  and construction plans.
</Typography>

<Alert 
  severity="success" 
  icon={<CheckCircleIcon />}
  sx={{ mb: 3 }}
>
  All measurements and specifications have been processed successfully.
</Alert>

<Card variant="outlined" sx={{ mb: 4 }}>
  <CardContent>
    <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
      <DescriptionIcon sx={{ mr: 1, verticalAlign: 'text-bottom' }} />
      Materials List
    </Typography>
    <Divider sx={{ mb: 2 }} />
    
    <Grid container spacing={2}>
      {chairSpecs.materialRequirements.map((material, index) => (
        <Grid item xs={12} key={index}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 1 }}>
            <Typography variant="body2">
              {material.name}
              {material.type && <Typography variant="caption" sx={{ ml: 1 }}>({material.type})</Typography>}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {material.quantity}{material.diameter && ` / ${material.diameter}`}
              {material.area && ` / ${material.area}`}
              {material.thickness && ` / ${material.thickness}`}
            </Typography>
          </Box>
          {index < chairSpecs.materialRequirements.length - 1 && <Divider />}
        </Grid>
      ))}
    </Grid>
  </CardContent>
</Card>

<Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
  <Button
    variant="contained"
    startIcon={<LocalPrintshopIcon />}
    disableElevation
    fullWidth
  >
    Print Specifications & Construction Plans
  </Button>
  
  <Button
    variant="outlined"
    startIcon={<SaveAltIcon />}
    fullWidth
  >
    Download Chair Specifications (PDF)
  </Button>
  
  <Button
    color="secondary"
    startIcon={<AccessibilityNewIcon />}
    fullWidth
  >
    Submit For Professional Review
  </Button>
</Box>
</>
)}
</Paper>

{/* Navigation buttons */}
<Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
<Button 
startIcon={<ArrowBackIcon />}
onClick={handleBack}
disabled={activeStep === 0}
>
Back
</Button>
<Button 
variant="contained" 
endIcon={activeStep === steps.length - 1 ? <CheckCircleIcon /> : <ArrowForwardIcon />}
onClick={handleNext}
disabled={activeStep === steps.length - 1}
disableElevation
>
{activeStep === steps.length - 1 ? 'Finish' : 'Next'}
</Button>
</Box>
</Container>
</ThemeProvider>
);
};

export default ChairConfiguratorPage;