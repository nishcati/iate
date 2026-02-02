// src/components/assessments/sections/MusculoskeletalStatusSection.jsx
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
  Accordion,
  AccordionSummary,
  AccordionDetails,
  InputAdornment
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useTheme } from '@mui/material/styles';

const MusculoskeletalStatusSection = ({ formData, updateFormData, isLoading }) => {
  const theme = useTheme();
  
  // Handler for direct section-level fields
  const handleSectionChange = (section, field, value) => {
    const updatedData = {
      ...formData.musculoskeletalStatus,
      [section]: {
        ...formData.musculoskeletalStatus[section],
        [field]: value
      }
    };
    updateFormData('musculoskeletalStatus', updatedData);
  };

  const handleNestedChange = (section, subsection, field, value) => {
    const updatedData = {
      ...formData.musculoskeletalStatus,
      [section]: {
        ...formData.musculoskeletalStatus[section],
        [subsection]: {
          ...formData.musculoskeletalStatus[section][subsection],
          [field]: value
        }
      }
    };
    updateFormData('musculoskeletalStatus', updatedData);
  };

  const handleDeepNestedChange = (section, subsection, subfield, field, value) => {
    const updatedData = {
      ...formData.musculoskeletalStatus,
      [section]: {
        ...formData.musculoskeletalStatus[section],
        [subsection]: {
          ...formData.musculoskeletalStatus[section][subsection],
          [subfield]: {
            ...formData.musculoskeletalStatus[section][subsection][subfield],
            [field]: value
          }
        }
      }
    };
    updateFormData('musculoskeletalStatus', updatedData);
  };

  const renderCustomModificationFields = (section, modifications) => (
    <Box>
      <Typography variant="h6" gutterBottom color="primary">
        Custom Modifications & Medical Necessity
      </Typography>
      {Object.entries(modifications).map(([modKey, modData]) => (
        <Card key={modKey} sx={{  bgcolor: 'background.default' }}>
          <CardContent sx={{ p: 2 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={modData.needed}
                  onChange={(e) => handleDeepNestedChange(section, 'customModifications', modKey, 'needed', e.target.checked)}
                  disabled={isLoading}
                />
              }
              label={
                <Typography variant="subtitle2" fontWeight={600}>
                  {modKey.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                </Typography>
              }
            />
            {modData.needed && (
              <TextField
                fullWidth
                multiline
                rows={2}
                size="small"
                label="Medical Justification"
                value={modData.justification}
                onChange={(e) => handleDeepNestedChange(section, 'customModifications', modKey, 'justification', e.target.value)}
                disabled={isLoading}
                
                placeholder="Provide medical necessity justification..."
              />
            )}
          </CardContent>
        </Card>
      ))}
    </Box>
  );

  // Range of motion options
  const rangeOfMotionOptions = [
    'Normal',
    'Limited',
    'Contracture',
    'Hypermobile',
    'Fixed',
    'Unable to assess'
  ];

  // Muscle tone options
  const muscleTonesOptions = [
    'Normal',
    'Hypotonic',
    'Hypertonic',
    'Spastic',
    'Rigid',
    'Fluctuating',
    'Unable to assess'
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom fontWeight={600} color="primary">
        III. Musculoskeletal Status
      </Typography>
      
      {/* A. Pelvis/Hip Section */}
      <Accordion defaultExpanded>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="h6" fontWeight={600}>
            A. Pelvis/Hip Assessment
          </Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Grid container spacing={1}>
            {/* Pelvic Tilt */}
            <Grid item xs={12} md={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Pelvic Tilt</InputLabel>
                <Select
                  value={formData.musculoskeletalStatus.pelvisHip.pelvicTilt.type}
                  onChange={(e) => handleNestedChange('pelvisHip', 'pelvicTilt', 'type', e.target.value)}
                  label="Pelvic Tilt"
                  disabled={isLoading}
                >
                  <MenuItem value="neutral">Neutral Tilt</MenuItem>
                  <MenuItem value="anterior">Anterior Pelvic Tilt</MenuItem>
                  <MenuItem value="posterior">Posterior Pelvic Tilt</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                size="small"
                label="Pelvic Tilt Description"
                value={formData.musculoskeletalStatus.pelvisHip.pelvicTilt.description}
                onChange={(e) => handleNestedChange('pelvisHip', 'pelvicTilt', 'description', e.target.value)}
                disabled={isLoading}
                placeholder="Describe pelvic positioning..."
              />
            </Grid>

            {/* Pelvic Obliquity */}
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.musculoskeletalStatus.pelvisHip.pelvicObliquity.present}
                    onChange={(e) => handleNestedChange('pelvisHip', 'pelvicObliquity', 'present', e.target.checked)}
                    disabled={isLoading}
                  />
                }
                label={<Typography fontWeight={600}>Pelvic Obliquity Present</Typography>}
              />
            </Grid>

            {formData.musculoskeletalStatus.pelvisHip.pelvicObliquity.present && (
              <>
                <Grid item xs={6}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Higher Side</InputLabel>
                    <Select
                      value={formData.musculoskeletalStatus.pelvisHip.pelvicObliquity.higherSide}
                      onChange={(e) => handleNestedChange('pelvisHip', 'pelvicObliquity', 'higherSide', e.target.value)}
                      label="Higher Side"
                      disabled={isLoading}
                    >
                      <MenuItem value="left">Left</MenuItem>
                      <MenuItem value="right">Right</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={6}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Forward Side</InputLabel>
                    <Select
                      value={formData.musculoskeletalStatus.pelvisHip.pelvicObliquity.forwardSide}
                      onChange={(e) => handleNestedChange('pelvisHip', 'pelvicObliquity', 'forwardSide', e.target.value)}
                      label="Forward Side"
                      disabled={isLoading}
                    >
                      <MenuItem value="left">Left</MenuItem>
                      <MenuItem value="right">Right</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </>
            )}

            {/* Thigh Length Measurements */}
            <Grid item xs={6}>
              <TextField
                fullWidth
                size="small"
                type="number"
                label="Thigh Length - Left"
                value={formData.musculoskeletalStatus.pelvisHip.thighLength.left || ''}
                onChange={(e) => handleNestedChange('pelvisHip', 'thighLength', 'left', parseFloat(e.target.value) || null)}
                disabled={isLoading}
                InputProps={{
                  endAdornment: <InputAdornment position="end">inches</InputAdornment>,
                }}
                helperText="From behind hips to popliteal fossa"
              />
            </Grid>

            <Grid item xs={6}>
              <TextField
                fullWidth
                size="small"
                type="number"
                label="Thigh Length - Right"
                value={formData.musculoskeletalStatus.pelvisHip.thighLength.right || ''}
                onChange={(e) => handleNestedChange('pelvisHip', 'thighLength', 'right', parseFloat(e.target.value) || null)}
                disabled={isLoading}
                InputProps={{
                  endAdornment: <InputAdornment position="end">inches</InputAdornment>,
                }}
                helperText="From behind hips to popliteal fossa"
              />
            </Grid>

            {/* Windswept Lower Extremities */}
            <Grid item xs={12} md={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Windswept Lower Extremities</InputLabel>
                <Select
                  value={formData.musculoskeletalStatus.pelvisHip.windsweptLowerExtremities.direction}
                  onChange={(e) => handleNestedChange('pelvisHip', 'windsweptLowerExtremities', 'direction', e.target.value)}
                  label="Windswept Lower Extremities"
                  disabled={isLoading}
                >
                  <MenuItem value="none">None</MenuItem>
                  <MenuItem value="left">Toward Left</MenuItem>
                  <MenuItem value="right">Toward Right</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            {/* Hip Dislocation */}
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.musculoskeletalStatus.pelvisHip.hipDislocation.present}
                    onChange={(e) => handleNestedChange('pelvisHip', 'hipDislocation', 'present', e.target.checked)}
                    disabled={isLoading}
                  />
                }
                label={<Typography fontWeight={600}>Hip Dislocation Present</Typography>}
              />
            </Grid>

            {formData.musculoskeletalStatus.pelvisHip.hipDislocation.present && (
              <Grid item xs={12} md={6}>
                <FormControl fullWidth size="small">
                  <InputLabel>Affected Side</InputLabel>
                  <Select
                    value={formData.musculoskeletalStatus.pelvisHip.hipDislocation.side}
                    onChange={(e) => handleNestedChange('pelvisHip', 'hipDislocation', 'side', e.target.value)}
                    label="Affected Side"
                    disabled={isLoading}
                  >
                    <MenuItem value="left">Left</MenuItem>
                    <MenuItem value="right">Right</MenuItem>
                    <MenuItem value="bilateral">Bilateral</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            )}
          </Grid>

          {/* Custom Modifications for Pelvis/Hip */}
          {renderCustomModificationFields('pelvisHip', formData.musculoskeletalStatus.pelvisHip.customModifications)}
        </AccordionDetails>
      </Accordion>

      {/* B. Skin Section */}
      <Accordion>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="h6" fontWeight={600}>
            B. Skin Assessment
          </Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Grid container spacing={1}>
            {/* Sensory Impairment */}
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.musculoskeletalStatus.skin.sensoryImpairment.present}
                    onChange={(e) => handleNestedChange('skin', 'sensoryImpairment', 'present', e.target.checked)}
                    disabled={isLoading}
                  />
                }
                label={<Typography fontWeight={600}>Sensory Impairment in Lower Extremities</Typography>}
              />
            </Grid>

            {formData.musculoskeletalStatus.skin.sensoryImpairment.present && (
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  size="small"
                  label="Location of Sensory Impairment"
                  value={formData.musculoskeletalStatus.skin.sensoryImpairment.location}
                  onChange={(e) => handleNestedChange('skin', 'sensoryImpairment', 'location', e.target.value)}
                  disabled={isLoading}
                  placeholder="Describe location and extent..."
                />
              </Grid>
            )}

            {/* Skin Breakdown History */}
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.musculoskeletalStatus.skin.skinBreakdown.history}
                    onChange={(e) => handleNestedChange('skin', 'skinBreakdown', 'history', e.target.checked)}
                    disabled={isLoading}
                  />
                }
                label={<Typography fontWeight={600}>History of Skin Breakdown</Typography>}
              />
            </Grid>

            {formData.musculoskeletalStatus.skin.skinBreakdown.history && (
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  size="small"
                  label="Location of Skin Breakdown"
                  value={formData.musculoskeletalStatus.skin.skinBreakdown.location}
                  onChange={(e) => handleNestedChange('skin', 'skinBreakdown', 'location', e.target.value)}
                  disabled={isLoading}
                  placeholder="Describe location and extent..."
                />
              </Grid>
            )}

            {/* Current Pressure Relief - FIXED */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                size="small"
                label="Current Pressure Relief Method"
                value={formData.musculoskeletalStatus.skin.currentPressureRelief || ''}
                onChange={(e) => handleSectionChange('skin', 'currentPressureRelief', e.target.value)}
                disabled={isLoading}
                placeholder="Describe current pressure relief methods..."
              />
            </Grid>
          </Grid>

          {/* Custom Modifications for Skin */}
          {renderCustomModificationFields('skin', formData.musculoskeletalStatus.skin.customModifications)}
        </AccordionDetails>
      </Accordion>

      {/* C. Trunk/Head Section */}
      <Accordion>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="h6" fontWeight={600}>
            C. Trunk/Head Assessment
          </Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Grid container spacing={1}>
            {/* Spinal Deformities */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                Spinal Deformities
              </Typography>
            </Grid>

            {/* Kyphosis */}
            <Grid item xs={12} md={4}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.musculoskeletalStatus.trunkHead.spinalDeformities.kyphosis.present}
                    onChange={(e) => handleDeepNestedChange('trunkHead', 'spinalDeformities', 'kyphosis', 'present', e.target.checked)}
                    disabled={isLoading}
                  />
                }
                label="Kyphosis Present"
              />
              {formData.musculoskeletalStatus.trunkHead.spinalDeformities.kyphosis.present && (
                <Box sx={{ ml: 3 }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={formData.musculoskeletalStatus.trunkHead.spinalDeformities.kyphosis.fixed}
                        onChange={(e) => handleDeepNestedChange('trunkHead', 'spinalDeformities', 'kyphosis', 'fixed', e.target.checked)}
                        disabled={isLoading}
                      />
                    }
                    label="Fixed"
                  />
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={formData.musculoskeletalStatus.trunkHead.spinalDeformities.kyphosis.correctable}
                        onChange={(e) => handleDeepNestedChange('trunkHead', 'spinalDeformities', 'kyphosis', 'correctable', e.target.checked)}
                        disabled={isLoading}
                      />
                    }
                    label="Correctable"
                  />
                </Box>
              )}
            </Grid>

            {/* Similar structure for Lordosis and Scoliosis */}
            <Grid item xs={12} md={4}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.musculoskeletalStatus.trunkHead.spinalDeformities.lordosis.present}
                    onChange={(e) => handleDeepNestedChange('trunkHead', 'spinalDeformities', 'lordosis', 'present', e.target.checked)}
                    disabled={isLoading}
                  />
                }
                label="Lordosis Present"
              />
              {formData.musculoskeletalStatus.trunkHead.spinalDeformities.lordosis.present && (
                <Box sx={{ ml: 3 }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={formData.musculoskeletalStatus.trunkHead.spinalDeformities.lordosis.fixed}
                        onChange={(e) => handleDeepNestedChange('trunkHead', 'spinalDeformities', 'lordosis', 'fixed', e.target.checked)}
                        disabled={isLoading}
                      />
                    }
                    label="Fixed"
                  />
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={formData.musculoskeletalStatus.trunkHead.spinalDeformities.lordosis.correctable}
                        onChange={(e) => handleDeepNestedChange('trunkHead', 'spinalDeformities', 'lordosis', 'correctable', e.target.checked)}
                        disabled={isLoading}
                      />
                    }
                    label="Correctable"
                  />
                </Box>
              )}
            </Grid>

            <Grid item xs={12} md={4}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.musculoskeletalStatus.trunkHead.spinalDeformities.scoliosis.present}
                    onChange={(e) => handleDeepNestedChange('trunkHead', 'spinalDeformities', 'scoliosis', 'present', e.target.checked)}
                    disabled={isLoading}
                  />
                }
                label="Scoliosis Present"
              />
              {formData.musculoskeletalStatus.trunkHead.spinalDeformities.scoliosis.present && (
                <Box sx={{ ml: 3 }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={formData.musculoskeletalStatus.trunkHead.spinalDeformities.scoliosis.fixed}
                        onChange={(e) => handleDeepNestedChange('trunkHead', 'spinalDeformities', 'scoliosis', 'fixed', e.target.checked)}
                        disabled={isLoading}
                      />
                    }
                    label="Fixed"
                  />
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={formData.musculoskeletalStatus.trunkHead.spinalDeformities.scoliosis.correctable}
                        onChange={(e) => handleDeepNestedChange('trunkHead', 'spinalDeformities', 'scoliosis', 'correctable', e.target.checked)}
                        disabled={isLoading}
                      />
                    }
                    label="Correctable"
                  />
                  <TextField
                    fullWidth
                    size="small"
                    label="C-Curve Location"
                    value={formData.musculoskeletalStatus.trunkHead.spinalDeformities.scoliosis.cCurveLocation}
                    onChange={(e) => handleDeepNestedChange('trunkHead', 'spinalDeformities', 'scoliosis', 'cCurveLocation', e.target.value)}
                    disabled={isLoading}
                    
                  />
                  <TextField
                    fullWidth
                    size="small"
                    label="S-Curve Location"
                    value={formData.musculoskeletalStatus.trunkHead.spinalDeformities.scoliosis.sCurveLocation}
                    onChange={(e) => handleDeepNestedChange('trunkHead', 'spinalDeformities', 'scoliosis', 'sCurveLocation', e.target.value)}
                    disabled={isLoading}
                    
                  />
                </Box>
              )}
            </Grid>

            {/* Posture Description - FIXED */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                size="small"
                multiline
                rows={2}
                label="Posture/Tone in Sitting"
                value={formData.musculoskeletalStatus.trunkHead.postureInSitting || ''}
                onChange={(e) => handleSectionChange('trunkHead', 'postureInSitting', e.target.value)}
                disabled={isLoading}
                placeholder="Describe posture and tone when sitting..."
              />
            </Grid>

            {/* Posture When Tired */}
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.musculoskeletalStatus.trunkHead.postureWhenTired.changes}
                    onChange={(e) => handleNestedChange('trunkHead', 'postureWhenTired', 'changes', e.target.checked)}
                    disabled={isLoading}
                  />
                }
                label={<Typography fontWeight={600}>Does posture change when tired?</Typography>}
              />
            </Grid>

            {formData.musculoskeletalStatus.trunkHead.postureWhenTired.changes && (
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  size="small"
                  multiline
                  rows={2}
                  label="Description of Changes When Tired"
                  value={formData.musculoskeletalStatus.trunkHead.postureWhenTired.description}
                  onChange={(e) => handleNestedChange('trunkHead', 'postureWhenTired', 'description', e.target.value)}
                  disabled={isLoading}
                  placeholder="Describe how posture changes when tired..."
                />
              </Grid>
            )}

            {/* Head Control */}
            <Grid item xs={12} md={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Head Erect Percentage</InputLabel>
                <Select
                  value={formData.musculoskeletalStatus.trunkHead.headControl.erectPercentage}
                  onChange={(e) => handleNestedChange('trunkHead', 'headControl', 'erectPercentage', e.target.value)}
                  label="Head Erect Percentage"
                  disabled={isLoading}
                >
                  <MenuItem value="80-100">80-100% of the time</MenuItem>
                  <MenuItem value="50-79">50-79% of the time</MenuItem>
                  <MenuItem value="0-49">0-49% of the time</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth size="small">
                <InputLabel>When Head Not Erect</InputLabel>
                <Select
                  value={formData.musculoskeletalStatus.trunkHead.headControl.nonErectPosition}
                  onChange={(e) => handleNestedChange('trunkHead', 'headControl', 'nonErectPosition', e.target.value)}
                  label="When Head Not Erect"
                  disabled={isLoading}
                >
                  <MenuItem value="left">Tilted to the left</MenuItem>
                  <MenuItem value="right">Tilted to the right</MenuItem>
                  <MenuItem value="forward">Dropped forward</MenuItem>
                  <MenuItem value="hyperextended">Hyperextended at the neck</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          {/* Custom Modifications for Trunk/Head */}
          {renderCustomModificationFields('trunkHead', formData.musculoskeletalStatus.trunkHead.customModifications)}
        </AccordionDetails>
      </Accordion>

      {/* D. Lower Extremities Section */}
      <Accordion>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="h6" fontWeight={600}>
            D. Lower Extremities Assessment
          </Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Grid container spacing={1}>
            {/* Muscle Tone */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                Muscle Tone
              </Typography>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Left Lower Extremity Tone</InputLabel>
                <Select
                  value={formData.musculoskeletalStatus.lowerExtremities?.tone?.left || ''}
                  onChange={(e) => handleNestedChange('lowerExtremities', 'tone', 'left', e.target.value)}
                  label="Left Lower Extremity Tone"
                  disabled={isLoading}
                >
                  {muscleTonesOptions.map((tone) => (
                    <MenuItem key={tone} value={tone}>{tone}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Right Lower Extremity Tone</InputLabel>
                <Select
                  value={formData.musculoskeletalStatus.lowerExtremities?.tone?.right || ''}
                  onChange={(e) => handleNestedChange('lowerExtremities', 'tone', 'right', e.target.value)}
                  label="Right Lower Extremity Tone"
                  disabled={isLoading}
                >
                  {muscleTonesOptions.map((tone) => (
                    <MenuItem key={tone} value={tone}>{tone}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Range of Motion */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom sx={{ mt: 2 }}>
                Range of Motion
              </Typography>
            </Grid>

            {/* Hip ROM */}
            <Grid item xs={12} md={6}>
              <Typography variant="body2" fontWeight={500} gutterBottom>Hip Range of Motion</Typography>
              <Grid container spacing={1}>
                <Grid item xs={6}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Left Hip</InputLabel>
                    <Select
                      value={formData.musculoskeletalStatus.lowerExtremities?.rangeOfMotion?.hip?.left || ''}
                      onChange={(e) => handleDeepNestedChange('lowerExtremities', 'rangeOfMotion', 'hip', 'left', e.target.value)}
                      label="Left Hip"
                      disabled={isLoading}
                    >
                      {rangeOfMotionOptions.map((option) => (
                        <MenuItem key={option} value={option}>{option}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={6}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Right Hip</InputLabel>
                    <Select
                      value={formData.musculoskeletalStatus.lowerExtremities?.rangeOfMotion?.hip?.right || ''}
                      onChange={(e) => handleDeepNestedChange('lowerExtremities', 'rangeOfMotion', 'hip', 'right', e.target.value)}
                      label="Right Hip"
                      disabled={isLoading}
                    >
                      {rangeOfMotionOptions.map((option) => (
                        <MenuItem key={option} value={option}>{option}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </Grid>

            {/* Knee ROM */}
            <Grid item xs={12} md={6}>
              <Typography variant="body2" fontWeight={500} gutterBottom>Knee Range of Motion</Typography>
              <Grid container spacing={1}>
                <Grid item xs={6}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Left Knee</InputLabel>
                    <Select
                      value={formData.musculoskeletalStatus.lowerExtremities?.rangeOfMotion?.knee?.left || ''}
                      onChange={(e) => handleDeepNestedChange('lowerExtremities', 'rangeOfMotion', 'knee', 'left', e.target.value)}
                      label="Left Knee"
                      disabled={isLoading}
                    >
                      {rangeOfMotionOptions.map((option) => (
                        <MenuItem key={option} value={option}>{option}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={6}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Right Knee</InputLabel>
                    <Select
                      value={formData.musculoskeletalStatus.lowerExtremities?.rangeOfMotion?.knee?.right || ''}
                      onChange={(e) => handleDeepNestedChange('lowerExtremities', 'rangeOfMotion', 'knee', 'right', e.target.value)}
                      label="Right Knee"
                      disabled={isLoading}
                    >
                      {rangeOfMotionOptions.map((option) => (
                        <MenuItem key={option} value={option}>{option}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </Grid>

            {/* Ankle ROM */}
            <Grid item xs={12}>
              <Typography variant="body2" fontWeight={500} gutterBottom>Ankle Range of Motion</Typography>
              <Grid container spacing={1}>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Left Ankle</InputLabel>
                    <Select
                      value={formData.musculoskeletalStatus.lowerExtremities?.rangeOfMotion?.ankle?.left || ''}
                      onChange={(e) => handleDeepNestedChange('lowerExtremities', 'rangeOfMotion', 'ankle', 'left', e.target.value)}
                      label="Left Ankle"
                      disabled={isLoading}
                    >
                      {rangeOfMotionOptions.map((option) => (
                        <MenuItem key={option} value={option}>{option}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Right Ankle</InputLabel>
                    <Select
                      value={formData.musculoskeletalStatus.lowerExtremities?.rangeOfMotion?.ankle?.right || ''}
                      onChange={(e) => handleDeepNestedChange('lowerExtremities', 'rangeOfMotion', 'ankle', 'right', e.target.value)}
                      label="Right Ankle"
                      disabled={isLoading}
                    >
                      {rangeOfMotionOptions.map((option) => (
                        <MenuItem key={option} value={option}>{option}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </Grid>

            {/* Lower Leg Length Measurements */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom sx={{ mt: 2 }}>
                Lower Leg Length Measurements
              </Typography>
            </Grid>

            <Grid item xs={6}>
              <TextField
                fullWidth
                size="small"
                type="number"
                label="Lower Leg Length - Left"
                value={formData.musculoskeletalStatus.lowerExtremities?.lowerLegLength?.left || ''}
                onChange={(e) => handleNestedChange('lowerExtremities', 'lowerLegLength', 'left', parseFloat(e.target.value) || null)}
                disabled={isLoading}
                InputProps={{
                  endAdornment: <InputAdornment position="end">inches</InputAdornment>,
                }}
                helperText="From knee to ankle"
              />
            </Grid>

            <Grid item xs={6}>
              <TextField
                fullWidth
                size="small"
                type="number"
                label="Lower Leg Length - Right"
                value={formData.musculoskeletalStatus.lowerExtremities?.lowerLegLength?.right || ''}
                onChange={(e) => handleNestedChange('lowerExtremities', 'lowerLegLength', 'right', parseFloat(e.target.value) || null)}
                disabled={isLoading}
                InputProps={{
                  endAdornment: <InputAdornment position="end">inches</InputAdornment>,
                }}
                helperText="From knee to ankle"
              />
            </Grid>

            {/* Patterns Limiting Movement */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                size="small"
                multiline
                rows={2}
                label="Patterns Limiting Movement"
                value={formData.musculoskeletalStatus.lowerExtremities?.patternsLimitingMovement || ''}
                onChange={(e) => handleSectionChange('lowerExtremities', 'patternsLimitingMovement', e.target.value)}
                disabled={isLoading}
                placeholder="Describe any patterns, reflexes, or movements that limit positioning..."
              />
            </Grid>
          </Grid>

          {/* Custom Modifications for Lower Extremities */}
          {renderCustomModificationFields('lowerExtremities', formData.musculoskeletalStatus.lowerExtremities?.customModifications || {})}
        </AccordionDetails>
      </Accordion>

      {/* E. Upper Extremities Section */}
      <Accordion>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="h6" fontWeight={600}>
            E. Upper Extremities Assessment
          </Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Grid container spacing={1}>
            {/* Muscle Tone */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                Muscle Tone
              </Typography>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Left Upper Extremity Tone</InputLabel>
                <Select
                  value={formData.musculoskeletalStatus.upperExtremities?.tone?.left || ''}
                  onChange={(e) => handleNestedChange('upperExtremities', 'tone', 'left', e.target.value)}
                  label="Left Upper Extremity Tone"
                  disabled={isLoading}
                >
                  {muscleTonesOptions.map((tone) => (
                    <MenuItem key={tone} value={tone}>{tone}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Right Upper Extremity Tone</InputLabel>
                <Select
                  value={formData.musculoskeletalStatus.upperExtremities?.tone?.right || ''}
                  onChange={(e) => handleNestedChange('upperExtremities', 'tone', 'right', e.target.value)}
                  label="Right Upper Extremity Tone"
                  disabled={isLoading}
                >
                  {muscleTonesOptions.map((tone) => (
                    <MenuItem key={tone} value={tone}>{tone}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Range of Motion */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom sx={{ mt: 2 }}>
                Range of Motion
              </Typography>
            </Grid>

            {/* Shoulder ROM */}
            <Grid item xs={12} md={4}>
              <Typography variant="body2" fontWeight={500} gutterBottom>Shoulder Range of Motion</Typography>
              <Grid container spacing={1}>
                <Grid item xs={6}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Left</InputLabel>
                    <Select
                      value={formData.musculoskeletalStatus.upperExtremities?.rangeOfMotion?.shoulder?.left || ''}
                      onChange={(e) => handleDeepNestedChange('upperExtremities', 'rangeOfMotion', 'shoulder', 'left', e.target.value)}
                      label="Left"
                      disabled={isLoading}
                    >
                      {rangeOfMotionOptions.map((option) => (
                        <MenuItem key={option} value={option}>{option}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={6}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Right</InputLabel>
                    <Select
                      value={formData.musculoskeletalStatus.upperExtremities?.rangeOfMotion?.shoulder?.right || ''}
                      onChange={(e) => handleDeepNestedChange('upperExtremities', 'rangeOfMotion', 'shoulder', 'right', e.target.value)}
                      label="Right"
                      disabled={isLoading}
                    >
                      {rangeOfMotionOptions.map((option) => (
                        <MenuItem key={option} value={option}>{option}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </Grid>

            {/* Elbow ROM */}
            <Grid item xs={12} md={4}>
              <Typography variant="body2" fontWeight={500} gutterBottom>Elbow Range of Motion</Typography>
              <Grid container spacing={1}>
                <Grid item xs={6}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Left</InputLabel>
                    <Select
                      value={formData.musculoskeletalStatus.upperExtremities?.rangeOfMotion?.elbow?.left || ''}
                      onChange={(e) => handleDeepNestedChange('upperExtremities', 'rangeOfMotion', 'elbow', 'left', e.target.value)}
                      label="Left"
                      disabled={isLoading}
                    >
                      {rangeOfMotionOptions.map((option) => (
                        <MenuItem key={option} value={option}>{option}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={6}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Right</InputLabel>
                    <Select
                      value={formData.musculoskeletalStatus.upperExtremities?.rangeOfMotion?.elbow?.right || ''}
                      onChange={(e) => handleDeepNestedChange('upperExtremities', 'rangeOfMotion', 'elbow', 'right', e.target.value)}
                      label="Right"
                      disabled={isLoading}
                    >
                      {rangeOfMotionOptions.map((option) => (
                        <MenuItem key={option} value={option}>{option}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </Grid>

            {/* Wrist ROM */}
            <Grid item xs={12} md={4}>
              <Typography variant="body2" fontWeight={500} gutterBottom>Wrist Range of Motion</Typography>
              <Grid container spacing={1}>
                <Grid item xs={6}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Left</InputLabel>
                    <Select
                      value={formData.musculoskeletalStatus.upperExtremities?.rangeOfMotion?.wrist?.left || ''}
                      onChange={(e) => handleDeepNestedChange('upperExtremities', 'rangeOfMotion', 'wrist', 'left', e.target.value)}
                      label="Left"
                      disabled={isLoading}
                    >
                      {rangeOfMotionOptions.map((option) => (
                        <MenuItem key={option} value={option}>{option}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={6}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Right</InputLabel>
                    <Select
                      value={formData.musculoskeletalStatus.upperExtremities?.rangeOfMotion?.wrist?.right || ''}
                      onChange={(e) => handleDeepNestedChange('upperExtremities', 'rangeOfMotion', 'wrist', 'right', e.target.value)}
                      label="Right"
                      disabled={isLoading}
                    >
                      {rangeOfMotionOptions.map((option) => (
                        <MenuItem key={option} value={option}>{option}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </Grid>

            {/* Patterns Limiting Movement */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                size="small"
                multiline
                rows={2}
                label="Patterns Limiting Movement"
                value={formData.musculoskeletalStatus.upperExtremities?.patternsLimitingMovement || ''}
                onChange={(e) => handleSectionChange('upperExtremities', 'patternsLimitingMovement', e.target.value)}
                disabled={isLoading}
                placeholder="Describe any patterns, reflexes, or movements that limit upper extremity positioning..."
              />
            </Grid>
          </Grid>

          {/* Custom Modifications for Upper Extremities */}
          {renderCustomModificationFields('upperExtremities', formData.musculoskeletalStatus.upperExtremities?.customModifications || {})}
        </AccordionDetails>
      </Accordion>
    </Box>
  );
};

export default MusculoskeletalStatusSection;