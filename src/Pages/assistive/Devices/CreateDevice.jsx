// src/Pages/assistive/Devices/CreateProject.jsx
import React, { useState, useContext } from 'react';
import { 
  Box, 
  Container, 
  Typography, 
  Paper, 
  Button, 
  Breadcrumbs,
  Link,
  Divider,
  Stepper,
  Step,
  StepLabel,
  Alert,
  Snackbar
} from '@mui/material';
import { 
  ArrowBack as ArrowBackIcon,
  Save as SaveIcon,
  NavigateNext as NextIcon,
  NavigateBefore as BackIcon
} from '@mui/icons-material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../../contexts/AuthContext';
import ProjectForm from '../../../components/forms/ProjectForm';

const CreateProject = () => {
  const { currentUser } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [activeStep, setActiveStep] = useState(0);
  const [deviceData, setProjectData] = useState(null);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  
  const steps = [
    'Basic Information',
    'Configure Measurements',
    'Define Formulas'
  ];
  
  const handleProjectCreate = (data) => {
    setProjectData(data);
    setActiveStep(1);
    setSuccess('Device created successfully! Now you can configure measurements and formulas.');
  };
  
  const handleNext = () => {
    setActiveStep((prevStep) => prevStep + 1);
  };
  
  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };
  
  const handleCancel = () => {
    navigate('/cp/devices');
  };

  const handleFinish = () => {
    navigate(`/cp/devices/${deviceData?._id || deviceData?.data?._id}`);
  };
  
  const handleSnackbarClose = () => {
    setError(null);
    setSuccess(null);
  };
  
  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Breadcrumbs */}
      <Breadcrumbs sx={{ mb: 2 }}>
        <Link component={RouterLink} to="/cp/dashboard" color="inherit">
          Dashboard
        </Link>
        <Link component={RouterLink} to="/cp/devices" color="inherit">
          Devices
        </Link>
        <Typography color="textPrimary">Create Device</Typography>
      </Breadcrumbs>

      {/* Page Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate(-1)}
          sx={{ mr: 2 }}
        >
          Back
        </Button>
        <Typography variant="h4" component="h1">
          Create New Device
        </Typography>
      </Box>
      
      {/* Steps progress */}
      <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
        {steps.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>
      
      <Paper sx={{ p: 0, mb: 4, overflow: 'hidden', borderRadius: 2 }}>
        {/* Step 1: Basic Information */}
        {activeStep === 0 && (
          <Box>
            <Box sx={{ 
              bgcolor: 'primary.main', 
              color: 'primary.contrastText', 
              py: 2, 
              px: 3 
            }}>
              <Typography variant="h6">
                Step 1: Enter Device Basic Information
              </Typography>
            </Box>
            <ProjectForm 
              onSubmitSuccess={handleProjectCreate} 
              onCancel={handleCancel}
            />
          </Box>
        )}
        
        {/* Step 2: Configure Measurements */}
        {activeStep === 1 && (
          <Box>
            <Box sx={{ 
              bgcolor: 'primary.main', 
              color: 'primary.contrastText', 
              py: 2, 
              px: 3 
            }}>
              <Typography variant="h6">
                Step 2: Configure Input & Output Measurements
              </Typography>
            </Box>
            <Box sx={{ p: 3 }}>
              <Alert severity="info" sx={{ mb: 3 }}>
                Your device has been created successfully! Now you can configure measurements.
              </Alert>
              
              <Typography variant="body1" paragraph>
                You need to define the input measurements that will be collected from patients and the output measurements that will be calculated.
              </Typography>
              
              <Typography variant="body1" paragraph>
                Click "Next" to proceed to the formula configuration, or click "Go to Device Details" to skip to the device details page where you can configure measurements later.
              </Typography>
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
                <Button 
                  onClick={handleBack}
                  startIcon={<BackIcon />}
                >
                  Back
                </Button>
                <Box>
                  <Button
                    onClick={handleFinish}
                    sx={{ mr: 2 }}
                  >
                    Go to Device Details
                  </Button>
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={handleNext}
                    endIcon={<NextIcon />}
                  >
                    Next
                  </Button>
                </Box>
              </Box>
            </Box>
          </Box>
        )}
        
        {/* Step 3: Define Formulas */}
        {activeStep === 2 && (
          <Box>
            <Box sx={{ 
              bgcolor: 'primary.main', 
              color: 'primary.contrastText', 
              py: 2, 
              px: 3 
            }}>
              <Typography variant="h6">
                Step 3: Define Calculation Formulas
              </Typography>
            </Box>
            <Box sx={{ p: 3 }}>
              <Alert severity="info" sx={{ mb: 3 }}>
                Now you can define formulas that will calculate output measurements from input values.
              </Alert>
              
              <Typography variant="body1" paragraph>
                Formulas define how input measurements are processed to generate output values. For example, if you measure a patient's height and weight, you might want to calculate their BMI using a formula.
              </Typography>
              
              <Typography variant="body1" paragraph>
                Click "Finish" to go to the device details page where you can define formulas and finish configuring your device.
              </Typography>
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
                <Button 
                  onClick={handleBack}
                  startIcon={<BackIcon />}
                >
                  Back
                </Button>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={handleFinish}
                  endIcon={<SaveIcon />}
                >
                  Finish
                </Button>
              </Box>
            </Box>
          </Box>
        )}
      </Paper>
      
      {/* Snackbar for notifications */}
      <Snackbar
        open={!!error || !!success}
        autoHideDuration={6000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={handleSnackbarClose} 
          severity={error ? "error" : "success"} 
          sx={{ width: '100%' }}
        >
          {error || success}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default CreateProject;