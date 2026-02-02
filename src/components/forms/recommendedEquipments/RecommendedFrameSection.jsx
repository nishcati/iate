// src/components/assessments/forms/equipment-recommendations/RecommendedFrameSection.jsx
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
    Divider
} from '@mui/material';
import { Settings as SettingsIcon } from '@mui/icons-material';

const RecommendedFrameSection = ({ formData, handleInputChange, safeGet, errors }) => {
    return (
        <Card variant="outlined">
            <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <SettingsIcon sx={{ mr: 1, color: 'primary.main' }} />
                    <Typography variant="h6" fontWeight={600}>
                        Recommended Frame Specifications
                    </Typography>
                </Box>
                
                <Grid container spacing={2}>
                    {/* Basic Frame Configuration */}
                    <Grid item xs={12}>
                        <Typography variant="subtitle1" fontWeight={600}>
                            Basic Frame Configuration
                        </Typography>
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <FormControl fullWidth>
                            <InputLabel>Frame Style</InputLabel>
                            <Select
                                value={safeGet(formData, 'recommendations.recommendedFrame.style')}
                                onChange={(e) => handleInputChange('recommendations.recommendedFrame.style', e.target.value)}
                                label="Frame Style"
                            >
                                <MenuItem value="regular">Regular</MenuItem>
                                <MenuItem value="hemi">Hemi</MenuItem>
                                <MenuItem value="kids">Kids</MenuItem>
                                <MenuItem value="adult">Adult</MenuItem>
                                <MenuItem value="tall">Tall</MenuItem>
                                <MenuItem value="one-arm-drive">One Arm Drive</MenuItem>
                                <MenuItem value="tilt-in-space">Tilt in Space</MenuItem>
                                <MenuItem value="folding">Folding</MenuItem>
                                <MenuItem value="rigid">Rigid</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <FormControl fullWidth>
                            <InputLabel>Arm Rests</InputLabel>
                            <Select
                                value={safeGet(formData, 'recommendations.recommendedFrame.armRests')}
                                onChange={(e) => handleInputChange('recommendations.recommendedFrame.armRests', e.target.value)}
                                label="Arm Rests"
                            >
                                <MenuItem value="desk">Desk</MenuItem>
                                <MenuItem value="full-length">Full-length</MenuItem>
                                <MenuItem value="fixed">Fixed</MenuItem>
                                <MenuItem value="height-adjustable">Height adjustable</MenuItem>
                                <MenuItem value="tube">Tube</MenuItem>
                                <MenuItem value="omit">Omit</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <FormControl fullWidth>
                            <InputLabel>Footrest Hangers</InputLabel>
                            <Select
                                value={safeGet(formData, 'recommendations.recommendedFrame.footrestHangers')}
                                onChange={(e) => handleInputChange('recommendations.recommendedFrame.footrestHangers', e.target.value)}
                                label="Footrest Hangers"
                            >
                                <MenuItem value="90-degree">90°</MenuItem>
                                <MenuItem value="70-degree">70°</MenuItem>
                                <MenuItem value="60-degree">60°</MenuItem>
                                <MenuItem value="elevating">Elevating</MenuItem>
                                <MenuItem value="smart-leg">Smart Leg</MenuItem>
                                <MenuItem value="removable">Removable</MenuItem>
                                <MenuItem value="fixed">Fixed</MenuItem>
                                <MenuItem value="omit">Omit</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <FormControl fullWidth>
                            <InputLabel>Footplates</InputLabel>
                            <Select
                                value={safeGet(formData, 'recommendations.recommendedFrame.footplates')}
                                onChange={(e) => handleInputChange('recommendations.recommendedFrame.footplates', e.target.value)}
                                label="Footplates"
                            >
                                <MenuItem value="standard">Standard</MenuItem>
                                <MenuItem value="angle-adjustable">Angle adjustable</MenuItem>
                                <MenuItem value="fixed">Fixed</MenuItem>
                                <MenuItem value="flip-up">Flip-up</MenuItem>
                                <MenuItem value="swing-away">Swing away</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <FormControl fullWidth>
                            <InputLabel>Rear Wheels</InputLabel>
                            <Select
                                value={safeGet(formData, 'recommendations.recommendedFrame.rearWheels')}
                                onChange={(e) => handleInputChange('recommendations.recommendedFrame.rearWheels', e.target.value)}
                                label="Rear Wheels"
                            >
                                <MenuItem value="pneumatic">Pneumatic</MenuItem>
                                <MenuItem value="solid">Solid</MenuItem>
                                <MenuItem value="12-inch">12"</MenuItem>
                                <MenuItem value="20-inch">20"</MenuItem>
                                <MenuItem value="22-inch">22"</MenuItem>
                                <MenuItem value="24-inch">24"</MenuItem>
                                <MenuItem value="26-inch">26"</MenuItem>
                                <MenuItem value="spoke">Spoke</MenuItem>
                                <MenuItem value="mag">Mag</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <FormControl fullWidth>
                            <InputLabel>Front Casters</InputLabel>
                            <Select
                                value={safeGet(formData, 'recommendations.recommendedFrame.frontCasters')}
                                onChange={(e) => handleInputChange('recommendations.recommendedFrame.frontCasters', e.target.value)}
                                label="Front Casters"
                            >
                                <MenuItem value="pneumatic">Pneumatic</MenuItem>
                                <MenuItem value="solid">Solid</MenuItem>
                                <MenuItem value="3-inch">3"</MenuItem>
                                <MenuItem value="5-inch">5"</MenuItem>
                                <MenuItem value="6-inch">6"</MenuItem>
                                <MenuItem value="8-inch">8"</MenuItem>
                                <MenuItem value="10-inch">10"</MenuItem>
                                <MenuItem value="12-inch">12"</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>

                    {/* Dimensions */}
                    <Grid item xs={12}>
                        <Divider sx={{ my: 2 }} />
                        <Typography variant="subtitle1" fontWeight={600}>
                            Frame Dimensions
                        </Typography>
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            label="Seat Width"
                            value={safeGet(formData, 'recommendations.recommendedFrame.seatWidth')}
                            onChange={(e) => handleInputChange('recommendations.recommendedFrame.seatWidth', e.target.value)}
                            placeholder="e.g., 18\, 20\, Custom"
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            label="Seat Depth"
                            value={safeGet(formData, 'recommendations.recommendedFrame.seatDepth')}
                            onChange={(e) => handleInputChange('recommendations.recommendedFrame.seatDepth', e.target.value)}
                            placeholder="e.g., 16\, 18\, Custom"
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            label="Back Height"
                            value={safeGet(formData, 'recommendations.recommendedFrame.backHeight')}
                            onChange={(e) => handleInputChange('recommendations.recommendedFrame.backHeight', e.target.value)}
                            placeholder="e.g., 14\, 16\, Custom"
                        />
                    </Grid>

                    {/* Brakes & Safety */}
                    <Grid item xs={12}>
                        <Divider sx={{ my: 2 }} />
                        <Typography variant="subtitle1" fontWeight={600}>
                            Brakes & Safety Features
                        </Typography>
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <FormControl fullWidth>
                            <InputLabel>Brakes</InputLabel>
                            <Select
                                value={safeGet(formData, 'recommendations.recommendedFrame.brakes')}
                                onChange={(e) => handleInputChange('recommendations.recommendedFrame.brakes', e.target.value)}
                                label="Brakes"
                            >
                                <MenuItem value="push">Push</MenuItem>
                                <MenuItem value="pull">Pull</MenuItem>
                                <MenuItem value="high-mount">High Mount</MenuItem>
                                <MenuItem value="low-mount">Low Mount</MenuItem>
                                <MenuItem value="extension">Extension</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <FormControl fullWidth>
                            <InputLabel>Brake Extensions</InputLabel>
                            <Select
                                value={safeGet(formData, 'recommendations.recommendedFrame.brakeExtensions')}
                                onChange={(e) => handleInputChange('recommendations.recommendedFrame.brakeExtensions', e.target.value)}
                                label="Brake Extensions"
                            >
                                <MenuItem value="L">Left</MenuItem>
                                <MenuItem value="R">Right</MenuItem>
                                <MenuItem value="Both">Both</MenuItem>
                                <MenuItem value="None">None</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <Box sx={{ mt: 1 }}>
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        checked={safeGet(formData, 'recommendations.recommendedFrame.antiTippers', false)}
                                        onChange={(e) => handleInputChange('recommendations.recommendedFrame.antiTippers', e.target.checked)}
                                    />
                                }
                                label="Anti-Tippers"
                            />
                        </Box>
                    </Grid>

                    {/* Advanced Features */}
                    <Grid item xs={12}>
                        <Divider sx={{ my: 2 }} />
                        <Typography variant="subtitle1" fontWeight={600}>
                            Advanced Features
                        </Typography>
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <FormControl fullWidth>
                            <InputLabel>Tilt in Space</InputLabel>
                            <Select
                                value={safeGet(formData, 'recommendations.recommendedFrame.tiltInSpace')}
                                onChange={(e) => handleInputChange('recommendations.recommendedFrame.tiltInSpace', e.target.value)}
                                label="Tilt in Space"
                            >
                                <MenuItem value="manual">Manual</MenuItem>
                                <MenuItem value="power">Power</MenuItem>
                                <MenuItem value="omit">Omit</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <FormControl fullWidth>
                            <InputLabel>Recline</InputLabel>
                            <Select
                                value={safeGet(formData, 'recommendations.recommendedFrame.recline')}
                                onChange={(e) => handleInputChange('recommendations.recommendedFrame.recline', e.target.value)}
                                label="Recline"
                            >
                                <MenuItem value="manual">Manual</MenuItem>
                                <MenuItem value="power">Power</MenuItem>
                                <MenuItem value="omit">Omit</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <Box sx={{ mt: 1 }}>
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        checked={safeGet(formData, 'recommendations.recommendedFrame.transitOption', false)}
                                        onChange={(e) => handleInputChange('recommendations.recommendedFrame.transitOption', e.target.checked)}
                                    />
                                }
                                label="Transit Option"
                            />
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        checked={safeGet(formData, 'recommendations.recommendedFrame.extensionHandles', false)}
                                        onChange={(e) => handleInputChange('recommendations.recommendedFrame.extensionHandles', e.target.checked)}
                                    />
                                }
                                label="Extension Handles"
                            />
                        </Box>
                    </Grid>

                    {/* Power Chair Options */}
                    <Grid item xs={12}>
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={safeGet(formData, 'recommendations.recommendedFrame.powerChair', false)}
                                    onChange={(e) => handleInputChange('recommendations.recommendedFrame.powerChair', e.target.checked)}
                                />
                            }
                            label="Power Chair Configuration"
                        />
                    </Grid>

                    {safeGet(formData, 'recommendations.recommendedFrame.powerChair') && (
                        <>
                            <Grid item xs={12}>
                                <Divider sx={{ my: 2 }} />
                                <Typography variant="subtitle1" fontWeight={600}>
                                    Power Chair Specifications
                                </Typography>
                            </Grid>

                            <Grid item xs={12} md={4}>
                                <FormControl fullWidth>
                                    <InputLabel>Battery Type</InputLabel>
                                    <Select
                                        value={safeGet(formData, 'recommendations.recommendedFrame.batteryType')}
                                        onChange={(e) => handleInputChange('recommendations.recommendedFrame.batteryType', e.target.value)}
                                        label="Battery Type"
                                    >
                                        <MenuItem value="sealed-lead-acid">Sealed Lead Acid</MenuItem>
                                        <MenuItem value="gel-cell">Gel Cell</MenuItem>
                                        <MenuItem value="agm">AGM</MenuItem>
                                        <MenuItem value="lithium-ion">Lithium Ion</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>

                            <Grid item xs={12} md={4}>
                                <FormControl fullWidth>
                                    <InputLabel>Joystick Mount</InputLabel>
                                    <Select
                                        value={safeGet(formData, 'recommendations.recommendedFrame.joystickMount')}
                                        onChange={(e) => handleInputChange('recommendations.recommendedFrame.joystickMount', e.target.value)}
                                        label="Joystick Mount"
                                    >
                                        <MenuItem value="right">Right</MenuItem>
                                        <MenuItem value="left">Left</MenuItem>
                                        <MenuItem value="center">Center</MenuItem>
                                        <MenuItem value="swing-away">Swing away</MenuItem>
                                        <MenuItem value="fixed">Fixed</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>

                            <Grid item xs={12} md={4}>
                                <FormControl fullWidth>
                                    <InputLabel>Joystick Handle</InputLabel>
                                    <Select
                                        value={safeGet(formData, 'recommendations.recommendedFrame.joystickHandle')}
                                        onChange={(e) => handleInputChange('recommendations.recommendedFrame.joystickHandle', e.target.value)}
                                        label="Joystick Handle"
                                    >
                                        <MenuItem value="ball">Ball</MenuItem>
                                        <MenuItem value="t-style">T-Style</MenuItem>
                                        <MenuItem value="straight-stick">Straight Stick</MenuItem>
                                        <MenuItem value="mini-ball">Mini Ball</MenuItem>
                                        <MenuItem value="specialty">Specialty</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <FormControl fullWidth>
                                    <InputLabel>Programmable By</InputLabel>
                                    <Select
                                        value={safeGet(formData, 'recommendations.recommendedFrame.programmableBy')}
                                        onChange={(e) => handleInputChange('recommendations.recommendedFrame.programmableBy', e.target.value)}
                                        label="Programmable By"
                                    >
                                        <MenuItem value="user">User</MenuItem>
                                        <MenuItem value="dealer">Dealer</MenuItem>
                                        <MenuItem value="both">Both</MenuItem>
                                        <MenuItem value="na">N/A</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    label="Computer/AAC Mount"
                                    value={safeGet(formData, 'recommendations.recommendedFrame.computerAACMount')}
                                    onChange={(e) => handleInputChange('recommendations.recommendedFrame.computerAACMount', e.target.value)}
                                    placeholder="Describe computer or AAC mounting requirements..."
                                />
                            </Grid>
                        </>
                    )}
                </Grid>
            </CardContent>
        </Card>
    );
};

export default RecommendedFrameSection;