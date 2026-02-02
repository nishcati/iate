// server/src/models/counting.model.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const countingSchema = new Schema({
  header: {
    type: String,
    required: [true, 'Header is required'],
    trim: true,
    maxlength: [150, 'Header cannot exceed 150 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['count-and-write', 'count-and-match'],
    lowercase: true
  },
  items: [{
    image: {
      type: String,
      required: [true, 'Item image is required'],
      trim: true
    },
    label: {
      type: String,
      required: [true, 'Item label is required'],
      trim: true,
      maxlength: [100, 'Label cannot exceed 100 characters']
    },
    correctCount: {
      type: Number,
      required: [true, 'Correct count is required'],
      min: [1, 'Count must be at least 1'],
      max: [100, 'Count cannot exceed 100']
    }
  }],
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

// Validate items array length
countingSchema.pre('save', function(next) {
  if (this.items.length < 3) {
    return next(new Error('At least 3 items are required'));
  }
  if (this.items.length > 10) {
    return next(new Error('Maximum 10 items are allowed'));
  }
  next();
});

// Add indexes for better query performance
countingSchema.index({ userId: 1 });
countingSchema.index({ institutionId: 1 });
countingSchema.index({ category: 1 });
countingSchema.index({ createdAt: -1 });

const Counting = mongoose.model('Counting', countingSchema);

module.exports = { Counting };
