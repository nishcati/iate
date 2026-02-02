// src/components/assessments/power-mobility/PhysicalAssessmentSection.jsx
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
    Box,
    FormGroup,
    FormLabel
} from '@mui/material';
import { DirectionsCar as DirectionsCarIcon } from '@mui/icons-material';

const PhysicalAssessmentSection = ({ formData, handleInputChange, handleArrayChange, safeGet, errors }) => {
    return (
        <Card variant="outlined">
            <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <DirectionsCarIcon sx={{ mr: 1, color: 'primary.main' }} />
                    <Typography variant="h6" fontWeight={600}>
                        B. Physical Assessment
                    </Typography>
                </Box>
                
                <Grid container spacing={2}>
                    {/* Upper Extremity Function */}
                    <Grid item xs={12}>
                        <Typography variant="subtitle1" fontWeight={600}>
                            Upper Extremity Function
                        </Typography>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <FormControl fullWidth>
                            <InputLabel>Dominant Hand</InputLabel>
                            <Select
                                value={safeGet(formData, 'powerMobilityStatus.physicalAssessment.upperExtremityFunction.dominantHand')}
                                onChange={(e) => handleInputChange('powerMobilityStatus.physicalAssessment.upperExtremityFunction.dominantHand', e.target.value)}
                                label="Dominant Hand"
                            >
                                <MenuItem value="right">Right</MenuItem>
                                <MenuItem value="left">Left</MenuItem>
                                <MenuItem value="mixed">Mixed</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Coordination Assessment"
                            value={safeGet(formData, 'powerMobilityStatus.physicalAssessment.upperExtremityFunction.coordination')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.physicalAssessment.upperExtremityFunction.coordination', e.target.value)}
                            placeholder="Fine motor, gross motor coordination..."
                        />
                    </Grid>

                    {/* Strength/Grip */}
                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Left Grip Strength"
                            value={safeGet(formData, 'powerMobilityStatus.physicalAssessment.upperExtremityFunction.strengthGrip.left')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.physicalAssessment.upperExtremityFunction.strengthGrip.left', e.target.value)}
                            placeholder="e.g., 3/5, Weak, Normal..."
                        />
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Right Grip Strength"
                            value={safeGet(formData, 'powerMobilityStatus.physicalAssessment.upperExtremityFunction.strengthGrip.right')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.physicalAssessment.upperExtremityFunction.strengthGrip.right', e.target.value)}
                            placeholder="e.g., 3/5, Weak, Normal..."
                        />
                    </Grid>

                    {/* Tremor Assessment */}
                    <Grid item xs={12}>
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={safeGet(formData, 'powerMobilityStatus.physicalAssessment.upperExtremityFunction.tremor.present', false)}
                                    onChange={(e) => handleInputChange('powerMobilityStatus.physicalAssessment.upperExtremityFunction.tremor.present', e.target.checked)}
                                />
                            }
                            label="Tremor Present"
                        />
                    </Grid>

                    {safeGet(formData, 'powerMobilityStatus.physicalAssessment.upperExtremityFunction.tremor.present') && (
                        <>
                            <Grid item xs={12} md={6}>
                                <FormControl fullWidth>
                                    <InputLabel>Tremor Severity</InputLabel>
                                    <Select
                                        value={safeGet(formData, 'powerMobilityStatus.physicalAssessment.upperExtremityFunction.tremor.severity')}
                                        onChange={(e) => handleInputChange('powerMobilityStatus.physicalAssessment.upperExtremityFunction.tremor.severity', e.target.value)}
                                        label="Tremor Severity"
                                    >
                                        <MenuItem value="mild">Mild</MenuItem>
                                        <MenuItem value="moderate">Moderate</MenuItem>
                                        <MenuItem value="severe">Severe</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <FormControl fullWidth>
                                    <FormLabel>Affected Areas</FormLabel>
                                    <FormGroup row>
                                        {['hands', 'arms', 'head', 'voice'].map((area) => (
                                            <FormControlLabel
                                                key={area}
                                                control={
                                                    <Checkbox
                                                        checked={safeGet(formData, 'powerMobilityStatus.physicalAssessment.upperExtremityFunction.tremor.affectedAreas', []).includes(area)}
                                                        onChange={(e) => handleArrayChange('powerMobilityStatus.physicalAssessment.upperExtremityFunction.tremor.affectedAreas', area, e.target.checked)}
                                                    />
                                                }
                                                label={area.charAt(0).toUpperCase() + area.slice(1)}
                                            />
                                        ))}
                                    </FormGroup>
                                </FormControl>
                            </Grid>
                        </>
                    )}

                    {/* Lower Extremity Function */}
                    <Grid item xs={12}>
                        <Typography variant="subtitle1" fontWeight={600}>
                            Lower Extremity & Balance
                        </Typography>
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            label="Weight Bearing Status"
                            value={safeGet(formData, 'powerMobilityStatus.physicalAssessment.lowerExtremityFunction.weightBearing')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.physicalAssessment.lowerExtremityFunction.weightBearing', e.target.value)}
                            placeholder="Full, Partial, Non-weight bearing..."
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            label="Transfer Ability"
                            value={safeGet(formData, 'powerMobilityStatus.physicalAssessment.lowerExtremityFunction.transfers')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.physicalAssessment.lowerExtremityFunction.transfers', e.target.value)}
                            placeholder="Independent, Assist level..."
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            label="Sitting Balance"
                            value={safeGet(formData, 'powerMobilityStatus.physicalAssessment.lowerExtremityFunction.balance.sitting')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.physicalAssessment.lowerExtremityFunction.balance.sitting', e.target.value)}
                            placeholder="Good, Fair, Poor..."
                        />
                    </Grid>

                    {/* Endurance */}
                    <Grid item xs={12}>
                        <Typography variant="subtitle1" fontWeight={600}>
                            Endurance Assessment
                        </Typography>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <FormControl fullWidth>
                            <InputLabel>Endurance Level</InputLabel>
                            <Select
                                value={safeGet(formData, 'powerMobilityStatus.physicalAssessment.endurance.level')}
                                onChange={(e) => handleInputChange('powerMobilityStatus.physicalAssessment.endurance.level', e.target.value)}
                                label="Endurance Level"
                            >
                                <MenuItem value="excellent">Excellent</MenuItem>
                                <MenuItem value="good">Good</MenuItem>
                                <MenuItem value="fair">Fair</MenuItem>
                                <MenuItem value="poor">Poor</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Fatigue Factors"
                            value={safeGet(formData, 'powerMobilityStatus.physicalAssessment.endurance.fatigueFactors')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.physicalAssessment.endurance.fatigueFactors', e.target.value)}
                            placeholder="Time of day, activity level, medications..."
                        />
                    </Grid>
                </Grid>
            </CardContent>
        </Card>
    );
};

export default PhysicalAssessmentSection;