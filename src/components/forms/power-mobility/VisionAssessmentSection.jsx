// src/components/assessments/power-mobility/VisionAssessmentSection.jsx
import React from 'react';
import {
    Grid,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    FormControlLabel,
    Checkbox,
    Typography,
    Card,
    CardContent,
    Box
} from '@mui/material';
import { Visibility as VisibilityIcon } from '@mui/icons-material';

const VisionAssessmentSection = ({ formData, handleInputChange, safeGet, errors }) => {
    return (
        <Card variant="outlined">
            <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <VisibilityIcon sx={{ mr: 1, color: 'primary.main' }} />
                    <Typography variant="h6" fontWeight={600}>
                        D. Vision & Visual Perception
                    </Typography>
                </Box>
                
                <Grid container spacing={2}>
                    {/* Visual Acuity */}
                    <Grid item xs={12}>
                        <Typography variant="subtitle1" fontWeight={600}>
                            Visual Acuity
                        </Typography>
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            label="Distance Vision"
                            value={safeGet(formData, 'powerMobilityStatus.visionAssessment.visualAcuity.distance')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.visionAssessment.visualAcuity.distance', e.target.value)}
                            placeholder="20/20, 20/40, etc."
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            label="Near Vision"
                            value={safeGet(formData, 'powerMobilityStatus.visionAssessment.visualAcuity.near')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.visionAssessment.visualAcuity.near', e.target.value)}
                            placeholder="20/20, 20/40, etc."
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={safeGet(formData, 'powerMobilityStatus.visionAssessment.visualAcuity.corrected', false)}
                                    onChange={(e) => handleInputChange('powerMobilityStatus.visionAssessment.visualAcuity.corrected', e.target.checked)}
                                />
                            }
                            label="Corrected Vision (glasses/contacts)"
                        />
                    </Grid>

                    {/* Visual Field */}
                    <Grid item xs={12}>
                        <Typography variant="subtitle1" fontWeight={600}>
                            Visual Field & Eye Movements
                        </Typography>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <FormControl fullWidth>
                            <InputLabel>Visual Field Status</InputLabel>
                            <Select
                                value={safeGet(formData, 'powerMobilityStatus.visionAssessment.visualField.status')}
                                onChange={(e) => handleInputChange('powerMobilityStatus.visionAssessment.visualField.status', e.target.value)}
                                label="Visual Field Status"
                            >
                                <MenuItem value="full">Full Fields</MenuItem>
                                <MenuItem value="left-deficit">Left Field Deficit</MenuItem>
                                <MenuItem value="right-deficit">Right Field Deficit</MenuItem>
                                <MenuItem value="bilateral-deficit">Bilateral Deficit</MenuItem>
                                <MenuItem value="central-deficit">Central Deficit</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Visual Field Deficits"
                            value={safeGet(formData, 'powerMobilityStatus.visionAssessment.visualField.deficits')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.visionAssessment.visualField.deficits', e.target.value)}
                            placeholder="Describe specific field cuts or deficits..."
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            label="Eye Tracking"
                            value={safeGet(formData, 'powerMobilityStatus.visionAssessment.eyeMovements.tracking')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.visionAssessment.eyeMovements.tracking', e.target.value)}
                            placeholder="Smooth, jerky, limited..."
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            label="Saccadic Movements"
                            value={safeGet(formData, 'powerMobilityStatus.visionAssessment.eyeMovements.saccades')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.visionAssessment.eyeMovements.saccades', e.target.value)}
                            placeholder="Quick eye movements..."
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            label="Convergence"
                            value={safeGet(formData, 'powerMobilityStatus.visionAssessment.eyeMovements.convergence')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.visionAssessment.eyeMovements.convergence', e.target.value)}
                            placeholder="Near point convergence..."
                        />
                    </Grid>

                    {/* Visual Perception */}
                    <Grid item xs={12}>
                        <Typography variant="subtitle1" fontWeight={600}>
                            Visual Perceptual Skills
                        </Typography>
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            label="Form Constancy"
                            value={safeGet(formData, 'powerMobilityStatus.visionAssessment.visualPerception.formConstancy')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.visionAssessment.visualPerception.formConstancy', e.target.value)}
                            placeholder="Recognizing objects in different orientations..."
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            label="Figure-Ground"
                            value={safeGet(formData, 'powerMobilityStatus.visionAssessment.visualPerception.figureGround')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.visionAssessment.visualPerception.figureGround', e.target.value)}
                            placeholder="Picking out objects from background..."
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            label="Visual-Motor Integration"
                            value={safeGet(formData, 'powerMobilityStatus.visionAssessment.visualPerception.visualMotor')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.visionAssessment.visualPerception.visualMotor', e.target.value)}
                            placeholder="Coordinating vision with movement..."
                        />
                    </Grid>
                </Grid>
            </CardContent>
        </Card>
    );
};

export default VisionAssessmentSection;