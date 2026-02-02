// src/Pages/assistive/forms/equipment-recommendations/AccessoriesSection.jsx
import React from 'react';
import {
    Box,
    Typography,
    FormControlLabel,
    Checkbox,
    Grid,
    Paper,
    Chip,
    TextField
} from '@mui/material';
import {
    DirectionsRun as MobilityIcon,
    TableRestaurant as PositioningIcon,
    Hotel as ComfortIcon,
    Security as SafetyIcon,
    Extension as AccessoryIcon
} from '@mui/icons-material';

const AccessoriesSection = ({
    formData,
    handleInputChange,
    safeGet,
    errors
}) => {
    const accessoriesData = safeGet(formData, 'recommendations.accessories', {});

    const handleAccessoryChange = (category, item, checked) => {
        handleInputChange(`recommendations.accessories.${category}.${item}`, checked);
    };

    const handleFieldChange = (field, value) => {
        handleInputChange(`recommendations.accessories.${field}`, value);
    };

    // Accessory categories with their items and descriptions
    const accessoryCategories = [
        {
            id: 'mobility',
            title: 'Mobility & Navigation',
            icon: <MobilityIcon sx={{ fontSize: 20, color: 'primary.main' }} />,
            color: 'primary',
            items: [
                {
                    key: 'antiTippers',
                    label: 'Anti-Tippers',
                    description: 'Rear stability wheels to prevent backward tipping'
                },
                {
                    key: 'wheelLocks',
                    label: 'Enhanced Wheel Locks',
                    description: 'Upgraded locking mechanisms for better security'
                },
                {
                    key: 'gradeAids',
                    label: 'Grade Aids',
                    description: 'Hill holders for inclined surfaces'
                },
                {
                    key: 'curb',
                    label: 'Curb Climbers',
                    description: 'Assistive devices for navigating curbs'
                }
            ]
        },
        {
            id: 'positioning',
            title: 'Positioning & Work',
            icon: <PositioningIcon sx={{ fontSize: 20, color: 'secondary.main' }} />,
            color: 'secondary',
            items: [
                {
                    key: 'lapTray',
                    label: 'Lap Tray',
                    description: 'Adjustable work surface for activities'
                },
                {
                    key: 'cupHolder',
                    label: 'Cup Holder',
                    description: 'Secure beverage holder attachment'
                },
                {
                    key: 'bagHolder',
                    label: 'Bag Holder',
                    description: 'Storage attachment for personal items'
                },
                {
                    key: 'umbrella',
                    label: 'Umbrella Mount',
                    description: 'Weather protection attachment'
                }
            ]
        },
        {
            id: 'comfort',
            title: 'Comfort & Ergonomics',
            icon: <ComfortIcon sx={{ fontSize: 20, color: 'success.main' }} />,
            color: 'success',
            items: [
                {
                    key: 'armrestPads',
                    label: 'Armrest Pads',
                    description: 'Cushioned armrest covers for comfort'
                },
                {
                    key: 'calfPads',
                    label: 'Calf Pads',
                    description: 'Leg support padding for extended use'
                },
                {
                    key: 'seatCushion',
                    label: 'Additional Seat Cushion',
                    description: 'Extra cushioning for seat comfort'
                },
                {
                    key: 'backCushion',
                    label: 'Back Cushion',
                    description: 'Additional lumbar and back support'
                }
            ]
        },
        {
            id: 'safety',
            title: 'Safety & Visibility',
            icon: <SafetyIcon sx={{ fontSize: 20, color: 'warning.main' }} />,
            color: 'warning',
            items: [
                {
                    key: 'seatBelt',
                    label: 'Safety Belt',
                    description: 'Additional safety restraint system'
                },
                {
                    key: 'reflectors',
                    label: 'Reflective Strips',
                    description: 'Visibility enhancement for low light'
                },
                {
                    key: 'lights',
                    label: 'LED Lights',
                    description: 'Front and rear lighting system'
                },
                {
                    key: 'horn',
                    label: 'Warning Horn',
                    description: 'Audible warning device'
                }
            ]
        }
    ];

    // Count selected accessories
    const getSelectedCount = (category) => {
        const categoryData = accessoriesData[category] || {};
        return Object.values(categoryData).filter(Boolean).length;
    };

    const getTotalSelected = () => {
        return accessoryCategories.reduce((total, category) => {
            return total + getSelectedCount(category.id);
        }, 0);
    };

    return (
        <Box sx={{ p: 3 }}>
            {/* Header */}
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <AccessoryIcon sx={{ fontSize: 28, color: 'primary.main', mr: 2 }} />
                    <Box>
                        <Typography variant="h6" fontWeight={600} color="text.primary">
                            Accessories & Add-ons
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Select additional components for enhanced functionality
                        </Typography>
                    </Box>
                </Box>
                
                <Chip 
                    label={`${getTotalSelected()} Selected`}
                    color="primary"
                    variant="outlined"
                    size="small"
                />
            </Box>

            <Grid container spacing={3}>
                {accessoryCategories.map((category) => {
                    const categoryData = accessoriesData[category.id] || {};
                    const selectedCount = getSelectedCount(category.id);

                    return (
                        <Grid item xs={12} md={6} key={category.id}>
                            <Paper 
                                elevation={0} 
                                sx={{ 
                                    p: 3, 
                                    border: '1px solid', 
                                    borderColor: 'grey.200',
                                    borderRadius: 2,
                                    height: '100%',
                                    position: 'relative',
                                    width: '100%',
                                }}
                            >
                                {/* Category Header */}
                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                        {category.icon}
                                        <Typography variant="subtitle1" fontWeight={600} sx={{ ml: 1 }}>
                                            {category.title}
                                        </Typography>
                                    </Box>
                                    
                                    {selectedCount > 0 && (
                                        <Chip 
                                            label={selectedCount}
                                            color={category.color}
                                            size="small"
                                            sx={{ fontSize: '0.75rem', height: 20 }}
                                        />
                                    )}
                                </Box>

                                {/* Category Items */}
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                    {category.items.map((item) => (
                                        <Box key={item.key}>
                                            <FormControlLabel
                                                control={
                                                    <Checkbox
                                                        checked={categoryData[item.key] || false}
                                                        onChange={(e) => handleAccessoryChange(category.id, item.key, e.target.checked)}
                                                        color={category.color}
                                                        size="small"
                                                    />
                                                }
                                                label={
                                                    <Box>
                                                        <Typography variant="body2" fontWeight={500}>
                                                            {item.label}
                                                        </Typography>
                                                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                                                            {item.description}
                                                        </Typography>
                                                    </Box>
                                                }
                                                sx={{ 
                                                    alignItems: 'flex-start',
                                                    '& .MuiFormControlLabel-label': {
                                                        mt: 0.5
                                                    }
                                                }}
                                            />
                                        </Box>
                                    ))}
                                </Box>
                            </Paper>
                        </Grid>
                    );
                })}

                {/* Custom Accessories */}
                <Grid item xs={12}>
                    <Paper 
                        elevation={0} 
                        sx={{ 
                            p: 3, 
                            border: '1px solid', 
                            borderColor: 'grey.200',
                            borderRadius: 2
                        }}
                    >
                        <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
                            Custom Accessories & Special Requirements
                        </Typography>
                        
                        <TextField
                            fullWidth
                            multiline
                            rows={4}
                            label="Additional Accessories"
                            placeholder="Describe any custom accessories, special attachments, or unique requirements not listed above..."
                            value={accessoriesData.customAccessories || ''}
                            onChange={(e) => handleFieldChange('customAccessories', e.target.value)}
                            sx={{
                                mb: 2,
                                '& .MuiOutlinedInput-root': {
                                    borderRadius: 2
                                }
                            }}
                        />

                        <TextField
                            fullWidth
                            multiline
                            rows={3}
                            label="Installation Notes"
                            placeholder="Special installation requirements, mounting specifications, or technical considerations..."
                            value={accessoriesData.installationNotes || ''}
                            onChange={(e) => handleFieldChange('installationNotes', e.target.value)}
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    borderRadius: 2
                                }
                            }}
                        />
                    </Paper>
                </Grid>

                {/* Summary Section */}
                {getTotalSelected() > 0 && (
                    <Grid item xs={12}>
                        <Paper 
                            elevation={0} 
                            sx={{ 
                                p: 2, 
                                bgcolor: 'primary.50',
                                border: '1px solid', 
                                borderColor: 'primary.200',
                                borderRadius: 2
                            }}
                        >
                            <Typography variant="subtitle2" fontWeight={600} color="primary.main" sx={{ mb: 1 }}>
                                Selected Accessories Summary
                            </Typography>
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                {accessoryCategories.map((category) => {
                                    const categoryData = accessoriesData[category.id] || {};
                                    const selectedItems = category.items.filter(item => categoryData[item.key]);
                                    
                                    return selectedItems.map((item) => (
                                        <Chip
                                            key={`${category.id}-${item.key}`}
                                            label={item.label}
                                            size="small"
                                            color={category.color}
                                            variant="outlined"
                                            sx={{ fontSize: '0.75rem' }}
                                        />
                                    ));
                                })}
                            </Box>
                        </Paper>
                    </Grid>
                )}
            </Grid>
        </Box>
    );
};

export default AccessoriesSection;