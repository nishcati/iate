// src/models/device.model.js
const mongoose = require('mongoose');
const slugify = require('slugify');

// Input Measurement Schema - for collecting user inputs
const InputMeasurementSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add an input measurement name'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Please add a description']
  },
  inputType: {
    type: String,
    enum: ['number', 'text', 'boolean'],
    default: 'number'
  },
  unit: {
    type: String,
    required: [true, 'Please specify the unit']
  },
  required: {
    type: Boolean,
    default: true
  },
  minValue: {
    type: Number,
    default: null
  },
  maxValue: {
    type: Number,
    default: null
  },
  defaultValue: {
    type: mongoose.Schema.Types.Mixed, // Can be number, string, or boolean
    default: null
  },
  supportingImage: { // Changed from 'image' to match frontend expectations
    type: String,
    default: null // Path to the supporting image
  },
  order: {
    type: Number,
    default: 0
  }
});

// Output Measurement Schema - for calculated results with equations
const OutputMeasurementSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add an output measurement name'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Please add a description']
  },
  unit: {
    type: String,
    required: [true, 'Please specify the unit']
  },
  required: {
    type: Boolean,
    default: true // All outputs are required by default
  },
  equation: {
    type: String,
    required: [true, 'Please add the calculation equation'],
    // Example: "width + (height * 2)" where width and height are input field names
  },
  equationDescription: {
    type: String
  },
  inputFields: [{
    type: String,
    required: true
    // Array of input field names that this equation uses
  }],
  supportingImage: { // Changed from 'image' to match frontend expectations
    type: String,
    default: null // Path to the supporting image
  },
  order: {
    type: Number,
    default: 0
  }
});

// Condition Schema for Categories
const ConditionSchema = new mongoose.Schema({
  operation: {
    type: String,
    enum: [
      'lessThan',
      'greaterThan', 
      'equal',
      'between',
      'lessThanOrEqual',
      'greaterThanOrEqual',
      'notEqual'
    ],
    required: [true, 'Please specify the operation type']
  },
  value: {
    type: Number,
    required: [true, 'Please provide the comparison value']
  },
  upperValue: {
    type: Number,
    // Required only for 'between' operation
    validate: {
      validator: function(v) {
        return this.operation !== 'between' || (v !== null && v !== undefined);
      },
      message: 'Upper value is required for between operation'
    }
  }
}, { _id: false });

// Category Schema - for output value classification
const CategorySchema = new mongoose.Schema({
  categoryName: { // Changed from 'name' to match frontend
    type: String,
    required: [true, 'Please add a category name'],
    trim: true
    // Example: "small", "medium", "large", "xxl"
  },
  outputField: {
    type: String,
    required: [true, 'Please specify which output field this category applies to']
    // References the name of an output measurement
  },
  conditions: [ConditionSchema], // Array of conditions
  priority: {
    type: Number,
    default: 1 // Lower numbers = higher priority
  },
  description: {
    type: String
  },
  active: {
    type: Boolean,
    default: true
  },
  order: {
    type: Number,
    default: 0
  }
});
// Add this before the AccessorySchema - using targetUsers enum + specific functional conditions
const DisabilitySchema = new mongoose.Schema({
  condition: {
    type: String,
    enum: [
      // Base conditions from targetUsers enum
      'Children',
      'Adults',
      'Elderly',
      'Quadriplegic',
      'Paraplegic',
      'Hemiplegic',
      'Cerebral Palsy',
      'Spinal Cord Injury',
      'Amputee',
      'Visual Impairment',
      'Hearing Impairment',
      'Cognitive Impairment',
      
      // Specific functional limitations for accessories
      'No Head Control',
      'Limited Head Control',
      'No Trunk Control',
      'Limited Trunk Control',
      'Upper Limb Weakness',
      'Lower Limb Weakness',
      'Spasticity',
      'Contractures',
      'Poor Posture',
      'Scoliosis',
      'Pressure Sores Risk',
      'Balance Issues',
      'Coordination Problems',
      'Muscular Dystrophy',
      'Multiple Sclerosis',
      'Stroke',
      'Traumatic Brain Injury',
      'Cannot Self-Propel',
      'Limited Range of Motion',
      'Fatigue',
      'Pain Management',
      'Breathing Difficulties',
      'Swallowing Difficulties',
      'Communication Difficulties',
      'Other'
    ],
    required: true
  },
  severity: {
    type: String,
    enum: ['Mild', 'Moderate', 'Severe', 'Complete', 'Not Applicable'],
    default: 'Not Applicable'
  },
  notes: {
    type: String,
    maxlength: 200
  }
}, { _id: false });

const ContraindicationSchema = new mongoose.Schema({
  condition: {
    type: String,
    enum: [
      // Medical contraindications
      'Active Pressure Sores',
      'Open Wounds',
      'Recent Surgery',
      'Severe Spasticity',
      'Uncontrolled Seizures',
      'Severe Cognitive Impairment',
      
      // Physical contraindications
      'Weight Restrictions Exceeded',
      'Height Restrictions Exceeded',
      'Skin Sensitivity',
      'Allergy to Materials',
      'Range of Motion Limitations',
      
      // Safety contraindications
      'Risk of Self-Harm',
      'Unable to Communicate Discomfort',
      'Requires Constant Supervision',
      
      // Age-related
      'Not Suitable for Children',
      'Not Suitable for Elderly',
      
      'Other'
    ],
    required: true
  },
  description: {
    type: String,
    maxlength: 300,
    required: [true, 'Please provide contraindication details']
  },
  severity: {
    type: String,
    enum: ['Warning', 'Caution', 'Absolute'],
    default: 'Warning'
  }
}, { _id: false });
// Accessory Schema - for device accessories with images
// Replace your existing AccessorySchema with this enhanced version
const AccessorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add an accessory name'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Please add a description']
  },
  category: {
    type: String,
    enum: [
      'Comfort',
      'Safety',
      'Mobility',
      'Support',
      'Positioning',
      'Communication',
      'Control',
      'Aesthetic',
      'Therapeutic',
      'General'
    ],
    default: 'General'
  },
  
  // NEW: Multiple supported disabilities with severity levels
  supportedDisabilities: [DisabilitySchema],
  
  // NEW: Contraindications with severity levels
  contraindications: [ContraindicationSchema],
  
  // NEW: Primary benefit/purpose
  primaryPurpose: {
    type: String,
    enum: [
      'Postural Support',
      'Pressure Relief',
      'Safety/Security',
      'Comfort Enhancement',
      'Functional Access',
      'Pain Management',
      'Stability',
      'Mobility Enhancement',
      'Independence',
      'Communication Aid',
      'Therapeutic Benefit'
    ]
  },
  
  // NEW: Target body areas (multiple allowed)
  targetBodyArea: [{
    type: String,
    enum: [
      'Head/Neck',
      'Trunk/Torso', 
      'Upper Extremities',
      'Lower Extremities',
      'Pelvis/Hip',
      'Feet/Ankles',
      'Full Body',
      'Not Applicable'
    ]
  }],
  
  // NEW: Age appropriateness
  ageRange: {
    minAge: {
      type: Number,
      min: 0,
      max: 100
    },
    maxAge: {
      type: Number,
      min: 0,
      max: 100
    },
    ageUnit: {
      type: String,
      enum: ['years', 'months'],
      default: 'years'
    }
  },
  
  // NEW: Weight/size specifications
  specifications: {
    maxWeight: {
      type: Number, // in kg
      min: 0
    },
    minHeight: {
      type: Number, // in cm
      min: 0
    },
    maxHeight: {
      type: Number, // in cm
      min: 0
    },
    adjustable: {
      type: Boolean,
      default: false
    }
  },
  
  // Existing fields
  image: {
    type: String,
    default: '/placeholder.jpg'
  },
  price: {
    type: Number,
    default: 0
  },
  currency: {
    type: String,
    enum: ['USD', 'EUR', 'GBP', 'INR'],
    default: 'USD'
  },
  available: {
    type: Boolean,
    default: true
  },
  order: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Enhanced method to check suitability with severity matching
AccessorySchema.methods.isSuitableFor = function(userProfile) {
  const { disabilities = [], age, weight, height } = userProfile;
  const result = {
    suitable: false,
    score: 0,
    reasons: [],
    warnings: [],
    matchedConditions: []
  };

  // Check age restrictions
  if (age && this.ageRange.minAge && this.ageRange.maxAge) {
    if (age < this.ageRange.minAge || age > this.ageRange.maxAge) {
      result.warnings.push(`Age ${age} outside recommended range ${this.ageRange.minAge}-${this.ageRange.maxAge} ${this.ageRange.ageUnit}`);
    }
  }

  // Check physical specifications
  if (weight && this.specifications.maxWeight && weight > this.specifications.maxWeight) {
    result.warnings.push(`Weight ${weight}kg exceeds maximum ${this.specifications.maxWeight}kg`);
  }

  if (height && this.specifications.minHeight && height < this.specifications.minHeight) {
    result.warnings.push(`Height ${height}cm below minimum ${this.specifications.minHeight}cm`);
  }

  if (height && this.specifications.maxHeight && height > this.specifications.maxHeight) {
    result.warnings.push(`Height ${height}cm above maximum ${this.specifications.maxHeight}cm`);
  }

  // Check contraindications
  const userConditions = disabilities.map(d => d.condition || d);
  const absoluteContraindications = this.contraindications.filter(c => c.severity === 'Absolute');
  const hasAbsoluteContra = absoluteContraindications.some(contra => 
    userConditions.includes(contra.condition)
  );

  if (hasAbsoluteContra) {
    result.suitable = false;
    result.reasons.push('Absolute contraindication present');
    return result;
  }

  // Check warnings and cautions
  this.contraindications.forEach(contra => {
    if (userConditions.includes(contra.condition)) {
      if (contra.severity === 'Warning') {
        result.warnings.push(`Warning: ${contra.description}`);
      } else if (contra.severity === 'Caution') {
        result.warnings.push(`Caution: ${contra.description}`);
      }
    }
  });

  // Check supported conditions and calculate match score
  let matchScore = 0;
  disabilities.forEach(userDisability => {
    const userCondition = userDisability.condition || userDisability;
    const userSeverity = userDisability.severity || 'Not Applicable';
    
    const supportedMatch = this.supportedDisabilities.find(s => s.condition === userCondition);
    
    if (supportedMatch) {
      result.matchedConditions.push({
        condition: userCondition,
        userSeverity,
        supportedSeverity: supportedMatch.severity,
        notes: supportedMatch.notes
      });
      
      // Score based on severity match
      if (supportedMatch.severity === userSeverity) {
        matchScore += 10; // Perfect match
      } else if (supportedMatch.severity === 'Not Applicable' || userSeverity === 'Not Applicable') {
        matchScore += 8; // Good match
      } else {
        matchScore += 5; // Partial match
      }
    }
  });

  result.score = matchScore;
  result.suitable = matchScore > 0;
  
  if (result.suitable) {
    result.reasons.push(`Supports ${result.matchedConditions.length} of your conditions`);
  } else {
    result.reasons.push('No matching supported conditions found');
  }

  return result;
};

// Method to get recommendation priority
AccessorySchema.methods.getRecommendationPriority = function(userProfile) {
  const suitability = this.isSuitableFor(userProfile);
  
  let priority = 0;
  
  // Base priority from match score
  priority += suitability.score;
  
  // Bonus for exact severity matches
  const exactMatches = suitability.matchedConditions.filter(m => 
    m.userSeverity === m.supportedSeverity && m.userSeverity !== 'Not Applicable'
  );
  priority += exactMatches.length * 5;
  
  // Penalty for warnings
  priority -= suitability.warnings.length * 2;
  
  return {
    priority,
    suitability,
    category: this.category,
    primaryPurpose: this.primaryPurpose
  };
};


// Method to check suitability with severity matching
AccessorySchema.methods.isSuitableFor = function(userProfile) {
  const { disabilities = [], age, weight, height } = userProfile;
  const result = {
    suitable: false,
    score: 0,
    reasons: [],
    warnings: [],
    matchedConditions: []
  };

  // Check age restrictions
  if (age && this.ageRange.minAge && this.ageRange.maxAge) {
    if (age < this.ageRange.minAge || age > this.ageRange.maxAge) {
      result.warnings.push(`Age ${age} outside recommended range ${this.ageRange.minAge}-${this.ageRange.maxAge} ${this.ageRange.ageUnit}`);
    }
  }

  // Check physical specifications
  if (weight && this.specifications.maxWeight && weight > this.specifications.maxWeight) {
    result.warnings.push(`Weight ${weight}kg exceeds maximum ${this.specifications.maxWeight}kg`);
  }

  if (height && this.specifications.minHeight && height < this.specifications.minHeight) {
    result.warnings.push(`Height ${height}cm below minimum ${this.specifications.minHeight}cm`);
  }

  if (height && this.specifications.maxHeight && height > this.specifications.maxHeight) {
    result.warnings.push(`Height ${height}cm above maximum ${this.specifications.maxHeight}cm`);
  }

  // Check contraindications
  const userConditions = disabilities.map(d => d.condition || d);
  const absoluteContraindications = this.contraindications.filter(c => c.severity === 'Absolute');
  const hasAbsoluteContra = absoluteContraindications.some(contra => 
    userConditions.includes(contra.condition)
  );

  if (hasAbsoluteContra) {
    result.suitable = false;
    result.reasons.push('Absolute contraindication present');
    return result;
  }

  // Check warnings and cautions
  this.contraindications.forEach(contra => {
    if (userConditions.includes(contra.condition)) {
      if (contra.severity === 'Warning') {
        result.warnings.push(`Warning: ${contra.description}`);
      } else if (contra.severity === 'Caution') {
        result.warnings.push(`Caution: ${contra.description}`);
      }
    }
  });

  // Check supported conditions and calculate match score
  let matchScore = 0;
  disabilities.forEach(userDisability => {
    const userCondition = userDisability.condition || userDisability;
    const userSeverity = userDisability.severity || 'Not Applicable';
    
    const supportedMatch = this.supportedDisabilities.find(s => s.condition === userCondition);
    
    if (supportedMatch) {
      result.matchedConditions.push({
        condition: userCondition,
        userSeverity,
        supportedSeverity: supportedMatch.severity,
        notes: supportedMatch.notes
      });
      
      // Score based on severity match
      if (supportedMatch.severity === userSeverity) {
        matchScore += 10; // Perfect match
      } else if (supportedMatch.severity === 'Not Applicable' || userSeverity === 'Not Applicable') {
        matchScore += 8; // Good match
      } else {
        matchScore += 5; // Partial match
      }
    }
  });

  result.score = matchScore;
  result.suitable = matchScore > 0;
  
  if (result.suitable) {
    result.reasons.push(`Supports ${result.matchedConditions.length} of your conditions`);
  } else {
    result.reasons.push('No matching supported conditions found');
  }

  return result;
};
// Document Schema for device documents/PDFs
const DocumentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a document title']
  },
  description: {
    type: String
  },
  fileUrl: {
    type: String,
    required: [true, 'Please provide the file URL']
  },
  fileType: {
    type: String,
    enum: ['pdf', 'doc', 'docx', 'image', 'other'],
    default: 'pdf'
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  uploadedAt: {
    type: Date,
    default: Date.now
  }
});

// Main Device Schema
const DeviceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a device name'],
    unique: true,
    trim: true,
    maxlength: [100, 'Name cannot be more than 100 characters']
  },
  slug: String,
  description: {
    type: String,
    required: [true, 'Please add a description'],
    maxlength: [1000, 'Description cannot be more than 1000 characters']
  },
  type: {
    type: String,
    required: [true, 'Please specify the device type'],
    enum: [
      'Chair Configurator',
      'Walker Configurator',
      'Assistive Device',
      'Educational Tool',
      'Medical Equipment',
      'Mobility Aid',
      'Other'
    ]
  },
  // Support both 'deviceType' and 'type' for backward compatibility
  deviceType: {
    type: String,
    enum: [
      'Chair Configurator',
      'Walker Configurator',
      'Assistive Device',
      'Educational Tool',
      'Medical Equipment',
      'Mobility Aid',
      'Other'
    ]
  },
  institution: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Institution',
    required: function() {
      return this.ownerType === 'institution';
    }
  },
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: function() {
      return this.ownerType === 'company';
    }
  },
  ownerType: {
    type: String,
    enum: ['institution', 'company'],
    required: [true, 'Please specify the owner type']
  },
  status: {
    type: String,
    enum: ['Planning', 'In Progress', 'Completed', 'On Hold', 'Cancelled'],
    default: 'Planning'
  },
  targetUsers: {
    type: [String],
    enum: [
      'Children',
      'Adults',
      'Elderly',
      'Quadriplegic',
      'Paraplegic',
      'Hemiplegic',
      'Cerebral Palsy',
      'Spinal Cord Injury',
      'Amputee',
      'Visual Impairment',
      'Hearing Impairment',
      'Cognitive Impairment',
      'Other'
    ],
    required: [true, 'Please specify target users']
  },
  
  // Updated measurement system
  inputMeasurements: {
    type: [InputMeasurementSchema],
    default: []
  },
  outputMeasurements: {
    type: [OutputMeasurementSchema],
    default: []
  },
  accessories: {
    type: [AccessorySchema],
    default: []
  },
  categories: {
    type: [CategorySchema],
    default: []
  },
  documents: {
    type: [DocumentSchema],
    default: []
  },

  // Colors available for the device
  colors: [{
    name: {
      type: String,
      required: [true, 'Please add a color name'],
      trim: true
    },
    hexCode: {
      type: String,
      trim: true,
      match: [/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, 'Please provide a valid hex color code']
    },
    available: {
      type: Boolean,
      default: true
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],

  // Extra features as key-value pairs
  extraFeatures: [{
    key: {
      type: String,
      required: [true, 'Please add a feature key'],
      trim: true
    },
    value: {
      type: String,
      required: [true, 'Please add a feature value'],
      trim: true
    },
    category: {
      type: String,
      enum: ['Technical', 'Comfort', 'Safety', 'Aesthetic', 'Functional', 'Other'],
      default: 'Other'
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],

  // Device main image
  photo: {
    type: String,
    default: 'no-photo.jpg'
  },
  
  // Additional resources
  resources: [{
    title: String,
    description: String,
    type: {
      type: String,
      enum: ['Document', 'Video', 'Website', 'Application', 'API', 'Other']
    },
    url: String
  }],
  
  // Metadata
  createdAt: {
    type: Date,
    default: Date.now
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});
DeviceSchema.pre('validate', function(next) {
  if (!Array.isArray(this.inputMeasurements)) {
    this.inputMeasurements = [];
  }
  if (!Array.isArray(this.outputMeasurements)) {
    this.outputMeasurements = [];
  }
  if (!Array.isArray(this.accessories)) {
    this.accessories = [];
  }
  if (!Array.isArray(this.categories)) {
    this.categories = [];
  }
  if (!Array.isArray(this.documents)) {
    this.documents = [];
  }
  if (!Array.isArray(this.resources)) {
    this.resources = [];
  }
  if (!Array.isArray(this.colors)) {
    this.colors = [];
  }
  if (!Array.isArray(this.extraFeatures)) {
    this.extraFeatures = [];
  }
  next();
});

// Sync deviceType with type field
DeviceSchema.pre('save', function(next) {
  this.slug = slugify(this.name, { lower: true });
  this.updatedAt = Date.now();
  
  // Sync deviceType and type fields
  if (this.type && !this.deviceType) {
    this.deviceType = this.type;
  } else if (this.deviceType && !this.type) {
    this.type = this.deviceType;
  }
  
  // ADDED: Ensure arrays are initialized
  if (!Array.isArray(this.inputMeasurements)) {
    this.inputMeasurements = [];
  }
  if (!Array.isArray(this.outputMeasurements)) {
    this.outputMeasurements = [];
  }
  if (!Array.isArray(this.accessories)) {
    this.accessories = [];
  }
  if (!Array.isArray(this.categories)) {
    this.categories = [];
  }
  if (!Array.isArray(this.colors)) {
    this.colors = [];
  }
  if (!Array.isArray(this.extraFeatures)) {
    this.extraFeatures = [];
  }

  next();
});


// Index for better query performance
DeviceSchema.index({ institution: 1, status: 1 });
DeviceSchema.index({ name: 'text', description: 'text' });

// Virtual for getting the complete device configuration
DeviceSchema.virtual('configurationSummary').get(function() {
  return {
    totalInputs: Array.isArray(this.inputMeasurements) ? this.inputMeasurements.length : 0,
    totalOutputs: Array.isArray(this.outputMeasurements) ? this.outputMeasurements.length : 0,
    totalAccessories: Array.isArray(this.accessories) ? this.accessories.length : 0,
    totalCategories: Array.isArray(this.categories) ? this.categories.length : 0,
    totalColors: Array.isArray(this.colors) ? this.colors.length : 0,
    totalExtraFeatures: Array.isArray(this.extraFeatures) ? this.extraFeatures.length : 0,
    isComplete: (Array.isArray(this.inputMeasurements) && this.inputMeasurements.length > 0) &&
                (Array.isArray(this.outputMeasurements) && this.outputMeasurements.length > 0)
  };
});

// Method to validate equations
DeviceSchema.methods.validateEquations = function() {
  // Safe access to inputMeasurements
  const inputMeasurements = Array.isArray(this.inputMeasurements) ? this.inputMeasurements : [];
  const outputMeasurements = Array.isArray(this.outputMeasurements) ? this.outputMeasurements : [];
  
  const inputFieldNames = inputMeasurements.map(input => input.name);
  const errors = [];
  
  outputMeasurements.forEach(output => {
    if (!output.equation) {
      errors.push(`Output ${output.name} is missing equation`);
      return;
    }
    
    // Check if equation references valid input fields
    const referencedFields = output.equation.match(/\b\w+\b/g) || [];
    const mathOperators = ['+', '-', '*', '/', '(', ')', 'sin', 'cos', 'tan', 'sqrt', 'pow', 'log', 'abs', 'ceil', 'floor', 'round', 'max', 'min'];
    
    referencedFields.forEach(field => {
      if (!mathOperators.includes(field) && 
          !inputFieldNames.includes(field) && 
          isNaN(parseFloat(field))) {
        errors.push(`Output ${output.name} references unknown input field: ${field}`);
      }
    });
  });
  
  return {
    isValid: errors.length === 0,
    errors: errors
  };
};
// Method to get category for a calculated value
DeviceSchema.methods.getCategoryForValue = function(outputFieldName, value) {
  const categories = Array.isArray(this.categories) ? this.categories : [];
  const matchingCategories = categories
    .filter(cat => cat.outputField === outputFieldName && cat.active)
    .sort((a, b) => a.priority - b.priority);
  
  for (const category of matchingCategories) {
    let allConditionsMet = true;
    
    // Check all conditions (AND logic)
    const conditions = Array.isArray(category.conditions) ? category.conditions : [];
    for (const condition of conditions) {
      let conditionMet = false;
      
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
        case 'lessThanOrEqual':
          conditionMet = value <= condition.value;
          break;
        case 'greaterThanOrEqual':
          conditionMet = value >= condition.value;
          break;
        case 'notEqual':
          conditionMet = value !== condition.value;
          break;
      }
      
      if (!conditionMet) {
        allConditionsMet = false;
        break;
      }
    }
    
    if (allConditionsMet) {
      return {
        name: category.categoryName,
        priority: category.priority,
        value: value,
        matchedConditions: conditions.length
      };
    }
  }
  
  return {
    name: 'Uncategorized',
    priority: 999,
    value: value,
    matchedConditions: 0
  };
};

// Method to calculate outputs based on inputs
DeviceSchema.methods.calculateOutputs = function(inputValues) {
  const results = {};
  const errors = [];
  
  const outputMeasurements = Array.isArray(this.outputMeasurements) ? this.outputMeasurements : [];
  
  outputMeasurements.forEach(output => {
    try {
      // Replace input field names with their values in the equation
      let equation = output.equation;
      
      const inputFields = Array.isArray(output.inputFields) ? output.inputFields : [];
      inputFields.forEach(fieldName => {
        if (inputValues[fieldName] !== undefined) {
          // Replace all occurrences of the field name with its value
          const regex = new RegExp(`\\b${fieldName}\\b`, 'g');
          equation = equation.replace(regex, inputValues[fieldName]);
        } else {
          throw new Error(`Missing input value for field: ${fieldName}`);
        }
      });
      
      // Evaluate the equation safely (in production, use a proper expression evaluator)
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
      
    } catch (error) {
      errors.push({
        output: output.name,
        error: error.message
      });
    }
  });
  
  return {
    results,
    errors,
    isValid: errors.length === 0
  };
};

// Method to get categories for calculated outputs
DeviceSchema.methods.categorizeOutputs = function(outputResults) {
  const categorization = {};
  
  Object.keys(outputResults).forEach(outputName => {
    const value = outputResults[outputName].value;
    categorization[outputName] = this.getCategoryForValue(outputName, value);
  });
  
  return categorization;
};

// Reverse populate with virtuals
DeviceSchema.virtual('patients', {
  ref: 'Patient',
  localField: '_id',
  foreignField: 'devices.device',
  justOne: false
});

module.exports = mongoose.model('Device', DeviceSchema);