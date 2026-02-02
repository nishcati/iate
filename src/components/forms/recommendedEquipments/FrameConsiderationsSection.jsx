// src/components/assessments/forms/equipment-recommendations/FrameConsiderationsSection.jsx
import React, { useState } from 'react';
import {
    Grid,
    TextField,
    Button,
    Typography,
    Card,
    CardContent,
    Box,
    IconButton,
    Table,
    TableHead,
    TableBody,
    TableRow,
    TableCell,
    TableContainer,
    Paper
} from '@mui/material';
import {
    Add as AddIcon,
    Delete as DeleteIcon,
    Compare as CompareIcon
} from '@mui/icons-material';
import KeyboardTabIcon from '@mui/icons-material/KeyboardTab';

const FrameConsiderationsSection = ({ formData, handleInputChange, safeGet, errors }) => {
    const [newFrame, setNewFrame] = useState({
        basicFrame: '',
        approximateCost: '',
        notes: ''
    });

    const framesConsidered = safeGet(formData, 'recommendations.framesConsidered', []);

    const handleAddFrame = () => {
        if (!newFrame.basicFrame.trim()) return;

        const updatedFrames = [...framesConsidered, { ...newFrame }];
        handleInputChange('recommendations.framesConsidered', updatedFrames);
        
        // Reset form
        setNewFrame({
            basicFrame: '',
            approximateCost: '',
            notes: ''
        });
    };

    const handleRemoveFrame = (index) => {
        const updatedFrames = framesConsidered.filter((_, i) => i !== index);
        handleInputChange('recommendations.framesConsidered', updatedFrames);
    };

    const handleUpdateFrame = (index, field, value) => {
        const updatedFrames = [...framesConsidered];
        updatedFrames[index] = { ...updatedFrames[index], [field]: value };
        handleInputChange('recommendations.framesConsidered', updatedFrames);
    };

    return (
        <Card variant="outlined">
            <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <CompareIcon sx={{ mr: 1, color: 'primary.main' }} />
                    <Typography variant="h6" fontWeight={600}>
                        Frame Considerations & Comparison
                    </Typography>
                </Box>
                
                <Grid container spacing={2}>
                    {/* Add New Frame Section */}
                    <Grid item xs={12}>
                        <Typography variant="subtitle1" fontWeight={600}>
                            Add Frame for Consideration
                        </Typography>
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            label="Frame Name/Model"
                            value={newFrame.basicFrame}
                            onChange={(e) => setNewFrame(prev => ({ ...prev, basicFrame: e.target.value }))}
                            placeholder="e.g., TiLite Aero Z, Quickie GP/GPV, Invacare Top End..."
                        />
                    </Grid>

                    <Grid item xs={12} md={3}>
                        <TextField
                            fullWidth
                            label="Approximate Cost ($)"
                            type="number"
                            value={newFrame.approximateCost}
                            onChange={(e) => setNewFrame(prev => ({ ...prev, approximateCost: e.target.value }))}
                            placeholder="0"
                        />
                    </Grid>

                    <Grid item xs={12} md={3}>
                        <TextField
                            fullWidth
                            label="Notes"
                            value={newFrame.notes}
                            onChange={(e) => setNewFrame(prev => ({ ...prev, notes: e.target.value }))}
                            placeholder="Key features, pros/cons..."
                        />
                    </Grid>

                    <Grid item xs={12} md={2}>
                        <Button
                            color='success'
                            size='small'
                            variant="contained"
                            onClick={handleAddFrame}
                            disabled={!newFrame.basicFrame.trim()}
                            sx={{ height: '56px', minwidth: '100%' }}
                        >
                            <Typography fontWeight={600} sx={{ mr: 2 }}> Add Frame</Typography>

                            <KeyboardTabIcon />
                        </Button>
                    </Grid>

                    {/* Frames Comparison Table */}
                    {framesConsidered.length > 0 && (
                        <>
                            <Grid item xs={12}>
                                <Typography variant="subtitle1" fontWeight={600} sx={{ mt: 2 }}>
                                    Frames Under Consideration ({framesConsidered.length})
                                </Typography>
                            </Grid>

                            <Grid item xs={12}>
                                <TableContainer component={Paper} variant="outlined">
                                    <Table size="small">
                                        <TableHead>
                                            <TableRow>
                                                <TableCell><strong>Frame Model</strong></TableCell>
                                                <TableCell><strong>Cost ($)</strong></TableCell>
                                                <TableCell><strong>Notes</strong></TableCell>
                                                <TableCell width="60"><strong>Action</strong></TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {framesConsidered.map((frame, index) => (
                                                <TableRow key={index}>
                                                    <TableCell>
                                                        <TextField
                                                            size="small"
                                                            value={frame.basicFrame || ''}
                                                            onChange={(e) => handleUpdateFrame(index, 'basicFrame', e.target.value)}
                                                            variant="outlined"
                                                            fullWidth
                                                        />
                                                    </TableCell>
                                                    <TableCell>
                                                        <TextField
                                                            size="small"
                                                            type="number"
                                                            value={frame.approximateCost || ''}
                                                            onChange={(e) => handleUpdateFrame(index, 'approximateCost', e.target.value)}
                                                            variant="outlined"
                                                            fullWidth
                                                        />
                                                    </TableCell>
                                                    <TableCell>
                                                        <TextField
                                                            size="small"
                                                            value={frame.notes || ''}
                                                            onChange={(e) => handleUpdateFrame(index, 'notes', e.target.value)}
                                                            variant="outlined"
                                                            fullWidth
                                                            multiline
                                                            rows={2}
                                                        />
                                                    </TableCell>
                                                    <TableCell>
                                                        <IconButton
                                                            size="small"
                                                            color="error"
                                                            onClick={() => handleRemoveFrame(index)}
                                                        >
                                                            <DeleteIcon />
                                                        </IconButton>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            </Grid>
                        </>
                    )}

                    {/* Comparison Summary */}
                    <Grid item xs={12}>
                        <TextField
                            fullWidth
                            label="Comparison Summary & Rationale"
                            value={safeGet(formData, 'recommendations.clinicalJustification')}
                            onChange={(e) => handleInputChange('recommendations.clinicalJustification', e.target.value)}
                            multiline
                            rows={4}
                            placeholder="Summarize the comparison findings and provide clinical justification for frame selection..."
                        />
                    </Grid>

                    {framesConsidered.length === 0 && (
                        <Grid item xs={12}>
                            <Box 
                                sx={{ 
                                    textAlign: 'center', 
                                    py: 4, 
                                    bgcolor: 'grey.50', 
                                    borderRadius: 2,
                                    border: '2px dashed',
                                    borderColor: 'grey.300'
                                }}
                            >
                                <CompareIcon sx={{ fontSize: 48, color: 'grey.400', mb: 1 }} />
                                <Typography variant="h6" color="text.secondary" gutterBottom>
                                    No Frames Added Yet
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    Add wheelchair frames to compare features, costs, and suitability for this patient
                                </Typography>
                            </Box>
                        </Grid>
                    )}
                </Grid>
            </CardContent>
        </Card>
    );
};

export default FrameConsiderationsSection;