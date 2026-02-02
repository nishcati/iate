// src/components/assessments/sections/WheelchairUseSection.jsx
import React, { useState } from 'react';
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
  Checkbox,
  Switch,
  Card,
  CardContent,
  RadioGroup,
  Radio,
  Slider,
  Chip,
  Alert,
  InputAdornment,
  FormGroup,
  Accordion,
  AccordionSummary,
  AccordionDetails,

} from '@mui/material';
import {
  Accessible as WheelchairIcon,
  Home as HomeIcon,
  School as SchoolIcon,
  DirectionsBus as BusIcon,
  DirectionsCar as CarIcon,
  Build as BuildIcon,
  History as HistoryIcon,
  Schedule as ScheduleIcon,
  Assessment as AssessmentIcon,
  CheckCircle as CheckIcon,
  Cancel as CancelIcon,
  Warning as WarningIcon,
  ExpandMore as ExpandMoreIcon,
  Accessible,
  AccessTime
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { useTheme } from '@mui/material/styles';

const WheelchairUseSection = ({ formData, updateFormData, isLoading }) => {
  const theme = useTheme();

  const handleInputChange = (field, value) => {
    const updatedWheelchairUse = {
      ...formData.wheelchairUse,
      [field]: value
    };
    updateFormData('wheelchairUse', updatedWheelchairUse);
  };

  const handleNestedInputChange = (section, field, value) => {
    const updatedWheelchairUse = {
      ...formData.wheelchairUse,
      [section]: {
        ...formData.wheelchairUse[section],
        [field]: value
      }
    };
    updateFormData('wheelchairUse', updatedWheelchairUse);
  };

  const handleDeepNestedInputChange = (section, subsection, field, value) => {
    const updatedWheelchairUse = {
      ...formData.wheelchairUse,
      [section]: {
        ...formData.wheelchairUse[section],
        [subsection]: {
          ...formData.wheelchairUse[section][subsection],
          [field]: value
        }
      }
    };
    updateFormData('wheelchairUse', updatedWheelchairUse);
  };

  const transportationMethods = [
    'Personal Vehicle',
    'School Bus',
    'Medical Transport',
    'Public Transportation',
    'Walking/Manual Push',
    'Other'
  ];

  const wheelchairVendors = [
    'Sunrise Medical',
    'Invacare',
    'Pride Mobility',
    'Permobil',
    'TiLite',
    'Quickie',
    'Ki Mobility',
    'Other'
  ];

  const usageHoursMarks = [
    { value: 0, label: '0' },
    { value: 4, label: '4' },
    { value: 8, label: '8' },
    { value: 12, label: '12' },
    { value: 16, label: '16' },
    { value: 20, label: '20' },
    { value: 24, label: '24' }
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom fontWeight={600} color="primary">
        II. Wheelchair Use
      </Typography>

      {/* Usage Locations & Hours */}
      <Card >
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <ScheduleIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
            <Typography variant="h6" fontWeight={600}>
              Usage Patterns
            </Typography>
          </Box>

          <Grid container spacing={3}>
            {/* Usage Locations */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" fontWeight={400} gutterBottom>
                Where is the wheelchair used?
              </Typography>
              <FormGroup row sx={{ alignItems: 'center', columnGap: 1, rowGap: 1 ,p:2}}>
                <FormControlLabel
                sx={{border: '1px solid #eee', borderRadius: '8px', p: 0.5 }}
                  control={
                    <Checkbox
                      checked={formData.wheelchairUse.usageLocations.home}
                      onChange={(e) =>
                        handleNestedInputChange('usageLocations', 'home', e.target.checked)
                      }
                      disabled={isLoading}
                      
                    />
                  }
                  label={
                    <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center' }}>
                      <HomeIcon sx={{ mr: 1, fontSize: 20 }} />
                      <Typography component="span">At Home</Typography>
                    </Box>
                  }
                />

                <FormControlLabel
                sx={{border: '1px solid #eee', borderRadius: '8px', p: 0.5 }}
                  control={
                    <Checkbox
                      checked={formData.wheelchairUse.usageLocations.school}
                      onChange={(e) =>
                        handleNestedInputChange('usageLocations', 'school', e.target.checked)
                      }
                      disabled={isLoading}
                    />
                  }
                  label={
                    <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center' }}>
                      <SchoolIcon sx={{ mr: 1, fontSize: 20 }} />
                      <Typography component="span">At School</Typography>
                    </Box>
                  }
                />
              </FormGroup>

            </Grid>

            {/* Hours per day */}
            <Grid item xs={12}>
              {/* Title */}
              <Typography variant="subtitle1" fontWeight={400} gutterBottom>
                Hours per day in wheelchair: {Number(formData.wheelchairUse.usageLocations.hoursPerDay ?? 0)} hours
              </Typography>

              {/* Slider */}
              <Box sx={{ px: 2, mt: 2 }}>
                <Slider
                  value={Number(formData.wheelchairUse.usageLocations.hoursPerDay ?? 0)}
                  onChange={(_, v) => {
                    const val = Array.isArray(v) ? v[0] : v;      // always a number
                    handleNestedInputChange('usageLocations', 'hoursPerDay', val);
                  }}
                  min={0}
                  max={24}
                  step={0.5}
                  // Fewer, clear marks
                  marks={[
                    { value: 0, label: '0' },
                    { value: 6, label: '6' },
                    { value: 12, label: '12' },
                    { value: 18, label: '18' },
                    { value: 24, label: '24' },
                  ]}
                  valueLabelDisplay="auto"
                  valueLabelFormat={(v) => `${v}h`}
                  getAriaValueText={(v) => `${v} hours`}
                  disabled={isLoading}
                  sx={{
                    '& .MuiSlider-markLabel': { fontSize: '0.75rem', mt: 0.5 },
                    '& .MuiSlider-valueLabel': { top: -6 }, // keeps the bubble close to the thumb
                    minWidth: '550px',
                  }}
                />
              </Box>

            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Home Accessibility */}
      <Card >
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <HomeIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
            <Typography variant="h6" fontWeight={600}>
              Home Accessibility
            </Typography>
          </Box>

          <Grid container spacing={3}>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.wheelchairUse.homeAccessibility.accessible}
                    onChange={(e) => handleNestedInputChange('homeAccessibility', 'accessible', e.target.checked)}
                    disabled={isLoading}
                  />
                }
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Typography variant="subtitle1" fontWeight={400}>
                      Is the home accessible?
                    </Typography>
                    <Chip
                      label={formData.wheelchairUse.homeAccessibility.accessible ? 'Yes' : 'No'}
                      color={formData.wheelchairUse.homeAccessibility.accessible ? 'success' : 'warning'}
                      size="small"
                      sx={{ ml: 2 }}
                    />
                  </Box>
                }
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Modifications Needed"
                value={formData.wheelchairUse.homeAccessibility.modificationsNeeded}
                onChange={(e) => handleNestedInputChange('homeAccessibility', 'modificationsNeeded', e.target.value)}
                disabled={isLoading}
                placeholder="Describe any modifications needed for home accessibility..."
                helperText="List ramps, doorway widening, bathroom modifications, etc."
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Transportation */}
      <Card >
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <CarIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
            <Typography variant="h6" fontWeight={600}>
              Transportation
            </Typography>
          </Box>

          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <FormControl fullWidth>
                <InputLabel>Primary Transportation Method</InputLabel>
                <Select
                  value={formData.wheelchairUse.transportation.method}
                  onChange={(e) => handleNestedInputChange('transportation', 'method', e.target.value)}
                  label="Primary Transportation Method"
                  disabled={isLoading}
                >
                  {transportationMethods.map((method) => (
                    <MenuItem key={method} value={method}>
                      {method}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={4}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.wheelchairUse.transportation.schoolBus}
                    onChange={(e) => handleNestedInputChange('transportation', 'schoolBus', e.target.checked)}
                    disabled={isLoading}
                  />
                }
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <BusIcon sx={{ mr: 1 }} />
                    <Typography>Rides School Bus</Typography>
                  </Box>
                }
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Current Wheelchair Assessment */}
      <Accordion defaultExpanded>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <WheelchairIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
            <Typography variant="h6" fontWeight={600}>
              Current Wheelchair Assessment
            </Typography>
          </Box>
        </AccordionSummary>
        <AccordionDetails>
          <Grid container spacing={3}>
            {/* Current Wheelchair Description */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Current Wheelchair Frame Description"
                value={formData.wheelchairUse.currentWheelchair.description || ''}
                onChange={(e) => handleNestedInputChange('currentWheelchair', 'description', e.target.value)}
                disabled={isLoading}
                placeholder="Describe the current wheelchair frame, type, features, condition..."
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <WheelchairIcon color="action" />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>

            {/* Vendor and Date Information */}
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Where was current wheelchair obtained?</InputLabel>
                <Select
                  value={formData.wheelchairUse.currentWheelchair.vendor || ''}
                  onChange={(e) => handleNestedInputChange('currentWheelchair', 'vendor', e.target.value)}
                  label="Where was current wheelchair obtained?"
                  disabled={isLoading}
                >
                  {wheelchairVendors.map((vendor) => (
                    <MenuItem key={vendor} value={vendor}>
                      {vendor}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="Purchase Date"
                  value={formData.wheelchairUse.currentWheelchair.purchaseDate || null}
                  onChange={(date) => handleNestedInputChange('currentWheelchair', 'purchaseDate', date)}
                  disabled={isLoading}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      fullWidth
                      InputProps={{
                        ...params.InputProps,
                        startAdornment: (
                          <InputAdornment position="start">
                            <HistoryIcon color="action" />
                          </InputAdornment>
                        )
                      }}
                    />
                  )}
                />
              </LocalizationProvider>
            </Grid>
          </Grid>
        </AccordionDetails>
      </Accordion>

      {/* Frame Renovation Assessment */}
      <Card >
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <BuildIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
            <Typography variant="h6" fontWeight={600}>
              Frame Renovation Assessment
            </Typography>
          </Box>

          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="subtitle1" fontWeight={400} gutterBottom>
                Can the current frame be renovated or resized for further use?
              </Typography>

              <RadioGroup
              sx={{p:3}}
                value={formData.wheelchairUse.currentWheelchair.frameRenovatable?.possible ? 'yes' : 'no'}
                onChange={(e) => {
                  const possible = e.target.value === 'yes';
                  handleDeepNestedInputChange('currentWheelchair', 'frameRenovatable', 'possible', possible);
                  if (!possible) {
                    handleDeepNestedInputChange('currentWheelchair', 'frameRenovatable', 'description', '');
                  }
                }}
                row
                disabled={isLoading}
              >
                <FormControlLabel
                  sx={{border:'1px solid #eee', borderRadius:'8px', p:0.5}}
                  value="yes"
                  control={<Radio />}
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      
                      <Typography>Yes</Typography>
                      <CheckIcon color="success" />
                    </Box>
                  }
                />
                <FormControlLabel
                sx={{border:'1px solid #eee', borderRadius:'8px', p:0.5}}
                  value="no"
                  control={<Radio />}
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      
                      <Typography>No</Typography>
                      <CancelIcon color="error" />
                    </Box>
                  }
                />
              </RadioGroup>
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label={formData.wheelchairUse.currentWheelchair.frameRenovatable?.possible ?
                  "What needs to be done?" :
                  "Why can't the frame be renovated?"
                }
                value={formData.wheelchairUse.currentWheelchair.frameRenovatable?.description || ''}
                onChange={(e) => handleDeepNestedInputChange('currentWheelchair', 'frameRenovatable', 'description', e.target.value)}
                disabled={isLoading}
                placeholder={formData.wheelchairUse.currentWheelchair.frameRenovatable?.possible ?
                  "Describe what modifications or renovations are needed..." :
                  "Explain why the frame cannot be renovated or resized..."
                }
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Seating System Reusability */}
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <AssessmentIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
            <Typography variant="h6" fontWeight={600}>
              Current Seating System Assessment
            </Typography>
          </Box>

          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Current Seating System Description"
                value={formData.wheelchairUse.currentWheelchair.seatingSystemDescription || ''}
                onChange={(e) => handleNestedInputChange('currentWheelchair', 'seatingSystemDescription', e.target.value)}
                disabled={isLoading}
                placeholder="Describe the current seating system, cushions, supports, etc."
              />
            </Grid>

            <Grid item xs={12}>
              <Typography variant="subtitle1" fontWeight={400} gutterBottom>
                Can any components of the current seating system be used?
              </Typography>

              <RadioGroup
              sx={{p:3}}
                value={formData.wheelchairUse.currentWheelchair.seatingSystemReusable?.possible ? 'yes' : 'no'}
                onChange={(e) => {
                  const possible = e.target.value === 'yes';
                  handleDeepNestedInputChange('currentWheelchair', 'seatingSystemReusable', 'possible', possible);
                  if (!possible) {
                    handleDeepNestedInputChange('currentWheelchair', 'seatingSystemReusable', 'components', []);
                    handleDeepNestedInputChange('currentWheelchair', 'seatingSystemReusable', 'whyNot', '');
                  }
                }}
                row
                disabled={isLoading}
              >
                <FormControlLabel
                sx={{border:'1px solid #eee', borderRadius:'8px', p:0.5}}
                  value="yes"
                  control={<Radio />}
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <CheckIcon color="success" sx={{ mr: 1 }} />
                      <Typography>Yes</Typography>
                    </Box>
                  }
                />
                <FormControlLabel
                sx={{border:'1px solid #eee', borderRadius:'8px', p:0.5}}
                  value="no"
                  control={<Radio />}
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <CancelIcon color="error" sx={{ mr: 1 }} />
                      <Typography>No</Typography>
                    </Box>
                  }
                />
              </RadioGroup>
            </Grid>

            {formData.wheelchairUse.currentWheelchair.seatingSystemReusable?.possible ? (
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  label="List the reusable components"
                  value={formData.wheelchairUse.currentWheelchair.seatingSystemReusable?.components?.join(', ') || ''}
                  onChange={(e) => {
                    const components = e.target.value.split(',').map(item => item.trim()).filter(item => item);
                    handleDeepNestedInputChange('currentWheelchair', 'seatingSystemReusable', 'components', components);
                  }}
                  disabled={isLoading}
                  placeholder="List components that can be reused (separated by commas)..."
                  helperText="Example: Cushion, Back support, Lateral supports, etc."
                />
              </Grid>
            ) : (
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  label="Why can't components be reused?"
                  value={formData.wheelchairUse.currentWheelchair.seatingSystemReusable?.whyNot || ''}
                  onChange={(e) => handleDeepNestedInputChange('currentWheelchair', 'seatingSystemReusable', 'whyNot', e.target.value)}
                  disabled={isLoading}
                  placeholder="Explain why the seating system components cannot be reused..."
                />
              </Grid>
            )}
          </Grid>
        </CardContent>
      </Card>

      {/* Summary Alert */}
      {(formData.wheelchairUse.usageLocations.home || formData.wheelchairUse.usageLocations.school) && (
        <Alert
          severity="info"
          sx={{ mt: 3, borderRadius: 2 }}
          icon={<Accessible />}
        >
          <Typography variant="subtitle2" fontWeight={600}>
            Usage Summary:
          </Typography>
          <Typography variant="body2">
            Used {formData.wheelchairUse.usageLocations.home && formData.wheelchairUse.usageLocations.school ? 'at home and school' :
              formData.wheelchairUse.usageLocations.home ? 'at home' : 'at school'} •
            {formData.wheelchairUse.usageLocations.hoursPerDay || 0} hours per day •
            Transportation: {formData.wheelchairUse.transportation.method || 'Not specified'}
            {formData.wheelchairUse.transportation.schoolBus && ' (includes school bus)'}
          </Typography>
        </Alert>
      )}
    </Box>
  );
};

export default WheelchairUseSection;