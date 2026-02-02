// src/components/patients/PatientDetail.jsx
import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  Grid,
  Chip,
  Alert,
  CircularProgress,
  Card,
  CardContent,
  useTheme,
  Avatar,
  Stack,
  Badge,
  alpha,
  Divider,
} from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Services
import PatientService from '../../../services/patient.service';

// Icons
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import AssignmentIcon from '@mui/icons-material/Assignment';
import PersonIcon from '@mui/icons-material/Person';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import MedicalInformationIcon from '@mui/icons-material/MedicalInformation';
import WarningIcon from '@mui/icons-material/Warning';
import MaleIcon from '@mui/icons-material/Male';
import FemaleIcon from '@mui/icons-material/Female';
import WcIcon from '@mui/icons-material/Wc';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import FamilyRestroomIcon from '@mui/icons-material/FamilyRestroom';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import HistoryIcon from '@mui/icons-material/History';
import BusinessIcon from '@mui/icons-material/Business';
import BadgeIcon from '@mui/icons-material/Badge';
import PersonSearchIcon from '@mui/icons-material/PersonSearch';
import NotesIcon from '@mui/icons-material/Notes';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import SettingsIcon from '@mui/icons-material/Settings';

const PatientDetail = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [patient, setPatient] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPatient = async () => {
      try {
        setIsLoading(true);
        const response = await PatientService.getPatientById(id);
        setPatient(response.data);
      } catch (err) {
        console.error('Error fetching patient:', err);
        setError(err.message || 'Failed to load patient details');
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchPatient();
    }
  }, [id]);

  const handleBack = () => {
    navigate('/cp/patients');
  };

  const handleEdit = () => {
    navigate(`/cp/patients/${id}/edit`);
  };

  const handleCreateAssessment = () => {
    navigate(`/cp/assessments/new?patient=${id}`);
  };

  const handleViewAssessment = (assessmentId) => {
    navigate(`/cp/assessments/${assessmentId}`);
  };

  const handleDeviceMappings = async (assessmentId, viewMode = false) => {
    // Navigate to device mapping page with patient and assessment context
    const targetAssessmentId = assessmentId || activeAssessments[0]?._id;

    if (viewMode) {
      // Navigate to view page for confirmed configurations
      navigate(`/cp/device-mapping/${id}/${targetAssessmentId}/view`);
    } else {
      // Navigate to configure page
      navigate(`/cp/device-mapping/${id}/${targetAssessmentId}`);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const calculateAge = (dateOfBirth) => {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  };

  const getGenderIcon = (gender) => {
    switch (gender?.toLowerCase()) {
      case 'male':
        return <MaleIcon sx={{ color: theme.palette.info.main }} />;
      case 'female':
        return <FemaleIcon sx={{ color: theme.palette.secondary.main }} />;
      default:
        return <WcIcon sx={{ color: theme.palette.grey[500] }} />;
    }
  };

  const getAssessmentStatusColor = (status) => {
    switch (status) {
      case 'active': return 'success';
      case 'completed': return 'primary';
      case 'expired': return 'error';
      case 'cancelled': return 'default';
      default: return 'default';
    }
  };

  const isAssessmentExpiring = (expiryDate) => {
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    return new Date(expiryDate) <= thirtyDaysFromNow && new Date(expiryDate) > new Date();
  };

  const isAssessmentExpired = (expiryDate) => {
    return new Date(expiryDate) < new Date();
  };

  if (isLoading) {
    return (
      <Container maxWidth="xl" sx={{ py: 4, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress size={60} />
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Alert severity="error" sx={{ borderRadius: 3 }}>{error}</Alert>
      </Container>
    );
  }

  if (!patient) {
    return (
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Alert severity="info" sx={{ borderRadius: 3 }}>Patient not found</Alert>
      </Container>
    );
  }

  const activeAssessments = patient.assessments?.filter(a => a.status === 'active') || [];
  const expiredAssessments = patient.assessments?.filter(a => isAssessmentExpired(a.expiryDate) && a.status === 'active') || [];
  const expiringSoonAssessments = patient.assessments?.filter(a => isAssessmentExpiring(a.expiryDate) && !isAssessmentExpired(a.expiryDate) && a.status === 'active') || [];

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      {/* Header */}
      <Box>
        <Button
          onClick={handleBack}
          startIcon={<ArrowBackIcon />}
          sx={{ 
            fontWeight: 600, 
            color: theme.palette.primary.main, 
            textTransform: 'none',
            fontSize: '0.95rem'
          }}
        >
          {t('common.back', 'Back to Patients')}
        </Button>
        
        {/* Patient Header Card */}
        <Paper 
          elevation={0}
          sx={{ 
            p: 1,
            borderRadius: 4,
            background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.1)}, ${alpha(theme.palette.primary.light, 0.05)})`,
            border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          <Box sx={{ position: 'relative', zIndex: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', minWidth: 0, flex: 1 }}>
                <Avatar
                  sx={{
                    width: 80,
                    height: 80,
                    bgcolor: theme.palette.primary.main,
                    fontSize: '2rem',
                    fontWeight: 600,
                    mr: 3,
                    boxShadow: `0 8px 24px ${alpha(theme.palette.primary.main, 0.3)}`
                  }}
                >
                  {patient.firstName?.[0]}{patient.lastName?.[0]}
                </Avatar>
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography 
                    variant="h4" 
                    fontWeight={700}
                    sx={{ 
                      color: theme.palette.text.primary,
                      mb: 0.5
                    }}
                  >
                    {patient.firstName} {patient.lastName}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                    <Chip
                      icon={getGenderIcon(patient.gender)}
                      label={patient.gender}
                      size="small"
                      sx={{ 
                        borderRadius: 2,
                        textTransform: 'capitalize',
                        fontWeight: 500
                      }}
                    />
                    {patient.dateOfBirth && (
                      <Chip
                        icon={<CalendarMonthIcon />}
                        label={`${calculateAge(patient.dateOfBirth)} years old`}
                        size="small"
                        color="primary"
                        sx={{ borderRadius: 2, fontWeight: 500 }}
                      />
                    )}
                    {patient.caseNo && (
                      <Chip
                        icon={<BadgeIcon />}
                        label={`Case: ${patient.caseNo}`}
                        size="small"
                        color="info"
                        sx={{ borderRadius: 2, fontWeight: 500 }}
                      />
                    )}
                  </Box>
                  <Typography variant="body1" color="text.secondary">
                    Patient ID: {patient._id || patient.id}
                  </Typography>
                </Box>
              </Box>
              
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Button
                  variant="outlined"
                  startIcon={<EditIcon />}
                  onClick={handleEdit}
                  sx={{ 
                    borderRadius: 3,
                    px: 3,
                    fontWeight: 600,
                    textTransform: 'none'
                  }}
                >
                  {t('common.edit', 'Edit Patient')}
                </Button>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={handleCreateAssessment}
                  sx={{ 
                    borderRadius: 3,
                    px: 3,
                    fontWeight: 600,
                    textTransform: 'none',
                    boxShadow: `0 4px 14px ${alpha(theme.palette.primary.main, 0.4)}`
                  }}
                >
                  {t('assessments.createNew', 'New Assessment')}
                </Button>
              </Box>
            </Box>
          </Box>
          
          {/* Background decoration */}
          <Box
            sx={{
              position: 'absolute',
              top: -50,
              right: -50,
              width: 200,
              height: 200,
              borderRadius: '50%',
              background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.1)}, ${alpha(theme.palette.primary.light, 0.05)})`,
              zIndex: 1
            }}
          />
        </Paper>
      </Box>

      {/* Quick Stats */}
      <Grid container spacing={1}>
        <Grid item xs={12} sm={6} md={3}>
          <Card 
            elevation={0}
            sx={{ 
              p: 1,
              borderRadius: 3,
              border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              textAlign: 'center',
              background: `linear-gradient(135deg, ${alpha(theme.palette.success.main, 0.1)}, ${alpha(theme.palette.success.light, 0.05)})`
            }}
          >
            <Typography variant="h4" fontWeight={700} color="success.main">
              {activeAssessments.length}
            </Typography>
            <Typography variant="body2" color="text.secondary" fontWeight={500}>
              Active Assessments
            </Typography>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card 
            elevation={0}
            sx={{ 
              p: 1,
              borderRadius: 3,
              border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              textAlign: 'center',
              background: `linear-gradient(135deg, ${alpha(theme.palette.warning.main, 0.1)}, ${alpha(theme.palette.warning.light, 0.05)})`
            }}
          >
            <Typography variant="h4" fontWeight={700} color="warning.main">
              {expiringSoonAssessments.length}
            </Typography>
            <Typography variant="body2" color="text.secondary" fontWeight={500}>
              Expiring Soon
            </Typography>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card 
            elevation={0}
            sx={{ 
              p: 1,
              borderRadius: 3,
              border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              textAlign: 'center',
              background: `linear-gradient(135deg, ${alpha(theme.palette.error.main, 0.1)}, ${alpha(theme.palette.error.light, 0.05)})`
            }}
          >
            <Typography variant="h4" fontWeight={700} color="error.main">
              {expiredAssessments.length}
            </Typography>
            <Typography variant="body2" color="text.secondary" fontWeight={500}>
              Expired
            </Typography>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card 
            elevation={0}
            sx={{ 
              p: 1,
              borderRadius: 3,
              border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              textAlign: 'center',
              background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.1)}, ${alpha(theme.palette.primary.light, 0.05)})`
            }}
          >
            <Typography variant="h4" fontWeight={700} color="primary.main">
              {patient.assessments?.length || 0}
            </Typography>
            <Typography variant="body2" color="text.secondary" fontWeight={500}>
              Total Assessments
            </Typography>
          </Card>
        </Grid>
      </Grid>

      {/* Three Card Layout: Personal Details, Emergency Contact, Clinical Information */}
      <Grid container spacing={1} sx={{ alignItems: 'stretch' }}>
        {/* Personal Details */}
        <Grid item xs={12} md={4} sx={{ display: 'flex' }}>
          <Paper 
            elevation={0} 
            sx={{ 
              p: 1,
              width: '100%',
              borderRadius: 4,
              border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              boxShadow: `0 4px 20px ${alpha(theme.palette.common.black, 0.05)}`,
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            <Typography 
              variant="h6" 
              fontWeight={700} 
              gutterBottom 
              sx={{ 
                display: 'flex', 
                alignItems: 'center',
                color: theme.palette.text.primary,
                
              }}
            >
              <PersonIcon sx={{ mr: 2, color: theme.palette.primary.main }} />
              Personal Details
            </Typography>
            
            <Box sx={{ 
              p: 1, 
              border: `1px solid ${alpha(theme.palette.divider, 0.15)}`, 
              borderRadius: 3,
              bgcolor: alpha(theme.palette.primary.main, 0.02),
              flex: 1
            }}>
              <Grid container spacing={1}>
                <Grid item xs={12}>
                  <Box sx={{ bgcolor: alpha(theme.palette.grey[50], 0.5), borderRadius: 2 }}>
                    <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ textTransform: 'uppercase' }}>
                      First Name
                    </Typography>
                    <Typography variant="body1" fontWeight={500} >
                      {patient.firstName}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  <Box sx={{ bgcolor: alpha(theme.palette.grey[50], 0.5), borderRadius: 2 }}>
                    <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ textTransform: 'uppercase' }}>
                      Last Name
                    </Typography>
                    <Typography variant="body1" fontWeight={500} >
                      {patient.lastName}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  <Box sx={{ bgcolor: alpha(theme.palette.grey[50], 0.5), borderRadius: 2 }}>
                    <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ textTransform: 'uppercase' }}>
                      Date of Birth
                    </Typography>
                    <Typography variant="body1" fontWeight={500} >
                      {formatDate(patient.dateOfBirth)}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  <Box sx={{ bgcolor: alpha(theme.palette.grey[50], 0.5), borderRadius: 2 }}>
                    <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ textTransform: 'uppercase' }}>
                      Gender
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      {getGenderIcon(patient.gender)}
                      <Typography variant="body1" fontWeight={500} sx={{ ml: 1, textTransform: 'capitalize' }}>
                        {patient.gender}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>
              </Grid>
            </Box>
          </Paper>
        </Grid>

        {/* Emergency Contact */}
        <Grid item xs={12} md={4} sx={{ display: 'flex' }}>
          <Paper 
            elevation={0} 
            sx={{ 
              p: 1,
              width: '100%',
              borderRadius: 4,
              border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              boxShadow: `0 4px 20px ${alpha(theme.palette.common.black, 0.05)}`,
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            <Typography 
              variant="h6" 
              fontWeight={700} 
              gutterBottom 
              sx={{ 
                display: 'flex', 
                alignItems: 'center',
                color: theme.palette.text.primary,
             
              }}
            >
              <FamilyRestroomIcon sx={{ mr: 2, color: theme.palette.secondary.main }} />
              Emergency Contact
            </Typography>
            
            <Box sx={{ 
              p: 1, 
              border: `1px solid ${alpha(theme.palette.divider, 0.15)}`, 
              borderRadius: 3,
              bgcolor: alpha(theme.palette.secondary.main, 0.02),
              flex: 1
            }}>
              <Grid container spacing={1}>
                <Grid item xs={12}>
                  <Box sx={{ bgcolor: alpha(theme.palette.grey[50], 0.5), borderRadius: 2 }}>
                    <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ textTransform: 'uppercase' }}>
                      Contact Name
                    </Typography>
                    <Typography variant="body1" fontWeight={500} >
                      {patient.contactInfo?.name || 'N/A'}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  <Box sx={{ bgcolor: alpha(theme.palette.grey[50], 0.5), borderRadius: 2 }}>
                    <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ textTransform: 'uppercase' }}>
                      Phone
                    </Typography>
                    <Typography variant="body1" fontWeight={500} >
                      {patient.contactInfo?.phone || 'N/A'}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  <Box sx={{ bgcolor: alpha(theme.palette.grey[50], 0.5), borderRadius: 2 }}>
                    <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ textTransform: 'uppercase' }}>
                      Email
                    </Typography>
                    <Typography variant="body1" fontWeight={500} >
                      {patient.contactInfo?.email || 'N/A'}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  <Box sx={{ bgcolor: alpha(theme.palette.grey[50], 0.5), borderRadius: 2 }}>
                    <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ textTransform: 'uppercase' }}>
                      Relationship
                    </Typography>
                    <Typography variant="body1" fontWeight={500} >
                      {patient.contactInfo?.relationship || 'N/A'}
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </Box>
          </Paper>
        </Grid>

        {/* Clinical Information */}
        <Grid item xs={12} md={4} sx={{ display: 'flex' }}>
          <Paper 
            elevation={0} 
            sx={{ 
              p: 1,
              width: '100%',
              borderRadius: 4,
              border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              boxShadow: `0 4px 20px ${alpha(theme.palette.common.black, 0.05)}`,
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            <Typography 
              variant="h6" 
              fontWeight={700} 
              gutterBottom 
              sx={{ 
                display: 'flex', 
                alignItems: 'center',
                color: theme.palette.text.primary,
                
              }}
            >
              <AssignmentIcon sx={{ mr: 2, color: theme.palette.success.main }} />
              Clinical Information
            </Typography>
            
            <Box sx={{ 
              p: 1, 
              border: `1px solid ${alpha(theme.palette.divider, 0.15)}`, 
              borderRadius: 3,
              bgcolor: alpha(theme.palette.success.main, 0.02),
              flex: 1
            }}>
              <Grid container spacing={1}>
                <Grid item xs={12}>
                  <Box sx={{ bgcolor: alpha(theme.palette.grey[50], 0.5), borderRadius: 2 }}>
                    <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ textTransform: 'uppercase' }}>
                      Diagnosis
                    </Typography>
                    <Typography variant="body1" fontWeight={500} >
                      {patient.diagnosis || 'Not specified'}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  <Box sx={{ bgcolor: alpha(theme.palette.grey[50], 0.5), borderRadius: 2 }}>
                    <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ textTransform: 'uppercase' }}>
                      Case Number
                    </Typography>
                    <Typography variant="body1" fontWeight={500} >
                      {patient.caseNo || 'N/A'}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  <Box sx={{ bgcolor: alpha(theme.palette.grey[50], 0.5), borderRadius: 2 }}>
                    <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ textTransform: 'uppercase' }}>
                      Validity
                    </Typography>
                    <Typography variant="body1" fontWeight={500} >
                      {patient.validity || 'N/A'}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  <Box sx={{ bgcolor: alpha(theme.palette.grey[50], 0.5), borderRadius: 2 }}>
                    <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ textTransform: 'uppercase' }}>
                      Clinic
                    </Typography>
                    <Typography variant="body1" fontWeight={500} >
                      {patient.clinic || 'N/A'}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  <Box sx={{ bgcolor: alpha(theme.palette.grey[50], 0.5), borderRadius: 2 }}>
                    <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ textTransform: 'uppercase' }}>
                      Referred By
                    </Typography>
                    <Typography variant="body1" fontWeight={500} >
                      {patient.referredBy || 'N/A'}
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Medical Notes and Institution */}
      <Paper 
        elevation={0} 
        sx={{ 
          p: 1,
         
          borderRadius: 4,
          border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
          boxShadow: `0 4px 20px ${alpha(theme.palette.common.black, 0.05)}`
        }}
      >
        <Typography 
          variant="h6" 
          fontWeight={700} 
          gutterBottom 
          sx={{ 
            display: 'flex', 
            alignItems: 'center',
            color: theme.palette.text.primary,
            
          }}
        >
          <NotesIcon sx={{ mr: 2, color: theme.palette.info.main }} />
          Medical Notes & Institution
        </Typography>
        
        <Grid container spacing={1}>
          <Grid item xs={12} md={8}>
            <Box sx={{ 
              p: 1, 
              border: `1px solid ${alpha(theme.palette.divider, 0.15)}`, 
              borderRadius: 3,
              bgcolor: alpha(theme.palette.info.main, 0.02),
              height: '100%'
            }}>
              <Typography variant="subtitle1" fontWeight={600} color="info.main" >
                Medical Notes
              </Typography>
              <Box sx={{ bgcolor: alpha(theme.palette.grey[50], 0.5), borderRadius: 2, minHeight: 100 }}>
                <Typography variant="body2" sx={{ lineHeight: 1.6 }}>
                  {patient.medicalNotes || 'No additional medical notes recorded.'}
                </Typography>
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={4}>
            {patient.institution && (
              <Box sx={{ 
                p: 1, 
                border: `1px solid ${alpha(theme.palette.divider, 0.15)}`, 
                borderRadius: 3,
                bgcolor: alpha(theme.palette.info.main, 0.02),
                height: '100%'
              }}>
                <Typography variant="subtitle1" fontWeight={600} color="info.main" >
                  Institution
                </Typography>
                <Box sx={{ p: 1, bgcolor: alpha(theme.palette.grey[50], 0.5), borderRadius: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.5 }}>
                    <LocalHospitalIcon fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                    <Typography variant="body1" fontWeight={500}>
                      {patient.institution?.name || patient.institution}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            )}
          </Grid>
        </Grid>
      </Paper>

      {/* Three Column Layout: Medical History, Quick Actions, Recent Assessments */}
      <Grid container spacing={1} sx={{ alignItems: 'stretch' }}>
        {/* Medical History */}
        <Grid item xs={12} md={4} sx={{ display: 'flex' }}>
          <Paper 
            elevation={0} 
            sx={{ 
              p: 2,
              width: '100%',
              minHeight: 400,
              display: 'flex',
              flexDirection: 'column',
              borderRadius: 4,
              border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              boxShadow: `0 4px 20px ${alpha(theme.palette.common.black, 0.05)}`
            }}
          >
            <Typography 
              variant="h6" 
              fontWeight={700} 
              gutterBottom 
              sx={{ 
                display: 'flex', 
                alignItems: 'center',
                color: theme.palette.text.primary,
                
              }}
            >
              <MedicalInformationIcon sx={{ mr: 2, color: theme.palette.primary.main }} />
              Medical History
            </Typography>
            
            <Box sx={{ flex: 1 }}>
              <Stack spacing={1}>
                {patient.medicalHistory?.chronicConditions?.length > 0 && (
                  <Box sx={{ bgcolor: alpha(theme.palette.info.main, 0.05), borderRadius: 2, border: `1px solid ${alpha(theme.palette.info.main, 0.1)}` }}>
                    <Typography variant="subtitle2" color="text.primary" fontWeight={600} gutterBottom>
                      Chronic Conditions
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1 }}>
                      {patient.medicalHistory.chronicConditions.map((condition, index) => (
                        <Chip 
                          key={index} 
                          label={condition} 
                          size="small" 
                          color="info"
                          sx={{ borderRadius: 1, fontSize: '0.75rem' }}
                        />
                      ))}
                    </Box>
                  </Box>
                )}
                
                {patient.medicalHistory?.allergies?.length > 0 && (
                  <Box sx={{ bgcolor: alpha(theme.palette.warning.main, 0.05), borderRadius: 2, border: `1px solid ${alpha(theme.palette.warning.main, 0.1)}` }}>
                    <Typography variant="subtitle2" color="text.primary" fontWeight={600} gutterBottom>
                      Allergies
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1 }}>
                      {patient.medicalHistory.allergies.map((allergy, index) => (
                        <Chip 
                          key={index} 
                          label={allergy} 
                          size="small" 
                          color="warning"
                          sx={{ borderRadius: 1, fontSize: '0.75rem' }}
                        />
                      ))}
                    </Box>
                  </Box>
                )}
                
                {patient.medicalHistory?.medications?.length > 0 && (
                  <Box sx={{ bgcolor: alpha(theme.palette.success.main, 0.05), borderRadius: 2, border: `1px solid ${alpha(theme.palette.success.main, 0.1)}` }}>
                    <Typography variant="subtitle2" color="text.primary" fontWeight={600} gutterBottom>
                      Current Medications
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1 }}>
                      {patient.medicalHistory.medications.map((medication, index) => (
                        <Chip 
                          key={index} 
                          label={medication} 
                          size="small" 
                          color="success"
                          sx={{ borderRadius: 1, fontSize: '0.75rem' }}
                        />
                      ))}
                    </Box>
                  </Box>
                )}
                
                {patient.medicalHistory?.generalNotes && (
                  <Box sx={{ bgcolor: alpha(theme.palette.grey[50], 0.8), borderRadius: 2 }}>
                    <Typography variant="subtitle2" color="text.primary" fontWeight={600} gutterBottom>
                      General Notes
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 1, lineHeight: 1.5, fontSize: '0.85rem' }}>
                      {patient.medicalHistory.generalNotes}
                    </Typography>
                  </Box>
                )}
                
                {(!patient.medicalHistory || 
                  (!patient.medicalHistory.chronicConditions?.length && 
                   !patient.medicalHistory.allergies?.length && 
                   !patient.medicalHistory.medications?.length && 
                   !patient.medicalHistory.generalNotes)) && (
                  <Box sx={{ textAlign: 'center', py: 6, display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100%' }}>
                    <MedicalInformationIcon sx={{ fontSize: 48, color: 'text.disabled', mx: 'auto' }} />
                    <Typography variant="body2" color="text.secondary">
                      No medical history recorded
                    </Typography>
                  </Box>
                )}
              </Stack>
            </Box>
          </Paper>
        </Grid>

        {/* Quick Actions */}
        <Grid item xs={12} md={4} sx={{ display: 'flex' }}>
          <Paper 
            elevation={0} 
            sx={{ 
              p: 2,
              width: '100%',
              minHeight: 400,
              display: 'flex',
              flexDirection: 'column',
              borderRadius: 4,
              border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              boxShadow: `0 4px 20px ${alpha(theme.palette.common.black, 0.05)}`
            }}
          >
            <Typography variant="h6" fontWeight={700} gutterBottom >
              Quick Actions
            </Typography>
            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-start' }}>
              <Stack spacing={1}>
                <Button
                  fullWidth
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={handleCreateAssessment}
                  sx={{ 
                    borderRadius: 2,
                    py: 1.5,
                    fontWeight: 600,
                    textTransform: 'none'
                  }}
                >
                  New Assessment
                </Button>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<EditIcon />}
                  onClick={handleEdit}
                  sx={{ 
                    borderRadius: 2,
                    py: 1.5,
                    fontWeight: 600,
                    textTransform: 'none'
                  }}
                >
                  Edit Patient
                </Button>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<HistoryIcon />}
                  onClick={() => navigate('/cp/assessments?patient=' + id)}
                  sx={{
                    borderRadius: 2,
                    py: 1.5,
                    fontWeight: 600,
                    textTransform: 'none'
                  }}
                >
                  View All Assessments
                </Button>
                <Button
                  fullWidth
                  variant="outlined"
                  color="secondary"
                  startIcon={<SettingsIcon />}
                  onClick={() => handleDeviceMappings()}
                  disabled={!activeAssessments || activeAssessments.length === 0}
                  sx={{
                    borderRadius: 2,
                    py: 1.5,
                    fontWeight: 600,
                    textTransform: 'none'
                  }}
                >
                  Device Mappings
                </Button>
              </Stack>
            </Box>
          </Paper>
        </Grid>

        {/* Recent Assessments */}
        <Grid item xs={12} md={4} sx={{ display: 'flex' }}>
          <Paper 
            elevation={0} 
            sx={{ 
              p: 2,
              width: '100%',
              minHeight: 400,
              display: 'flex',
              flexDirection: 'column',
              borderRadius: 4,
              border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              boxShadow: `0 4px 20px ${alpha(theme.palette.common.black, 0.05)}`
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Typography 
                variant="h6" 
                fontWeight={700}
                sx={{ display: 'flex', alignItems: 'center' }}
              >
                <AssignmentIcon sx={{ mr: 2, color: theme.palette.primary.main }} />
                Recent Assessments
              </Typography>
              {patient.assessments && patient.assessments.length > 0 && (
                <Badge badgeContent={patient.assessments.length} color="primary">
                  <AssignmentIcon color="action" />
                </Badge>
              )}
            </Box>

            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
              {patient.assessments && patient.assessments.length > 0 ? (
                <Stack spacing={1} sx={{ flex: 1 }}>
                  {patient.assessments.slice(0, 3).map((assessment) => (
                    <Card 
                      key={assessment._id} 
                      variant="outlined" 
                      sx={{ 
                        cursor: 'pointer',
                        borderRadius: 2,
                        border: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
                        '&:hover': { 
                          borderColor: theme.palette.primary.main,
                          backgroundColor: alpha(theme.palette.primary.main, 0.02),
                          transform: 'translateY(-1px)',
                          boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.15)}`
                        },
                        transition: 'all 0.2s ease-in-out'
                      }}
                      onClick={() => handleViewAssessment(assessment._id)}
                    >
                      <CardContent sx={{ p: 2 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <Typography variant="subtitle2" fontWeight={600} sx={{ textTransform: 'capitalize', fontSize: '0.85rem' }}>
                            {assessment.assessmentType.replace('_', ' ')}
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <Chip 
                              label={assessment.status} 
                              size="small" 
                              color={getAssessmentStatusColor(assessment.status)}
                              sx={{ borderRadius: 1, fontWeight: 500, fontSize: '0.7rem' }}
                            />
                            {(isAssessmentExpiring(assessment.expiryDate) || isAssessmentExpired(assessment.expiryDate)) && (
                              <WarningIcon 
                                color={isAssessmentExpired(assessment.expiryDate) ? "error" : "warning"} 
                                fontSize="small" 
                              />
                            )}
                          </Box>
                        </Box>
                        
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <CalendarMonthIcon fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                          <Typography variant="caption" color="text.secondary">
                            {formatDate(assessment.dateOfAssessment)}
                          </Typography>
                        </Box>
                        
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <AccessTimeIcon fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                          <Typography variant="caption" color="text.secondary">
                            Expires: {formatDate(assessment.expiryDate)}
                          </Typography>
                        </Box>
                        
                        {assessment.diagnosis && (
                          <Typography variant="caption" color="text.primary" sx={{ fontWeight: 500, fontSize: '0.75rem' }}>
                            {assessment.diagnosis}
                          </Typography>
                        )}

                        <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider', display: 'flex', gap: 1 }}>
                          <Button
                            size="small"
                            variant="outlined"
                            fullWidth
                            onClick={(e) => {
                              e.stopPropagation();
                              handleViewAssessment(assessment._id);
                            }}
                          >
                            View
                          </Button>
                          <Button
                            size="small"
                            variant="contained"
                            color="secondary"
                            fullWidth
                            startIcon={<SettingsIcon fontSize="small" />}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeviceMappings(assessment._id);
                            }}
                          >
                            Device
                          </Button>
                        </Box>
                      </CardContent>
                    </Card>
                  ))}
                  
                  {patient.assessments.length > 3 && (
                    <Button
                      fullWidth
                      variant="text"
                      onClick={() => navigate('/cp/assessments?patient=' + id)}
                      sx={{ 
                        borderRadius: 2,
                        py: 1,
                        fontWeight: 600,
                        textTransform: 'none',
                        fontSize: '0.85rem'
                      }}
                    >
                      View All {patient.assessments.length} Assessments
                    </Button>
                  )}
                </Stack>
              ) : (
                <Box sx={{ textAlign: 'center', py: 6, display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100%' }}>
                  <AssignmentIcon sx={{ fontSize: 48, color: 'text.disabled', mx: 'auto' }} />
                  <Typography variant="body2" color="text.secondary" fontWeight={500} gutterBottom>
                    No assessments found
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block' ,mb:1}}>
                    Start tracking this patient's progress
                  </Typography>
                  <Button
                    variant="contained"
                    size="small"
                    startIcon={<AddIcon />}
                    onClick={handleCreateAssessment}
                    sx={{ 
                      borderRadius: 2,
                      px: 3,
                      py: 1,
                      fontWeight: 600,
                      textTransform: 'none',
                      fontSize: '0.85rem',
                      alignSelf: 'center'
                    }}
                  >
                    Create First Assessment
                  </Button>
                </Box>
              )}
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default PatientDetail;