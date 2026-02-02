// src/components/assessments/power-mobility/AccessMethodSection.jsx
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
import { Settings as SettingsIcon } from '@mui/icons-material';

const AccessMethodSection = ({ formData, handleInputChange, safeGet, errors }) => {
    const accessMethods = [
        { key: 'standardJoystick', label: 'Standard Joystick' },
        { key: 'miniJoystick', label: 'Mini Joystick' },
        { key: 'switchAccess', label: 'Switch Access' },
        { key: 'headArray', label: 'Head Array' },
        { key: 'sipPuff', label: 'Sip & Puff' },
        { key: 'eyeGaze', label: 'Eye Gaze' }
    ];

    const renderTrialMethod = (method) => (
        <Grid item xs={12} key={method.key}>
            <Card variant="outlined">
                <CardContent sx={{ p: 1 }}>
                    <FormControlLabel
                        control={
                            <Checkbox
                                checked={safeGet(formData, `powerMobilityStatus.accessAssessment.trialMethods.${method.key}.tried`, false)}
                                onChange={(e) => handleInputChange(`powerMobilityStatus.accessAssessment.trialMethods.${method.key}.tried`, e.target.checked)}
                            />
                        }
                        label={`${method.label} Trialed`}
                    />
                    {safeGet(formData, `powerMobilityStatus.accessAssessment.trialMethods.${method.key}.tried`) && (
                        <Grid container spacing={1} sx={{ mt: 1 }}>
                            <Grid item xs={12} md={6}>
                                <FormControl fullWidth>
                                    <InputLabel>Performance</InputLabel>
                                    <Select
                                        value={safeGet(formData, `powerMobilityStatus.accessAssessment.trialMethods.${method.key}.performance`)}
                                        onChange={(e) => handleInputChange(`powerMobilityStatus.accessAssessment.trialMethods.${method.key}.performance`, e.target.value)}
                                        label="Performance"
                                    >
                                        <MenuItem value="excellent">Excellent</MenuItem>
                                        <MenuItem value="good">Good</MenuItem>
                                        <MenuItem value="fair">Fair</MenuItem>
                                        <MenuItem value="poor">Poor</MenuItem>
                                        <MenuItem value="unable">Unable</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    label="Notes"
                                    value={safeGet(formData, `powerMobilityStatus.accessAssessment.trialMethods.${method.key}.notes`)}
                                    onChange={(e) => handleInputChange(`powerMobilityStatus.accessAssessment.trialMethods.${method.key}.notes`, e.target.value)}
                                    placeholder="Specific observations..."
                                />
                            </Grid>
                        </Grid>
                    )}
                </CardContent>
            </Card>
        </Grid>
    );

    return (
        <Card variant="outlined">
            <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <SettingsIcon sx={{ mr: 1, color: 'primary.main' }} />
                    <Typography variant="h6" fontWeight={600}>
                        E. Access Method Assessment
                    </Typography>
                </Box>
                
                <Grid container spacing={2}>
                    <Grid item xs={12}>
                        <Typography variant="subtitle1" fontWeight={600}>
                            Trial Methods & Performance
                        </Typography>
                    </Grid>

                    {accessMethods.map(method => renderTrialMethod(method))}

                    {/* Recommended Access Method */}
                    <Grid item xs={12}>
                        <Typography variant="subtitle1" fontWeight={600}>
                            Recommended Access Method
                        </Typography>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <FormControl fullWidth>
                            <InputLabel>Primary Access Method</InputLabel>
                            <Select
                                value={safeGet(formData, 'powerMobilityStatus.accessAssessment.recommendedAccess.primary')}
                                onChange={(e) => handleInputChange('powerMobilityStatus.accessAssessment.recommendedAccess.primary', e.target.value)}
                                label="Primary Access Method"
                            >
                                <MenuItem value="standard-joystick">Standard Joystick</MenuItem>
                                <MenuItem value="mini-joystick">Mini Joystick</MenuItem>
                                <MenuItem value="switch-access">Switch Access</MenuItem>
                                <MenuItem value="head-array">Head Array</MenuItem>
                                <MenuItem value="sip-puff">Sip & Puff</MenuItem>
                                <MenuItem value="eye-gaze">Eye Gaze</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <FormControl fullWidth>
                            <InputLabel>Backup Access Method</InputLabel>
                            <Select
                                value={safeGet(formData, 'powerMobilityStatus.accessAssessment.recommendedAccess.backup')}
                                onChange={(e) => handleInputChange('powerMobilityStatus.accessAssessment.recommendedAccess.backup', e.target.value)}
                                label="Backup Access Method"
                            >
                                <MenuItem value="">None</MenuItem>
                                <MenuItem value="attendant-control">Attendant Control</MenuItem>
                                <MenuItem value="secondary-switch">Secondary Switch</MenuItem>
                                <MenuItem value="emergency-stop">Emergency Stop Only</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Mounting Requirements"
                            value={safeGet(formData, 'powerMobilityStatus.accessAssessment.recommendedAccess.mounting')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.accessAssessment.recommendedAccess.mounting', e.target.value)}
                            placeholder="Swing-away, removable, fixed..."
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Positioning Requirements"
                            value={safeGet(formData, 'powerMobilityStatus.accessAssessment.recommendedAccess.position')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.accessAssessment.recommendedAccess.position', e.target.value)}
                            placeholder="Left, right, center positioning..."
                        />
                    </Grid>
                </Grid>
            </CardContent>
        </Card>
    );
};

export default AccessMethodSection;