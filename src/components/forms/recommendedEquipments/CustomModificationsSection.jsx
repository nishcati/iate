// src/components/assessments/forms/equipment-recommendations/CustomModificationsSection.jsx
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
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Divider
} from '@mui/material';
import {
    ExpandMore as ExpandMoreIcon,
    Build as BuildIcon
} from '@mui/icons-material';

const CustomModificationsSection = ({ formData, handleInputChange, safeGet, errors }) => {
    const renderModificationCard = (title, prefix, fields) => (
        <Accordion sx={{width:"100%"}}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography variant="subtitle1" fontWeight={600}>
                    {title}
                </Typography>
            </AccordionSummary>
            <AccordionDetails>
                <Grid container spacing={2}>
                    {fields.map((field) => (
                        <Grid item xs={12} md={field.fullWidth ? 12 : 6} key={field.name}>
                            {field.type === 'checkbox' ? (
                                <FormControlLabel
                                    control={
                                        <Checkbox
                                            checked={safeGet(formData, `${prefix}.${field.name}`, false)}
                                            onChange={(e) => handleInputChange(`${prefix}.${field.name}`, e.target.checked)}
                                        />
                                    }
                                    label={field.label}
                                />
                            ) : field.type === 'select' ? (
                                <FormControl fullWidth>
                                    <InputLabel>{field.label}</InputLabel>
                                    <Select
                                        value={safeGet(formData, `${prefix}.${field.name}`)}
                                        onChange={(e) => handleInputChange(`${prefix}.${field.name}`, e.target.value)}
                                        label={field.label}
                                    >
                                        {field.options.map((option) => (
                                            <MenuItem key={option.value} value={option.value}>
                                                {option.label}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            ) : (
                                <TextField
                                    fullWidth
                                    label={field.label}
                                    value={safeGet(formData, `${prefix}.${field.name}`)}
                                    onChange={(e) => handleInputChange(`${prefix}.${field.name}`, e.target.value)}
                                    placeholder={field.placeholder}
                                    multiline={field.multiline}
                                    rows={field.rows || 1}
                                />
                            )}
                        </Grid>
                    ))}
                </Grid>
            </AccordionDetails>
        </Accordion>
    );

    return (
        <Card variant="outlined">
            <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <BuildIcon sx={{ mr: 1, color: 'primary.main' }} />
                    <Typography variant="h6" fontWeight={600}>
                        Custom Modifications & Positioning
                    </Typography>
                </Box>
                
                <Grid container spacing={2}>
                    {/* Solid Seat Modifications */}
                    {renderModificationCard(
                        'Solid Seat Configuration',
                        'recommendations.customModifications.solidSeat',
                        [
                            { name: 'removable', label: 'Removable', type: 'checkbox' },
                            { name: 'fixed', label: 'Fixed', type: 'checkbox' },
                            {
                                name: 'splitLength',
                                label: 'Split Length',
                                type: 'select',
                                options: [
                                    { value: '', label: 'None' },
                                    { value: 'right', label: 'Right' },
                                    { value: 'left', label: 'Left' },
                                    { value: 'both', label: 'Both' }
                                ]
                            },
                            {
                                name: 'hardware',
                                label: 'Hardware Type',
                                type: 'select',
                                options: [
                                    { value: '', label: 'Select...' },
                                    { value: 'fixed', label: 'Fixed' },
                                    { value: 'adjustable', label: 'Adjustable' },
                                    { value: 'quick-release', label: 'Quick Release' }
                                ]
                            },
                            {
                                name: 'foamType',
                                label: 'Foam Type',
                                type: 'select',
                                options: [
                                    { value: '', label: 'Select...' },
                                    { value: 'standard-foam', label: 'Standard Foam' },
                                    { value: 'high-density', label: 'High Density' },
                                    { value: 'memory-foam', label: 'Memory Foam' },
                                    { value: 'gel-insert', label: 'Gel Insert' }
                                ]
                            },
                            {
                                name: 'thickness',
                                label: 'Thickness',
                                type: 'select',
                                options: [
                                    { value: '', label: 'Select...' },
                                    { value: '0.5-inch', label: '½"' },
                                    { value: '1-inch', label: '1"' },
                                    { value: '2-inch', label: '2"' },
                                    { value: '3-inch', label: '3"' },
                                    { value: '4-inch', label: '4"' }
                                ]
                            },
                            {
                                name: 'cover',
                                label: 'Cover Material',
                                type: 'select',
                                options: [
                                    { value: '', label: 'Select...' },
                                    { value: 'vinyl', label: 'Vinyl' },
                                    { value: 'fabric', label: 'Fabric' },
                                    { value: 'leather', label: 'Leather' },
                                    { value: 'antimicrobial', label: 'Antimicrobial' }
                                ]
                            },
                            { name: 'color', label: 'Color', placeholder: 'Specify color preference...' },
                            { name: 'justification', label: 'Medical Justification', placeholder: 'Clinical justification for solid seat...', multiline: true, rows: 3, fullWidth: true }
                        ]
                    )}

                    {/* Solid Back Modifications */}
                    {renderModificationCard(
                        'Solid Back Configuration',
                        'recommendations.customModifications.solidBack',
                        [
                            { name: 'removable', label: 'Removable', type: 'checkbox' },
                            { name: 'fixed', label: 'Fixed', type: 'checkbox' },
                            {
                                name: 'style',
                                label: 'Back Style',
                                type: 'select',
                                options: [
                                    { value: '', label: 'Select...' },
                                    { value: 'i-back', label: 'I Back' },
                                    { value: 't-back', label: 'T Back' },
                                    { value: 'straight', label: 'Straight' },
                                    { value: 'curved', label: 'Curved' }
                                ]
                            },
                            {
                                name: 'hardware',
                                label: 'Hardware Type',
                                type: 'select',
                                options: [
                                    { value: '', label: 'Select...' },
                                    { value: 'fixed', label: 'Fixed' },
                                    { value: 'adjustable', label: 'Adjustable' },
                                    { value: 'quick-release', label: 'Quick Release' }
                                ]
                            },
                            {
                                name: 'foamType',
                                label: 'Foam Type',
                                type: 'select',
                                options: [
                                    { value: '', label: 'Select...' },
                                    { value: 'standard-foam', label: 'Standard Foam' },
                                    { value: 'high-density', label: 'High Density' },
                                    { value: 'memory-foam', label: 'Memory Foam' },
                                    { value: 'gel-insert', label: 'Gel Insert' }
                                ]
                            },
                            {
                                name: 'thickness',
                                label: 'Thickness',
                                type: 'select',
                                options: [
                                    { value: '', label: 'Select...' },
                                    { value: '0.5-inch', label: '½"' },
                                    { value: '1-inch', label: '1"' },
                                    { value: '2-inch', label: '2"' },
                                    { value: '3-inch', label: '3"' },
                                    { value: '4-inch', label: '4"' }
                                ]
                            },
                            {
                                name: 'cover',
                                label: 'Cover Material',
                                type: 'select',
                                options: [
                                    { value: '', label: 'Select...' },
                                    { value: 'vinyl', label: 'Vinyl' },
                                    { value: 'fabric', label: 'Fabric' },
                                    { value: 'leather', label: 'Leather' },
                                    { value: 'antimicrobial', label: 'Antimicrobial' }
                                ]
                            },
                            { name: 'color', label: 'Color', placeholder: 'Specify color preference...' },
                            { name: 'justification', label: 'Medical Justification', placeholder: 'Clinical justification for solid back...', multiline: true, rows: 3, fullWidth: true }
                        ]
                    )}

                    {/* Positioning Belt */}
                    {renderModificationCard(
                        'Positioning Belt',
                        'recommendations.customModifications.positioningBelt',
                        [
                            {
                                name: 'type',
                                label: 'Belt Type',
                                type: 'select',
                                options: [
                                    { value: '', label: 'Select...' },
                                    { value: 'buckle', label: 'Buckle' },
                                    { value: 'airplane', label: 'Airplane' },
                                    { value: 'velcro', label: 'Velcro' },
                                    { value: 'plastic', label: 'Plastic' },
                                    { value: 'metal', label: 'Metal' }
                                ]
                            },
                            {
                                name: 'width',
                                label: 'Width',
                                type: 'select',
                                options: [
                                    { value: '', label: 'Select...' },
                                    { value: '1-inch', label: '1"' },
                                    { value: '1.5-inch', label: '1½"' },
                                    { value: '2-inch', label: '2"' }
                                ]
                            },
                            { name: 'padded', label: 'Padded', type: 'checkbox' },
                            { name: 'justification', label: 'Medical Justification', placeholder: 'Clinical justification for positioning belt...', multiline: true, rows: 3, fullWidth: true }
                        ]
                    )}

                    {/* Lateral Trunk Supports */}
                    {renderModificationCard(
                        'Lateral Trunk Supports',
                        'recommendations.customModifications.lateralTrunkSupports',
                        [
                            {
                                name: 'type',
                                label: 'Support Type',
                                type: 'select',
                                options: [
                                    { value: '', label: 'Select...' },
                                    { value: 'fixed', label: 'Fixed' },
                                    { value: 'removable', label: 'Removable' },
                                    { value: 'swing-away', label: 'Swing away' }
                                ]
                            },
                            { name: 'padSize', label: 'Pad Size', placeholder: 'e.g., 4" x 6"' },
                            {
                                name: 'style',
                                label: 'Style',
                                type: 'select',
                                options: [
                                    { value: '', label: 'Select...' },
                                    { value: 'straight', label: 'Straight' },
                                    { value: 'curved', label: 'Curved' }
                                ]
                            },
                            { name: 'justification', label: 'Medical Justification', placeholder: 'Clinical justification for lateral trunk supports...', multiline: true, rows: 3, fullWidth: true }
                        ]
                    )}

                    {/* Hip Positioners */}
                    {renderModificationCard(
                        'Hip Positioners',
                        'recommendations.customModifications.hipPositioners',
                        [
                            {
                                name: 'type',
                                label: 'Positioner Type',
                                type: 'select',
                                options: [
                                    { value: '', label: 'Select...' },
                                    { value: 'fixed', label: 'Fixed' },
                                    { value: 'swing-away', label: 'Swing away' }
                                ]
                            },
                            { name: 'padSize', label: 'Pad Size', placeholder: 'e.g., 3" x 4"' },
                            { name: 'justification', label: 'Medical Justification', placeholder: 'Clinical justification for hip positioners...', multiline: true, rows: 3, fullWidth: true }
                        ]
                    )}

                    {/* Headrest */}
                    {renderModificationCard(
                        'Headrest System',
                        'recommendations.customModifications.headrest',
                        [
                            {
                                name: 'type',
                                label: 'Headrest Type',
                                type: 'select',
                                options: [
                                    { value: '', label: 'Select...' },
                                    { value: 'fixed', label: 'Fixed' },
                                    { value: 'removable', label: 'Removable' },
                                    { value: 'flip-down', label: 'Flip Down' }
                                ]
                            },
                            { name: 'description', label: 'Description', placeholder: 'Describe headrest configuration...', fullWidth: true },
                            { name: 'justification', label: 'Medical Justification', placeholder: 'Clinical justification for headrest...', multiline: true, rows: 3, fullWidth: true }
                        ]
                    )}

                    {/* Armrest Pads */}
                    {renderModificationCard(
                        'Armrest Pads',
                        'recommendations.customModifications.armRestPads',
                        [
                            {
                                name: 'type',
                                label: 'Pad Type',
                                type: 'select',
                                options: [
                                    { value: '', label: 'Select...' },
                                    { value: 'standard', label: 'Standard' },
                                    { value: 'troughs', label: 'Troughs' },
                                    { value: 'flat-pad', label: 'Flat Pad' }
                                ]
                            },
                            { name: 'size', label: 'Size', placeholder: 'e.g., Full length, Desk length' },
                            { name: 'justification', label: 'Medical Justification', placeholder: 'Clinical justification for armrest pads...', multiline: true, rows: 3, fullWidth: true }
                        ]
                    )}

                    {/* Footrest Options */}
                    {renderModificationCard(
                        'Footrest Options',
                        'recommendations.customModifications.footrestOptions',
                        [
                            {
                                name: 'type',
                                label: 'Footrest Type',
                                type: 'select',
                                options: [
                                    { value: '', label: 'Select...' },
                                    { value: 'standard', label: 'Standard' },
                                    { value: 'heel-loops', label: 'Heel Loops' },
                                    { value: 'toe-loops', label: 'Toe Loops' },
                                    { value: 'ankle-straps', label: 'Ankle Straps' },
                                    { value: 'calf-pads', label: 'Calf Pads' }
                                ]
                            },
                            { name: 'size', label: 'Size/Configuration', placeholder: 'Describe size and configuration...' },
                            { name: 'justification', label: 'Medical Justification', placeholder: 'Clinical justification for footrest modifications...', multiline: true, rows: 3, fullWidth: true }
                        ]
                    )}

                    {/* Additional Modifications */}
                    <Grid item xs={12}>
                        <Divider sx={{ my: 2 }} />
                        <Typography variant="subtitle1" fontWeight={600}>
                            Additional Custom Modifications
                        </Typography>
                    </Grid>

                    <Grid item xs={12}>
                        <TextField
                            fullWidth
                            label="Other Custom Modifications"
                            value={safeGet(formData, 'recommendations.additionalModifications')}
                            onChange={(e) => handleInputChange('recommendations.additionalModifications', e.target.value)}
                            multiline
                            rows={4}
                            placeholder="Describe any additional custom modifications not covered above..."
                        />
                    </Grid>
                </Grid>
            </CardContent>
        </Card>
    );
};

export default CustomModificationsSection;