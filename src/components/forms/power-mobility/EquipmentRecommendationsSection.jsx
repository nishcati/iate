// src/components/assessments/power-mobility/EquipmentRecommendationsSection.jsx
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
import { Build as BuildIcon } from '@mui/icons-material';

const EquipmentRecommendationsSection = ({ formData, handleInputChange, safeGet, errors }) => {
    return (
        <Card variant="outlined">
            <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <BuildIcon sx={{ mr: 1, color: 'primary.main' }} />
                    <Typography variant="h6" fontWeight={600}>
                        H. Equipment Recommendations
                    </Typography>
                </Box>
                
                <Grid container spacing={2}>
                    {/* Basic Equipment */}
                    <Grid item xs={12} md={6}>
                        <FormControl fullWidth>
                            <InputLabel>Recommended Chair Type</InputLabel>
                            <Select
                                value={safeGet(formData, 'powerMobilityStatus.equipmentRecommendations.chairType')}
                                onChange={(e) => handleInputChange('powerMobilityStatus.equipmentRecommendations.chairType', e.target.value)}
                                label="Recommended Chair Type"
                            >
                                <MenuItem value="power-wheelchair">Power Wheelchair</MenuItem>
                                <MenuItem value="power-scooter">Power Scooter</MenuItem>
                                <MenuItem value="standing-wheelchair">Standing Power Wheelchair</MenuItem>
                                <MenuItem value="pediatric-chair">Pediatric Power Chair</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <FormControl fullWidth>
                            <InputLabel>Drive Configuration</InputLabel>
                            <Select
                                value={safeGet(formData, 'powerMobilityStatus.equipmentRecommendations.driveConfiguration')}
                                onChange={(e) => handleInputChange('powerMobilityStatus.equipmentRecommendations.driveConfiguration', e.target.value)}
                                label="Drive Configuration"
                            >
                                <MenuItem value="rear-wheel">Rear Wheel Drive</MenuItem>
                                <MenuItem value="mid-wheel">Mid Wheel Drive</MenuItem>
                                <MenuItem value="front-wheel">Front Wheel Drive</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>

                    <Grid item xs={12}>
                        <TextField
                            fullWidth
                            label="Seating System Requirements"
                            value={safeGet(formData, 'powerMobilityStatus.equipmentRecommendations.seatingSystem')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.equipmentRecommendations.seatingSystem', e.target.value)}
                            multiline
                            rows={2}
                            placeholder="Cushions, back support, positioning needs..."
                        />
                    </Grid>

                    {/* Electronics & Features */}
                    <Grid item xs={12}>
                        <Typography variant="subtitle1" fontWeight={600}>
                            Electronics & Features
                        </Typography>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <FormControl fullWidth>
                            <FormLabel>Electronic Features</FormLabel>
                            <FormGroup>
                                {Object.entries(safeGet(formData, 'powerMobilityStatus.equipmentRecommendations.electronics', {})).map(([feature, checked]) => (
                                    <FormControlLabel
                                        key={feature}
                                        control={
                                            <Checkbox
                                                checked={checked || false}
                                                onChange={(e) => handleInputChange(`powerMobilityStatus.equipmentRecommendations.electronics.${feature}`, e.target.checked)}
                                            />
                                        }
                                        label={feature.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                                    />
                                ))}
                                {/* Default options if none exist */}
                                {Object.keys(safeGet(formData, 'powerMobilityStatus.equipmentRecommendations.electronics', {})).length === 0 && (
                                    <>
                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    checked={false}
                                                    onChange={(e) => handleInputChange('powerMobilityStatus.equipmentRecommendations.electronics.programmableController', e.target.checked)}
                                                />
                                            }
                                            label="Programmable Controller"
                                        />
                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    checked={false}
                                                    onChange={(e) => handleInputChange('powerMobilityStatus.equipmentRecommendations.electronics.powerSeating', e.target.checked)}
                                                />
                                            }
                                            label="Power Seating"
                                        />
                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    checked={false}
                                                    onChange={(e) => handleInputChange('powerMobilityStatus.equipmentRecommendations.electronics.lights', e.target.checked)}
                                                />
                                            }
                                            label="Lights"
                                        />
                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    checked={false}
                                                    onChange={(e) => handleInputChange('powerMobilityStatus.equipmentRecommendations.electronics.horn', e.target.checked)}
                                                />
                                            }
                                            label="Horn"
                                        />
                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    checked={false}
                                                    onChange={(e) => handleInputChange('powerMobilityStatus.equipmentRecommendations.electronics.speedSettings', e.target.checked)}
                                                />
                                            }
                                            label="Speed Settings"
                                        />
                                    </>
                                )}
                            </FormGroup>
                        </FormControl>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <FormControl fullWidth>
                            <FormLabel>Accessories</FormLabel>
                            <FormGroup>
                                {Object.entries(safeGet(formData, 'powerMobilityStatus.equipmentRecommendations.accessories', {})).map(([accessory, checked]) => (
                                    <FormControlLabel
                                        key={accessory}
                                        control={
                                            <Checkbox
                                                checked={checked || false}
                                                onChange={(e) => handleInputChange(`powerMobilityStatus.equipmentRecommendations.accessories.${accessory}`, e.target.checked)}
                                            />
                                        }
                                        label={accessory.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                                    />
                                ))}
                                {/* Default options if none exist */}
                                {Object.keys(safeGet(formData, 'powerMobilityStatus.equipmentRecommendations.accessories', {})).length === 0 && (
                                    <>
                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    checked={false}
                                                    onChange={(e) => handleInputChange('powerMobilityStatus.equipmentRecommendations.accessories.cupHolder', e.target.checked)}
                                                />
                                            }
                                            label="Cup Holder"
                                        />
                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    checked={false}
                                                    onChange={(e) => handleInputChange('powerMobilityStatus.equipmentRecommendations.accessories.bagHolder', e.target.checked)}
                                                />
                                            }
                                            label="Bag Holder"
                                        />
                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    checked={false}
                                                    onChange={(e) => handleInputChange('powerMobilityStatus.equipmentRecommendations.accessories.weatherProtection', e.target.checked)}
                                                />
                                            }
                                            label="Weather Protection"
                                        />
                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    checked={false}
                                                    onChange={(e) => handleInputChange('powerMobilityStatus.equipmentRecommendations.accessories.antiTip', e.target.checked)}
                                                />
                                            }
                                            label="Anti Tip"
                                        />
                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    checked={false}
                                                    onChange={(e) => handleInputChange('powerMobilityStatus.equipmentRecommendations.accessories.rearViewMirror', e.target.checked)}
                                                />
                                            }
                                            label="Rear View Mirror"
                                        />
                                    </>
                                )}
                            </FormGroup>
                        </FormControl>
                    </Grid>

                    {/* Funding */}
                    <Grid item xs={12}>
                        <Typography variant="subtitle1" fontWeight={600}>
                            Funding Information
                        </Typography>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <FormControl fullWidth>
                            <InputLabel>Primary Funding Source</InputLabel>
                            <Select
                                value={safeGet(formData, 'powerMobilityStatus.equipmentRecommendations.funding.primarySource')}
                                onChange={(e) => handleInputChange('powerMobilityStatus.equipmentRecommendations.funding.primarySource', e.target.value)}
                                label="Primary Funding Source"
                            >
                                <MenuItem value="medicare">Medicare</MenuItem>
                                <MenuItem value="medicaid">Medicaid</MenuItem>
                                <MenuItem value="private-insurance">Private Insurance</MenuItem>
                                <MenuItem value="veterans-affairs">Veterans Affairs</MenuItem>
                                <MenuItem value="workers-comp">Workers Compensation</MenuItem>
                                <MenuItem value="private-pay">Private Pay</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Secondary Funding Source"
                            value={safeGet(formData, 'powerMobilityStatus.equipmentRecommendations.funding.secondarySource')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.equipmentRecommendations.funding.secondarySource', e.target.value)}
                            placeholder="If applicable..."
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Expected Timeline"
                            value={safeGet(formData, 'powerMobilityStatus.equipmentRecommendations.funding.timeline')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.equipmentRecommendations.funding.timeline', e.target.value)}
                            placeholder="Expected delivery timeframe..."
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Estimated Cost"
                            value={safeGet(formData, 'powerMobilityStatus.equipmentRecommendations.funding.estimatedCost')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.equipmentRecommendations.funding.estimatedCost', e.target.value)}
                            placeholder="Total estimated cost..."
                        />
                    </Grid>

                    <Grid item xs={12}>
                        <TextField
                            fullWidth
                            label="Funding Barriers"
                            value={safeGet(formData, 'powerMobilityStatus.equipmentRecommendations.funding.barriers')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.equipmentRecommendations.funding.barriers', e.target.value)}
                            multiline
                            rows={2}
                            placeholder="Prior authorization, coverage limitations..."
                        />
                    </Grid>
                </Grid>
            </CardContent>
        </Card>
    );
};

export default EquipmentRecommendationsSection;