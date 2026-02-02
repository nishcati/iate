// src/Pages/assistive/DeviceMapping/DeviceMappingViewPage.jsx
import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Paper,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  Chip,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Alert,
  CircularProgress,
  IconButton,
  useTheme,
  alpha
} from '@mui/material';
import {
  ArrowBack as BackIcon,
  Print as PrintIcon,
  Lock as LockIcon,
  Person as PersonIcon,
  Assignment as AssessmentIcon,
  Devices as DeviceIcon,
  Calculate as CalculateIcon,
  Palette as ColorIcon,
  Build as AccessoriesIcon
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// Services
import DeviceMappingService from '../../../services/deviceMapping.service';
import PatientService from '../../../services/patient.service';
import AssessmentService from '../../../services/assessment.service';

const DeviceMappingViewPage = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { patientId, assessmentId } = useParams();

  const [loading, setLoading] = useState(true);
  const [mapping, setMapping] = useState(null);
  const [patient, setPatient] = useState(null);
  const [assessment, setAssessment] = useState(null);

  useEffect(() => {
    loadMappingData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patientId, assessmentId]);

  const loadMappingData = async () => {
    setLoading(true);
    try {
      // Load patient
      const patientRes = await PatientService.getPatientById(patientId);
      setPatient(patientRes.data);

      // Load assessment
      const assessmentRes = await AssessmentService.getAssessmentById(assessmentId);
      setAssessment(assessmentRes.data);

      // Load mapping
      const mappingsRes = await DeviceMappingService.getMappingsByAssessment(assessmentId);
      if (mappingsRes.data && mappingsRes.data.length > 0) {
        const confirmedMapping = mappingsRes.data.find(m => m.confirmed) || mappingsRes.data[0];
        setMapping(confirmedMapping);
      }
    } catch (error) {
      console.error('Error loading mapping data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGeneratePDF = () => {
    if (!mapping || !patient) return;

    const doc = new jsPDF();
    let yPosition = 20;

    // Title
    doc.setFontSize(20);
    doc.setTextColor(40, 116, 240);
    doc.text('Device Configuration Report', 20, yPosition);
    yPosition += 15;

    // Status badge
    if (mapping.confirmed) {
      doc.setFontSize(10);
      doc.setTextColor(76, 175, 80);
      doc.text('[CONFIRMED CONFIGURATION]', 20, yPosition);
      yPosition += 10;
    }

    // Patient Information
    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);
    doc.text('Patient Information', 20, yPosition);
    yPosition += 10;
    doc.setFontSize(11);
    doc.text(`Name: ${patient?.firstName} ${patient?.lastName}`, 25, yPosition);
    yPosition += 7;
    doc.text(`Date of Birth: ${patient?.dateOfBirth || 'N/A'}`, 25, yPosition);
    yPosition += 7;
    doc.text(`Guardian: ${patient?.contactInfo?.name || 'N/A'}`, 25, yPosition);
    yPosition += 7;
    doc.text(`Contact: ${patient?.contactInfo?.phone || 'N/A'}`, 25, yPosition);
    yPosition += 12;

    // Assessment Information
    doc.setFontSize(14);
    doc.text('Assessment Information', 20, yPosition);
    yPosition += 10;
    doc.setFontSize(11);
    doc.text(`Type: ${assessment?.assessmentType?.replace('_', ' ')}`, 25, yPosition);
    yPosition += 7;
    doc.text(`Date: ${assessment?.dateOfAssessment ? new Date(assessment.dateOfAssessment).toLocaleDateString() : 'N/A'}`, 25, yPosition);
    yPosition += 12;

    // Device Information
    doc.setFontSize(14);
    doc.text('Configured Device', 20, yPosition);
    yPosition += 10;
    doc.setFontSize(11);
    doc.text(`Device: ${mapping.device?.name || 'N/A'}`, 25, yPosition);
    yPosition += 7;
    doc.text(`Type: ${mapping.device?.type || 'N/A'}`, 25, yPosition);
    yPosition += 12;

    // Device Measurements Table
    doc.setFontSize(14);
    doc.text('Device Measurements', 20, yPosition);
    yPosition += 10;

    const inputTableData = (mapping.fieldMappings || []).map(fm => [
      fm.deviceInputLabel || fm.deviceInputField,
      fm.calculatedValue || '-',
      fm.mappingType === 'direct' ? (fm.sourceFields?.[0]?.displayName || 'Mapped') : 'Manual',
      fm.clinicalNotes || '-'
    ]);

    autoTable(doc, {
      startY: yPosition,
      head: [['Measurement', 'Value', 'Source', 'Notes']],
      body: inputTableData,
      styles: { fontSize: 9 },
      headStyles: { fillColor: [40, 116, 240] }
    });

    yPosition = doc.lastAutoTable.finalY + 12;

    // Calculated Outputs Table
    if (mapping.calculatedOutputs && mapping.calculatedOutputs.length > 0) {
      doc.setFontSize(14);
      doc.text('Calculated Outputs', 20, yPosition);
      yPosition += 10;

      const outputTableData = mapping.calculatedOutputs.map(output => [
        output.outputLabel || output.outputField,
        `${output.value} ${output.unit || ''}`,
        output.category || '-'
      ]);

      autoTable(doc, {
        startY: yPosition,
        head: [['Output', 'Value', 'Category']],
        body: outputTableData,
        styles: { fontSize: 9 },
        headStyles: { fillColor: [76, 175, 80] }
      });

      yPosition = doc.lastAutoTable.finalY + 12;
    }

    // Accessories and Features
    if (yPosition > 250) {
      doc.addPage();
      yPosition = 20;
    }

    if (mapping.accessories || mapping.colors || mapping.extraFeatures) {
      doc.setFontSize(14);
      doc.text('Accessories & Features', 20, yPosition);
      yPosition += 10;
      doc.setFontSize(11);

      if (mapping.accessories && mapping.accessories.length > 0) {
        doc.text(`Accessories: ${mapping.accessories.join(', ')}`, 25, yPosition);
        yPosition += 7;
      }

      if (mapping.colors) {
        if (mapping.colors.frame) {
          doc.text(`Frame Color: ${mapping.colors.frame}`, 25, yPosition);
          yPosition += 7;
        }
        if (mapping.colors.upholstery) {
          doc.text(`Upholstery Color: ${mapping.colors.upholstery}`, 25, yPosition);
          yPosition += 7;
        }
      }

      if (mapping.extraFeatures && mapping.extraFeatures.length > 0) {
        const featureText = mapping.extraFeatures.map(f =>
          typeof f === 'object' ? f.value : f
        ).join(', ');
        doc.text(`Extra Features: ${featureText}`, 25, yPosition);
        yPosition += 7;
      }
    }

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(128, 128, 128);
    doc.text(`Generated on ${new Date().toLocaleString()}`, 20, 285);
    doc.text('IATE - Assistive Device Configurator', 150, 285);
    if (mapping.confirmed) {
      doc.text(`Confirmed on ${new Date(mapping.confirmedAt).toLocaleString()}`, 20, 280);
    }

    // Save PDF
    doc.save(`Device_Configuration_${patient?.lastName}_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const formatDate = (date) => {
    return date ? new Date(date).toLocaleDateString() : 'N/A';
  };

  if (loading) {
    return (
      <Container maxWidth="xl" sx={{ py: 4, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress size={60} />
        <Typography sx={{ ml: 2 }}>Loading device mapping...</Typography>
      </Container>
    );
  }

  if (!mapping) {
    return (
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Alert severity="info">
          No confirmed device mapping found for this assessment.
        </Alert>
        <Button
          variant="contained"
          startIcon={<BackIcon />}
          onClick={() => navigate(`/cp/patients/${patientId}`)}
          sx={{ mt: 2 }}
        >
          Go Back
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      {/* Header */}
      <Paper
        elevation={0}
        sx={{
          p: 3,
          mb: 3,
          borderRadius: 3,
          bgcolor: mapping.confirmed ? alpha(theme.palette.success.main, 0.05) : alpha(theme.palette.primary.main, 0.05)
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <IconButton onClick={() => navigate(`/cp/patients/${patientId}`)} sx={{ mr: 2 }}>
              <BackIcon />
            </IconButton>
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Typography variant="h5" fontWeight={600} color={mapping.confirmed ? 'success.main' : 'primary.main'}>
                  Device Configuration Details
                </Typography>
                {mapping.confirmed && (
                  <Chip
                    icon={<LockIcon />}
                    label="Confirmed & Locked"
                    color="success"
                    sx={{ fontWeight: 600 }}
                  />
                )}
              </Box>
              <Typography variant="body2" color="text.secondary">
                {mapping.confirmed
                  ? `Confirmed on ${formatDate(mapping.confirmedAt)}`
                  : 'Draft configuration (not yet confirmed)'}
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="contained"
              startIcon={<PrintIcon />}
              onClick={handleGeneratePDF}
            >
              Print PDF
            </Button>
          </Box>
        </Box>
      </Paper>

      {/* Patient & Assessment Info */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                <PersonIcon sx={{ mr: 1, color: 'primary.main' }} />
                Patient Information
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Name</Typography>
                  <Typography variant="body1" fontWeight={600}>
                    {patient?.firstName} {patient?.lastName}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Date of Birth</Typography>
                  <Typography variant="body1" fontWeight={600}>
                    {formatDate(patient?.dateOfBirth)}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Guardian/Contact</Typography>
                  <Typography variant="body1" fontWeight={600}>
                    {patient?.contactInfo?.name || 'N/A'}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Contact Phone</Typography>
                  <Typography variant="body1" fontWeight={600}>
                    {patient?.contactInfo?.phone || 'N/A'}
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                <AssessmentIcon sx={{ mr: 1, color: 'secondary.main' }} />
                Assessment Information
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Type</Typography>
                  <Typography variant="body1" fontWeight={600}>
                    {assessment?.assessmentType?.replace('_', ' ')}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Date</Typography>
                  <Typography variant="body1" fontWeight={600}>
                    {formatDate(assessment?.dateOfAssessment)}
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Device Information */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
            <DeviceIcon sx={{ mr: 1, color: 'success.main' }} />
            Configured Device
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <Typography variant="caption" color="text.secondary">Device Name</Typography>
              <Typography variant="h6" color="success.main">
                {mapping.device?.name || 'N/A'}
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="caption" color="text.secondary">Device Type</Typography>
              <Typography variant="body1" fontWeight={600}>
                {mapping.device?.type || 'N/A'}
              </Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Device Measurements */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Device Measurements
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell><strong>Measurement</strong></TableCell>
                  <TableCell><strong>Value</strong></TableCell>
                  <TableCell><strong>Source</strong></TableCell>
                  <TableCell><strong>Notes</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(mapping.fieldMappings || []).map((fm, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600}>
                        {fm.deviceInputLabel || fm.deviceInputField}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="h6" color="primary">
                        {fm.calculatedValue || '-'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={fm.mappingType === 'direct' ? (fm.sourceFields?.[0]?.displayName || 'Mapped') : 'Manual'}
                        size="small"
                        color={fm.mappingType === 'direct' ? 'success' : 'default'}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption">{fm.clinicalNotes || '-'}</Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Calculated Outputs */}
      {mapping.calculatedOutputs && mapping.calculatedOutputs.length > 0 && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
              <CalculateIcon sx={{ mr: 1, color: 'info.main' }} />
              Calculated Outputs
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell><strong>Output</strong></TableCell>
                    <TableCell><strong>Calculated Value</strong></TableCell>
                    <TableCell><strong>Unit</strong></TableCell>
                    <TableCell><strong>Category</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {mapping.calculatedOutputs.map((output, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>
                          {output.outputLabel || output.outputField}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="h6" color="success.main">
                          {output.value}
                        </Typography>
                      </TableCell>
                      <TableCell>{output.unit || '-'}</TableCell>
                      <TableCell>
                        {output.category && (
                          <Chip label={output.category} size="small" color="info" />
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {/* Accessories & Features */}
      {(mapping.accessories || mapping.colors || mapping.extraFeatures) && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
              <AccessoriesIcon sx={{ mr: 1, color: 'warning.main' }} />
              Accessories & Features
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Grid container spacing={3}>
              {mapping.accessories && mapping.accessories.length > 0 && (
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">Selected Accessories</Typography>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1 }}>
                    {mapping.accessories.map((accessory, index) => (
                      <Chip key={index} label={`Accessory ${accessory}`} color="primary" />
                    ))}
                  </Box>
                </Grid>
              )}

              {mapping.colors && Object.keys(mapping.colors).length > 0 && (
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                    <ColorIcon sx={{ mr: 1, fontSize: 18 }} />
                    Colors
                  </Typography>
                  {mapping.colors.frame && (
                    <Box sx={{ mb: 1 }}>
                      <Typography variant="caption">Frame: </Typography>
                      <Chip label={mapping.colors.frame} size="small" sx={{ textTransform: 'capitalize' }} />
                    </Box>
                  )}
                  {mapping.colors.upholstery && (
                    <Box>
                      <Typography variant="caption">Upholstery: </Typography>
                      <Chip label={mapping.colors.upholstery} size="small" sx={{ textTransform: 'capitalize' }} />
                    </Box>
                  )}
                </Grid>
              )}

              {mapping.extraFeatures && mapping.extraFeatures.length > 0 && (
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">Extra Features</Typography>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1 }}>
                    {mapping.extraFeatures.map((feature, index) => (
                      <Chip
                        key={index}
                        label={typeof feature === 'object' ? feature.value : feature.replace('-', ' ')}
                        color="secondary"
                        sx={{ textTransform: 'capitalize' }}
                      />
                    ))}
                  </Box>
                </Grid>
              )}
            </Grid>
          </CardContent>
        </Card>
      )}
    </Container>
  );
};

export default DeviceMappingViewPage;
