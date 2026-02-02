// src/components/assessments/sections/FunctionalSkillLevelSection.jsx
import React from 'react';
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
  Divider,
  Button,
  RadioGroup,
  Radio,
  Chip,
  Alert,
  Paper,
  InputAdornment,
  FormGroup,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Avatar
} from '@mui/material';
import {
  Accessible as WheelchairIcon,
  DirectionsWalk as WalkIcon,
  Restaurant as EatingIcon,
  Checkroom as DressingIcon,
  Wc as ToiletIcon,
  Bathtub as HygieneIcon,

  SelfImprovement as SittingIcon,
  Psychology as MotorIcon,
  Build as BuildIcon,
  Settings as SettingsIcon,
  Speed as SpeedIcon,
  Security as SafetyIcon,
  ExpandMore as ExpandMoreIcon,
  Info as InfoIcon,
  CheckCircle as IndependentIcon,
  Help as AssistedIcon,
  SupportAgent as DependentIcon,
  Directions as DirectionsIcon,
  AccessTime as TimeIcon,
  Toys as DevelopmentIcon
} from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';
import MoveDownIcon from '@mui/icons-material/MoveDown';
const FunctionalSkillLevelSection = ({ formData, updateFormData, isLoading }) => {
  const theme = useTheme();

  const handleInputChange = (field, value) => {
    const updatedFunctionalSkillLevel = {
      ...formData.functionalSkillLevel,
      [field]: value
    };
    updateFormData('functionalSkillLevel', updatedFunctionalSkillLevel);
  };

  const handleNestedInputChange = (section, field, value) => {
    const updatedFunctionalSkillLevel = {
      ...formData.functionalSkillLevel,
      [section]: {
        ...formData.functionalSkillLevel[section],
        [field]: value
      }
    };
    updateFormData('functionalSkillLevel', updatedFunctionalSkillLevel);
  };

  const handleDeepNestedInputChange = (section, subsection, field, value) => {
    const updatedFunctionalSkillLevel = {
      ...formData.functionalSkillLevel,
      [section]: {
        ...formData.functionalSkillLevel[section],
        [subsection]: {
          ...formData.functionalSkillLevel[section][subsection],
          [field]: value
        }
      }
    };
    updateFormData('functionalSkillLevel', updatedFunctionalSkillLevel);
  };

  // Functional level options
  const functionalLevels = [
    { value: 'I', label: 'Independent', icon: <IndependentIcon />, color: 'success' },
    { value: 'A', label: 'Assisted', icon: <AssistedIcon />, color: 'warning' },
    { value: 'D', label: 'Dependent', icon: <DependentIcon />, color: 'error' }
  ];

  const distanceOptions = ['Long', 'Short'];

  const frameTypes = [
    'Standard Manual',
    'Lightweight Manual', 
    'Ultralight Manual',
    'Heavy Duty Manual',
    'Power Wheelchair',
    'Tilt-in-Space',
    'Standing Frame',
    'Transport Chair'
  ];

  const wheelRimTypes = [
    'Standard Push Rims',
    'Coated Push Rims',
    'Projection Push Rims',
    'Ergonomic Push Rims',
    'One-Arm Drive',
    'Power Assist'
  ];

  const wheelTypes = [
    'Pneumatic (Air-filled)',
    'Solid/Foam-filled',
    'Mag Wheels',
    'Spoke Wheels',
    'Quick Release',
    'Anti-tip Wheels'
  ];

  const casterTypes = [
    'Pneumatic Casters',
    'Solid Casters',
    'Frog Leg Casters',
    'Fixed Casters',
    'Swivel Casters'
  ];

  // Render functional level selector
  const renderFunctionalLevelSelector = (value, onChange, label) => (
    <FormControl fullWidth sx={{minWidth:'170px'}} size="small">
      <InputLabel sx={{mr:1}}>{label}</InputLabel>
      <Select
      
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        label={label}
        disabled={isLoading}
        renderValue={(selected) => {
          const level = functionalLevels.find(l => l.value === selected);
          if (!level) return '';
          return (
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              {level.icon}
              <Typography sx={{ ml: 1 }}>{level.label}</Typography>
            </Box>
          );
        }}
      >
        {functionalLevels.map((level) => (
          <MenuItem key={level.value} value={level.value}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              {level.icon}
              <Typography sx={{ ml: 1 }}>{level.label} ({level.value})</Typography>
            </Box>
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom fontWeight={600} color="primary">
        IV. Functional Skill Level
      </Typography>

      {/* Coding System Reference */}
      <Alert 
        severity="info" 
        sx={{  borderRadius: 2 }}
        icon={<InfoIcon />}
      >
        <Typography variant="subtitle2" fontWeight={600} gutterBottom>
          Functional Level Codes:
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          {functionalLevels.map((level) => (
            <Chip
              key={level.value}
              icon={level.icon}
              label={`${level.value} = ${level.label}`}
              color={level.color}
              variant="outlined"
              size="small"
            />
          ))}
        </Box>
      </Alert>

      {/* Sitting Abilities */}
      <Card >
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center'}}>
            <SittingIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
            <Typography variant="h6" fontWeight={600}>
              Sitting Abilities
            </Typography>
          </Box>

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              {renderFunctionalLevelSelector(
                formData.functionalSkillLevel.sitting.floor,
                (value) => handleNestedInputChange('sitting', 'floor', value),
                'Floor Sitting'
              )}
            </Grid>

            <Grid item xs={12} md={6}>
              {renderFunctionalLevelSelector(
                formData.functionalSkillLevel.sitting.bench,
                (value) => handleNestedInputChange('sitting', 'bench', value),
                'Bench Sitting'
              )}
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Transfers */}
      <Card >
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center'}}>
            <MoveDownIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
            <Typography variant="h6" fontWeight={600}>
              Transfer Abilities
            </Typography>
          </Box>

          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              {renderFunctionalLevelSelector(
                formData.functionalSkillLevel.transfers.level,
                (value) => handleNestedInputChange('transfers', 'level', value),
                'Transfer Level'
              )}
            </Grid>

            <Grid item xs={12} md={8}>
              <TextField
                fullWidth
                label="Transfer Description"
                value={formData.functionalSkillLevel.transfers.description}
                onChange={(e) => handleNestedInputChange('transfers', 'description', e.target.value)}
                disabled={isLoading}
                placeholder="Describe transfer methods, assistance needed, equipment used..."
                multiline
                rows={2}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <MoveDownIcon color="action" />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Self Care Activities */}
      <Card >
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center'}}>
            <EatingIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
            <Typography variant="h6" fontWeight={600}>
              Self Care Activities
            </Typography>
          </Box>

          <Grid container spacing={3}>
            <Grid item xs={12} md={3}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <EatingIcon sx={{ mr: 1, fontSize: 20 }} />
                <Typography variant="subtitle2">Feeding</Typography>
              </Box>
              {renderFunctionalLevelSelector(
                formData.functionalSkillLevel.selfCare.feeding,
                (value) => handleNestedInputChange('selfCare', 'feeding', value),
                'Feeding Level'
              )}
            </Grid>

            <Grid item xs={12} md={3}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <DressingIcon sx={{ mr: 1, fontSize: 20 }} />
                <Typography variant="subtitle2">Dressing</Typography>
              </Box>
              {renderFunctionalLevelSelector(
                formData.functionalSkillLevel.selfCare.dressing,
                (value) => handleNestedInputChange('selfCare', 'dressing', value),
                'Dressing Level'
              )}
            </Grid>

            <Grid item xs={12} md={3}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <HygieneIcon sx={{ mr: 1, fontSize: 20 }} />
                <Typography variant="subtitle2">Hygiene</Typography>
              </Box>
              {renderFunctionalLevelSelector(
                formData.functionalSkillLevel.selfCare.hygiene,
                (value) => handleNestedInputChange('selfCare', 'hygiene', value),
                'Hygiene Level'
              )}
            </Grid>

            <Grid item xs={12} md={3}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <ToiletIcon sx={{ mr: 1, fontSize: 20 }} />
                <Typography variant="subtitle2">Toileting</Typography>
              </Box>
              {renderFunctionalLevelSelector(
                formData.functionalSkillLevel.selfCare.toileting,
                (value) => handleNestedInputChange('selfCare', 'toileting', value),
                'Toileting Level'
              )}
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Ambulatory Status */}
      <Card >
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <WalkIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
            <Typography variant="h6" fontWeight={600}>
              Ambulatory Status
            </Typography>
          </Box>

          <Grid container spacing={3}>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.functionalSkillLevel.ambulatory.status}
                    onChange={(e) => handleNestedInputChange('ambulatory', 'status', e.target.checked)}
                    disabled={isLoading}
                  />
                }
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Typography variant="subtitle1" fontWeight={400}>
                      Is the student ambulatory?
                    </Typography>
                    <Chip 
                      label={formData.functionalSkillLevel.ambulatory.status ? 'Yes' : 'No'} 
                      color={formData.functionalSkillLevel.ambulatory.status ? 'success' : 'default'}
                      size="small"
                      sx={{ ml: 2 }}
                    />
                  </Box>
                }
              />
            </Grid>

            {formData.functionalSkillLevel.ambulatory.status && (
              <>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                    Ambulatory Conditions (check all that apply):
                  </Typography>
                  <FormGroup row>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={formData.functionalSkillLevel.ambulatory.conditions.exercise}
                          onChange={(e) => handleDeepNestedInputChange('ambulatory', 'conditions', 'exercise', e.target.checked)}
                          disabled={isLoading}
                        />
                      }
                      label="Exercise"
                    />
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={formData.functionalSkillLevel.ambulatory.conditions.household}
                          onChange={(e) => handleDeepNestedInputChange('ambulatory', 'conditions', 'household', e.target.checked)}
                          disabled={isLoading}
                        />
                      }
                      label="Household"
                    />
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={formData.functionalSkillLevel.ambulatory.conditions.community}
                          onChange={(e) => handleDeepNestedInputChange('ambulatory', 'conditions', 'community', e.target.checked)}
                          disabled={isLoading}
                        />
                      }
                      label="Community"
                    />
                  </FormGroup>
                </Grid>

                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={formData.functionalSkillLevel.ambulatory.assistiveDevice.used}
                        onChange={(e) => handleDeepNestedInputChange('ambulatory', 'assistiveDevice', 'used', e.target.checked)}
                        disabled={isLoading}
                      />
                    }
                    label="Uses Assistive Device"
                  />
                </Grid>

                {formData.functionalSkillLevel.ambulatory.assistiveDevice.used && (
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Describe Assistive Device"
                      value={formData.functionalSkillLevel.ambulatory.assistiveDevice.description}
                      onChange={(e) => handleDeepNestedInputChange('ambulatory', 'assistiveDevice', 'description', e.target.value)}
                      disabled={isLoading}
                      placeholder="Describe the assistive device used for ambulation..."
                    />
                  </Grid>
                )}
              </>
            )}
          </Grid>
        </CardContent>
      </Card>

      {/* Wheelchair Control */}
      <Card >
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center'}}>
            <WheelchairIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
            <Typography variant="h6" fontWeight={600}>
              Wheelchair Control
            </Typography>
          </Box>

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle2" fontWeight={400} gutterBottom>
                Control Type:
              </Typography>
              <FormGroup>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={formData.functionalSkillLevel.wheelchairControl.dependent}
                      onChange={(e) => handleNestedInputChange('wheelchairControl', 'dependent', e.target.checked)}
                      disabled={isLoading}
                    />
                  }
                  label="Dependent"
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={formData.functionalSkillLevel.wheelchairControl.independent}
                      onChange={(e) => handleNestedInputChange('wheelchairControl', 'independent', e.target.checked)}
                      disabled={isLoading}
                    />
                  }
                  label="Independent"
                />
              </FormGroup>
            </Grid>

            <Grid item xs={12} md={6}>
              <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                Propulsion Method:
              </Typography>
              <FormGroup>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={formData.functionalSkillLevel.wheelchairControl.selfPropelManual}
                      onChange={(e) => handleNestedInputChange('wheelchairControl', 'selfPropelManual', e.target.checked)}
                      disabled={isLoading}
                    />
                  }
                  label="Self-propel Manual"
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={formData.functionalSkillLevel.wheelchairControl.selfPropelPower}
                      onChange={(e) => handleNestedInputChange('wheelchairControl', 'selfPropelPower', e.target.checked)}
                      disabled={isLoading}
                    />
                  }
                  label="Self-propel Power"
                />
              </FormGroup>
            </Grid>

            <Grid item xs={12}>
              <FormControl fullWidth size="small">
                <InputLabel>Distance Capabilities</InputLabel>
                <Select
                  value={formData.functionalSkillLevel.wheelchairControl.distances}
                  onChange={(e) => handleNestedInputChange('wheelchairControl', 'distances', e.target.value)}
                  label="Distance Capabilities"
                  disabled={isLoading}
                >
                  {distanceOptions.map((distance) => (
                    <MenuItem key={distance} value={distance.toLowerCase()}>
                      {distance}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Developmental Status */}
      <Card >
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <DevelopmentIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
            <Typography variant="h6" fontWeight={600}>
              Developmental Status
            </Typography>
          </Box>

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Gross Motor Ability"
                value={formData.functionalSkillLevel.developmentalStatus.grossMotor}
                onChange={(e) => handleNestedInputChange('developmentalStatus', 'grossMotor', e.target.value)}
                disabled={isLoading}
                placeholder="Describe gross motor skills, balance, coordination, strength..."
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <MotorIcon color="action" />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Fine Motor Ability"
                value={formData.functionalSkillLevel.developmentalStatus.fineMotor}
                onChange={(e) => handleNestedInputChange('developmentalStatus', 'fineMotor', e.target.value)}
                disabled={isLoading}
                placeholder="Describe fine motor skills, hand function, manipulation..."
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <MotorIcon color="action" />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Custom Modifications & Medical Necessity */}
      <Accordion>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <BuildIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
            <Typography variant="h6" fontWeight={600}>
              Equipment Specifications & Medical Necessity
            </Typography>
          </Box>
        </AccordionSummary>
        <AccordionDetails>
          <Typography variant="body2" color="text.secondary" >
            Document equipment needs and medical justification for each component.
          </Typography>

          <Grid container spacing={3}>
            {/* Frame Type */}
            <Grid item xs={12} md={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Type of Frame</InputLabel>
                <Select
                  value={formData.functionalSkillLevel.equipmentSpecs?.frameType || ''}
                  onChange={(e) => handleNestedInputChange('equipmentSpecs', 'frameType', e.target.value)}
                  label="Type of Frame"
                  disabled={isLoading}
                >
                  {frameTypes.map((type) => (
                    <MenuItem key={type} value={type}>
                      {type}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                size="small"
                label="Frame Medical Justification"
                value={formData.functionalSkillLevel.equipmentSpecs?.frameJustification || ''}
                onChange={(e) => handleNestedInputChange('equipmentSpecs', 'frameJustification', e.target.value)}
                disabled={isLoading}
                placeholder="Medical necessity for frame type..."
              />
            </Grid>

            {/* Wheel Rims */}
            <Grid item xs={12} md={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Type of Wheel Rims</InputLabel>
                <Select
                  value={formData.functionalSkillLevel.equipmentSpecs?.wheelRimType || ''}
                  onChange={(e) => handleNestedInputChange('equipmentSpecs', 'wheelRimType', e.target.value)}
                  label="Type of Wheel Rims"
                  disabled={isLoading}
                >
                  {wheelRimTypes.map((type) => (
                    <MenuItem key={type} value={type}>
                      {type}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                size="small"
                label="Wheel Rim Medical Justification"
                value={formData.functionalSkillLevel.equipmentSpecs?.wheelRimJustification || ''}
                onChange={(e) => handleNestedInputChange('equipmentSpecs', 'wheelRimJustification', e.target.value)}
                disabled={isLoading}
                placeholder="Medical necessity for wheel rim type..."
              />
            </Grid>

            {/* Wheels */}
            <Grid item xs={12} md={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Type of Wheels</InputLabel>
                <Select
                  value={formData.functionalSkillLevel.equipmentSpecs?.wheelType || ''}
                  onChange={(e) => handleNestedInputChange('equipmentSpecs', 'wheelType', e.target.value)}
                  label="Type of Wheels"
                  disabled={isLoading}
                >
                  {wheelTypes.map((type) => (
                    <MenuItem key={type} value={type}>
                      {type}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                size="small"
                label="Wheel Medical Justification"
                value={formData.functionalSkillLevel.equipmentSpecs?.wheelJustification || ''}
                onChange={(e) => handleNestedInputChange('equipmentSpecs', 'wheelJustification', e.target.value)}
                disabled={isLoading}
                placeholder="Medical necessity for wheel type..."
              />
            </Grid>

            {/* Casters */}
            <Grid item xs={12} md={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Type of Casters</InputLabel>
                <Select
                  value={formData.functionalSkillLevel.equipmentSpecs?.casterType || ''}
                  onChange={(e) => handleNestedInputChange('equipmentSpecs', 'casterType', e.target.value)}
                  label="Type of Casters"
                  disabled={isLoading}
                >
                  {casterTypes.map((type) => (
                    <MenuItem key={type} value={type}>
                      {type}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                size="small"
                label="Caster Medical Justification"
                value={formData.functionalSkillLevel.equipmentSpecs?.casterJustification || ''}
                onChange={(e) => handleNestedInputChange('equipmentSpecs', 'casterJustification', e.target.value)}
                disabled={isLoading}
                placeholder="Medical necessity for caster type..."
              />
            </Grid>

            {/* Safety Features */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                Safety Features & Medical Justification:
              </Typography>
            </Grid>

            <Grid item xs={12} md={4}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.functionalSkillLevel.equipmentSpecs?.antiTippers || false}
                    onChange={(e) => handleNestedInputChange('equipmentSpecs', 'antiTippers', e.target.checked)}
                    disabled={isLoading}
                  />
                }
                label="Anti-Tippers"
              />
              {formData.functionalSkillLevel.equipmentSpecs?.antiTippers && (
                <TextField
                  fullWidth
                  size="small"
                  label="Anti-Tipper Justification"
                  value={formData.functionalSkillLevel.equipmentSpecs?.antiTipperJustification || ''}
                  onChange={(e) => handleNestedInputChange('equipmentSpecs', 'antiTipperJustification', e.target.value)}
                  disabled={isLoading}
                  sx={{ mt: 1 }}
                />
              )}
            </Grid>

            <Grid item xs={12} md={4}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.functionalSkillLevel.equipmentSpecs?.transitOption || false}
                    onChange={(e) => handleNestedInputChange('equipmentSpecs', 'transitOption', e.target.checked)}
                    disabled={isLoading}
                  />
                }
                label="Transit Option"
              />
              {formData.functionalSkillLevel.equipmentSpecs?.transitOption && (
                <TextField
                  fullWidth
                  size="small"
                  label="Transit Option Justification"
                  value={formData.functionalSkillLevel.equipmentSpecs?.transitJustification || ''}
                  onChange={(e) => handleNestedInputChange('equipmentSpecs', 'transitJustification', e.target.value)}
                  disabled={isLoading}
                  sx={{ mt: 1 }}
                />
              )}
            </Grid>

            <Grid item xs={12} md={4}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.functionalSkillLevel.equipmentSpecs?.extensionHandles || false}
                    onChange={(e) => handleNestedInputChange('equipmentSpecs', 'extensionHandles', e.target.checked)}
                    disabled={isLoading}
                  />
                }
                label="Extension Handles"
              />
              {formData.functionalSkillLevel.equipmentSpecs?.extensionHandles && (
                <TextField
                  fullWidth
                  size="small"
                  label="Extension Handle Justification"
                  value={formData.functionalSkillLevel.equipmentSpecs?.extensionHandleJustification || ''}
                  onChange={(e) => handleNestedInputChange('equipmentSpecs', 'extensionHandleJustification', e.target.value)}
                  disabled={isLoading}
                  sx={{ mt: 1 }}
                />
              )}
            </Grid>

            {/* Other Equipment */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Other Equipment & Justification"
                value={formData.functionalSkillLevel.equipmentSpecs?.otherEquipment || ''}
                onChange={(e) => handleNestedInputChange('equipmentSpecs', 'otherEquipment', e.target.value)}
                disabled={isLoading}
                placeholder="Describe any other equipment needs and medical justification..."
              />
            </Grid>
          </Grid>
        </AccordionDetails>
      </Accordion>
    </Box>
  );
};

export default FunctionalSkillLevelSection;