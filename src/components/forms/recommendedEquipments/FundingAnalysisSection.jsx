// src/components/assessments/forms/equipment-recommendations/FundingAnalysisSection.jsx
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
    InputAdornment,
    Chip,
    Alert,
    Divider
} from '@mui/material';
import {
    AttachMoney as AttachMoneyIcon,
    AccessTime as AccessTimeIcon,
    Warning as WarningIcon
} from '@mui/icons-material';

const FundingAnalysisSection = ({ formData, handleInputChange, handleArrayChange, safeGet, errors }) => {
    const fundingSources = [
        'Grant funding',
        'Fundraising',
        'Equipment loan program', 
        'Medicaid waiver',
        'State assistive technology program',
        'Charitable organizations',
        'Family/personal funds'
    ];

    const calculateTotalTimeframe = () => {
        const order = parseInt(safeGet(formData, 'recommendations.fundingAnalysis.timeline.orderProcessing', '0')) || 0;
        const manufacturing = parseInt(safeGet(formData, 'recommendations.fundingAnalysis.timeline.manufacturing', '0')) || 0;
        const delivery = parseInt(safeGet(formData, 'recommendations.fundingAnalysis.timeline.delivery', '0')) || 0;
        
        return order + manufacturing + delivery;
    };

    const totalEstimated = calculateTotalTimeframe();

    return (
        <Card variant="outlined">
            <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <AttachMoneyIcon sx={{ mr: 1, color: 'primary.main' }} />
                    <Typography variant="h6" fontWeight={600}>
                        Funding & Cost Analysis
                    </Typography>
                </Box>
                
                <Grid container spacing={2}>
                    {/* Total Cost Estimate */}
                    <Grid item xs={12}>
                        <Typography variant="subtitle1" fontWeight={600}>
                            Cost Estimate
                        </Typography>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Total Estimated Cost"
                            value={safeGet(formData, 'recommendations.fundingAnalysis.totalEstimatedCost')}
                            onChange={(e) => handleInputChange('recommendations.fundingAnalysis.totalEstimatedCost', e.target.value)}
                            InputProps={{
                                startAdornment: <InputAdornment position="start">$</InputAdornment>,
                            }}
                            placeholder="0.00"
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Cost Justification"
                            value={safeGet(formData, 'recommendations.fundingAnalysis.costJustification')}
                            onChange={(e) => handleInputChange('recommendations.fundingAnalysis.costJustification', e.target.value)}
                            placeholder="Medical necessity and cost rationale..."
                            multiline
                            rows={2}
                        />
                    </Grid>

                    {/* Primary Insurance */}
                    <Grid item xs={12}>
                        <Divider sx={{ my: 2 }} />
                        <Typography variant="subtitle1" fontWeight={600}>
                            Primary Insurance Coverage
                        </Typography>
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <FormControl fullWidth>
                            <InputLabel>Insurance Provider</InputLabel>
                            <Select
                                value={safeGet(formData, 'recommendations.fundingAnalysis.primaryInsurance.provider')}
                                onChange={(e) => handleInputChange('recommendations.fundingAnalysis.primaryInsurance.provider', e.target.value)}
                                label="Insurance Provider"
                            >
                                <MenuItem value="medicare">Medicare</MenuItem>
                                <MenuItem value="medicaid">Medicaid</MenuItem>
                                <MenuItem value="aetna">Aetna</MenuItem>
                                <MenuItem value="anthem">Anthem</MenuItem>
                                <MenuItem value="bcbs">Blue Cross Blue Shield</MenuItem>
                                <MenuItem value="cigna">Cigna</MenuItem>
                                <MenuItem value="humana">Humana</MenuItem>
                                <MenuItem value="kaiser">Kaiser Permanente</MenuItem>
                                <MenuItem value="tricare">Tricare</MenuItem>
                                <MenuItem value="united">United Healthcare</MenuItem>
                                <MenuItem value="other">Other</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            label="Coverage Percentage"
                            value={safeGet(formData, 'recommendations.fundingAnalysis.primaryInsurance.coverage')}
                            onChange={(e) => handleInputChange('recommendations.fundingAnalysis.primaryInsurance.coverage', e.target.value)}
                            InputProps={{
                                endAdornment: <InputAdornment position="end">%</InputAdornment>,
                            }}
                            placeholder="80"
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            label="Deductible"
                            value={safeGet(formData, 'recommendations.fundingAnalysis.primaryInsurance.deductible')}
                            onChange={(e) => handleInputChange('recommendations.fundingAnalysis.primaryInsurance.deductible', e.target.value)}
                            InputProps={{
                                startAdornment: <InputAdornment position="start">$</InputAdornment>,
                            }}
                            placeholder="0.00"
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Copay"
                            value={safeGet(formData, 'recommendations.fundingAnalysis.primaryInsurance.copay')}
                            onChange={(e) => handleInputChange('recommendations.fundingAnalysis.primaryInsurance.copay', e.target.value)}
                            InputProps={{
                                startAdornment: <InputAdornment position="start">$</InputAdornment>,
                            }}
                            placeholder="0.00"
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={safeGet(formData, 'recommendations.fundingAnalysis.primaryInsurance.priorAuthRequired', false)}
                                    onChange={(e) => handleInputChange('recommendations.fundingAnalysis.primaryInsurance.priorAuthRequired', e.target.checked)}
                                />
                            }
                            label="Prior Authorization Required"
                        />
                    </Grid>

                    {/* Secondary Insurance */}
                    <Grid item xs={12}>
                        <Divider sx={{ my: 2 }} />
                        <Typography variant="subtitle1" fontWeight={600}>
                            Secondary Insurance (If Applicable)
                        </Typography>
                    </Grid>

                    <Grid item xs={12} md={3}>
                        <TextField
                            fullWidth
                            label="Secondary Provider"
                            value={safeGet(formData, 'recommendations.fundingAnalysis.secondaryInsurance.provider')}
                            onChange={(e) => handleInputChange('recommendations.fundingAnalysis.secondaryInsurance.provider', e.target.value)}
                            placeholder="Insurance name..."
                        />
                    </Grid>

                    <Grid item xs={12} md={3}>
                        <TextField
                            fullWidth
                            label="Coverage %"
                            value={safeGet(formData, 'recommendations.fundingAnalysis.secondaryInsurance.coverage')}
                            onChange={(e) => handleInputChange('recommendations.fundingAnalysis.secondaryInsurance.coverage', e.target.value)}
                            InputProps={{
                                endAdornment: <InputAdornment position="end">%</InputAdornment>,
                            }}
                            placeholder="20"
                        />
                    </Grid>

                    <Grid item xs={12} md={3}>
                        <TextField
                            fullWidth
                            label="Deductible"
                            value={safeGet(formData, 'recommendations.fundingAnalysis.secondaryInsurance.deductible')}
                            onChange={(e) => handleInputChange('recommendations.fundingAnalysis.secondaryInsurance.deductible', e.target.value)}
                            InputProps={{
                                startAdornment: <InputAdornment position="start">$</InputAdornment>,
                            }}
                            placeholder="0.00"
                        />
                    </Grid>

                    <Grid item xs={12} md={3}>
                        <TextField
                            fullWidth
                            label="Copay"
                            value={safeGet(formData, 'recommendations.fundingAnalysis.secondaryInsurance.copay')}
                            onChange={(e) => handleInputChange('recommendations.fundingAnalysis.secondaryInsurance.copay', e.target.value)}
                            InputProps={{
                                startAdornment: <InputAdornment position="start">$</InputAdornment>,
                            }}
                            placeholder="0.00"
                        />
                    </Grid>

                    {/* Alternative Funding */}
                    <Grid item xs={12}>
                        <Divider sx={{ my: 2 }} />
                        <Typography variant="subtitle1" fontWeight={600}>
                            Alternative Funding Sources
                        </Typography>
                    </Grid>

                    <Grid item xs={12}>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                            Select applicable alternative funding sources:
                        </Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                            {fundingSources.map((source) => (
                                <Chip
                                    key={source}
                                    label={source}
                                    onClick={() => handleArrayChange('recommendations.fundingAnalysis.alternativeFunding.sources', source, 
                                        !safeGet(formData, 'recommendations.fundingAnalysis.alternativeFunding.sources', []).includes(source))}
                                    color={safeGet(formData, 'recommendations.fundingAnalysis.alternativeFunding.sources', []).includes(source) ? 'primary' : 'default'}
                                    variant={safeGet(formData, 'recommendations.fundingAnalysis.alternativeFunding.sources', []).includes(source) ? 'filled' : 'outlined'}
                                />
                            ))}
                        </Box>
                    </Grid>

                    <Grid item xs={12}>
                        <TextField
                            fullWidth
                            label="Alternative Funding Notes"
                            value={safeGet(formData, 'recommendations.fundingAnalysis.alternativeFunding.notes')}
                            onChange={(e) => handleInputChange('recommendations.fundingAnalysis.alternativeFunding.notes', e.target.value)}
                            multiline
                            rows={3}
                            placeholder="Details about alternative funding options, contacts, application processes..."
                        />
                    </Grid>

                    {/* Timeline Analysis */}
                    <Grid item xs={12}>
                        <Divider sx={{ my: 2 }} />
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                            <AccessTimeIcon sx={{ mr: 1, color: 'warning.main' }} />
                            <Typography variant="subtitle1" fontWeight={600}>
                                Delivery Timeline Analysis
                            </Typography>
                        </Box>
                    </Grid>

                    <Grid item xs={12} md={3}>
                        <TextField
                            fullWidth
                            label="Order Processing"
                            value={safeGet(formData, 'recommendations.fundingAnalysis.timeline.orderProcessing')}
                            onChange={(e) => handleInputChange('recommendations.fundingAnalysis.timeline.orderProcessing', e.target.value)}
                            InputProps={{
                                endAdornment: <InputAdornment position="end">days</InputAdornment>,
                            }}
                            placeholder="7"
                            type="number"
                        />
                    </Grid>

                    <Grid item xs={12} md={3}>
                        <TextField
                            fullWidth
                            label="Manufacturing"
                            value={safeGet(formData, 'recommendations.fundingAnalysis.timeline.manufacturing')}
                            onChange={(e) => handleInputChange('recommendations.fundingAnalysis.timeline.manufacturing', e.target.value)}
                            InputProps={{
                                endAdornment: <InputAdornment position="end">days</InputAdornment>,
                            }}
                            placeholder="14"
                            type="number"
                        />
                    </Grid>

                    <Grid item xs={12} md={3}>
                        <TextField
                            fullWidth
                            label="Delivery"
                            value={safeGet(formData, 'recommendations.fundingAnalysis.timeline.delivery')}
                            onChange={(e) => handleInputChange('recommendations.fundingAnalysis.timeline.delivery', e.target.value)}
                            InputProps={{
                                endAdornment: <InputAdornment position="end">days</InputAdornment>,
                            }}
                            placeholder="3"
                            type="number"
                        />
                    </Grid>

                    <Grid item xs={12} md={3}>
                        <TextField
                            fullWidth
                            label="Total Estimated"
                            value={totalEstimated > 0 ? totalEstimated : safeGet(formData, 'recommendations.fundingAnalysis.timeline.totalEstimated')}
                            onChange={(e) => handleInputChange('recommendations.fundingAnalysis.timeline.totalEstimated', e.target.value)}
                            InputProps={{
                                endAdornment: <InputAdornment position="end">days</InputAdornment>,
                            }}
                            placeholder="24"
                            type="number"
                            disabled={totalEstimated > 0}
                        />
                    </Grid>

                    {/* Timeline Alert */}
                    {totalEstimated > 30 && (
                        <Grid item xs={12}>
                            <Alert severity="warning" icon={<WarningIcon />}>
                                <Typography variant="subtitle2" fontWeight={600}>
                                    Extended Delivery Timeline
                                </Typography>
                                <Typography variant="body2">
                                    The estimated delivery time of {totalEstimated} days is longer than typical. 
                                    Consider discussing interim mobility solutions with the patient.
                                </Typography>
                            </Alert>
                        </Grid>
                    )}

                    {/* Cost vs Benefit Summary */}
                    <Grid item xs={12}>
                        <Divider sx={{ my: 2 }} />
                        <Typography variant="subtitle1" fontWeight={600}>
                            Summary & Delivery Instructions
                        </Typography>
                    </Grid>

                    <Grid item xs={12}>
                        <TextField
                            fullWidth
                            label="Delivery Instructions"
                            value={safeGet(formData, 'recommendations.deliveryInstructions')}
                            onChange={(e) => handleInputChange('recommendations.deliveryInstructions', e.target.value)}
                            multiline
                            rows={3}
                            placeholder="Special delivery considerations, setup requirements, training needs..."
                        />
                    </Grid>

                    {/* Cost Breakdown Display */}
                    {safeGet(formData, 'recommendations.fundingAnalysis.totalEstimatedCost') && (
                        <Grid item xs={12}>
                            <Card variant="outlined" sx={{ bgcolor: 'grey.50' }}>
                                <CardContent>
                                    <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                                        Cost Breakdown Summary
                                    </Typography>
                                    
                                    <Grid container spacing={2}>
                                        <Grid item xs={6}>
                                            <Typography variant="body2" color="text.secondary">
                                                Total Equipment Cost:
                                            </Typography>
                                            <Typography variant="h6" fontWeight={600}>
                                                ${safeGet(formData, 'recommendations.fundingAnalysis.totalEstimatedCost')}
                                            </Typography>
                                        </Grid>
                                        
                                        {safeGet(formData, 'recommendations.fundingAnalysis.primaryInsurance.coverage') && (
                                            <Grid item xs={6}>
                                                <Typography variant="body2" color="text.secondary">
                                                    Estimated Patient Cost:
                                                </Typography>
                                                <Typography variant="h6" fontWeight={600} color="primary.main">
                                                    ${Math.round(
                                                        parseFloat(safeGet(formData, 'recommendations.fundingAnalysis.totalEstimatedCost', '0')) * 
                                                        (1 - parseFloat(safeGet(formData, 'recommendations.fundingAnalysis.primaryInsurance.coverage', '0')) / 100)
                                                    )}
                                                </Typography>
                                            </Grid>
                                        )}
                                    </Grid>
                                </CardContent>
                            </Card>
                        </Grid>
                    )}
                </Grid>
            </CardContent>
        </Card>
    );
};

export default FundingAnalysisSection;