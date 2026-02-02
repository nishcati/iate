// server/src/models/findDifferences.model.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const findDifferencesSchema = new Schema({
  header: {
    type: String,
    required: [true, 'Header is required'],
    trim: true,
    maxlength: [150, 'Header cannot exceed 150 characters']
  },
  leftImage: {
    type: String,
    required: [true, 'Left image is required'],
    trim: true
  },
  rightImage: {
    type: String,
    required: [true, 'Right image is required'],
    trim: true
  },
  numberOfDifferences: {
    type: Number,
    required: false,
    min: [1, 'Number of differences must be at least 1'],
    max: [20, 'Number of differences cannot exceed 20']
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  institutionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Institution',
    required: false
  }
}, {
  timestamps: true
});

// Add indexes for better query performance
findDifferencesSchema.index({ userId: 1 });
findDifferencesSchema.index({ institutionId: 1 });
findDifferencesSchema.index({ createdAt: -1 });

const FindDifferences = mongoose.model('FindDifferences', findDifferencesSchema);

module.exports = { FindDifferences };
