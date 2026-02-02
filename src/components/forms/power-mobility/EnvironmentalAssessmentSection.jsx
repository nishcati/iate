// src/components/assessments/power-mobility/EnvironmentalAssessmentSection.jsx
import React from 'react';
import {
    Grid,
    TextField,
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
import { Home as HomeIcon } from '@mui/icons-material';

const EnvironmentalAssessmentSection = ({ formData, handleInputChange, handleArrayChange, safeGet, errors }) => {
    return (
        <Card variant="outlined">
            <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <HomeIcon sx={{ mr: 1, color: 'primary.main' }} />
                    <Typography variant="h6" fontWeight={600}>
                        F. Environmental Assessment
                    </Typography>
                </Box>
                
                <Grid container spacing={2}>
                    {/* Home Environment */}
                    <Grid item xs={12}>
                        <Typography variant="subtitle1" fontWeight={600}>
                            Home Environment
                        </Typography>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Entryways & Access"
                            value={safeGet(formData, 'powerMobilityStatus.environmentalAssessment.homeEnvironment.entryways')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.environmentalAssessment.homeEnvironment.entryways', e.target.value)}
                            placeholder="Ramps, stairs, door width..."
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Internal Doorways"
                            value={safeGet(formData, 'powerMobilityStatus.environmentalAssessment.homeEnvironment.doorways')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.environmentalAssessment.homeEnvironment.doorways', e.target.value)}
                            placeholder="Width measurements, thresholds..."
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Flooring Types"
                            value={safeGet(formData, 'powerMobilityStatus.environmentalAssessment.homeEnvironment.flooring')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.environmentalAssessment.homeEnvironment.flooring', e.target.value)}
                            placeholder="Carpet, hardwood, tile, rugs..."
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Furniture & Space"
                            value={safeGet(formData, 'powerMobilityStatus.environmentalAssessment.homeEnvironment.furniture')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.environmentalAssessment.homeEnvironment.furniture', e.target.value)}
                            placeholder="Turning radius, maneuvering space..."
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Bathroom Access"
                            value={safeGet(formData, 'powerMobilityStatus.environmentalAssessment.homeEnvironment.bathroom')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.environmentalAssessment.homeEnvironment.bathroom', e.target.value)}
                            placeholder="Door width, turning space, accessibility..."
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Bedroom Access"
                            value={safeGet(formData, 'powerMobilityStatus.environmentalAssessment.homeEnvironment.bedroom')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.environmentalAssessment.homeEnvironment.bedroom', e.target.value)}
                            placeholder="Bed transfers, clothing access..."
                        />
                    </Grid>

                    {/* Community Environment */}
                    <Grid item xs={12}>
                        <Typography variant="subtitle1" fontWeight={600}>
                            Community Environment
                        </Typography>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Transportation"
                            value={safeGet(formData, 'powerMobilityStatus.environmentalAssessment.communityEnvironment.transportation')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.environmentalAssessment.communityEnvironment.transportation', e.target.value)}
                            placeholder="Vehicle access, public transit..."
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Public Spaces"
                            value={safeGet(formData, 'powerMobilityStatus.environmentalAssessment.communityEnvironment.publicSpaces')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.environmentalAssessment.communityEnvironment.publicSpaces', e.target.value)}
                            placeholder="Stores, restaurants, sidewalks..."
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Workplace Access"
                            value={safeGet(formData, 'powerMobilityStatus.environmentalAssessment.communityEnvironment.workplace')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.environmentalAssessment.communityEnvironment.workplace', e.target.value)}
                            placeholder="Work environment considerations..."
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Recreation Access"
                            value={safeGet(formData, 'powerMobilityStatus.environmentalAssessment.communityEnvironment.recreation')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.environmentalAssessment.communityEnvironment.recreation', e.target.value)}
                            placeholder="Parks, sports facilities, entertainment..."
                        />
                    </Grid>

                    {/* Barriers */}
                    <Grid item xs={12}>
                        <Typography variant="subtitle1" fontWeight={600}>
                            Identified Barriers
                        </Typography>
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <FormControl fullWidth>
                            <FormLabel>Physical Barriers</FormLabel>
                            <FormGroup>
                                {['stairs', 'narrow-doors', 'high-thresholds', 'uneven-surfaces', 'limited-turning-space'].map((barrier) => (
                                    <FormControlLabel
                                        key={barrier}
                                        control={
                                            <Checkbox
                                                checked={safeGet(formData, 'powerMobilityStatus.environmentalAssessment.barriers.physical', []).includes(barrier)}
                                                onChange={(e) => handleArrayChange('powerMobilityStatus.environmentalAssessment.barriers.physical', barrier, e.target.checked)}
                                            />
                                        }
                                        label={barrier.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                    />
                                ))}
                            </FormGroup>
                        </FormControl>
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <FormControl fullWidth>
                            <FormLabel>Attitudinal Barriers</FormLabel>
                            <FormGroup>
                                {['family-resistance', 'public-attitudes', 'staff-concerns', 'independence-fears'].map((barrier) => (
                                    <FormControlLabel
                                        key={barrier}
                                        control={
                                            <Checkbox
                                                checked={safeGet(formData, 'powerMobilityStatus.environmentalAssessment.barriers.attitudinal', []).includes(barrier)}
                                                onChange={(e) => handleArrayChange('powerMobilityStatus.environmentalAssessment.barriers.attitudinal', barrier, e.target.checked)}
                                            />
                                        }
                                        label={barrier.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                    />
                                ))}
                            </FormGroup>
                        </FormControl>
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <FormControl fullWidth>
                            <FormLabel>Financial Barriers</FormLabel>
                            <FormGroup>
                                {['insurance-coverage', 'copay-costs', 'maintenance-costs', 'home-modifications'].map((barrier) => (
                                    <FormControlLabel
                                        key={barrier}
                                        control={
                                            <Checkbox
                                                checked={safeGet(formData, 'powerMobilityStatus.environmentalAssessment.barriers.financial', []).includes(barrier)}
                                                onChange={(e) => handleArrayChange('powerMobilityStatus.environmentalAssessment.barriers.financial', barrier, e.target.checked)}
                                            />
                                        }
                                        label={barrier.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                    />
                                ))}
                            </FormGroup>
                        </FormControl>
                    </Grid>
                </Grid>
            </CardContent>
        </Card>
    );
};

export default EnvironmentalAssessmentSection;