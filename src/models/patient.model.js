// src/models/patient.model.js
const mongoose = require('mongoose');

const PatientSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: [true, 'Please add a first name'],
    trim: true,
    maxlength: [50, 'First name cannot be more than 50 characters']
  },
  lastName: {
    type: String,
    required: [true, 'Please add a last name'],
    trim: true,
    maxlength: [50, 'Last name cannot be more than 50 characters']
  },
  dateOfBirth: {
    type: Date,
    required: [true, 'Please add date of birth']
  },
  gender: {
    type: String,
    required: [true, 'Please specify gender'],
    enum: ['male', 'female', 'other']
  },
  email: {
    type: String,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please add a valid email'
    ]
  },
  contactInfo: {
    name: {
      type: String,
      required: [true, 'Please add emergency contact name']
    },
    phone: {
      type: String,
      required: [true, 'Please add emergency contact phone']
    },
    email: String,
    relationship: String,
    address: String
  },
  bystanderData: {
    name: String,
    relationship: String,
    phone: String,
    email: {
      type: String,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Please add a valid email'
      ]
    }
  },
  medicalHistory: {
    chronicConditions: [String],
    allergies: [String],
    medications: [String],
    generalNotes: String
  },
  institution: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Institution',
    required: false // Not required for general order patients
  },
  primaryCareProvider: {
    type: String,
  },
  photo: {
    type: String,
    default: 'no-photo.jpg'
  },
  active: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdByRole: {
    type: String,
    enum: ['admin', 'company_admin', 'company_staff', 'institution', 'clinician', 'clinic']
  },
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Virtual for current assessments
PatientSchema.virtual('currentAssessments', {
  ref: 'Assessment',
  localField: '_id',
  foreignField: 'patient',
  match: { 
    active: true,
    expiryDate: { $gte: new Date() }
  }
});

// Virtual for all assessments
PatientSchema.virtual('assessments', {
  ref: 'Assessment',
  localField: '_id',
  foreignField: 'patient'
});

PatientSchema.set('toJSON', { virtuals: true });
PatientSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Patient', PatientSchema);