// backend/src/models/platformSettings.model.js
const mongoose = require('mongoose');

const PlatformSettingsSchema = new mongoose.Schema({
  // Reference to institution, company, or user (for different access levels)
  ownerType: {
    type: String,
    enum: ['institution', 'company', 'clinic'],
    required: true
  },
  ownerId: {
    type: mongoose.Schema.Types.Mixed, // Allow both ObjectId and string (for 'system-admin')
    required: true
  },

  // Organization details
  organizationName: {
    type: String,
    required: [true, 'Organization name is required'],
    trim: true,
    maxlength: [200, 'Organization name cannot be more than 200 characters']
  },

  // Address information
  address: {
    street: { type: String, trim: true },
    city: { type: String, trim: true },
    state: { type: String, trim: true },
    zipCode: { type: String, trim: true },
    country: { type: String, trim: true },
    full: { type: String, trim: true } // Complete address string
  },

  // Contact information
  contact: {
    phone: {
      type: String,
      trim: true,
      maxlength: [20, 'Phone number cannot be longer than 20 characters']
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Please add a valid email'
      ]
    },
    fax: { type: String, trim: true },
    website: {
      type: String,
      trim: true,
      match: [
        /https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)/,
        'Please use a valid URL with HTTP or HTTPS'
      ]
    }
  },

  // Logo/branding
  logo: {
    url: { type: String, default: null },
    fileName: { type: String, default: null },
    uploadDate: { type: Date, default: Date.now }
  },

  // Additional branding
  tagline: {
    type: String,
    trim: true,
    maxlength: [200, 'Tagline cannot be more than 200 characters']
  },

  // Medical/Clinical specific fields
  licenseNumber: { type: String, trim: true },
  accreditation: { type: String, trim: true },

  // Document footer text
  footerText: {
    type: String,
    trim: true,
    maxlength: [500, 'Footer text cannot be more than 500 characters']
  },

  // Created/Updated tracking
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Update the updatedAt timestamp before saving
PlatformSettingsSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Ensure only one settings document per owner
PlatformSettingsSchema.index({ ownerType: 1, ownerId: 1 }, { unique: true });

module.exports = mongoose.model('PlatformSettings', PlatformSettingsSchema);
