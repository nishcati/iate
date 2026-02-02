// src/components/assessments/sections/RecommendationsSection.jsx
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
  Checkbox,
  Switch,
  Card,
  CardContent,
  Divider,
  Alert,
  Paper,
  InputAdornment,
  Chip,
  Button,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Tooltip,
  Avatar
} from '@mui/material';
import {
    Reviews as ReviewsIcon,
  AttachMoney as CostIcon,
  Build as CustomIcon,
  Assignment as SpecIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  CheckCircle as CheckIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  ExpandMore as ExpandMoreIcon,
  Accessible as WheelchairIcon,
  Settings as SettingsIcon,
  ColorLens as ColorIcon,
  Straighten as MeasureIcon,
  Security as SafetyIcon,
  ElectricBolt as PowerIcon,
  TouchApp as ControlIcon
} from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';

const RecommendationsSection = ({ formData, updateFormData, isLoading }) => {
  const theme = useTheme();
  const [totalEstimatedCost, setTotalEstimatedCost] = useState(0);

  const handleInputChange = (field, value) => {
    const updatedRecommendations = {
      ...formData.recommendations,
      [field]: value
    };
    updateFormData('recommendations', updatedRecommendations);
  };

  const handleNestedInputChange = (section, field, value) => {
    const updatedRecommendations = {
      ...formData.recommendations,
      [section]: {
        ...formData.recommendations[section],
        [field]: value
      }
    };
    updateFormData('recommendations', updatedRecommendations);
  };

  const handleDeepNestedInputChange = (section, subsection, field, value) => {
    const updatedRecommendations = {
      ...formData.recommendations,
      [section]: {
        ...formData.recommendations[section],
        [subsection]: {
          ...formData.recommendations[section][subsection],
          [field]: value
        }
      }
    };
    updateFormData('recommendations', updatedRecommendations);
  };

  // Calculate total estimated cost
  useEffect(() => {
    const baseCost = formData.recommendations.framesConsidered
      .reduce((total, frame) => total + (frame.approximateCost || 0), 0);
    setTotalEstimatedCost(baseCost);
  }, [formData.recommendations.framesConsidered]);

  // Frame consideration management
  const addFrameConsideration = () => {
    const newFrame = {
      basicFrame: '',
      approximateCost: null,
      notes: ''
    };
    const updatedFrames = [...formData.recommendations.framesConsidered, newFrame];
    handleInputChange('framesConsidered', updatedFrames);
  };

  const updateFrameConsideration = (index, field, value) => {
    const updatedFrames = formData.recommendations.framesConsidered.map((frame, i) => 
      i === index ? { ...frame, [field]: value } : frame
    );
    handleInputChange('framesConsidered', updatedFrames);
  };

  const removeFrameConsideration = (index) => {
    const updatedFrames = formData.recommendations.framesConsidered.filter((_, i) => i !== index);
    handleInputChange('framesConsidered', updatedFrames);
  };

  // Wheelchair specification options
  const frameStyles = [
    'Regular', 'Hemi', 'Kids', 'Adult', 'Tall', 'One Arm Drive', 
    'Tilt in Space', 'Folding', 'Rigid'
  ];

  const armRestOptions = [
    'Desk', 'Full-length', 'Fixed', 'Height adjustable', 'Tube', 'Omit'
  ];

  const footrestOptions = [
    '90°', '70°', '60°', 'Elevating', 'Smart Leg', 'Removable', 'Fixed', 'Omit'
  ];

  const footplateOptions = [
    'Standard', 'Angle adjustable', 'Fixed', 'Flip-up', 'Swing away'
  ];

  const wheelOptions = [
    'Pneumatic', 'Solid', '12"', '20"', '22"', '24"', '26"', 'Spoke', 'Mag'
  ];

  const casterOptions = [
    'Pneumatic', 'Solid', '3"', '5"', '6"', '8"', '10"', '12"'
  ];

  const brakeOptions = [
    'Push', 'Pull', 'High Mount', 'Low Mount', 'Extension'
  ];

  const tiltReclineOptions = [
    'Manual', 'Power', 'Omit'
  ];

  const batteryTypes = [
    'Sealed Lead Acid', 'Gel Cell', 'AGM', 'Lithium Ion'
  ];

  const joystickMounts = [
    'Right', 'Left', 'Center', 'Swing away', 'Fixed'
  ];

  const joystickHandles = [
    'Ball', 'T-Style', 'Straight Stick', 'Mini Ball', 'Specialty'
  ];

  const foamThickness = ['½"', '1"', '2"', '3"', '4"'];
  const foamTypes = ['Standard Foam', 'High Density', 'Memory Foam', 'Gel Insert'];
  const coverOptions = ['Vinyl', 'Fabric', 'Leather', 'Antimicrobial'];
  const hardwareOptions = ['Fixed', 'Adjustable', 'Quick Release'];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom fontWeight={600} color="primary">
        VII. Recommendations
      </Typography>

      {/* Frame Considerations */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <WheelchairIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
              <Typography variant="h6" fontWeight={600}>
                A. Frame Considerations
              </Typography>
            </Box>
            <Button
              startIcon={<AddIcon />}
              onClick={addFrameConsideration}
              variant="outlined"
              size="small"
              disabled={isLoading}
            >
              Add Frame
            </Button>
          </Box>

          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            List wheelchair frames considered due to their durability, safety, transportability, 
            and ability to accommodate physical growth.
          </Typography>

          {formData.recommendations.framesConsidered.length > 0 ? (
            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell><strong>Basic Frame</strong></TableCell>
                    <TableCell><strong>Approximate Cost</strong></TableCell>
                    <TableCell><strong>Notes</strong></TableCell>
                    <TableCell width={60}><strong>Actions</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {formData.recommendations.framesConsidered.map((frame, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        <TextField
                          fullWidth
                          size="small"
                          value={frame.basicFrame}
                          onChange={(e) => updateFrameConsideration(index, 'basicFrame', e.target.value)}
                          disabled={isLoading}
                          placeholder="Frame model/manufacturer"
                        />
                      </TableCell>
                      <TableCell>
                        <TextField
                          fullWidth
                          size="small"
                          type="number"
                          value={frame.approximateCost || ''}
                          onChange={(e) => updateFrameConsideration(index, 'approximateCost', parseFloat(e.target.value) || null)}
                          disabled={isLoading}
                          InputProps={{
                            startAdornment: <InputAdornment position="start">$</InputAdornment>,
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <TextField
                          fullWidth
                          size="small"
                          value={frame.notes || ''}
                          onChange={(e) => updateFrameConsideration(index, 'notes', e.target.value)}
                          disabled={isLoading}
                          placeholder="Notes about this frame option"
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton
                          onClick={() => removeFrameConsideration(index)}
                          disabled={isLoading}
                          size="small"
                          color="error"
                        >
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Alert severity="info">
              No frames added yet. Click "Add Frame" to include frame considerations.
            </Alert>
          )}

          {totalEstimatedCost > 0 && (
            <Alert severity="success" sx={{ mt: 2 }}>
              <Typography variant="subtitle2" fontWeight={600}>
                Total Estimated Cost: ${totalEstimatedCost.toLocaleString()}
              </Typography>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Recommended Wheelchair Specifications */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <SpecIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
            <Typography variant="h6" fontWeight={600}>
              B. Most Appropriate Wheelchair Specifications
            </Typography>
          </Box>

          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Circle or indicate the appropriate description/measurement of the wheelchair frame 
            and positioning adaptations needed by the student.
          </Typography>

          <Grid container spacing={3}>
            {/* Basic Frame Specifications */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                Frame Specifications
              </Typography>
            </Grid>

            <Grid item xs={12} md={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Style</InputLabel>
                <Select
                  value={formData.recommendations.recommendedFrame.style || ''}
                  onChange={(e) => handleNestedInputChange('recommendedFrame', 'style', e.target.value)}
                  label="Style"
                  disabled={isLoading}
                >
                  {frameStyles.map((style) => (
                    <MenuItem key={style} value={style}>{style}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Arm Rests</InputLabel>
                <Select
                  value={formData.recommendations.recommendedFrame.armRests || ''}
                  onChange={(e) => handleNestedInputChange('recommendedFrame', 'armRests', e.target.value)}
                  label="Arm Rests"
                  disabled={isLoading}
                >
                  {armRestOptions.map((option) => (
                    <MenuItem key={option} value={option}>{option}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Footrest Hangers</InputLabel>
                <Select
                  value={formData.recommendations.recommendedFrame.footrestHangers || ''}
                  onChange={(e) => handleNestedInputChange('recommendedFrame', 'footrestHangers', e.target.value)}
                  label="Footrest Hangers"
                  disabled={isLoading}
                >
                  {footrestOptions.map((option) => (
                    <MenuItem key={option} value={option}>{option}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Footplates</InputLabel>
                <Select
                  value={formData.recommendations.recommendedFrame.footplates || ''}
                  onChange={(e) => handleNestedInputChange('recommendedFrame', 'footplates', e.target.value)}
                  label="Footplates"
                  disabled={isLoading}
                >
                  {footplateOptions.map((option) => (
                    <MenuItem key={option} value={option}>{option}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Rear Wheels</InputLabel>
                <Select
                  value={formData.recommendations.recommendedFrame.rearWheels || ''}
                  onChange={(e) => handleNestedInputChange('recommendedFrame', 'rearWheels', e.target.value)}
                  label="Rear Wheels"
                  disabled={isLoading}
                >
                  {wheelOptions.map((option) => (
                    <MenuItem key={option} value={option}>{option}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Front Casters</InputLabel>
                <Select
                  value={formData.recommendations.recommendedFrame.frontCasters || ''}
                  onChange={(e) => handleNestedInputChange('recommendedFrame', 'frontCasters', e.target.value)}
                  label="Front Casters"
                  disabled={isLoading}
                >
                  {casterOptions.map((option) => (
                    <MenuItem key={option} value={option}>{option}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Measurements */}
            <Grid item xs={12}>
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                Dimensions
              </Typography>
            </Grid>

            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                size="small"
                label="Seat Width"
                value={formData.recommendations.recommendedFrame.seatWidth || ''}
                onChange={(e) => handleNestedInputChange('recommendedFrame', 'seatWidth', e.target.value)}
                disabled={isLoading}
                placeholder="e.g., 16 inches"
              />
            </Grid>

            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                size="small"
                label="Seat Depth"
                value={formData.recommendations.recommendedFrame.seatDepth || ''}
                onChange={(e) => handleNestedInputChange('recommendedFrame', 'seatDepth', e.target.value)}
                disabled={isLoading}
                placeholder="e.g., 14 inches"
              />
            </Grid>

            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                size="small"
                label="Back Height"
                value={formData.recommendations.recommendedFrame.backHeight || ''}
                onChange={(e) => handleNestedInputChange('recommendedFrame', 'backHeight', e.target.value)}
                disabled={isLoading}
                placeholder="e.g., 18 inches"
              />
            </Grid>

            <Grid item xs={12} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Brakes</InputLabel>
                <Select
                  value={formData.recommendations.recommendedFrame.brakes || ''}
                  onChange={(e) => handleNestedInputChange('recommendedFrame', 'brakes', e.target.value)}
                  label="Brakes"
                  disabled={isLoading}
                >
                  {brakeOptions.map((option) => (
                    <MenuItem key={option} value={option}>{option}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Special Features */}
            <Grid item xs={12}>
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                Special Features
              </Typography>
            </Grid>

            <Grid item xs={12} md={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Tilt in Space</InputLabel>
                <Select
                  value={formData.recommendations.recommendedFrame.tiltInSpace || ''}
                  onChange={(e) => handleNestedInputChange('recommendedFrame', 'tiltInSpace', e.target.value)}
                  label="Tilt in Space"
                  disabled={isLoading}
                >
                  {tiltReclineOptions.map((option) => (
                    <MenuItem key={option} value={option}>{option}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Recline</InputLabel>
                <Select
                  value={formData.recommendations.recommendedFrame.recline || ''}
                  onChange={(e) => handleNestedInputChange('recommendedFrame', 'recline', e.target.value)}
                  label="Recline"
                  disabled={isLoading}
                >
                  {tiltReclineOptions.map((option) => (
                    <MenuItem key={option} value={option}>{option}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={4}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={formData.recommendations.recommendedFrame.antiTippers || false}
                      onChange={(e) => handleNestedInputChange('recommendedFrame', 'antiTippers', e.target.checked)}
                      disabled={isLoading}
                    />
                  }
                  label="Anti-Tippers"
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={formData.recommendations.recommendedFrame.transitOption || false}
                      onChange={(e) => handleNestedInputChange('recommendedFrame', 'transitOption', e.target.checked)}
                      disabled={isLoading}
                    />
                  }
                  label="Transit Option"
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={formData.recommendations.recommendedFrame.extensionHandles || false}
                      onChange={(e) => handleNestedInputChange('recommendedFrame', 'extensionHandles', e.target.checked)}
                      disabled={isLoading}
                    />
                  }
                  label="Extension Handles"
                />
              </Box>
            </Grid>

            {/* Power Options */}
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.recommendations.recommendedFrame.powerChair || false}
                    onChange={(e) => handleNestedInputChange('recommendedFrame', 'powerChair', e.target.checked)}
                    disabled={isLoading}
                  />
                }
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <PowerIcon sx={{ mr: 1 }} />
                    <Typography variant="subtitle1" fontWeight={600}>
                      Power Chair
                    </Typography>
                  </Box>
                }
              />
            </Grid>

            {formData.recommendations.recommendedFrame.powerChair && (
              <>
                <Grid item xs={12} md={3}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Battery Type</InputLabel>
                    <Select
                      value={formData.recommendations.recommendedFrame.batteryType || ''}
                      onChange={(e) => handleNestedInputChange('recommendedFrame', 'batteryType', e.target.value)}
                      label="Battery Type"
                      disabled={isLoading}
                    >
                      {batteryTypes.map((type) => (
                        <MenuItem key={type} value={type}>{type}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} md={3}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Joystick Mount</InputLabel>
                    <Select
                      value={formData.recommendations.recommendedFrame.joystickMount || ''}
                      onChange={(e) => handleNestedInputChange('recommendedFrame', 'joystickMount', e.target.value)}
                      label="Joystick Mount"
                      disabled={isLoading}
                    >
                      {joystickMounts.map((mount) => (
                        <MenuItem key={mount} value={mount}>{mount}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} md={3}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Joystick Handle</InputLabel>
                    <Select
                      value={formData.recommendations.recommendedFrame.joystickHandle || ''}
                      onChange={(e) => handleNestedInputChange('recommendedFrame', 'joystickHandle', e.target.value)}
                      label="Joystick Handle"
                      disabled={isLoading}
                    >
                      {joystickHandles.map((handle) => (
                        <MenuItem key={handle} value={handle}>{handle}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} md={3}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Programmable By"
                    value={formData.recommendations.recommendedFrame.programmableBy || ''}
                    onChange={(e) => handleNestedInputChange('recommendedFrame', 'programmableBy', e.target.value)}
                    disabled={isLoading}
                    placeholder="User, Dealer, Both"
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Computer/AAC Mount"
                    value={formData.recommendations.recommendedFrame.computerAACMount || ''}
                    onChange={(e) => handleNestedInputChange('recommendedFrame', 'computerAACMount', e.target.value)}
                    disabled={isLoading}
                    placeholder="Describe computer or communication device mounting"
                  />
                </Grid>
              </>
            )}
          </Grid>
        </CardContent>
      </Card>

      {/* Custom Modifications */}
      <Accordion>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <CustomIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
            <Typography variant="h6" fontWeight={600}>
              C. Custom Modifications
            </Typography>
          </Box>
        </AccordionSummary>
        <AccordionDetails>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Document all custom seating modifications with medical justification for each component.
          </Typography>

          <Grid container spacing={3}>
            {/* Solid Seat */}
            <Grid item xs={12}>
              <Card variant="outlined">
                <CardContent sx={{ p: 2 }}>
                  <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                    Solid Seat
                  </Typography>
                  
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={3}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={formData.recommendations.customModifications?.solidSeat?.removable || false}
                            onChange={(e) => handleDeepNestedInputChange('customModifications', 'solidSeat', 'removable', e.target.checked)}
                            disabled={isLoading}
                          />
                        }
                        label="Removable"
                      />
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={formData.recommendations.customModifications?.solidSeat?.fixed || false}
                            onChange={(e) => handleDeepNestedInputChange('customModifications', 'solidSeat', 'fixed', e.target.checked)}
                            disabled={isLoading}
                          />
                        }
                        label="Fixed"
                      />
                    </Grid>

                    <Grid item xs={12} md={3}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Split Length"
                        value={formData.recommendations.customModifications?.solidSeat?.splitLength || ''}
                        onChange={(e) => handleDeepNestedInputChange('customModifications', 'solidSeat', 'splitLength', e.target.value)}
                        disabled={isLoading}
                        placeholder="Right/Left"
                      />
                    </Grid>

                    <Grid item xs={12} md={3}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Hardware</InputLabel>
                        <Select
                          value={formData.recommendations.customModifications?.solidSeat?.hardware || ''}
                          onChange={(e) => handleDeepNestedInputChange('customModifications', 'solidSeat', 'hardware', e.target.value)}
                          label="Hardware"
                          disabled={isLoading}
                        >
                          {hardwareOptions.map((option) => (
                            <MenuItem key={option} value={option}>{option}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>

                    <Grid item xs={12} md={3}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Foam Thickness</InputLabel>
                        <Select
                          value={formData.recommendations.customModifications?.solidSeat?.thickness || ''}
                          onChange={(e) => handleDeepNestedInputChange('customModifications', 'solidSeat', 'thickness', e.target.value)}
                          label="Foam Thickness"
                          disabled={isLoading}
                        >
                          {foamThickness.map((thickness) => (
                            <MenuItem key={thickness} value={thickness}>{thickness}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>

                    <Grid item xs={12} md={6}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Foam Type</InputLabel>
                        <Select
                          value={formData.recommendations.customModifications?.solidSeat?.foamType || ''}
                          onChange={(e) => handleDeepNestedInputChange('customModifications', 'solidSeat', 'foamType', e.target.value)}
                          label="Foam Type"
                          disabled={isLoading}
                        >
                          {foamTypes.map((type) => (
                            <MenuItem key={type} value={type}>{type}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>

                    <Grid item xs={12} md={6}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Cover</InputLabel>
                        <Select
                          value={formData.recommendations.customModifications?.solidSeat?.cover || ''}
                          onChange={(e) => handleDeepNestedInputChange('customModifications', 'solidSeat', 'cover', e.target.value)}
                          label="Cover"
                          disabled={isLoading}
                        >
                          {coverOptions.map((cover) => (
                            <MenuItem key={cover} value={cover}>{cover}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>

                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        multiline
                        rows={2}
                        size="small"
                        label="Medical Justification"
                        value={formData.recommendations.customModifications?.solidSeat?.justification || ''}
                        onChange={(e) => handleDeepNestedInputChange('customModifications', 'solidSeat', 'justification', e.target.value)}
                        disabled={isLoading}
                        placeholder="Provide medical necessity justification for solid seat modification..."
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>

            {/* Solid Back */}
            <Grid item xs={12}>
              <Card variant="outlined">
                <CardContent sx={{ p: 2 }}>
                  <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                    Solid Back
                  </Typography>
                  
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={3}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={formData.recommendations.customModifications?.solidBack?.removable || false}
                            onChange={(e) => handleDeepNestedInputChange('customModifications', 'solidBack', 'removable', e.target.checked)}
                            disabled={isLoading}
                          />
                        }
                        label="Removable"
                      />
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={formData.recommendations.customModifications?.solidBack?.fixed || false}
                            onChange={(e) => handleDeepNestedInputChange('customModifications', 'solidBack', 'fixed', e.target.checked)}
                            disabled={isLoading}
                          />
                        }
                        label="Fixed"
                      />
                    </Grid>

                    <Grid item xs={12} md={3}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Style"
                        value={formData.recommendations.customModifications?.solidBack?.style || ''}
                        onChange={(e) => handleDeepNestedInputChange('customModifications', 'solidBack', 'style', e.target.value)}
                        disabled={isLoading}
                        placeholder="I Back, T Back"
                      />
                    </Grid>

                    <Grid item xs={12} md={3}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Hardware</InputLabel>
                        <Select
                          value={formData.recommendations.customModifications?.solidBack?.hardware || ''}
                          onChange={(e) => handleDeepNestedInputChange('customModifications', 'solidBack', 'hardware', e.target.value)}
                          label="Hardware"
                          disabled={isLoading}
                        >
                          {hardwareOptions.map((option) => (
                            <MenuItem key={option} value={option}>{option}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>

                    <Grid item xs={12} md={3}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Foam Thickness</InputLabel>
                        <Select
                          value={formData.recommendations.customModifications?.solidBack?.thickness || ''}
                          onChange={(e) => handleDeepNestedInputChange('customModifications', 'solidBack', 'thickness', e.target.value)}
                          label="Foam Thickness"
                          disabled={isLoading}
                        >
                          {foamThickness.map((thickness) => (
                            <MenuItem key={thickness} value={thickness}>{thickness}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>

                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        multiline
                        rows={2}
                        size="small"
                        label="Medical Justification"
                        value={formData.recommendations.customModifications?.solidBack?.justification || ''}
                        onChange={(e) => handleDeepNestedInputChange('customModifications', 'solidBack', 'justification', e.target.value)}
                        disabled={isLoading}
                        placeholder="Provide medical necessity justification for solid back modification..."
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>

            {/* Additional Modifications Summary */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Additional Custom Modifications"
                value={formData.recommendations.additionalModifications || ''}
                onChange={(e) => handleInputChange('additionalModifications', e.target.value)}
                disabled={isLoading}
                placeholder="Document any additional custom modifications needed, including positioning belts, lateral supports, headrests, specialized cushions, etc. Include medical justification for each modification."
              />
            </Grid>
          </Grid>
        </AccordionDetails>
      </Accordion>

      {/* Final Summary */}
      <Card sx={{ mt: 3, bgcolor: 'primary.50', border: `2px solid ${theme.palette.primary.main}` }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <ReviewsIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
            <Typography variant="h6" fontWeight={600} color="primary.main">
              Recommendation Summary
            </Typography>
          </Box>
          
          <Alert severity="warning" sx={{ mb: 2 }}>
            <Typography variant="subtitle2" fontWeight={600} gutterBottom>
              Important Notes:
            </Typography>
            <Typography variant="body2">
              • Be sure to complete each specification line<br/>
              • All custom modifications must include medical necessity justification<br/>
              • Review all measurements and specifications before finalizing<br/>
              • Ensure compatibility between selected components
            </Typography>
          </Alert>

          {formData.recommendations.framesConsidered.length > 0 && (
            <Typography variant="body1" gutterBottom>
              <strong>Frames Considered:</strong> {formData.recommendations.framesConsidered.length} options evaluated
            </Typography>
          )}
          
          {formData.recommendations.recommendedFrame.style && (
            <Typography variant="body1" gutterBottom>
              <strong>Recommended Style:</strong> {formData.recommendations.recommendedFrame.style}
            </Typography>
          )}
          
          {totalEstimatedCost > 0 && (
            <Typography variant="body1" gutterBottom>
              <strong>Estimated Total Cost:</strong> ${totalEstimatedCost.toLocaleString()}
            </Typography>
          )}

          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            This recommendation is based on comprehensive assessment of the patient's medical, functional, 
            and environmental needs. All specifications include appropriate medical justification for funding approval.
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
};

export default RecommendationsSection;