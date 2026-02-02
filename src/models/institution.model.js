// src/models/institution.model.js
const mongoose = require('mongoose');
const slugify = require('slugify');

const InstitutionSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a name'],
    unique: true,
    trim: true,
    maxlength: [100, 'Name cannot be more than 100 characters']
  },
  slug: String,
  description: {
    type: String,
    required: [true, 'Please add a description'],
    maxlength: [500, 'Description cannot be more than 500 characters']
  },
  website: {
    type: String,
    match: [
      /https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)/,
      'Please use a valid URL with HTTP or HTTPS'
    ]
  },
  phone: {
    type: String,
    maxlength: [20, 'Phone number cannot be longer than 20 characters']
  },
  email: {
    type: String,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please add a valid email'
    ]
  },
  address: {
    type: String,
    required: [true, 'Please add an address']
  },
  location: {
    // GeoJSON Point
    type: {
      type: String,
      enum: ['Point']
    },
    coordinates: {
      type: [Number],
      index: '2dsphere'
    },
    formattedAddress: String,
    street: String,
    city: String,
    state: String,
    zipcode: String,
    country: String
  },
  types: {
    type: [String],
    enum: [
      'University',
      'Research Institute',
      'Hospital',
      'NGO',
      'Government',
      'Private',
      'Other'
    ]
  },
  averageRating: {
    type: Number,
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot be more than 5']
  },
  photo: {
    type: String,
    default: 'no-photo.jpg'
  },
  logo: {
    type: String,
    default: null
  },
  type: {
    type: String,
    enum: ['Research', 'Healthcare', 'Education', 'NGO', 'Government', 'Private'],
    default: 'Research'
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive', 'Pending'],
    default: 'Active'
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  updatedAt: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Create institution slug from the name
InstitutionSchema.pre('save', function(next) {
  this.slug = slugify(this.name, { lower: true });
  next();
});

// Cascade delete users and devices when an institution is deleted
InstitutionSchema.pre('remove', async function(next) {
  await this.model('User').deleteMany({ institution: this._id });
  await this.model('Device').deleteMany({ institution: this._id });
  next();
});

// Reverse populate with virtuals
InstitutionSchema.virtual('users', {
  ref: 'User',
  localField: '_id',
  foreignField: 'institution',
  justOne: false
});

InstitutionSchema.virtual('devices', {
  ref: 'Device',
  localField: '_id',
  foreignField: 'institution',
  justOne: false
});

module.exports = mongoose.model('Institution', InstitutionSchema);