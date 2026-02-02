// src/components/assessments/sections/PoweredWheelchairSection.jsx
import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Switch,
  Card,
  CardContent,
  Divider,
  Alert,
  Paper,
  InputAdornment,
  Chip,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemSecondaryAction,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  LinearProgress,
  Tooltip
} from '@mui/material';
import {

  Psychology as CognitiveIcon,
  Visibility as VisionIcon,
  Accessible as AccessibilityIcon,
  DirectionsCar as TransportIcon,
  Groups as SocialIcon,
  School as LearningIcon,
  Settings as ControlIcon,
  Speed as TrialIcon,
  CheckCircle as CheckIcon,
  Cancel as CancelIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  Assessment as AssessmentIcon,
  ExpandMore as ExpandMoreIcon,
  TouchApp as TouchIcon,
  Gamepad as GamepadIcon,
  Mouse as MouseIcon,
  VolumeUp as SoundIcon,
  Air as BreathIcon
} from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';
import AccessibleForwardIcon from '@mui/icons-material/AccessibleForward';
const PoweredWheelchairSection = ({ formData, updateFormData, isLoading }) => {
  const theme = useTheme();
  const [candidacyScore, setCandidacyScore] = useState(0);

  const handleInputChange = (field, value) => {
    const updatedpowerMobilityStatus = {
      ...formData.powerMobilityStatus,
      [field]: value
    };
    updateFormData('powerMobilityStatus', updatedpowerMobilityStatus);
  };

  // Calculate candidacy score based on assessment criteria
  useEffect(() => {
    const criteria = [
      formData.powerMobilityStatus.severeUpperExtremityDysfunction,
      !formData.powerMobilityStatus.propelsLightweightManual, // Inverted logic
      formData.powerMobilityStatus.sufficientCognitiveSkills,
      formData.powerMobilityStatus.sufficientEyeSkills,
      formData.powerMobilityStatus.ableToOperateDuringTrials,
      formData.powerMobilityStatus.hasAccessibleTransportation,
      formData.powerMobilityStatus.facilitatesSocialSkills,
      formData.powerMobilityStatus.facilitatesLearningOpportunities
    ];
    
    const score = criteria.filter(Boolean).length;
    setCandidacyScore(score);
  }, [formData.powerMobilityStatus]);

  const controlSwitchOptions = [
    'Standard Joystick',
    'Mini Joystick',
    'Head Array',
    'Chin Control',
    'Single Switch with Scanning',
    'Dual Switch',
    'Proximity Switch',
    'Sip and Puff',
    'Eye Gaze',
    'Voice Control',
    'Muscle Activation (EMG)',
    'Other'
  ];

  const controlledByOptions = [
    'Patient/Student',
    'Caregiver',
    'Parent/Guardian',
    'Therapist',
    'Teacher/Aid',
    'Shared Control',
    'Other'
  ];

  // Assessment criteria with detailed descriptions
  const assessmentCriteria = [
    {
      key: 'severeUpperExtremityDysfunction',
      label: 'Has severe abnormal upper extremity dysfunction/weakness',
      icon: <AccessibilityIcon />,
      description: 'Unable to effectively propel manual wheelchair due to upper extremity limitations',
      color: 'error',
      positiveIndicator: true
    },
    {
      key: 'propelsLightweightManual',
      label: 'Propels lightweight manual chair',
      icon: <AccessibilityIcon />,
      description: 'Can independently propel a lightweight manual wheelchair',
      color: 'warning',
      positiveIndicator: false // This is actually negative for powered wheelchair candidacy
    },
    {
      key: 'sufficientCognitiveSkills',
      label: 'Has sufficient cognitive/perceptual skills',
      icon: <CognitiveIcon />,
      description: 'Demonstrates understanding of cause and effect, safety awareness, and basic problem solving',
      color: 'success',
      positiveIndicator: true
    },
    {
      key: 'sufficientEyeSkills',
      label: 'Has sufficient eye skills',
      icon: <VisionIcon />,
      description: 'Adequate vision and visual tracking for safe navigation',
      color: 'success',
      positiveIndicator: true
    },
    {
      key: 'ableToOperateDuringTrials',
      label: 'Able to operate/control wheelchair during trials',
      icon: <TrialIcon />,
      description: 'Successfully demonstrated ability to control powered wheelchair during assessment',
      color: 'success',
      positiveIndicator: true
    },
    {
      key: 'hasAccessibleTransportation',
      label: 'Has wheelchair accessible transportation',
      icon: <TransportIcon />,
      description: 'Available transportation can accommodate a powered wheelchair',
      color: 'info',
      positiveIndicator: true
    },
    {
      key: 'facilitatesSocialSkills',
      label: 'Facilitates social/recreational skills with wheelchair',
      icon: <SocialIcon />,
      description: 'Powered mobility would enhance social participation and recreational activities',
      color: 'info',
      positiveIndicator: true
    },
    {
      key: 'facilitatesLearningOpportunities',
      label: 'Facilitates learning/educational opportunities with wheelchair',
      icon: <LearningIcon />,
      description: 'Powered mobility would improve access to educational activities and environments',
      color: 'info',
      positiveIndicator: true
    }
  ];

  const getCandidacyRecommendation = () => {
    if (candidacyScore >= 7) {
      return { level: 'High', color: 'success', message: 'Strong candidate for powered mobility' };
    } else if (candidacyScore >= 5) {
      return { level: 'Moderate', color: 'warning', message: 'Candidate with some considerations' };
    } else if (candidacyScore >= 3) {
      return { level: 'Low', color: 'warning', message: 'Limited candidacy - further assessment needed' };
    } else {
      return { level: 'Not Recommended', color: 'error', message: 'Manual mobility recommended at this time' };
    }
  };

  const candidacyRecommendation = getCandidacyRecommendation();

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom fontWeight={600} color="primary">
        V. Powered Wheelchair Operation Assessment
      </Typography>

      {/* Assessment Overview */}
      <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
        <Typography variant="subtitle2" fontWeight={600} gutterBottom>
          Assessment Purpose:
        </Typography>
        <Typography variant="body2">
          This assessment determines the appropriateness of powered mobility for the patient. 
          Complete trials with actual powered wheelchair when possible for accurate evaluation.
        </Typography>
      </Alert>

      {/* Candidacy Score Overview */}
      <Card sx={{ mb: 3, border: `2px solid ${theme.palette[candidacyRecommendation.color].main}` }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <AccessibleForwardIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
              <Typography variant="h6" fontWeight={600}>
                Candidacy Assessment
              </Typography>
            </Box>
            <Chip
              label={`${candidacyScore}/8 Criteria Met`}
              color={candidacyRecommendation.color}
              variant="filled"
              size="large"
            />
          </Box>

          <Box sx={{ mb: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2" color="text.secondary">
                Candidacy Level: <strong>{candidacyRecommendation.level}</strong>
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {Math.round((candidacyScore / 8) * 100)}%
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={(candidacyScore / 8) * 100}
              color={candidacyRecommendation.color}
              sx={{ height: 8, borderRadius: 4 }}
            />
          </Box>

          <Typography variant="body2" color={`${candidacyRecommendation.color}.main`} fontWeight={600}>
            {candidacyRecommendation.message}
          </Typography>
        </CardContent>
      </Card>

      {/* Assessment Criteria */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <AssessmentIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
            <Typography variant="h6" fontWeight={600}>
              Assessment Criteria
            </Typography>
          </Box>

          <List disablePadding>
            {assessmentCriteria.map((criterion, index) => (
              <React.Fragment key={criterion.key}>
                <ListItem sx={{ px: 0, py: 2 }}>
                  <ListItemIcon>
                    <Avatar 
                      sx={{ 
                        bgcolor: theme.palette[criterion.color].light,
                        color: theme.palette[criterion.color].dark,
                        width: 40,
                        height: 40
                      }}
                    >
                      {criterion.icon}
                    </Avatar>
                  </ListItemIcon>
                  
                  <ListItemText
                    primary={
                      <Typography variant="subtitle1" fontWeight={600}>
                        {criterion.label}
                      </Typography>
                    }
                    secondary={
                      <Typography variant="body2" color="text.secondary">
                        {criterion.description}
                      </Typography>
                    }
                  />
                  
                  <ListItemSecondaryAction>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      {/* Response Labels */}
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mr: 2 }}>
                        <Typography variant="caption" color="text.secondary">No</Typography>
                        <Switch
                          checked={formData.powerMobilityStatus[criterion.key] || false}
                          onChange={(e) => handleInputChange(criterion.key, e.target.checked)}
                          disabled={isLoading}
                          color={criterion.color}
                        />
                        <Typography variant="caption" color="text.secondary">Yes</Typography>
                      </Box>
                      
                      {/* Status Indicator */}
                      {formData.powerMobilityStatus[criterion.key] ? (
                        <Chip
                          icon={<CheckIcon />}
                          label="Yes"
                          color={criterion.positiveIndicator ? 'success' : 'warning'}
                          size="small"
                          variant="outlined"
                        />
                      ) : (
                        <Chip
                          icon={<CancelIcon />}
                          label="No"
                          color={criterion.positiveIndicator ? 'error' : 'success'}
                          size="small"
                          variant="outlined"
                        />
                      )}
                    </Box>
                  </ListItemSecondaryAction>
                </ListItem>
                {index < assessmentCriteria.length - 1 && <Divider />}
              </React.Fragment>
            ))}
          </List>
        </CardContent>
      </Card>

      {/* Control System Recommendations */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <ControlIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
            <Typography variant="h6" fontWeight={600}>
              Control System Recommendations
            </Typography>
          </Box>

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Control Switch Recommendation</InputLabel>
                <Select
                  value={formData.powerMobilityStatus.controlSwitchRecommendation || ''}
                  onChange={(e) => handleInputChange('controlSwitchRecommendation', e.target.value)}
                  label="Control Switch Recommendation"
                  disabled={isLoading}
                  startAdornment={
                    <InputAdornment position="start">
                      <GamepadIcon color="action" />
                    </InputAdornment>
                  }
                >
                  {controlSwitchOptions.map((option) => (
                    <MenuItem key={option} value={option}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {option === 'Standard Joystick' && <GamepadIcon sx={{ mr: 1, fontSize: 20 }} />}
                        {option === 'Head Array' && <TouchIcon sx={{ mr: 1, fontSize: 20 }} />}
                        {option === 'Sip and Puff' && <BreathIcon sx={{ mr: 1, fontSize: 20 }} />}
                        {option === 'Eye Gaze' && <VisionIcon sx={{ mr: 1, fontSize: 20 }} />}
                        {option === 'Voice Control' && <SoundIcon sx={{ mr: 1, fontSize: 20 }} />}
                        <Typography>{option}</Typography>
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth size="small">
                <InputLabel>To be controlled by</InputLabel>
                <Select
                  value={formData.powerMobilityStatus.controlledBy || ''}
                  onChange={(e) => handleInputChange('controlledBy', e.target.value)}
                  label="To be controlled by"
                  disabled={isLoading}
                >
                  {controlledByOptions.map((option) => (
                    <MenuItem key={option} value={option}>
                      {option}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Trial Description */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <TrialIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
            <Typography variant="h6" fontWeight={600}>
              Trial Assessment Results
            </Typography>
          </Box>

          <TextField
            fullWidth
            multiline
            rows={4}
            label="Trial Description"
            value={formData.powerMobilityStatus.trialDescription || ''}
            onChange={(e) => handleInputChange('trialDescription', e.target.value)}
            disabled={isLoading}
            placeholder="Briefly describe how the student was able to maneuver the wheelchair during trials. Include observations about control accuracy, safety awareness, learning curve, fatigue factors, and environmental navigation..."
            helperText="Document specific observations from powered wheelchair trials including successes, challenges, and learning progression"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <TrialIcon color="action" />
                </InputAdornment>
              )
            }}
          />
        </CardContent>
      </Card>

      {/* Additional Considerations */}
      <Accordion>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <InfoIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
            <Typography variant="h6" fontWeight={600}>
              Additional Considerations & Clinical Notes
            </Typography>
          </Box>
        </AccordionSummary>
        <AccordionDetails>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Alert severity="warning" sx={{ mb: 3, borderRadius: 2 }}>
                <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                  Important Considerations:
                </Typography>
                <Typography variant="body2" component="div">
                  • Environmental factors (home, school, community access)<br/>
                  • Caregiver training and support needs<br/>
                  • Maintenance and repair considerations<br/>
                  • Growth and changing needs over time<br/>
                  • Insurance and funding requirements
                </Typography>
              </Alert>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Environmental Considerations"
                value={formData.powerMobilityStatus.environmentalConsiderations || ''}
                onChange={(e) => handleInputChange('environmentalConsiderations', e.target.value)}
                disabled={isLoading}
                placeholder="Document environmental factors that may impact powered wheelchair use..."
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Training Requirements"
                value={formData.powerMobilityStatus.trainingRequirements || ''}
                onChange={(e) => handleInputChange('trainingRequirements', e.target.value)}
                disabled={isLoading}
                placeholder="Document training needs for patient and caregivers..."
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Clinical Recommendations"
                value={formData.powerMobilityStatus.clinicalRecommendations || ''}
                onChange={(e) => handleInputChange('clinicalRecommendations', e.target.value)}
                disabled={isLoading}
                placeholder="Additional clinical recommendations and follow-up needs..."
              />
            </Grid>
          </Grid>
        </AccordionDetails>
      </Accordion>

      {/* Summary Card */}
      {candidacyScore > 0 && (
        <Card sx={{ mt: 3, bgcolor: `${candidacyRecommendation.color}.50` }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <AccessibleForwardIcon sx={{ mr: 1, color: `${candidacyRecommendation.color}.main` }} />
              <Typography variant="h6" fontWeight={600} color={`${candidacyRecommendation.color}.main`}>
                Assessment Summary
              </Typography>
            </Box>
            
            <Typography variant="body1" gutterBottom>
              <strong>Candidacy Level:</strong> {candidacyRecommendation.level} ({candidacyScore}/8 criteria met)
            </Typography>
            
            {formData.powerMobilityStatus.controlSwitchRecommendation && (
              <Typography variant="body1" gutterBottom>
                <strong>Recommended Control:</strong> {formData.powerMobilityStatus.controlSwitchRecommendation}
              </Typography>
            )}
            
            {formData.powerMobilityStatus.controlledBy && (
              <Typography variant="body1" gutterBottom>
                <strong>Primary Operator:</strong> {formData.powerMobilityStatus.controlledBy}
              </Typography>
            )}
            
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              {candidacyRecommendation.message}
            </Typography>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default PoweredWheelchairSection;