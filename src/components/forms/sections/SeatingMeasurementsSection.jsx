// src/components/assessments/sections/SeatingMeasurementsSection.jsx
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
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  IconButton,
  Button
} from '@mui/material';
import {
  Straighten as MeasureIcon,
  Person as PersonIcon,
  Height as HeightIcon,
  FitnessCenter as WeightIcon,
  Accessibility as AccessibilityIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  CheckCircle as CheckIcon,
  Help as HelpIcon,
  Visibility as VisibilityIcon,
  ExpandMore as ExpandMoreIcon,
  Calculate as CalculateIcon,
  Assignment as AssignmentIcon,
  ModelTraining as BodyIcon
} from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';

const SeatingMeasurementsSection = ({ formData, updateFormData, isLoading }) => {
  const theme = useTheme();
  const [measurementUnit, setMeasurementUnit] = useState('inches');
  const [measurementCompleteness, setMeasurementCompleteness] = useState(0);

  const handleInputChange = (field, value) => {
    const updatedSeatingMeasurements = {
      ...formData.seatingMeasurements,
      [field]: value
    };
    updateFormData('seatingMeasurements', updatedSeatingMeasurements);
  };

  const handleNestedInputChange = (section, field, value) => {
    const updatedSeatingMeasurements = {
      ...formData.seatingMeasurements,
      [section]: {
        ...formData.seatingMeasurements[section],
        [field]: value
      }
    };
    updateFormData('seatingMeasurements', updatedSeatingMeasurements);
  };

  // Calculate measurement completeness
  useEffect(() => {
    const measurements = formData.seatingMeasurements;
    const totalFields = Object.keys(measurements).length;
    let filledFields = 0;

    Object.entries(measurements).forEach(([key, value]) => {
      if (typeof value === 'object' && value !== null) {
        // Handle nested objects like {left: X, right: Y}
        const nestedFields = Object.values(value).filter(v => v !== null && v !== undefined && v !== '');
        if (nestedFields.length > 0) filledFields++;
      } else if (value !== null && value !== undefined && value !== '') {
        filledFields++;
      }
    });

    setMeasurementCompleteness(Math.round((filledFields / totalFields) * 100));
  }, [formData.seatingMeasurements]);

  // Measurement categories with detailed information
  const bilateralMeasurements = [
    {
      key: 'behindHipsToPoplitealFossa',
      label: 'Behind Hips to Popliteal Fossa',
      description: 'For seat depth - subtract 0.5" to 1.0"',
      icon: <MeasureIcon />,
      unit: measurementUnit
    },
    {
      key: 'poplitealFossaToHeel',
      label: 'Popliteal Fossa to Heel',
      description: 'For footrest height adjustment',
      icon: <MeasureIcon />,
      unit: measurementUnit
    },
    {
      key: 'kneeFlexionAngle',
      label: 'Knee Flexion Angle',
      description: 'In degrees (°)',
      icon: <CalculateIcon />,
      unit: 'degrees'
    },
    {
      key: 'sittingSurfaceToAxilla',
      label: 'Sitting Surface to Axilla',
      description: 'For back height determination',
      icon: <MeasureIcon />,
      unit: measurementUnit
    },
    {
      key: 'sittingSurfaceToShoulder',
      label: 'Sitting Surface to Shoulder',
      description: 'For lateral support positioning',
      icon: <MeasureIcon />,
      unit: measurementUnit
    },
    {
      key: 'sittingSurfaceToLateralSupport',
      label: 'Sitting Surface to Top of Lateral Support',
      description: 'For lateral trunk support height',
      icon: <MeasureIcon />,
      unit: measurementUnit
    },
    {
      key: 'sittingSurfaceToHangingElbow',
      label: 'Sitting Surface to Hanging Elbow',
      description: 'For armrest height',
      icon: <MeasureIcon />,
      unit: measurementUnit
    },
    {
      key: 'depthOfTrunk',
      label: 'Depth of Trunk',
      description: 'For lateral support depth',
      icon: <MeasureIcon />,
      unit: measurementUnit
    },
    {
      key: 'heelToToe',
      label: 'Heel to Toe',
      description: 'For footplate size',
      icon: <MeasureIcon />,
      unit: measurementUnit
    }
  ];

  const unilateralMeasurements = [
    {
      key: 'sittingSurfaceToOcciput',
      label: 'Sitting Surface to Occiput',
      description: 'For headrest positioning',
      icon: <PersonIcon />,
      unit: measurementUnit
    },
    {
      key: 'sittingSurfaceToCrownOfHead',
      label: 'Sitting Surface to Crown of Head',
      description: 'For maximum back height',
      icon: <PersonIcon />,
      unit: measurementUnit
    },
    {
      key: 'widthAcrossShoulders',
      label: 'Width Across Shoulders',
      description: 'For back width sizing',
      icon: <MeasureIcon />,
      unit: measurementUnit
    },
    {
      key: 'widthAcrossTrunk',
      label: 'Width Across Trunk',
      description: 'For lateral support spacing',
      icon: <MeasureIcon />,
      unit: measurementUnit
    },
    {
      key: 'widthAcrossHips',
      label: 'Width Across Hips',
      description: 'For seat width determination',
      icon: <MeasureIcon />,
      unit: measurementUnit
    },
    {
      key: 'widthAcrossThighs',
      label: 'Width Across Thighs',
      description: 'For lateral thigh support spacing',
      icon: <MeasureIcon />,
      unit: measurementUnit
    },
    {
      key: 'seatBeltGirth',
      label: 'Seat Belt Girth',
      description: 'For positioning belt sizing',
      icon: <MeasureIcon />,
      unit: measurementUnit
    },
    {
      key: 'headCircumference',
      label: 'Head Circumference',
      description: 'For headrest sizing',
      icon: <PersonIcon />,
      unit: measurementUnit
    },
    {
      key: 'neckCircumference',
      label: 'Neck Circumference',
      description: 'For cervical support',
      icon: <PersonIcon />,
      unit: measurementUnit
    },
    {
      key: 'height',
      label: 'Height',
      description: 'Overall body height',
      icon: <HeightIcon />,
      unit: measurementUnit
    },
    {
      key: 'weight',
      label: 'Weight',
      description: 'Body weight for wheelchair capacity',
      icon: <WeightIcon />,
      unit: 'lbs'
    }
  ];

  const renderBilateralMeasurement = (measurement) => (
    <TableRow key={measurement.key}>
      <TableCell>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          {measurement.icon}
          <Box sx={{ ml: 1 }}>
            <Typography variant="body2" fontWeight={600}>
              {measurement.label}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {measurement.description}
            </Typography>
          </Box>
        </Box>
      </TableCell>
      <TableCell>
        <TextField
          size="small"
          type="number"
          value={formData.seatingMeasurements[measurement.key]?.left || ''}
          onChange={(e) => handleNestedInputChange(measurement.key, 'left', parseFloat(e.target.value) || null)}
          disabled={isLoading}
          inputProps={{ 
            step: measurement.unit === 'degrees' ? 1 : 0.25,
            min: 0,
            max: measurement.unit === 'degrees' ? 180 : 100
          }}
          InputProps={{
            endAdornment: <InputAdornment position="end">{measurement.unit}</InputAdornment>
          }}
          sx={{ width: 120 }}
        />
      </TableCell>
      <TableCell>
        <TextField
          size="small"
          type="number"
          value={formData.seatingMeasurements[measurement.key]?.right || ''}
          onChange={(e) => handleNestedInputChange(measurement.key, 'right', parseFloat(e.target.value) || null)}
          disabled={isLoading}
          inputProps={{ 
            step: measurement.unit === 'degrees' ? 1 : 0.25,
            min: 0,
            max: measurement.unit === 'degrees' ? 180 : 100
          }}
          InputProps={{
            endAdornment: <InputAdornment position="end">{measurement.unit}</InputAdornment>
          }}
          sx={{ width: 120 }}
        />
      </TableCell>
      <TableCell>
        {formData.seatingMeasurements[measurement.key]?.left && 
         formData.seatingMeasurements[measurement.key]?.right ? (
          <Chip icon={<CheckIcon />} label="Complete" color="success" size="small" />
        ) : (
          <Chip label="Pending" color="default" size="small" />
        )}
      </TableCell>
    </TableRow>
  );

  const renderUnilateralMeasurement = (measurement) => (
    <Grid item xs={12} md={6} key={measurement.key}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
        {measurement.icon}
        <Typography variant="body2" fontWeight={600} sx={{ ml: 1 }}>
          {measurement.label}
        </Typography>
        <Tooltip title={measurement.description}>
          <IconButton size="small">
            <HelpIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>
      <TextField
        fullWidth
        size="small"
        type="number"
        value={formData.seatingMeasurements[measurement.key] || ''}
        onChange={(e) => handleInputChange(measurement.key, parseFloat(e.target.value) || null)}
        disabled={isLoading}
        placeholder={`Enter ${measurement.label.toLowerCase()}`}
        inputProps={{ 
          step: measurement.unit === 'lbs' ? 1 : 0.25,
          min: 0,
          max: measurement.unit === 'lbs' ? 500 : 100
        }}
        InputProps={{
          endAdornment: <InputAdornment position="end">{measurement.unit}</InputAdornment>
        }}
        helperText={measurement.description}
      />
    </Grid>
  );

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom fontWeight={600} color="primary">
        VI. Seating Measurements
      </Typography>

      {/* Measurement Instructions */}
      <Alert severity="warning" sx={{ mb: 3, borderRadius: 2 }}>
        <Typography variant="subtitle2" fontWeight={600} gutterBottom>
          Important Measurement Instructions:
        </Typography>
        <Typography variant="body2" component="div">
          • Child must be wearing braces, shoes, body jacket, etc., during ALL measurements<br/>
          • Measurements should be taken with patient in optimal sitting position<br/>
          • Measure each side individually - do not assume symmetry<br/>
          • Record measurements to nearest 0.25 inch or 0.5 cm<br/>
          • Note: Measurements not applicable if modifications not needed (e.g., good head control = no head measurements needed)
        </Typography>
      </Alert>

      {/* Measurement Progress */}
      <Card sx={{ mb: 3, border: `2px solid ${theme.palette.info.main}` }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <AssignmentIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
              <Typography variant="h6" fontWeight={600}>
                Measurement Progress
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <FormControl size="small">
                <InputLabel>Unit</InputLabel>
                <Select
                  value={measurementUnit}
                  onChange={(e) => setMeasurementUnit(e.target.value)}
                  label="Unit"
                  disabled={isLoading}
                >
                  <MenuItem value="inches">Inches</MenuItem>
                  <MenuItem value="cm">Centimeters</MenuItem>
                </Select>
              </FormControl>
              <Chip
                label={`${measurementCompleteness}% Complete`}
                color={measurementCompleteness >= 80 ? 'success' : measurementCompleteness >= 50 ? 'warning' : 'error'}
                variant="filled"
              />
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Bilateral Measurements */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <BodyIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
            <Typography variant="h6" fontWeight={600}>
              Bilateral Measurements (Left & Right)
            </Typography>
          </Box>

          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell><strong>Measurement</strong></TableCell>
                  <TableCell align="center"><strong>Left</strong></TableCell>
                  <TableCell align="center"><strong>Right</strong></TableCell>
                  <TableCell align="center"><strong>Status</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {bilateralMeasurements.map(renderBilateralMeasurement)}
              </TableBody>
            </Table>
          </TableContainer>

          <Alert severity="info" sx={{ mt: 2, borderRadius: 2 }}>
            <Typography variant="body2">
              <strong>Note:</strong> Be sure to measure each side individually. 
              Asymmetry is common and each side may require different adjustments.
            </Typography>
          </Alert>
        </CardContent>
      </Card>

      {/* Unilateral Measurements */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <PersonIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
            <Typography variant="h6" fontWeight={600}>
              Single Measurements
            </Typography>
          </Box>

          <Grid container spacing={3}>
            {unilateralMeasurements.map(renderUnilateralMeasurement)}
          </Grid>
        </CardContent>
      </Card>

      {/* Measurement Validation */}
      <Accordion>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <CheckIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
            <Typography variant="h6" fontWeight={600}>
              Measurement Validation & Clinical Notes
            </Typography>
          </Box>
        </AccordionSummary>
        <AccordionDetails>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
                <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                  Measurement Validation Guidelines:
                </Typography>
                <Typography variant="body2" component="div">
                  • Seat width should be 1-2" wider than hip width<br/>
                  • Seat depth should be 1-2" less than thigh length<br/>
                  • Back height depends on trunk support needs<br/>
                  • Armrest height should support elbows at 90°<br/>
                  • Footrest height maintains 90° hip/knee angles
                </Typography>
              </Alert>
            </Grid>

            {/* Calculated Recommendations */}
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                Calculated Seat Dimensions:
              </Typography>
              <Paper sx={{ p: 2, bgcolor: 'background.default' }}>
                <Typography variant="body2">
                  <strong>Recommended Seat Width:</strong>{' '}
                  {formData.seatingMeasurements.widthAcrossHips ? 
                    `${(formData.seatingMeasurements.widthAcrossHips + 1.5).toFixed(1)} ${measurementUnit}` : 
                    'Measure hip width first'
                  }
                </Typography>
                <Typography variant="body2">
                  <strong>Recommended Seat Depth:</strong>{' '}
                  {formData.seatingMeasurements.behindHipsToPoplitealFossa?.left ? 
                    `${(formData.seatingMeasurements.behindHipsToPoplitealFossa.left - 0.75).toFixed(1)} ${measurementUnit}` : 
                    'Measure thigh length first'
                  }
                </Typography>
                <Typography variant="body2">
                  <strong>Recommended Back Height:</strong>{' '}
                  {formData.seatingMeasurements.sittingSurfaceToShoulder?.left ? 
                    `${formData.seatingMeasurements.sittingSurfaceToShoulder.left.toFixed(1)} ${measurementUnit}` : 
                    'Measure to shoulder first'
                  }
                </Typography>
              </Paper>
            </Grid>

            <Grid item xs={12} md={6}>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                Special Considerations:
              </Typography>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Measurement Notes"
                value={formData.seatingMeasurements.measurementNotes || ''}
                onChange={(e) => handleInputChange('measurementNotes', e.target.value)}
                disabled={isLoading}
                placeholder="Document any special considerations, asymmetries, growth allowances, equipment worn during measurement, etc."
              />
            </Grid>

            {/* Measurement Conditions */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                Measurement Conditions:
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} md={4}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.seatingMeasurements.measuredWithBraces || false}
                        onChange={(e) => handleInputChange('measuredWithBraces', e.target.checked)}
                        disabled={isLoading}
                      />
                    }
                    label="Measured with braces/orthotics"
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.seatingMeasurements.measuredWithShoes || false}
                        onChange={(e) => handleInputChange('measuredWithShoes', e.target.checked)}
                        disabled={isLoading}
                      />
                    }
                    label="Measured with shoes"
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.seatingMeasurements.measuredWithJacket || false}
                        onChange={(e) => handleInputChange('measuredWithJacket', e.target.checked)}
                        disabled={isLoading}
                      />
                    }
                    label="Measured with body jacket"
                  />
                </Grid>
              </Grid>
            </Grid>

            {/* Measurer Information */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Measured By"
                value={formData.seatingMeasurements.measuredBy || ''}
                onChange={(e) => handleInputChange('measuredBy', e.target.value)}
                disabled={isLoading}
                placeholder="Name of person taking measurements"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="date"
                label="Measurement Date"
                value={formData.seatingMeasurements.measurementDate || ''}
                onChange={(e) => handleInputChange('measurementDate', e.target.value)}
                disabled={isLoading}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
          </Grid>
        </AccordionDetails>
      </Accordion>

      {/* Measurement Summary */}
      {measurementCompleteness > 50 && (
        <Card sx={{ mt: 3, bgcolor: measurementCompleteness >= 80 ? 'success.50' : 'warning.50' }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <MeasureIcon sx={{ mr: 1, color: measurementCompleteness >= 80 ? 'success.main' : 'warning.main' }} />
              <Typography variant="h6" fontWeight={600} color={measurementCompleteness >= 80 ? 'success.main' : 'warning.main'}>
                Measurement Summary
              </Typography>
            </Box>
            
            <Typography variant="body1" gutterBottom>
              <strong>Progress:</strong> {measurementCompleteness}% Complete
            </Typography>
            
            {formData.seatingMeasurements.widthAcrossHips && (
              <Typography variant="body1" gutterBottom>
                <strong>Recommended Seat Width:</strong> {(formData.seatingMeasurements.widthAcrossHips + 1.5).toFixed(1)} {measurementUnit}
              </Typography>
            )}
            
            {formData.seatingMeasurements.behindHipsToPoplitealFossa?.left && (
              <Typography variant="body1" gutterBottom>
                <strong>Recommended Seat Depth:</strong> {(formData.seatingMeasurements.behindHipsToPoplitealFossa.left - 0.75).toFixed(1)} {measurementUnit}
              </Typography>
            )}
            
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              {measurementCompleteness >= 80 ? 
                'Measurements sufficient for wheelchair specification.' : 
                'Additional measurements needed for complete specification.'
              }
            </Typography>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default SeatingMeasurementsSection;