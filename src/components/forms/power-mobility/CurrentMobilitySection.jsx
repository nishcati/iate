// src/components/assessments/power-mobility/CurrentMobilitySection.jsx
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
import AccessibleIcon from '@mui/icons-material/Accessible';
const CurrentMobilitySection = ({ formData, handleInputChange, safeGet, errors }) => {
    return (
        <Card variant="outlined">
            <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <AccessibleIcon sx={{ mr: 1, color: 'primary.main' }} />
                    <Typography variant="h6" fontWeight={600}>
                        A. Current Mobility Status
                    </Typography>
                </Box>
                
                <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                        <FormControl fullWidth>
                            <InputLabel>Primary Mobility Method</InputLabel>
                            <Select
                                value={safeGet(formData, 'powerMobilityStatus.currentMobility.primaryMobility')}
                                onChange={(e) => handleInputChange('powerMobilityStatus.currentMobility.primaryMobility', e.target.value)}
                                label="Primary Mobility Method"
                            >
                                <MenuItem value="manual-wheelchair">Manual Wheelchair</MenuItem>
                                <MenuItem value="walker">Walker</MenuItem>
                                <MenuItem value="cane">Cane/Crutches</MenuItem>
                                <MenuItem value="ambulation">Ambulation</MenuItem>
                                <MenuItem value="bed-bound">Bed Bound</MenuItem>
                                <MenuItem value="power-wheelchair">Power Wheelchair</MenuItem>
                                <MenuItem value="scooter">Scooter</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <FormControl fullWidth>
                            <InputLabel>Independence Level</InputLabel>
                            <Select
                                value={safeGet(formData, 'powerMobilityStatus.currentMobility.independenceLevel')}
                                onChange={(e) => handleInputChange('powerMobilityStatus.currentMobility.independenceLevel', e.target.value)}
                                label="Independence Level"
                            >
                                <MenuItem value="independent">Independent</MenuItem>
                                <MenuItem value="minimal-assist">Minimal Assist</MenuItem>
                                <MenuItem value="moderate-assist">Moderate Assist</MenuItem>
                                <MenuItem value="maximal-assist">Maximal Assist</MenuItem>
                                <MenuItem value="dependent">Dependent</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>

                    <Grid item xs={12}>
                        <TextField
                            fullWidth
                            label="Mobility History"
                            value={safeGet(formData, 'powerMobilityStatus.currentMobility.mobilityHistory')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.currentMobility.mobilityHistory', e.target.value)}
                            multiline
                            rows={2}
                            placeholder="Previous mobility devices, progression, timeline..."
                        />
                    </Grid>

                    <Grid item xs={12}>
                        <TextField
                            fullWidth
                            label="Current Limitations"
                            value={safeGet(formData, 'powerMobilityStatus.currentMobility.currentLimitations')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.currentMobility.currentLimitations', e.target.value)}
                            multiline
                            rows={2}
                            placeholder="Distance, endurance, safety concerns..."
                        />
                    </Grid>

                    {/* Fall Risk Assessment */}
                    <Grid item xs={12}>
                        <Typography variant="subtitle1" fontWeight={600}>
                            Fall Risk Assessment
                        </Typography>
                    </Grid>

                    <Grid item xs={12}>
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={safeGet(formData, 'powerMobilityStatus.currentMobility.fallRisk.assessed', false)}
                                    onChange={(e) => handleInputChange('powerMobilityStatus.currentMobility.fallRisk.assessed', e.target.checked)}
                                />
                            }
                            label="Fall Risk Assessed"
                        />
                    </Grid>

                    {safeGet(formData, 'powerMobilityStatus.currentMobility.fallRisk.assessed') && (
                        <>
                            <Grid item xs={12} md={6}>
                                <FormControl fullWidth>
                                    <InputLabel>Fall Risk Level</InputLabel>
                                    <Select
                                        value={safeGet(formData, 'powerMobilityStatus.currentMobility.fallRisk.level')}
                                        onChange={(e) => handleInputChange('powerMobilityStatus.currentMobility.fallRisk.level', e.target.value)}
                                        label="Fall Risk Level"
                                    >
                                        <MenuItem value="low">Low Risk</MenuItem>
                                        <MenuItem value="moderate">Moderate Risk</MenuItem>
                                        <MenuItem value="high">High Risk</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    label="Fall Precautions"
                                    value={safeGet(formData, 'powerMobilityStatus.currentMobility.fallRisk.precautions')}
                                    onChange={(e) => handleInputChange('powerMobilityStatus.currentMobility.fallRisk.precautions', e.target.value)}
                                    placeholder="Specific precautions needed..."
                                />
                            </Grid>
                        </>
                    )}
                </Grid>
            </CardContent>
        </Card>
    );
};

export default CurrentMobilitySection;