import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Container,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  CardHeader,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Alert,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Tooltip,
  CircularProgress,
  LinearProgress,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Checkbox,
  FormControlLabel,
  Badge,
  Avatar
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  Settings as SettingsIcon,
  Calculate as CalculateIcon,
  Assignment as AssignmentIcon,
  Person as PersonIcon,
  Build as BuildIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  Edit as EditIcon,
  Save as SaveIcon,
  Preview as PreviewIcon,
  Add as AddIcon,
  Remove as RemoveIcon,
  SwapHoriz as MappingIcon,
  Straighten as MeasurementIcon,
  Category as CategoryIcon,
  Extension as AccessoryIcon
} from '@mui/icons-material';

// Mock data - in real app, these would come from props/API
const mockAssessment = {
  _id: "68a7f766d543b9cb9ac8a4f0",
  patient: {
    _id: "6874f8d11f859fdcd435a0b8",
    firstName: "John",
    lastName: "Doe",
    dateOfBirth: "2013-08-05",
    primaryDiagnosis: "Cerebral palsy – spastic quadriplegic type (GMFCS Level IV)"
  },
  seatingMeasurements: {
    measurementUnit: "inches",
    widthAcrossHips: 1,
    widthAcrossTrunk: 1,
    behindHipsToPoplitealFossa: { left: 0.75, right: 0.75 },
    height: 11,
    weight: 11
  },
  musculoskeletalStatus: {
    pelvisHip: {
      customModifications: {
        solidSeat: { needed: true },
        hipPositioners: { needed: true }
      }
    },
    trunkHead: {
      customModifications: {
        lateralTrunkSupports: { needed: true },
        headControlSystem: { needed: true }
      }
    }
  }
};

const mockDevice = {
  _id: "686364caf883385d4502a97a",
  name: "CP Chair",
  inputMeasurements: [
    {
      _id: "68ac0ff6f237e7222fc4fe16",
      name: "User Hip Width (A)",
      description: "Horizontal distance across the widest part of the hips while seated.",
      unit: "cm",
      required: true,
      minValue: 34,
      maxValue: 50,
      defaultValue: 40
    },
    {
      _id: "68ac1036f237e7222fc4fe2d",
      name: "User seat depth (L)",
      description: "Distance from back of buttocks to back of knee while seated.",
      unit: "cm",
      required: true,
      minValue: 14,
      maxValue: 36,
      defaultValue: 20
    }
  ],
  outputMeasurements: [
    {
      _id: "68ac24dca762edc213b01fb0",
      name: "Seat Width",
      description: "Usable horizontal distance across seat surface.",
      unit: "cm",
      equation: "User Hip Width (A) + 2",
      inputFields: ["User Hip Width (A)"]
    },
    {
      _id: "68ac2521a762edc213b01fee",
      name: "Chair Seat Width",
      description: "Horizontal distance available on chair seat surface.",
      unit: "cm",
      equation: "User seat depth (L)",
      inputFields: ["User seat depth (L)"]
    }
  ],
  accessories: [
    {
      _id: "68ac28b6a762edc213b02266",
      name: "Adjustable Headrest",
      description: "Provides customizable support for head positioning",
      category: "Support",
      primaryPurpose: "Postural Support",
      supportedDisabilities: [
        { condition: "Cerebral Palsy", severity: "Moderate" },
        { condition: "No Head Control", severity: "Severe" }
      ],
      price: 120
    },
    {
      _id: "68ac29a3a762edc213b022d2",
      name: "Lateral Trunk Supports",
      description: "Padded side supports that promote midline positioning",
      category: "Positioning",
      primaryPurpose: "Stability",
      supportedDisabilities: [
        { condition: "Cerebral Palsy", severity: "Severe" },
        { condition: "Poor Posture", severity: "Moderate" }
      ],
      price: 100
    }
  ],
  categories: [
    {
      _id: "68ac2b58a762edc213b026b8",
      categoryName: "Small",
      outputField: "Seat Width",
      conditions: [{ operation: "lessThan", value: 35 }],
      priority: 1
    },
    {
      _id: "68ac2b87a762edc213b026ec",
      categoryName: "Medium",
      outputField: "Seat Width",
      conditions: [
        { operation: "greaterThan", value: 35 },
        { operation: "lessThan", value: 39 }
      ],
      priority: 2
    },
    {
      _id: "68ac2bada762edc213b02722",
      categoryName: "Large",
      outputField: "Seat Width",
      conditions: [{ operation: "greaterThan", value: 39 }],
      priority: 3
    }
  ]
};

const DeviceMappingCreate = () => {
  // State management
  const [activeStep, setActiveStep] = useState(0);
  const [fieldMappings, setFieldMappings] = useState({});
  const [calculatedOutputs, setCalculatedOutputs] = useState({});
  const [selectedAccessories, setSelectedAccessories] = useState([]);
  const [categories, setCategories] = useState({});
  const [validationResults, setValidationResults] = useState([]);
  const [mappingName, setMappingName] = useState('');
  const [clinicalNotes, setClinicalNotes] = useState('');
  const [loading, setLoading] = useState(false);

  // Utility functions for measurement mapping
  const getAvailableAssessmentFields = () => {
    const fields = [];
    const measurements = mockAssessment.seatingMeasurements;
    
    // Add unilateral measurements
    Object.entries(measurements).forEach(([key, value]) => {
      if (typeof value === 'number' && key !== 'measurementUnit') {
        fields.push({
          fieldName: key,
          fieldPath: `seatingMeasurements.${key}`,
          displayName: formatFieldName(key),
          value: value,
          unit: measurements.measurementUnit === 'inches' ? 'in' : 'cm',
          side: 'unilateral'
        });
      }
    });

    // Add bilateral measurements
    Object.entries(measurements).forEach(([key, value]) => {
      if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
        Object.entries(value).forEach(([side, sideValue]) => {
          if (typeof sideValue === 'number') {
            fields.push({
              fieldName: `${key}_${side}`,
              fieldPath: `seatingMeasurements.${key}.${side}`,
              displayName: `${formatFieldName(key)} (${side})`,
              value: sideValue,
              unit: measurements.measurementUnit === 'inches' ? 'in' : 'cm',
              side: side
            });
          }
        });
      }
    });

    return fields;
  };

  const formatFieldName = (fieldName) => {
    return fieldName.replace(/([A-Z])/g, ' $1')
                    .replace(/^./, str => str.toUpperCase())
                    .trim();
  };

  const convertUnits = (value, fromUnit, toUnit) => {
    if (fromUnit === toUnit) return value;
    if (fromUnit === 'inches' && toUnit === 'cm') return value * 2.54;
    if (fromUnit === 'cm' && toUnit === 'inches') return value / 2.54;
    return value;
  };

  // Mapping logic functions
  const handleFieldMapping = (deviceInputField, mappingData) => {
    setFieldMappings(prev => ({
      ...prev,
      [deviceInputField]: {
        deviceInputField,
        deviceInputLabel: deviceInputField,
        mappingType: mappingData.type || 'direct',
        sourceFields: mappingData.sourceFields || [],
        calculatedValue: mappingData.calculatedValue,
        finalUnit: mappingData.unit || 'cm',
        clinicalNotes: mappingData.notes || '',
        confidence: mappingData.confidence || 'medium',
        lastUpdated: new Date()
      }
    }));
  };

  const calculateOutputs = () => {
    const results = {};
    const errors = [];

    mockDevice.outputMeasurements.forEach(output => {
      try {
        let equation = output.equation;
        let hasAllInputs = true;

        // Replace input field names with their mapped values
        output.inputFields.forEach(inputField => {
          const mapping = fieldMappings[inputField];
          if (mapping && mapping.calculatedValue !== null) {
            const regex = new RegExp(`\\b${escapeRegExp(inputField)}\\b`, 'g');
            equation = equation.replace(regex, mapping.calculatedValue);
          } else {
            hasAllInputs = false;
            errors.push({
              output: output.name,
              error: `Missing input value for field: ${inputField}`
            });
          }
        });

        if (hasAllInputs) {
          // Safely evaluate equation (in production, use a proper math parser)
          const result = eval(equation);
          if (isNaN(result) || !isFinite(result)) {
            throw new Error(`Invalid calculation result for ${output.name}`);
          }

          results[output.name] = {
            value: Number(result.toFixed(2)),
            unit: output.unit,
            equation: output.equation,
            calculatedEquation: equation
          };
        }
      } catch (error) {
        errors.push({
          output: output.name,
          error: error.message
        });
      }
    });

    setCalculatedOutputs(results);
    return { results, errors };
  };

  const escapeRegExp = (string) => {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  };

  const categorizeOutputs = () => {
    const categorization = {};
    
    Object.entries(calculatedOutputs).forEach(([outputName, outputData]) => {
      const relevantCategories = mockDevice.categories.filter(cat => cat.outputField === outputName);
      
      for (const category of relevantCategories.sort((a, b) => a.priority - b.priority)) {
        let allConditionsMet = true;
        
        for (const condition of category.conditions) {
          let conditionMet = false;
          const value = outputData.value;
          
          switch (condition.operation) {
            case 'lessThan':
              conditionMet = value < condition.value;
              break;
            case 'greaterThan':
              conditionMet = value > condition.value;
              break;
            case 'equal':
              conditionMet = value === condition.value;
              break;
            case 'between':
              conditionMet = value >= condition.value && value <= condition.upperValue;
              break;
            default:
              conditionMet = false;
          }
          
          if (!conditionMet) {
            allConditionsMet = false;
            break;
          }
        }
        
        if (allConditionsMet) {
          categorization[outputName] = {
            name: category.categoryName,
            priority: category.priority,
            value: outputData.value
          };
          break;
        }
      }
    });

    setCategories(categorization);
    return categorization;
  };

  const recommendAccessories = () => {
    const patientProfile = {
      disabilities: [
        { condition: "Cerebral Palsy", severity: "Severe" },
        { condition: "Poor Posture", severity: "Moderate" }
      ],
      age: new Date().getFullYear() - new Date(mockAssessment.patient.dateOfBirth).getFullYear(),
      weight: mockAssessment.seatingMeasurements.weight,
      height: mockAssessment.seatingMeasurements.height
    };

    const recommendations = mockDevice.accessories.map(accessory => {
      let score = 0;
      let reasons = [];
      
      // Check disability matches
      patientProfile.disabilities.forEach(patientDisability => {
        const match = accessory.supportedDisabilities.find(
          supported => supported.condition === patientDisability.condition
        );
        if (match) {
          score += match.severity === patientDisability.severity ? 10 : 5;
          reasons.push(`Supports ${patientDisability.condition}`);
        }
      });

      // Check clinical needs from assessment
      const clinicalNeeds = mockAssessment.musculoskeletalStatus;
      if (accessory.name.includes('Head') && clinicalNeeds.trunkHead?.customModifications?.headControlSystem?.needed) {
        score += 15;
        reasons.push('Clinical assessment indicates need for head control');
      }
      if (accessory.name.includes('Trunk') && clinicalNeeds.trunkHead?.customModifications?.lateralTrunkSupports?.needed) {
        score += 15;
        reasons.push('Clinical assessment indicates need for trunk support');
      }

      return {
        ...accessory,
        recommendationScore: score,
        reasons,
        recommended: score > 5
      };
    });

    return recommendations.sort((a, b) => b.recommendationScore - a.recommendationScore);
  };

  // Auto-mapping logic
  const performAutoMapping = () => {
    const availableFields = getAvailableAssessmentFields();
    const autoMappings = {};

    mockDevice.inputMeasurements.forEach(inputMeasurement => {
      // Simple keyword matching for auto-mapping
      let bestMatch = null;
      let bestScore = 0;

      availableFields.forEach(assessmentField => {
        let score = 0;
        const inputName = inputMeasurement.name.toLowerCase();
        const assessmentName = assessmentField.displayName.toLowerCase();

        // Keyword matching
        if (inputName.includes('hip') && assessmentName.includes('hip')) score += 10;
        if (inputName.includes('width') && assessmentName.includes('width')) score += 8;
        if (inputName.includes('depth') && assessmentName.includes('depth')) score += 8;
        if (inputName.includes('height') && assessmentName.includes('height')) score += 10;
        if (inputName.includes('weight') && assessmentName.includes('weight')) score += 10;

        if (score > bestScore) {
          bestScore = score;
          bestMatch = assessmentField;
        }
      });

      if (bestMatch && bestScore > 5) {
        const convertedValue = convertUnits(
          bestMatch.value,
          bestMatch.unit === 'in' ? 'inches' : 'cm',
          inputMeasurement.unit
        );

        autoMappings[inputMeasurement.name] = {
          type: 'direct',
          sourceFields: [bestMatch],
          calculatedValue: Number(convertedValue.toFixed(2)),
          unit: inputMeasurement.unit,
          confidence: bestScore > 8 ? 'high' : 'medium',
          notes: `Auto-mapped from ${bestMatch.displayName}`
        };
      }
    });

    // Apply auto-mappings
    Object.entries(autoMappings).forEach(([field, mapping]) => {
      handleFieldMapping(field, mapping);
    });

    return Object.keys(autoMappings).length;
  };

  // Steps configuration
  const steps = [
    {
      label: 'Setup & Auto-mapping',
      description: 'Configure basic mapping details and perform automatic field mapping'
    },
    {
      label: 'Review & Adjust Mappings',
      description: 'Review automatic mappings and make manual adjustments'
    },
    {
      label: 'Calculate Outputs',
      description: 'Calculate device specifications based on mapped inputs'
    },
    {
      label: 'Select Accessories',
      description: 'Choose recommended accessories based on patient profile'
    },
    {
      label: 'Review & Generate Report',
      description: 'Final review and report generation'
    }
  ];

  // Step 1: Auto-mapping Component
  const renderAutoMappingStep = () => (
    <Card>
      <CardHeader
        title="Device Mapping Setup"
        subheader="Configure basic details and perform automatic field mapping"
      />
      <CardContent>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Mapping Name"
              value={mappingName}
              onChange={(e) => setMappingName(e.target.value)}
              placeholder="e.g., CP Chair Mapping for John Doe"
              variant="outlined"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Clinical Notes"
              value={clinicalNotes}
              onChange={(e) => setClinicalNotes(e.target.value)}
              placeholder="Add any clinical observations..."
              variant="outlined"
              multiline
              rows={3}
            />
          </Grid>
          
          <Grid item xs={12}>
            <Paper sx={{ p: 2, bgcolor: 'grey.50' }}>
              <Typography variant="h6" gutterBottom>
                Mapping Overview
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={4}>
                  <Box sx={{ textAlign: 'center' }}>
                    <PersonIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
                    <Typography variant="h6">{mockAssessment.patient.firstName} {mockAssessment.patient.lastName}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {mockAssessment.patient.primaryDiagnosis}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Box sx={{ textAlign: 'center' }}>
                    <MappingIcon sx={{ fontSize: 40, color: 'secondary.main', mb: 1 }} />
                    <Typography variant="h6">Device Mapping</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Assessment → Device Configuration
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Box sx={{ textAlign: 'center' }}>
                    <BuildIcon sx={{ fontSize: 40, color: 'success.main', mb: 1 }} />
                    <Typography variant="h6">{mockDevice.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {mockDevice.inputMeasurements.length} input fields
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </Paper>
          </Grid>

          <Grid item xs={12}>
            <Button
              variant="contained"
              onClick={() => {
                setLoading(true);
                setTimeout(() => {
                  const mappedCount = performAutoMapping();
                  setLoading(false);
                  alert(`Auto-mapped ${mappedCount} fields successfully!`);
                }, 1000);
              }}
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} /> : <CalculateIcon />}
              size="large"
              fullWidth
            >
              {loading ? 'Performing Auto-mapping...' : 'Perform Auto-mapping'}
            </Button>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );

  // Step 2: Field Mappings Component
  const renderFieldMappingsStep = () => (
    <Grid container spacing={3}>
      {mockDevice.inputMeasurements.map(inputField => {
        const mapping = fieldMappings[inputField.name];
        const availableFields = getAvailableAssessmentFields();
        
        return (
          <Grid item xs={12} key={inputField._id}>
            <Accordion defaultExpanded={!mapping}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                  <MeasurementIcon color={mapping ? 'success' : 'action'} />
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="subtitle1" fontWeight={600}>
                      {inputField.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {inputField.description}
                    </Typography>
                  </Box>
                  {mapping && (
                    <Chip
                      label={`${mapping.calculatedValue} ${mapping.finalUnit}`}
                      color="success"
                      size="small"
                    />
                  )}
                </Box>
              </AccordionSummary>
              <AccordionDetails>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <FormControl fullWidth>
                      <InputLabel>Map to Assessment Field</InputLabel>
                      <Select
                        value={mapping?.sourceFields?.[0]?.fieldName || ''}
                        onChange={(e) => {
                          const selectedField = availableFields.find(f => f.fieldName === e.target.value);
                          if (selectedField) {
                            const convertedValue = convertUnits(
                              selectedField.value,
                              selectedField.unit === 'in' ? 'inches' : 'cm',
                              inputField.unit
                            );
                            handleFieldMapping(inputField.name, {
                              type: 'direct',
                              sourceFields: [selectedField],
                              calculatedValue: Number(convertedValue.toFixed(2)),
                              unit: inputField.unit,
                              confidence: 'high'
                            });
                          }
                        }}
                      >
                        <MenuItem value="">Select field...</MenuItem>
                        {availableFields.map(field => (
                          <MenuItem key={field.fieldName} value={field.fieldName}>
                            {field.displayName} ({field.value} {field.unit})
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <TextField
                      fullWidth
                      label="Final Value"
                      type="number"
                      value={mapping?.calculatedValue || ''}
                      onChange={(e) => {
                        if (mapping) {
                          handleFieldMapping(inputField.name, {
                            ...mapping,
                            calculatedValue: Number(e.target.value)
                          });
                        }
                      }}
                      InputProps={{
                        endAdornment: inputField.unit
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <FormControl fullWidth>
                      <InputLabel>Confidence</InputLabel>
                      <Select
                        value={mapping?.confidence || 'medium'}
                        onChange={(e) => {
                          if (mapping) {
                            handleFieldMapping(inputField.name, {
                              ...mapping,
                              confidence: e.target.value
                            });
                          }
                        }}
                      >
                        <MenuItem value="high">High</MenuItem>
                        <MenuItem value="medium">Medium</MenuItem>
                        <MenuItem value="low">Low</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  {mapping && (
                    <Grid item xs={12}>
                      <Alert 
                        severity={
                          mapping.confidence === 'high' ? 'success' :
                          mapping.confidence === 'medium' ? 'warning' : 'error'
                        }
                      >
                        <Typography variant="body2">
                          <strong>Mapped:</strong> {mapping.sourceFields?.[0]?.displayName} → {mapping.calculatedValue} {mapping.finalUnit}
                        </Typography>
                        {mapping.clinicalNotes && (
                          <Typography variant="body2" sx={{ mt: 1 }}>
                            <strong>Notes:</strong> {mapping.clinicalNotes}
                          </Typography>
                        )}
                      </Alert>
                    </Grid>
                  )}
                </Grid>
              </AccordionDetails>
            </Accordion>
          </Grid>
        );
      })}
    </Grid>
  );

  // Step 3: Output Calculations Component
  const renderOutputCalculationsStep = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Button
          variant="contained"
          onClick={() => {
            setLoading(true);
            setTimeout(() => {
              calculateOutputs();
              categorizeOutputs();
              setLoading(false);
            }, 500);
          }}
          disabled={loading}
          startIcon={loading ? <CircularProgress size={20} /> : <CalculateIcon />}
          size="large"
          fullWidth
        >
          {loading ? 'Calculating...' : 'Calculate Device Specifications'}
        </Button>
      </Grid>
      
      {Object.keys(calculatedOutputs).length > 0 && (
        <>
          <Grid item xs={12}>
            <Typography variant="h6" gutterBottom>
              Calculated Specifications
            </Typography>
          </Grid>
          
          {Object.entries(calculatedOutputs).map(([outputName, outputData]) => {
            const category = categories[outputName];
            return (
              <Grid item xs={12} sm={6} md={4} key={outputName}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                      <CalculateIcon color="primary" />
                      <Typography variant="h6">{outputName}</Typography>
                    </Box>
                    <Typography variant="h4" color="primary.main" gutterBottom>
                      {outputData.value} {outputData.unit}
                    </Typography>
                    {category && (
                      <Chip 
                        label={category.name} 
                        color="secondary" 
                        sx={{ mb: 1 }} 
                      />
                    )}
                    <Typography variant="body2" color="text.secondary">
                      Formula: {outputData.equation}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </>
      )}
    </Grid>
  );

  // Step 4: Accessories Selection Component
  const renderAccessoriesStep = () => {
    const recommendations = recommendAccessories();
    
    return (
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Typography variant="h6" gutterBottom>
            Recommended Accessories
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            Based on patient profile and clinical assessment
          </Typography>
        </Grid>
        
        {recommendations.map(accessory => (
          <Grid item xs={12} md={6} key={accessory._id}>
            <Card sx={{ 
              border: accessory.recommended ? '2px solid' : '1px solid',
              borderColor: accessory.recommended ? 'success.main' : 'divider'
            }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <AccessoryIcon color={accessory.recommended ? 'success' : 'action'} />
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="subtitle1" fontWeight={600}>
                      {accessory.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {accessory.category} • ${accessory.price}
                    </Typography>
                  </Box>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={selectedAccessories.includes(accessory._id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedAccessories(prev => [...prev, accessory._id]);
                          } else {
                            setSelectedAccessories(prev => prev.filter(id => id !== accessory._id));
                          }
                        }}
                      />
                    }
                    label=""
                  />
                </Box>
                
                <Typography variant="body2" paragraph>
                  {accessory.description}
                </Typography>
                
                {accessory.recommended && (
                  <Alert severity="success" sx={{ mb: 2 }}>
                    <Typography variant="body2" fontWeight={600}>
                      Recommended (Score: {accessory.recommendationScore})
                    </Typography>
                    <List dense>
                      {accessory.reasons.map((reason, idx) => (
                        <ListItem key={idx} sx={{ pl: 0 }}>
                          <ListItemIcon sx={{ minWidth: 20 }}>
                            <CheckCircleIcon fontSize="small" color="success" />
                          </ListItemIcon>
                          <ListItemText 
                            primary={reason}
                            primaryTypographyProps={{ variant: 'body2' }}
                          />
                        </ListItem>
                      ))}
                    </List>
                  </Alert>
                )}
                
                <Chip 
                  label={accessory.primaryPurpose}
                  size="small"
                  variant="outlined"
                />
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    );
  };

  // Step 5: Final Report Component
  const renderFinalReportStep = () => {
    const totalCost = selectedAccessories.reduce((total, accessoryId) => {
      const accessory = mockDevice.accessories.find(a => a._id === accessoryId);
      return total + (accessory?.price || 0);
    }, 0);

    return (
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Paper sx={{ p: 3, bgcolor: 'primary.main', color: 'white' }}>
            <Typography variant="h4" gutterBottom>
              Device Configuration Report
            </Typography>
            <Typography variant="h6">
              {mockDevice.name} for {mockAssessment.patient.firstName} {mockAssessment.patient.lastName}
            </Typography>
          </Paper>
        </Grid>

        {/* Patient Summary */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardHeader title="Patient Information" />
            <CardContent>
              <Typography variant="body1" gutterBottom>
                <strong>Name:</strong> {mockAssessment.patient.firstName} {mockAssessment.patient.lastName}
              </Typography>
              <Typography variant="body1" gutterBottom>
                <strong>Primary Diagnosis:</strong> {mockAssessment.patient.primaryDiagnosis}
              </Typography>
              <Typography variant="body1" gutterBottom>
                <strong>Assessment Date:</strong> {new Date().toLocaleDateString()}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Device Specifications */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardHeader title="Device Specifications" />
            <CardContent>
              {Object.entries(calculatedOutputs).map(([name, data]) => (
                <Typography key={name} variant="body1" gutterBottom>
                  <strong>{name}:</strong> {data.value} {data.unit}
                  {categories[name] && (
                    <Chip 
                      label={categories[name].name} 
                      size="small" 
                      color="secondary" 
                      sx={{ ml: 1 }}
                    />
                  )}
                </Typography>
              ))}
            </CardContent>
          </Card>
        </Grid>

        {/* Selected Accessories */}
        <Grid item xs={12}>
          <Card>
            <CardHeader title="Selected Accessories" />
            <CardContent>
              {selectedAccessories.length > 0 ? (
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Accessory</TableCell>
                        <TableCell>Category</TableCell>
                        <TableCell>Purpose</TableCell>
                        <TableCell align="right">Price</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {selectedAccessories.map(accessoryId => {
                        const accessory = mockDevice.accessories.find(a => a._id === accessoryId);
                        return accessory ? (
                          <TableRow key={accessory._id}>
                            <TableCell>{accessory.name}</TableCell>
                            <TableCell>{accessory.category}</TableCell>
                            <TableCell>{accessory.primaryPurpose}</TableCell>
                            <TableCell align="right">${accessory.price}</TableCell>
                          </TableRow>
                        ) : null;
                      })}
                      <TableRow>
                        <TableCell colSpan={3}>
                          <strong>Total Cost</strong>
                        </TableCell>
                        <TableCell align="right">
                          <strong>${totalCost}</strong>
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No accessories selected
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Clinical Notes */}
        <Grid item xs={12}>
          <Card>
            <CardHeader title="Clinical Notes" />
            <CardContent>
              <TextField
                fullWidth
                multiline
                rows={4}
                value={clinicalNotes}
                onChange={(e) => setClinicalNotes(e.target.value)}
                placeholder="Add final clinical observations and recommendations..."
                variant="outlined"
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Action Buttons */}
        <Grid item xs={12}>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
            <Button
              variant="contained"
              size="large"
              startIcon={<SaveIcon />}
              onClick={() => alert('Device mapping saved successfully!')}
            >
              Save Mapping
            </Button>
            <Button
              variant="outlined"
              size="large"
              startIcon={<PreviewIcon />}
              onClick={() => alert('Generating PDF report...')}
            >
              Generate PDF Report
            </Button>
          </Box>
        </Grid>
      </Grid>
    );
  };

  const renderStepContent = () => {
    switch (activeStep) {
      case 0: return renderAutoMappingStep();
      case 1: return renderFieldMappingsStep();
      case 2: return renderOutputCalculationsStep();
      case 3: return renderAccessoriesStep();
      case 4: return renderFinalReportStep();
      default: return null;
    }
  };

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      <Paper elevation={0} sx={{ p: 3, borderRadius: 3 }}>
        <Typography variant="h4" fontWeight={600} color="primary.main" gutterBottom>
          Create Device Mapping
        </Typography>
        <Typography variant="h6" color="text.secondary" paragraph>
          Map assessment measurements to device specifications
        </Typography>

        <Stepper activeStep={activeStep} orientation="vertical">
          {steps.map((step, index) => (
            <Step key={step.label}>
              <StepLabel>
                <Typography variant="h6">{step.label}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {step.description}
                </Typography>
              </StepLabel>
              <StepContent>
                <Box sx={{ my: 3 }}>
                  {renderStepContent()}
                </Box>
                <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
                  {activeStep > 0 && (
                    <Button onClick={() => setActiveStep(activeStep - 1)}>
                      Back
                    </Button>
                  )}
                  {activeStep < steps.length - 1 && (
                    <Button
                      variant="contained"
                      onClick={() => setActiveStep(activeStep + 1)}
                      disabled={
                        (activeStep === 0 && !mappingName) ||
                        (activeStep === 1 && Object.keys(fieldMappings).length === 0) ||
                        (activeStep === 2 && Object.keys(calculatedOutputs).length === 0)
                      }
                    >
                      Continue
                    </Button>
                  )}
                </Box>
              </StepContent>
            </Step>
          ))}
        </Stepper>
      </Paper>
    </Container>
  );
};

export default DeviceMappingCreate;