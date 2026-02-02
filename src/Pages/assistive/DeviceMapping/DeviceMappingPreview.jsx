// src/Pages/assistive/DeviceMapping/DeviceMappingPreview.jsx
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
  Check as CheckIcon,
  Edit as EditIcon,
  Save as SaveIcon,
  Person as PersonIcon,
  Assignment as AssessmentIcon,
  Devices as DeviceIcon,
  Calculate as CalculateIcon,
  Palette as ColorIcon,
  Build as AccessoriesIcon
} from '@mui/icons-material';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// Services
import DeviceMappingService from '../../../services/deviceMapping.service';

const DeviceMappingPreview = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const { patientId, assessmentId } = useParams();

  const [saving, setSaving] = useState(false);
  const [calculatedOutputs, setCalculatedOutputs] = useState([]);
  const [confirmationComplete, setConfirmationComplete] = useState(false);

  // Get data from navigation state
  const {
    patient,
    assessment,
    selectedDevice,
    deviceInputs,
    selectedAccessories,
    selectedColors,
    extraFeatures,
    existingMapping
  } = location.state || {};

  useEffect(() => {
    if (selectedDevice && deviceInputs) {
      calculateOutputs();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDevice, deviceInputs]);

  // Calculate device outputs based on inputs
  const calculateOutputs = () => {
    if (!selectedDevice || !selectedDevice.outputMeasurements) return;

    console.log('Starting output calculations...');
    console.log('Device inputs:', deviceInputs);
    console.log('Output measurements:', selectedDevice.outputMeasurements);

    const outputs = selectedDevice.outputMeasurements.map(output => {
      try {
        let calculatedValue = 0;

        console.log(`\n=== Calculating output: ${output.name} ===`);
        console.log('Output description:', output.description);
        console.log('Output equation:', output.equation);
        console.log('Input fields needed:', output.inputFields);
        console.log('Equation description:', output.equationDescription);

        // Calculation logic matching backend (device.model.js lines 988-1037)
        if (output.equation && output.inputFields && output.inputFields.length > 0) {
          let equation = output.equation;

          // Create a mapping of input values by NAME
          const inputValuesByName = {};
          deviceInputs.forEach(input => {
            if (input.value !== undefined && input.value !== null && input.value !== '') {
              inputValuesByName[input.name] = parseFloat(input.value) || 0;
            }
          });

          console.log('Available input values by name:', inputValuesByName);
          console.log('Input fields required for equation:', output.inputFields);
          console.log('Original equation:', equation);

          // Sort input fields by length (longest first) to avoid partial replacements
          // e.g., "User Hip Width (A)" should be replaced before any shorter names
          const sortedFields = [...output.inputFields].sort((a, b) => b.length - a.length);

          // Replace each input field name with its value
          let allFieldsFound = true;
          sortedFields.forEach(fieldName => {
            if (inputValuesByName[fieldName] !== undefined) {
              const value = inputValuesByName[fieldName];
              console.log(`Replacing "${fieldName}" with ${value}`);

              // Use EXACT string replacement (not regex with word boundaries)
              // This handles field names with spaces, parentheses, etc.
              // Split by the field name and join with the value
              const parts = equation.split(fieldName);
              equation = parts.join(value);
            } else {
              console.error(`❌ Missing input value for field: ${fieldName}`);
              allFieldsFound = false;
            }
          });

          console.log('Equation after replacement:', equation);

          // Evaluate the equation if all fields were found
          if (allFieldsFound) {
            try {
              // eslint-disable-next-line no-eval
              const result = eval(equation);

              if (isNaN(result) || !isFinite(result)) {
                console.error('❌ Calculation resulted in NaN or Infinity');
                calculatedValue = 0;
              } else {
                calculatedValue = parseFloat(result.toFixed(2));
                console.log(`✅ ${output.name} = ${calculatedValue} ${output.unit}`);
              }
            } catch (evalError) {
              console.error('❌ Error evaluating equation:', evalError);
              console.error('Failed equation was:', equation);
              calculatedValue = 0;
            }
          } else {
            console.error('❌ Cannot calculate - missing required input fields');
            calculatedValue = 0;
          }
        } else {
          console.log('⚠️ No equation or input fields defined for this output');
          calculatedValue = 0;
        }

        return {
          name: output.name,
          description: output.description,
          value: calculatedValue,
          unit: output.unit,
          equation: output.equation,
          equationDescription: output.equationDescription
        };
      } catch (error) {
        console.error('Error calculating output:', output.name, error);
        return {
          name: output.name,
          description: output.description,
          value: 0,
          unit: output.unit
        };
      }
    });

    console.log('Final calculated outputs:', outputs);
    setCalculatedOutputs(outputs);
  };

  const handleSaveAsDraft = async () => {
    setSaving(true);
    try {
      // Prepare field mappings
      const fieldMappings = deviceInputs.map(input => ({
        deviceInputField: input.name,
        deviceInputLabel: input.description,
        mappingType: input.mappedFrom ? 'direct' : 'manual',
        sourceFields: input.mappedFrom ? [{ displayName: input.mappedFrom }] : [],
        manualValue: !input.mappedFrom ? input.value : null,
        calculatedValue: input.value,
        clinicalNotes: input.notes,
        validationStatus: 'valid'
      }));

      // Normalize extraFeatures - convert strings to objects if needed
      const normalizedExtraFeatures = extraFeatures.map(feature => {
        if (typeof feature === 'string') {
          // Convert old string format to object format
          return {
            key: feature,
            value: feature.charAt(0).toUpperCase() + feature.slice(1),
            category: 'General'
          };
        }
        return feature; // Already an object
      });

      // Create mapping data as draft
      const mappingData = {
        patient: patientId,
        assessment: assessmentId,
        device: selectedDevice._id,
        mappingName: `${selectedDevice.name} - ${patient.firstName} ${patient.lastName}`,
        priority: 'medium',
        fieldMappings,
        calculatedOutputs: calculatedOutputs.map(output => ({
          outputField: output.name,
          outputLabel: output.description,
          value: output.value,
          unit: output.unit,
          equation: output.equation
        })),
        accessories: selectedAccessories,
        colors: selectedColors,
        extraFeatures: normalizedExtraFeatures,
        status: 'draft',
        confirmed: false
      };

      // Update existing mapping or create new one
      if (existingMapping && !existingMapping.confirmed) {
        await DeviceMappingService.updateDeviceMapping(existingMapping._id, mappingData);
        alert('Device mapping updated successfully! You can continue editing it later.');
      } else {
        await DeviceMappingService.createDeviceMapping(mappingData);
        alert('Device mapping saved as draft successfully! You can edit it later.');
      }

      navigate(`/cp/patients/${patientId}`);
    } catch (error) {
      console.error('Error saving mapping:', error);
      alert('Failed to save mapping: ' + (error.response?.data?.message || error.message));
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmAndSave = async () => {
    setSaving(true);
    try {
      // Prepare field mappings
      const fieldMappings = deviceInputs.map(input => ({
        deviceInputField: input.name,
        deviceInputLabel: input.description,
        mappingType: input.mappedFrom ? 'direct' : 'manual',
        sourceFields: input.mappedFrom ? [{ displayName: input.mappedFrom }] : [],
        manualValue: !input.mappedFrom ? input.value : null,
        calculatedValue: input.value,
        clinicalNotes: input.notes,
        validationStatus: 'valid'
      }));

      // Normalize extraFeatures - convert strings to objects if needed
      const normalizedExtraFeatures = extraFeatures.map(feature => {
        if (typeof feature === 'string') {
          // Convert old string format to object format
          return {
            key: feature,
            value: feature.charAt(0).toUpperCase() + feature.slice(1),
            category: 'General'
          };
        }
        return feature; // Already an object
      });

      // Create mapping data
      const mappingData = {
        patient: patientId,
        assessment: assessmentId,
        device: selectedDevice._id,
        mappingName: `${selectedDevice.name} - ${patient.firstName} ${patient.lastName}`,
        priority: 'medium',
        fieldMappings,
        calculatedOutputs: calculatedOutputs.map(output => ({
          outputField: output.name,
          outputLabel: output.description,
          value: output.value,
          unit: output.unit,
          equation: output.equation
        })),
        accessories: selectedAccessories,
        colors: selectedColors,
        extraFeatures: normalizedExtraFeatures,
        status: 'approved', // Use 'approved' instead of 'confirmed'
        confirmed: true,
        confirmedAt: new Date().toISOString()
      };

      // Update existing mapping or create new one
      if (existingMapping) {
        await DeviceMappingService.updateDeviceMapping(existingMapping._id, mappingData);
      } else {
        await DeviceMappingService.createDeviceMapping(mappingData);
      }

      // Show confirmation
      setConfirmationComplete(true);
    } catch (error) {
      console.error('Error saving mapping:', error);
      alert('Failed to save mapping: ' + (error.response?.data?.message || error.message));
    } finally {
      setSaving(false);
    }
  };

  const handleGeneratePDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;

    // ========================================
    // PAGE 1: COVER PAGE WITH PATIENT DETAILS
    // ========================================
    let yPosition = 40;

    // Title
    doc.setFontSize(24);
    doc.setTextColor(40, 116, 240);
    doc.setFont('helvetica', 'bold');
    doc.text('DEVICE CONFIGURATION REPORT', pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 20;

    // Patient Information
    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);
    doc.text('Patient Information', 20, yPosition);
    yPosition += 10;
    doc.setFontSize(11);
    doc.text(`Name: ${patient?.firstName} ${patient?.lastName}`, 25, yPosition);
    yPosition += 7;
    const dob = patient?.dateOfBirth ? new Date(patient.dateOfBirth).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }) : 'N/A';
    doc.text(`Date of Birth: ${dob}`, 25, yPosition);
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
    const assessmentType = assessment?.assessmentType?.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) || 'N/A';
    doc.text(`Type: ${assessmentType}`, 25, yPosition);
    yPosition += 7;
    const assessmentDate = assessment?.dateOfAssessment ? new Date(assessment.dateOfAssessment).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }) : 'N/A';
    doc.text(`Date: ${assessmentDate}`, 25, yPosition);
    yPosition += 12;

    // Device Information
    doc.setFontSize(14);
    doc.text('Selected Device', 20, yPosition);
    yPosition += 10;
    doc.setFontSize(11);
    doc.text(`Device: ${selectedDevice?.name}`, 25, yPosition);
    yPosition += 7;
    doc.text(`Type: ${selectedDevice?.type}`, 25, yPosition);
    yPosition += 12;

    // Device Inputs Table
    doc.setFontSize(14);
    doc.text('Device Measurements', 20, yPosition);
    yPosition += 10;

    const inputTableData = deviceInputs.map(input => [
      input.description || input.name,
      input.value ? `${input.value} ${input.unit || ''}`.trim() : 'N/A',
      input.mappedFrom || 'Manual Entry',
      input.notes || '-'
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
    if (calculatedOutputs.length > 0) {
      doc.setFontSize(14);
      doc.text('Calculated Outputs', 20, yPosition);
      yPosition += 10;

      const outputTableData = calculatedOutputs.map(output => {
        let value;
        let description;

        // Only show "Not Calculated" if value is truly invalid (null, undefined, NaN, or error string)
        // Zero is a valid calculated value and should be displayed
        const isInvalid = output.value === null ||
                         output.value === undefined ||
                         output.value === 'Error' ||
                         output.value === 'error' ||
                         (typeof output.value === 'number' && (isNaN(output.value) || !isFinite(output.value)));

        if (isInvalid) {
          value = 'Not Calculated';
          // Show why it wasn't calculated
          description = output.equationDescription || output.equation || 'No equation defined';
        } else {
          value = `${output.value} ${output.unit || ''}`.trim();
          description = output.equationDescription || '-';
        }

        return [
          output.description || output.name,
          value,
          description
        ];
      });

      autoTable(doc, {
        startY: yPosition,
        head: [['Output', 'Value', 'Description']],
        body: outputTableData,
        styles: { fontSize: 9 },
        headStyles: { fillColor: [76, 175, 80] }
      });

      yPosition = doc.lastAutoTable.finalY + 12;
    }

    // Add new page if needed
    if (yPosition > 250) {
      doc.addPage();
      yPosition = 20;
    }

    // Accessories and Features
    if (selectedAccessories.length > 0 || Object.keys(selectedColors).length > 0 || extraFeatures.length > 0) {
      doc.setFontSize(14);
      doc.text('Accessories & Features', 20, yPosition);
      yPosition += 10;
      doc.setFontSize(11);

      if (selectedAccessories.length > 0 && selectedDevice.accessories) {
        // Map accessory IDs to names
        const accessoryNames = selectedAccessories.map(accId => {
          const accessory = selectedDevice.accessories.find(a => String(a._id) === String(accId));
          return accessory ? accessory.name : accId;
        }).filter(Boolean);

        if (accessoryNames.length > 0) {
          const text = `Accessories: ${accessoryNames.join(', ')}`;
          const lines = doc.splitTextToSize(text, 170);
          lines.forEach(line => {
            doc.text(line, 25, yPosition);
            yPosition += 6;
          });
          yPosition += 1;
        }
      }

      if (Object.keys(selectedColors).length > 0) {
        const colorEntries = Object.entries(selectedColors).filter(([key, value]) => value && value !== 'N/A');
        if (colorEntries.length > 0) {
          colorEntries.forEach(([category, colorName]) => {
            const label = category.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()).trim();
            doc.text(`${label}: ${colorName}`, 25, yPosition);
            yPosition += 6;
          });
          yPosition += 1;
        }
      }

      if (extraFeatures.length > 0) {
        const featureText = extraFeatures.map(f =>
          typeof f === 'object' ? `${f.key}: ${f.value}` : f
        ).join(', ');
        const text = `Extra Features: ${featureText}`;
        const lines = doc.splitTextToSize(text, 170);
        lines.forEach(line => {
          doc.text(line, 25, yPosition);
          yPosition += 6;
        });
      }
    }

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(128, 128, 128);
    doc.text(`Generated on ${new Date().toLocaleString()}`, 20, 285);
    doc.text('IATE - Assistive Device Configurator', 150, 285);

    // Save PDF
    doc.save(`Device_Configuration_${patient?.lastName}_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const formatDate = (date) => {
    return date ? new Date(date).toLocaleDateString() : 'N/A';
  };

  if (!patient || !selectedDevice) {
    return (
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Alert severity="error">
          Missing required data. Please go back and complete the configuration.
        </Alert>
        <Button
          variant="contained"
          startIcon={<BackIcon />}
          onClick={() => navigate(-1)}
          sx={{ mt: 2 }}
        >
          Go Back
        </Button>
      </Container>
    );
  }

  // Show success screen after confirmation
  if (confirmationComplete) {
    return (
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Paper elevation={0} sx={{ p: 4, textAlign: 'center', borderRadius: 3, bgcolor: alpha(theme.palette.success.main, 0.08) }}>
          <Box sx={{ mb: 3 }}>
            <CheckIcon sx={{ fontSize: 80, color: 'success.main', mb: 2 }} />
            <Typography variant="h4" fontWeight={600} color="success.main" gutterBottom>
              Configuration Confirmed Successfully!
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 1 }}>
              Device configuration has been saved and confirmed for <strong>{patient.firstName} {patient.lastName}</strong>
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Device: <strong>{selectedDevice.name}</strong>
            </Typography>
          </Box>

          <Divider sx={{ my: 3 }} />

          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button
              variant="contained"
              color="success"
              size="large"
              startIcon={<PrintIcon />}
              onClick={handleGeneratePDF}
            >
              Print PDF
            </Button>
            <Button
              variant="outlined"
              size="large"
              onClick={() => navigate(`/cp/patients/${patientId}`)}
            >
              View Patient Profile
            </Button>
            <Button
              variant="outlined"
              size="large"
              onClick={() => navigate(`/cp/assessments/${assessmentId}`)}
            >
              View Assessment
            </Button>
            <Button
              variant="outlined"
              size="large"
              onClick={() => navigate(`/cp/device-mapping/${patientId}/${assessmentId}/view`)}
            >
              View Configuration
            </Button>
          </Box>
        </Paper>

        {/* Summary Cards */}
        <Grid container spacing={3} sx={{ mt: 2 }}>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" fontWeight={600} gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                  <PersonIcon sx={{ mr: 1, color: 'primary.main' }} />
                  Patient Details
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <Typography variant="body2"><strong>Name:</strong> {patient.firstName} {patient.lastName}</Typography>
                <Typography variant="body2"><strong>DOB:</strong> {patient.dateOfBirth ? new Date(patient.dateOfBirth).toLocaleDateString() : 'N/A'}</Typography>
                <Typography variant="body2"><strong>Guardian:</strong> {patient.contactInfo?.name || 'N/A'}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" fontWeight={600} gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                  <DeviceIcon sx={{ mr: 1, color: 'info.main' }} />
                  Device Details
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <Typography variant="body2"><strong>Device:</strong> {selectedDevice.name}</Typography>
                <Typography variant="body2"><strong>Type:</strong> {selectedDevice.type}</Typography>
                <Typography variant="body2"><strong>Measurements:</strong> {deviceInputs.length}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" fontWeight={600} gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                  <CalculateIcon sx={{ mr: 1, color: 'success.main' }} />
                  Outputs
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <Typography variant="body2"><strong>Calculated Outputs:</strong> {calculatedOutputs.length}</Typography>
                <Typography variant="body2"><strong>Accessories:</strong> {selectedAccessories.length}</Typography>
                <Typography variant="body2"><strong>Status:</strong> <Chip label="Confirmed" color="success" size="small" /></Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      {/* Header */}
      <Paper elevation={0} sx={{ p: 3, mb: 3, borderRadius: 3, bgcolor: alpha(theme.palette.success.main, 0.05) }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <IconButton onClick={() => navigate(-1)} sx={{ mr: 2 }}>
              <BackIcon />
            </IconButton>
            <Box>
              <Typography variant="h5" fontWeight={600} color="success.main">
                Review & Confirm Configuration
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Review all details before confirming. Once confirmed, this configuration cannot be edited.
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="outlined"
              startIcon={<PrintIcon />}
              onClick={handleGeneratePDF}
            >
              Print PDF
            </Button>
            <Button
              variant="outlined"
              startIcon={<EditIcon />}
              onClick={() => navigate(-1)}
            >
              Edit
            </Button>
            <Button
              variant="outlined"
              color="primary"
              startIcon={saving ? <CircularProgress size={20} /> : <SaveIcon />}
              onClick={handleSaveAsDraft}
              disabled={saving}
              size="large"
            >
              {saving ? 'Saving...' : 'Save as Draft'}
            </Button>
            <Button
              variant="contained"
              color="success"
              startIcon={saving ? <CircularProgress size={20} /> : <CheckIcon />}
              onClick={handleConfirmAndSave}
              disabled={saving}
              size="large"
            >
              {saving ? 'Saving...' : 'Confirm & Submit'}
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
                    {patient.firstName} {patient.lastName}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Date of Birth</Typography>
                  <Typography variant="body1" fontWeight={600}>
                    {formatDate(patient.dateOfBirth)}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Guardian/Contact</Typography>
                  <Typography variant="body1" fontWeight={600}>
                    {patient.contactInfo?.name || 'N/A'}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Contact Phone</Typography>
                  <Typography variant="body1" fontWeight={600}>
                    {patient.contactInfo?.phone || 'N/A'}
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="caption" color="text.secondary">Email</Typography>
                  <Typography variant="body1" fontWeight={600}>
                    {patient.contactInfo?.email || 'N/A'}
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
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Status</Typography>
                  <Chip label={assessment?.status || 'Active'} color="success" size="small" />
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Priority</Typography>
                  <Chip label={assessment?.priority || 'Medium'} color="primary" size="small" />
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
            Selected Device
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <Typography variant="caption" color="text.secondary">Device Name</Typography>
              <Typography variant="h6" color="success.main">
                {selectedDevice.name}
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="caption" color="text.secondary">Device Type</Typography>
              <Typography variant="body1" fontWeight={600}>
                {selectedDevice.type}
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
                  <TableCell><strong>Unit</strong></TableCell>
                  <TableCell><strong>Source</strong></TableCell>
                  <TableCell><strong>Notes</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {deviceInputs.map((input, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600}>
                        {input.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {input.description}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="h6" color="primary">
                        {input.value}
                      </Typography>
                    </TableCell>
                    <TableCell>{input.unit}</TableCell>
                    <TableCell>
                      <Chip
                        label={input.mappedFrom || 'Manual'}
                        size="small"
                        color={input.mappedFrom ? 'success' : 'default'}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption">{input.notes || '-'}</Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Calculated Outputs */}
      {calculatedOutputs.length > 0 && (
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
                    <TableCell><strong>Description</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {calculatedOutputs.map((output, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>
                          {output.name}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="h6" color="success.main">
                          {output.value}
                        </Typography>
                      </TableCell>
                      <TableCell>{output.unit}</TableCell>
                      <TableCell>
                        <Typography variant="caption">{output.description || '-'}</Typography>
                        {output.equationDescription && (
                          <Typography variant="caption" display="block" color="text.secondary">
                            {output.equationDescription}
                          </Typography>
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
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
            <AccessoriesIcon sx={{ mr: 1, color: 'warning.main' }} />
            Accessories & Features
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <Grid container spacing={3}>
            {selectedAccessories.length > 0 && (
              <Grid item xs={12}>
                <Typography variant="subtitle2" color="text.secondary">Selected Accessories</Typography>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1 }}>
                  {selectedAccessories.map((accessory, index) => (
                    <Chip key={index} label={`Accessory ${accessory}`} color="primary" />
                  ))}
                </Box>
              </Grid>
            )}

            {Object.keys(selectedColors).length > 0 && (
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                  <ColorIcon sx={{ mr: 1, fontSize: 18 }} />
                  Colors
                </Typography>
                {selectedColors.frame && (
                  <Box sx={{ mb: 1 }}>
                    <Typography variant="caption">Frame: </Typography>
                    <Chip label={selectedColors.frame} size="small" sx={{ textTransform: 'capitalize' }} />
                  </Box>
                )}
                {selectedColors.upholstery && (
                  <Box>
                    <Typography variant="caption">Upholstery: </Typography>
                    <Chip label={selectedColors.upholstery} size="small" sx={{ textTransform: 'capitalize' }} />
                  </Box>
                )}
              </Grid>
            )}

            {extraFeatures.length > 0 && (
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary">Extra Features</Typography>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1 }}>
                  {extraFeatures.map((feature, index) => (
                    <Chip
                      key={index}
                      label={typeof feature === 'object' ? feature.value : feature}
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

    </Container>
  );
};

export default DeviceMappingPreview;
