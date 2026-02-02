// src/models/deviceMapping.model.js
const mongoose = require('mongoose');

// Field Mapping Schema - Individual measurement mapping
const FieldMappingSchema = new mongoose.Schema({
  deviceInputField: {
    type: String,
    required: [true, 'Device input field name is required'],
    trim: true
  },
  deviceInputLabel: {
    type: String,
    required: [true, 'Device input label is required'],
    trim: true
  },
  mappingType: {
    type: String,
    enum: ['direct', 'partial', 'clinical', 'calculated', 'manual', 'not_applicable'],
    required: [true, 'Mapping type is required'],
    default: 'direct'
  },
  
  // Source assessment data
  sourceFields: [{
    fieldName: {
      type: String,
      required: true
    },
    fieldPath: {
      type: String,
      required: true
    },
    displayName: {
      type: String,
      required: true
    },
    value: {
      type: Number
    },
    unit: String,
    side: {
      type: String,
      enum: ['left', 'right', 'bilateral', 'unilateral'],
      default: 'unilateral'
    }
  }],
  
  // Calculation details
  equation: {
    type: String,
    // For partial mappings - e.g., "field1 + 1.5" or "field1 * 0.8"
  },
  adjustment: {
    value: Number,
    operation: {
      type: String,
      enum: ['add', 'subtract', 'multiply', 'divide', 'none'],
      default: 'none'
    },
    reason: String
  },
  
  // Manual input
  manualValue: Number,
  manualUnit: String,
  manualReason: String,
  
  // Final calculated value
  calculatedValue: Number,
  finalUnit: String,
  
  // Clinical documentation
  clinicalNotes: {
    type: String,
    maxlength: [1000, 'Clinical notes cannot exceed 1000 characters']
  },
  clinicalJustification: {
    type: String,
    maxlength: [500, 'Clinical justification cannot exceed 500 characters']
  },
  
  // Quality metrics
  confidence: {
    type: String,
    enum: ['high', 'medium', 'low'],
    default: 'medium'
  },
  validationStatus: {
    type: String,
    enum: ['valid', 'warning', 'error', 'pending'],
    default: 'pending'
  },
  validationMessage: String,
  
  // Metadata
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, { _id: false });

// Calculated Output Schema - Device specifications
const CalculatedOutputSchema = new mongoose.Schema({
  outputField: {
    type: String,
    required: [true, 'Output field name is required']
  },
  outputLabel: {
    type: String,
    required: [true, 'Output label is required']
  },
  value: {
    type: Number,
    required: [true, 'Calculated value is required']
  },
  unit: {
    type: String,
    required: [true, 'Unit is required']
  },
  category: {
    type: String,
    // Category based on device categorization rules (e.g., "Small", "Medium", "Large")
  },
  specification: {
    type: String,
    // Full specification text (e.g., "Seat Width: 16 inches")
  },
  equation: String,
  inputFields: [String], // Array of input field names used
  calculatedAt: {
    type: Date,
    default: Date.now
  },
  validationStatus: {
    type: String,
    enum: ['valid', 'warning', 'error'],
    default: 'valid'
  },
  validationMessage: String,
  clinicalRecommendation: String
}, { _id: false });

// Validation Result Schema
const ValidationResultSchema = new mongoose.Schema({
  field: String,
  type: {
    type: String,
    enum: ['error', 'warning', 'info', 'success']
  },
  message: String,
  severity: {
    type: String,
    enum: ['critical', 'major', 'minor'],
    default: 'minor'
  },
  recommendation: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
}, { _id: false });

// Workflow Step Schema
const WorkflowStepSchema = new mongoose.Schema({
  step: {
    type: String,
    enum: ['created', 'mapping', 'calculation', 'validation', 'clinical_review', 'approval', 'rejected'],
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'in_progress', 'completed', 'failed', 'skipped'],
    default: 'pending'
  },
  completedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  completedAt: Date,
  notes: String,
  duration: Number, // Time taken in minutes
  reviewer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, { _id: false });

// Main Device Mapping Schema
const DeviceMappingSchema = new mongoose.Schema({
  // Core relationships
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: [true, 'Patient is required'],
    index: true
  },
  assessment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Assessment',
    required: false, // Not required for general orders (orderType: 'general')
    index: true
  },
  device: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Device',
    required: [true, 'Device is required'],
    index: true
  },
  
  // Mapping identification
  mappingNumber: {
    type: String,
    unique: true,
    index: true
  },
  mappingName: {
    type: String,
    required: [true, 'Mapping name is required'],
    trim: true,
    maxlength: [100, 'Mapping name cannot exceed 100 characters']
  },
  
  // Core mapping data
  fieldMappings: [FieldMappingSchema],
  calculatedOutputs: [CalculatedOutputSchema],
  
  // Status and workflow
  status: {
    type: String,
    enum: ['draft', 'in_progress', 'mapped', 'calculated', 'validated', 'under_review', 'approved', 'rejected', 'archived'],
    default: 'draft',
    index: true
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  
  // Progress tracking
  completionPercentage: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  requiredFieldsCount: {
    type: Number,
    default: 0
  },
  mappedFieldsCount: {
    type: Number,
    default: 0
  },
  
  // Validation and quality control
  validationResults: [ValidationResultSchema],
  lastValidated: Date,
  validationScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  
  // Workflow tracking
  workflowSteps: [WorkflowStepSchema],
  currentStep: {
    type: String,
    enum: ['created', 'mapping', 'calculation', 'validation', 'clinical_review', 'approval'],
    default: 'created'
  },
  
  // Clinical information
  clinicalNotes: {
    type: String,
    maxlength: [2000, 'Clinical notes cannot exceed 2000 characters']
  },
  recommendations: {
    type: String,
    maxlength: [1000, 'Recommendations cannot exceed 1000 characters']
  },
  contraindications: {
    type: String,
    maxlength: [1000, 'Contraindications cannot exceed 1000 characters']
  },
  
  // Confirmation workflow (for device configuration)
  confirmed: {
    type: Boolean,
    default: false
  },
  confirmedAt: Date,
  confirmedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },

  // Device accessories and customization
  accessories: [{
    type: mongoose.Schema.Types.Mixed // Can be ObjectId or accessory object
  }],
  colors: {
    type: mongoose.Schema.Types.Mixed, // Object with color categories (frame, upholstery, etc.)
    default: {}
  },
  extraFeatures: [{
    key: String,
    value: String,
    category: String
  }],

  // Order Management (for device orders workflow)
  orderType: {
    type: String,
    enum: ['clinical', 'general'],
    default: 'clinical' // clinical = from assessment, general = standalone order
  },
  orderStatus: {
    type: String,
    enum: ['ordered', 'processing', 'trying_device', 'delivered'],
    default: 'ordered'
  },
  orderDate: {
    type: Date,
    default: Date.now
  },

  // Approval workflow
  approvalRequired: {
    type: Boolean,
    default: true
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvedAt: Date,
  approvalComments: String,
  rejectionReason: String,
  rejectedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  rejectedAt: Date,
  
  // System fields
  institution: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Institution',
    required: false, // Not required for general orders without institution
    index: true
  },
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    index: true
  },
  createdByCompany: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company'
  },
  createdByInstitution: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Institution'
  },
  createdByClinic: {
    type: String,
    maxlength: [100, 'Clinic name cannot be more than 100 characters']
  },

  // Patient tracking fields
  trackingId: {
    type: String,
    unique: true,
    sparse: true,
    index: true
  },
  emailSent: {
    type: Boolean,
    default: false
  },
  trackingEmailSentAt: Date,

  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  lastModifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  dueDate: Date,
  completedAt: Date
}, {
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// ========================================
// INDEXES FOR PERFORMANCE
// ========================================
DeviceMappingSchema.index({ patient: 1, device: 1 });
DeviceMappingSchema.index({ assessment: 1, status: 1 });
DeviceMappingSchema.index({ institution: 1, status: 1, createdAt: -1 });
DeviceMappingSchema.index({ createdBy: 1, updatedAt: -1 });
DeviceMappingSchema.index({ mappingNumber: 1 });
DeviceMappingSchema.index({ currentStep: 1, status: 1 });

// ========================================
// MIDDLEWARE
// ========================================

// Pre-save middleware to generate mapping number and update timestamps
DeviceMappingSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Generate mapping number if not exists
  if (this.isNew && !this.mappingNumber) {
    const timestamp = new Date().getTime().toString().slice(-8);
    const random = Math.random().toString(36).substring(2, 6);
    this.mappingNumber = `DM-${timestamp}-${random}`.toUpperCase();
  }
  
  // Update completion percentage
  this.updateCompletionPercentage();
  
  next();
});

// ========================================
// INSTANCE METHODS
// ========================================

// Calculate completion percentage based on mapped fields
DeviceMappingSchema.methods.updateCompletionPercentage = function() {
  if (!this.populated('device') && !this.device?.inputMeasurements) {
    return 0;
  }
  
  // Get device input measurements
  const deviceInputs = this.device.inputMeasurements || [];
  const requiredInputs = deviceInputs.filter(input => input.required);
  
  this.requiredFieldsCount = requiredInputs.length;
  
  if (requiredInputs.length === 0) {
    this.completionPercentage = 100;
    this.mappedFieldsCount = 0;
    return 100;
  }
  
  // Count mapped fields with calculated values
  const mappedFields = this.fieldMappings.filter(mapping => {
    const isRequired = requiredInputs.some(input => input.name === mapping.deviceInputField);
    const hasValue = mapping.calculatedValue !== null && mapping.calculatedValue !== undefined;
    return isRequired && hasValue;
  });
  
  this.mappedFieldsCount = mappedFields.length;
  const percentage = Math.round((mappedFields.length / requiredInputs.length) * 100);
  this.completionPercentage = percentage;
  
  return percentage;
};

// Get mapping for a specific device input field
DeviceMappingSchema.methods.getMappingForField = function(fieldName) {
  return this.fieldMappings.find(mapping => mapping.deviceInputField === fieldName);
};

// Add or update field mapping
DeviceMappingSchema.methods.updateFieldMapping = function(fieldName, mappingData, userId) {
  const existingMappingIndex = this.fieldMappings.findIndex(
    mapping => mapping.deviceInputField === fieldName
  );
  
  const updatedMapping = {
    deviceInputField: fieldName,
    ...mappingData,
    lastUpdated: new Date(),
    updatedBy: userId
  };
  
  if (existingMappingIndex >= 0) {
    this.fieldMappings[existingMappingIndex] = {
      ...this.fieldMappings[existingMappingIndex].toObject(),
      ...updatedMapping
    };
  } else {
    this.fieldMappings.push(updatedMapping);
  }
  
  this.lastModifiedBy = userId;
  return this;
};

// Calculate all outputs based on current mappings
DeviceMappingSchema.methods.calculateAllOutputs = async function() {
  if (!this.populated('device')) {
    await this.populate('device');
  }
  
  const device = this.device;
  const inputValues = {};
  const errors = [];
  
  // Collect all input values from mappings
  this.fieldMappings.forEach(mapping => {
    if (mapping.calculatedValue !== null && mapping.calculatedValue !== undefined) {
      inputValues[mapping.deviceInputField] = mapping.calculatedValue;
    }
  });
  
  // Use device's calculation method if available
  let calculationResult;
  if (device.calculateOutputs && typeof device.calculateOutputs === 'function') {
    calculationResult = device.calculateOutputs(inputValues);
  } else {
    // Fallback calculation method
    calculationResult = this.fallbackCalculateOutputs(inputValues, device);
  }
  
  // Store calculated outputs
  this.calculatedOutputs = [];
  if (calculationResult.results) {
    Object.keys(calculationResult.results).forEach(outputName => {
      const result = calculationResult.results[outputName];
      
      // Get category if device has categorization
      let category = null;
      if (device.getCategoryForValue && typeof device.getCategoryForValue === 'function') {
        const categoryResult = device.getCategoryForValue(outputName, result.value);
        category = categoryResult.name;
      }
      
      this.calculatedOutputs.push({
        outputField: outputName,
        outputLabel: this.getOutputLabel(outputName),
        value: result.value,
        unit: result.unit,
        category: category,
        specification: this.generateSpecification(outputName, result.value, result.unit),
        equation: result.equation,
        inputFields: this.getInputFieldsForOutput(outputName),
        calculatedAt: new Date(),
        validationStatus: 'valid'
      });
    });
  }
  
  // Store any calculation errors as validation results
  if (calculationResult.errors && calculationResult.errors.length > 0) {
    this.validationResults = calculationResult.errors.map(error => ({
      field: error.output || 'calculation',
      type: 'error',
      message: error.error || error.message,
      severity: 'major',
      createdAt: new Date()
    }));
  }
  
  // Update status
  this.status = calculationResult.isValid ? 'calculated' : 'mapped';
  this.currentStep = calculationResult.isValid ? 'validation' : 'calculation';
  
  return {
    success: calculationResult.isValid,
    outputs: this.calculatedOutputs,
    errors: calculationResult.errors || []
  };
};

// Fallback calculation method
DeviceMappingSchema.methods.fallbackCalculateOutputs = function(inputValues, device) {
  const results = {};
  const errors = [];
  
  // Simple direct mapping for outputs
  Object.keys(inputValues).forEach(inputName => {
    results[inputName] = {
      value: inputValues[inputName],
      unit: this.getUnitForField(inputName),
      equation: 'direct_mapping'
    };
  });
  
  return {
    results,
    errors,
    isValid: errors.length === 0
  };
};

// Helper methods
DeviceMappingSchema.methods.getOutputLabel = function(outputName) {
  return outputName.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
};

DeviceMappingSchema.methods.generateSpecification = function(outputName, value, unit) {
  const label = this.getOutputLabel(outputName);
  return `${label}: ${value} ${unit}`;
};

DeviceMappingSchema.methods.getInputFieldsForOutput = function(outputName) {
  const mapping = this.getMappingForField(outputName);
  return mapping ? mapping.sourceFields.map(sf => sf.fieldName) : [];
};

DeviceMappingSchema.methods.getUnitForField = function(fieldName) {
  const mapping = this.getMappingForField(fieldName);
  return mapping?.finalUnit || mapping?.sourceFields?.[0]?.unit || 'units';
};

// Validate mapping completeness and accuracy
DeviceMappingSchema.methods.validateMapping = function() {
  const results = [];
  
  if (!this.populated('device')) {
    results.push({
      field: 'device',
      type: 'error',
      message: 'Device information not loaded',
      severity: 'critical'
    });
    return results;
  }
  
  const device = this.device;
  const requiredInputs = device.inputMeasurements?.filter(input => input.required) || [];
  
  // Check required field mappings
  requiredInputs.forEach(input => {
    const mapping = this.getMappingForField(input.name);
    
    if (!mapping) {
      results.push({
        field: input.name,
        type: 'error',
        message: `Required field '${input.name}' is not mapped`,
        severity: 'major'
      });
    } else if (mapping.calculatedValue === null || mapping.calculatedValue === undefined) {
      results.push({
        field: input.name,
        type: 'warning',
        message: `Field '${input.name}' is mapped but has no calculated value`,
        severity: 'minor'
      });
    } else {
      // Validate value ranges
      if (input.minValue !== null && mapping.calculatedValue < input.minValue) {
        results.push({
          field: input.name,
          type: 'warning',
          message: `Value ${mapping.calculatedValue} is below minimum ${input.minValue}`,
          severity: 'minor',
          recommendation: `Consider increasing to at least ${input.minValue}`
        });
      }
      if (input.maxValue !== null && mapping.calculatedValue > input.maxValue) {
        results.push({
          field: input.name,
          type: 'warning',
          message: `Value ${mapping.calculatedValue} exceeds maximum ${input.maxValue}`,
          severity: 'minor',
          recommendation: `Consider reducing to maximum ${input.maxValue}`
        });
      }
    }
  });
  
  // Clinical validation checks
  this.performClinicalValidation(results);
  
  // Update validation results
  this.validationResults = results;
  this.lastValidated = new Date();
  this.validationScore = this.calculateValidationScore(results);
  
  return results;
};

// Perform clinical validation checks
DeviceMappingSchema.methods.performClinicalValidation = function(results) {
  // Weight safety check
  const weightMapping = this.getMappingForField('weight') || 
                       this.fieldMappings.find(m => m.deviceInputField.toLowerCase().includes('weight'));
  
  if (weightMapping && this.device?.specifications?.maxWeight) {
    const userWeight = weightMapping.calculatedValue;
    const deviceMaxWeight = this.device.specifications.maxWeight;
    
    if (userWeight > deviceMaxWeight * 0.9) {
      results.push({
        field: 'weight_safety',
        type: 'warning',
        message: `User weight (${userWeight}) is approaching device capacity (${deviceMaxWeight})`,
        severity: 'major',
        recommendation: 'Consider equipment with higher weight capacity'
      });
    }
    
    if (userWeight > deviceMaxWeight) {
      results.push({
        field: 'weight_safety',
        type: 'error',
        message: `User weight (${userWeight}) exceeds device capacity (${deviceMaxWeight})`,
        severity: 'critical',
        recommendation: 'Must use equipment with higher weight capacity'
      });
    }
  }
  
  // Seat width validation
  const seatWidthMapping = this.getMappingForField('seat_width') || 
                          this.getMappingForField('width');
  const hipWidthSource = seatWidthMapping?.sourceFields?.find(sf => 
    sf.fieldName.toLowerCase().includes('hip') || sf.fieldName.toLowerCase().includes('width')
  );
  
  if (seatWidthMapping && hipWidthSource) {
    const clearance = seatWidthMapping.calculatedValue - hipWidthSource.value;
    if (clearance < 1.0) {
      results.push({
        field: 'seat_width',
        type: 'warning',
        message: `Insufficient seat width clearance (${clearance.toFixed(1)}")`,
        severity: 'minor',
        recommendation: 'Minimum 1" clearance recommended for comfort and circulation'
      });
    }
    if (clearance > 3.0) {
      results.push({
        field: 'seat_width',
        type: 'warning',
        message: `Excessive seat width clearance (${clearance.toFixed(1)}")`,
        severity: 'minor',
        recommendation: 'Excessive width may reduce postural stability'
      });
    }
  }
};

// Calculate validation score (0-100)
DeviceMappingSchema.methods.calculateValidationScore = function(results) {
  if (!results || results.length === 0) return 100;
  
  let score = 100;
  results.forEach(result => {
    switch (result.severity) {
      case 'critical':
        score -= 25;
        break;
      case 'major':
        score -= 15;
        break;
      case 'minor':
        score -= 5;
        break;
    }
  });
  
  return Math.max(0, score);
};

// Update workflow step
DeviceMappingSchema.methods.updateWorkflowStep = function(stepName, status, userId, notes = '') {
  const existingStepIndex = this.workflowSteps.findIndex(step => step.step === stepName);
  
  const stepData = {
    step: stepName,
    status,
    completedBy: userId,
    completedAt: status === 'completed' ? new Date() : null,
    notes
  };
  
  if (existingStepIndex >= 0) {
    this.workflowSteps[existingStepIndex] = {
      ...this.workflowSteps[existingStepIndex].toObject(),
      ...stepData
    };
  } else {
    this.workflowSteps.push(stepData);
  }
  
  // Update current step
  if (status === 'completed') {
    this.currentStep = this.getNextStep(stepName);
  } else if (status === 'in_progress') {
    this.currentStep = stepName;
  }
  
  return this;
};

// Get next workflow step
DeviceMappingSchema.methods.getNextStep = function(currentStep) {
  const stepOrder = ['created', 'mapping', 'calculation', 'validation', 'clinical_review', 'approval'];
  const currentIndex = stepOrder.indexOf(currentStep);
  return stepOrder[currentIndex + 1] || 'approval';
};

// ========================================
// STATIC METHODS
// ========================================

// Find mappings by patient
DeviceMappingSchema.statics.findByPatient = function(patientId, options = {}) {
  const query = { patient: patientId };
  if (options.status) query.status = options.status;
  
  return this.find(query)
    .populate('device', 'name type description')
    .populate('assessment', 'dateOfAssessment assessmentType')
    .populate('createdBy', 'firstName lastName')
    .sort({ updatedAt: -1 });
};

// Find mappings by device
DeviceMappingSchema.statics.findByDevice = function(deviceId, options = {}) {
  const query = { device: deviceId };
  if (options.status) query.status = options.status;
  
  return this.find(query)
    .populate('patient', 'firstName lastName dateOfBirth')
    .populate('assessment', 'dateOfAssessment assessmentType')
    .populate('createdBy', 'firstName lastName')
    .sort({ updatedAt: -1 });
};

// Find pending mappings for institution
DeviceMappingSchema.statics.findPending = function(institutionId, options = {}) {
  const query = {
    institution: institutionId,
    status: { $in: ['draft', 'in_progress', 'mapped', 'calculated', 'under_review'] }
  };
  
  if (options.assignedTo) query.assignedTo = options.assignedTo;
  if (options.priority) query.priority = options.priority;
  
  return this.find(query)
    .populate('patient', 'firstName lastName')
    .populate('device', 'name type')
    .populate('assessment', 'dateOfAssessment')
    .populate('assignedTo', 'firstName lastName')
    .sort({ priority: 1, dueDate: 1, updatedAt: -1 });
};

// Get mapping statistics
DeviceMappingSchema.statics.getStatistics = function(institutionId, filters = {}) {
  const pipeline = [
    { $match: { institution: mongoose.Types.ObjectId(institutionId), ...filters } },
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        draft: { $sum: { $cond: [{ $eq: ['$status', 'draft'] }, 1, 0] } },
        in_progress: { $sum: { $cond: [{ $eq: ['$status', 'in_progress'] }, 1, 0] } },
        completed: { $sum: { $cond: [{ $eq: ['$status', 'approved'] }, 1, 0] } },
        pending_review: { $sum: { $cond: [{ $eq: ['$status', 'under_review'] }, 1, 0] } },
        avgCompletion: { $avg: '$completionPercentage' },
        avgValidationScore: { $avg: '$validationScore' }
      }
    }
  ];
  
  return this.aggregate(pipeline);
};

// ========================================
// VIRTUALS
// ========================================

// Virtual for mapping summary
DeviceMappingSchema.virtual('mappingSummary').get(function() {
  return {
    totalMappings: this.fieldMappings.length,
    completedMappings: this.mappedFieldsCount,
    requiredMappings: this.requiredFieldsCount,
    calculatedOutputs: this.calculatedOutputs.length,
    hasErrors: this.validationResults.some(r => r.type === 'error'),
    hasWarnings: this.validationResults.some(r => r.type === 'warning'),
    completionPercentage: this.completionPercentage,
    validationScore: this.validationScore
  };
});

// Virtual for current workflow step details
DeviceMappingSchema.virtual('currentWorkflowStep').get(function() {
  if (this.workflowSteps.length === 0) return null;
  
  const currentStep = this.workflowSteps.find(step => step.step === this.currentStep);
  return currentStep || this.workflowSteps[this.workflowSteps.length - 1];
});

// Virtual for days since creation
DeviceMappingSchema.virtual('daysSinceCreation').get(function() {
  const now = new Date();
  const diffTime = Math.abs(now - this.createdAt);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Virtual for overdue status
DeviceMappingSchema.virtual('isOverdue').get(function() {
  if (!this.dueDate) return false;
  return new Date() > this.dueDate && this.status !== 'approved';
});

module.exports = mongoose.model('DeviceMapping', DeviceMappingSchema);