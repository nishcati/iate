// src/components/assessments/power-mobility/TrainingNeedsSection.jsx
import React from 'react';
import {
    Grid,
    FormControlLabel,
    Checkbox,
    Typography,
    Card,
    CardContent,
    Box,
    FormControl,
    FormLabel,
    FormGroup
} from '@mui/material';
import { School as SchoolIcon } from '@mui/icons-material';

const TrainingNeedsSection = ({ formData, handleInputChange, handleArrayChange, safeGet, errors }) => {
    return (
        <Card variant="outlined">
            <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <SchoolIcon sx={{ mr: 1, color: 'primary.main' }} />
                    <Typography variant="h6" fontWeight={600}>
                        G. Training & Education Needs
                    </Typography>
                </Box>
                
                <Grid container spacing={2}>
                    {/* Basic Skills */}
                    <Grid item xs={12} md={4}>
                        <Typography variant="subtitle1" fontWeight={600}>
                            Basic Operation Skills
                        </Typography>
                        <FormGroup>
                            {Object.entries(safeGet(formData, 'powerMobilityStatus.trainingNeeds.basicSkills', {})).map(([skill, checked]) => (
                                <FormControlLabel
                                    key={skill}
                                    control={
                                        <Checkbox
                                            checked={checked || false}
                                            onChange={(e) => handleInputChange(`powerMobilityStatus.trainingNeeds.basicSkills.${skill}`, e.target.checked)}
                                        />
                                    }
                                    label={skill.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                                />
                            ))}
                            {/* If no skills exist in formData, show default options */}
                            {Object.keys(safeGet(formData, 'powerMobilityStatus.trainingNeeds.basicSkills', {})).length === 0 && (
                                <>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={false}
                                                onChange={(e) => handleInputChange('powerMobilityStatus.trainingNeeds.basicSkills.powerOnOff', e.target.checked)}
                                            />
                                        }
                                        label="Power On/Off"
                                    />
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={false}
                                                onChange={(e) => handleInputChange('powerMobilityStatus.trainingNeeds.basicSkills.directionControl', e.target.checked)}
                                            />
                                        }
                                        label="Direction Control"
                                    />
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={false}
                                                onChange={(e) => handleInputChange('powerMobilityStatus.trainingNeeds.basicSkills.speedControl', e.target.checked)}
                                            />
                                        }
                                        label="Speed Control"
                                    />
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={false}
                                                onChange={(e) => handleInputChange('powerMobilityStatus.trainingNeeds.basicSkills.stopping', e.target.checked)}
                                            />
                                        }
                                        label="Stopping"
                                    />
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={false}
                                                onChange={(e) => handleInputChange('powerMobilityStatus.trainingNeeds.basicSkills.maneuvering', e.target.checked)}
                                            />
                                        }
                                        label="Maneuvering"
                                    />
                                </>
                            )}
                        </FormGroup>
                    </Grid>

                    {/* Advanced Skills */}
                    <Grid item xs={12} md={4}>
                        <Typography variant="subtitle1" fontWeight={600}>
                            Advanced Skills
                        </Typography>
                        <FormGroup>
                            {Object.entries(safeGet(formData, 'powerMobilityStatus.trainingNeeds.advancedSkills', {})).map(([skill, checked]) => (
                                <FormControlLabel
                                    key={skill}
                                    control={
                                        <Checkbox
                                            checked={checked || false}
                                            onChange={(e) => handleInputChange(`powerMobilityStatus.trainingNeeds.advancedSkills.${skill}`, e.target.checked)}
                                        />
                                    }
                                    label={skill.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                                />
                            ))}
                            {/* Default options if none exist */}
                            {Object.keys(safeGet(formData, 'powerMobilityStatus.trainingNeeds.advancedSkills', {})).length === 0 && (
                                <>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={false}
                                                onChange={(e) => handleInputChange('powerMobilityStatus.trainingNeeds.advancedSkills.outdoorNavigation', e.target.checked)}
                                            />
                                        }
                                        label="Outdoor Navigation"
                                    />
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={false}
                                                onChange={(e) => handleInputChange('powerMobilityStatus.trainingNeeds.advancedSkills.elevatorUse', e.target.checked)}
                                            />
                                        }
                                        label="Elevator Use"
                                    />
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={false}
                                                onChange={(e) => handleInputChange('powerMobilityStatus.trainingNeeds.advancedSkills.rampNavigation', e.target.checked)}
                                            />
                                        }
                                        label="Ramp Navigation"
                                    />
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={false}
                                                onChange={(e) => handleInputChange('powerMobilityStatus.trainingNeeds.advancedSkills.transferSkills', e.target.checked)}
                                            />
                                        }
                                        label="Transfer Skills"
                                    />
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={false}
                                                onChange={(e) => handleInputChange('powerMobilityStatus.trainingNeeds.advancedSkills.troubleshooting', e.target.checked)}
                                            />
                                        }
                                        label="Troubleshooting"
                                    />
                                </>
                            )}
                        </FormGroup>
                    </Grid>

                    {/* Safety Training */}
                    <Grid item xs={12} md={4}>
                        <Typography variant="subtitle1" fontWeight={600}>
                            Safety Training
                        </Typography>
                        <FormGroup>
                            {Object.entries(safeGet(formData, 'powerMobilityStatus.trainingNeeds.safetyTraining', {})).map(([skill, checked]) => (
                                <FormControlLabel
                                    key={skill}
                                    control={
                                        <Checkbox
                                            checked={checked || false}
                                            onChange={(e) => handleInputChange(`powerMobilityStatus.trainingNeeds.safetyTraining.${skill}`, e.target.checked)}
                                        />
                                    }
                                    label={skill.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                                />
                            ))}
                            {/* Default options if none exist */}
                            {Object.keys(safeGet(formData, 'powerMobilityStatus.trainingNeeds.safetyTraining', {})).length === 0 && (
                                <>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={false}
                                                onChange={(e) => handleInputChange('powerMobilityStatus.trainingNeeds.safetyTraining.collisionAvoidance', e.target.checked)}
                                            />
                                        }
                                        label="Collision Avoidance"
                                    />
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={false}
                                                onChange={(e) => handleInputChange('powerMobilityStatus.trainingNeeds.safetyTraining.weatherConsiderations', e.target.checked)}
                                            />
                                        }
                                        label="Weather Considerations"
                                    />
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={false}
                                                onChange={(e) => handleInputChange('powerMobilityStatus.trainingNeeds.safetyTraining.emergencyProcedures', e.target.checked)}
                                            />
                                        }
                                        label="Emergency Procedures"
                                    />
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={false}
                                                onChange={(e) => handleInputChange('powerMobilityStatus.trainingNeeds.safetyTraining.maintenanceBasics', e.target.checked)}
                                            />
                                        }
                                        label="Maintenance Basics"
                                    />
                                </>
                            )}
                        </FormGroup>
                    </Grid>

                    {/* Caregiver Training */}
                    <Grid item xs={12}>
                        <Typography variant="subtitle1" fontWeight={600}>
                            Caregiver Training
                        </Typography>
                    </Grid>

                    <Grid item xs={12}>
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={safeGet(formData, 'powerMobilityStatus.trainingNeeds.caregiverTraining.needed', false)}
                                    onChange={(e) => handleInputChange('powerMobilityStatus.trainingNeeds.caregiverTraining.needed', e.target.checked)}
                                />
                            }
                            label="Caregiver Training Needed"
                        />
                    </Grid>

                    {safeGet(formData, 'powerMobilityStatus.trainingNeeds.caregiverTraining.needed') && (
                        <Grid item xs={12}>
                            <FormControl fullWidth>
                                <FormLabel>Training Areas for Caregivers</FormLabel>
                                <FormGroup row>
                                    {['transfers', 'charging', 'troubleshooting', 'emergency-procedures', 'maintenance', 'transportation'].map((area) => (
                                        <FormControlLabel
                                            key={area}
                                            control={
                                                <Checkbox
                                                    checked={safeGet(formData, 'powerMobilityStatus.trainingNeeds.caregiverTraining.areas', []).includes(area)}
                                                    onChange={(e) => handleArrayChange('powerMobilityStatus.trainingNeeds.caregiverTraining.areas', area, e.target.checked)}
                                                />
                                            }
                                            label={area.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                        />
                                    ))}
                                </FormGroup>
                            </FormControl>
                        </Grid>
                    )}
                </Grid>
            </CardContent>
        </Card>
    );
};

export default TrainingNeedsSection;