// src/components/assessments/power-mobility/CognitiveAssessmentSection.jsx
import React from 'react';
import {
    Grid,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Typography,
    Card,
    CardContent,
    Box
} from '@mui/material';
import { Psychology as PsychologyIcon } from '@mui/icons-material';

const CognitiveAssessmentSection = ({ formData, handleInputChange, safeGet, errors }) => {
    return (
        <Card variant="outlined">
            <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <PsychologyIcon sx={{ mr: 1, color: 'primary.main' }} />
                    <Typography variant="h6" fontWeight={600}>
                        C. Cognitive & Perceptual Assessment
                    </Typography>
                </Box>
                
                <Grid container spacing={2}>
                    {/* Cognitive Function */}
                    <Grid item xs={12}>
                        <Typography variant="subtitle1" fontWeight={600}>
                            Cognitive Function
                        </Typography>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Attention/Concentration"
                            value={safeGet(formData, 'powerMobilityStatus.cognitiveAssessment.cognitiveFunction.attention')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.cognitiveAssessment.cognitiveFunction.attention', e.target.value)}
                            placeholder="Sustained, divided attention ability..."
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Memory Function"
                            value={safeGet(formData, 'powerMobilityStatus.cognitiveAssessment.cognitiveFunction.memory')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.cognitiveAssessment.cognitiveFunction.memory', e.target.value)}
                            placeholder="Short-term, long-term, working memory..."
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Problem Solving"
                            value={safeGet(formData, 'powerMobilityStatus.cognitiveAssessment.cognitiveFunction.problemSolving')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.cognitiveAssessment.cognitiveFunction.problemSolving', e.target.value)}
                            placeholder="Ability to solve novel problems..."
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Executive Function"
                            value={safeGet(formData, 'powerMobilityStatus.cognitiveAssessment.cognitiveFunction.executiveFunction')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.cognitiveAssessment.cognitiveFunction.executiveFunction', e.target.value)}
                            placeholder="Planning, organization, decision making..."
                        />
                    </Grid>

                    {/* Safety Awareness */}
                    <Grid item xs={12}>
                        <Typography variant="subtitle1" fontWeight={600}>
                            Safety Awareness & Judgment
                        </Typography>
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <FormControl fullWidth>
                            <InputLabel>Safety Awareness Level</InputLabel>
                            <Select
                                value={safeGet(formData, 'powerMobilityStatus.cognitiveAssessment.safetyAwareness.level')}
                                onChange={(e) => handleInputChange('powerMobilityStatus.cognitiveAssessment.safetyAwareness.level', e.target.value)}
                                label="Safety Awareness Level"
                            >
                                <MenuItem value="excellent">Excellent</MenuItem>
                                <MenuItem value="good">Good</MenuItem>
                                <MenuItem value="fair">Fair</MenuItem>
                                <MenuItem value="poor">Poor</MenuItem>
                                <MenuItem value="unsafe">Unsafe</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>

                    <Grid item xs={12} md={8}>
                        <TextField
                            fullWidth
                            label="Risk Assessment Ability"
                            value={safeGet(formData, 'powerMobilityStatus.cognitiveAssessment.safetyAwareness.riskAssessment')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.cognitiveAssessment.safetyAwareness.riskAssessment', e.target.value)}
                            placeholder="Can identify and respond to hazards..."
                        />
                    </Grid>

                    {/* Learning Capacity */}
                    <Grid item xs={12}>
                        <Typography variant="subtitle1" fontWeight={600}>
                            Learning Capacity
                        </Typography>
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            label="Instruction Following"
                            value={safeGet(formData, 'powerMobilityStatus.cognitiveAssessment.learningCapacity.instructionFollowing')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.cognitiveAssessment.learningCapacity.instructionFollowing', e.target.value)}
                            placeholder="1-step, multi-step instructions..."
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            label="Retention Ability"
                            value={safeGet(formData, 'powerMobilityStatus.cognitiveAssessment.learningCapacity.retentionAbility')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.cognitiveAssessment.learningCapacity.retentionAbility', e.target.value)}
                            placeholder="Retention from session to session..."
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            label="Adaptation Skills"
                            value={safeGet(formData, 'powerMobilityStatus.cognitiveAssessment.learningCapacity.adaptationSkills')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.cognitiveAssessment.learningCapacity.adaptationSkills', e.target.value)}
                            placeholder="Adapting to new environments..."
                        />
                    </Grid>

                    {/* Perceptual Skills */}
                    <Grid item xs={12}>
                        <Typography variant="subtitle1" fontWeight={600}>
                            Perceptual Skills
                        </Typography>
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            label="Spatial Awareness"
                            value={safeGet(formData, 'powerMobilityStatus.cognitiveAssessment.perceptualSkills.spatialAwareness')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.cognitiveAssessment.perceptualSkills.spatialAwareness', e.target.value)}
                            placeholder="Understanding of space and distance..."
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            label="Depth Perception"
                            value={safeGet(formData, 'powerMobilityStatus.cognitiveAssessment.perceptualSkills.depthPerception')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.cognitiveAssessment.perceptualSkills.depthPerception', e.target.value)}
                            placeholder="Ability to judge distances..."
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            label="Body Scheme"
                            value={safeGet(formData, 'powerMobilityStatus.cognitiveAssessment.perceptualSkills.bodyScheme')}
                            onChange={(e) => handleInputChange('powerMobilityStatus.cognitiveAssessment.perceptualSkills.bodyScheme', e.target.value)}
                            placeholder="Body awareness and positioning..."
                        />
                    </Grid>
                </Grid>
            </CardContent>
        </Card>
    );
};

export default CognitiveAssessmentSection;