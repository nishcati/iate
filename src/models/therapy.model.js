// server/src/models/therapy.model.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const resourceSchema = new Schema({
  resourceType: {
    type: String,
    required: true,
    enum: ['worksheet', 'collection', 'activityCard', 'storybook']
  },
  resourceId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    refPath: 'resources.resourceModel'
  },
  resourceModel: {
    type: String,
    required: true,
    enum: ['Worksheet', 'Collection', 'ActivityCard', 'StoryBook']
  },
  addedAt: {
    type: Date,
    default: Date.now
  },
  addedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'UserFC',
    required: true
  }
}, { _id: true });

const therapySchema = new Schema({
  therapistName: {
    type: String,
    required: [true, 'Therapist name is required'],
    trim: true,
    maxlength: [100, 'Therapist name cannot exceed 100 characters']
  },
  startingDate: {
    type: Date,
    required: [true, 'Starting date is required']
  },
  departmentName: {
    type: String,
    required: [true, 'Department name is required'],
    trim: true,
    maxlength: [100, 'Department name cannot exceed 100 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  resources: {
    type: [resourceSchema],
    default: []
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'UserFC',
    required: [true, 'User ID is required']
  },
  institutionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Institution',
    required: false
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for better query performance
therapySchema.index({ userId: 1, createdAt: -1 });
therapySchema.index({ institutionId: 1, createdAt: -1 });
therapySchema.index({ startingDate: 1 });
therapySchema.index({ isActive: 1, createdAt: -1 });

// Virtual for resource count
therapySchema.virtual('resourceCount').get(function() {
  return this.resources ? this.resources.length : 0;
});

// Ensure virtuals are included in JSON output
therapySchema.set('toJSON', { virtuals: true });
therapySchema.set('toObject', { virtuals: true });

const Therapy = mongoose.model('Therapy', therapySchema);

module.exports = { Therapy };
