// server/src/models/matchTheFollowing.model.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const matchTheFollowingSchema = new Schema({
  header: {
    type: String,
    required: [true, 'Header is required'],
    trim: true,
    maxlength: [150, 'Header cannot exceed 150 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['image-to-image', 'text-to-image', 'image-to-text', 'text-to-text'],
    lowercase: true
  },
  leftItems: [{
    type: {
      type: String,
      required: true,
      enum: ['text', 'image']
    },
    content: {
      type: String,
      required: [true, 'Left item content is required'],
      trim: true
    },
    // For images, this will store the file path
    // For text, this will store the actual text content
  }],
  rightItems: [{
    type: {
      type: String,
      required: true,
      enum: ['text', 'image']
    },
    content: {
      type: String,
      required: [true, 'Right item content is required'],
      trim: true
    },
    // For images, this will store the file path
    // For text, this will store the actual text content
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

// Validate items array lengths
matchTheFollowingSchema.pre('save', function(next) {
  if (this.leftItems.length < 3) {
    return next(new Error('At least 3 left items are required'));
  }
  if (this.leftItems.length > 5) {
    return next(new Error('Maximum 5 left items are allowed'));
  }
  if (this.rightItems.length < 3) {
    return next(new Error('At least 3 right items are required'));
  }
  if (this.rightItems.length > 5) {
    return next(new Error('Maximum 5 right items are allowed'));
  }
  
  // Validate that item counts match
  if (this.leftItems.length !== this.rightItems.length) {
    return next(new Error('Left and right items must have the same count'));
  }
  
  // Validate that all left items match the expected type for the category
  const categoryParts = this.category.split('-to-');
  const leftExpectedType = categoryParts[0] === 'image' ? 'image' : 'text';
  const rightExpectedType = categoryParts[1] === 'image' ? 'image' : 'text';
  
  const invalidLeftItems = this.leftItems.filter(item => item.type !== leftExpectedType);
  const invalidRightItems = this.rightItems.filter(item => item.type !== rightExpectedType);
  
  if (invalidLeftItems.length > 0) {
    return next(new Error(`All left items must be of type '${leftExpectedType}' for category '${this.category}'`));
  }
  
  if (invalidRightItems.length > 0) {
    return next(new Error(`All right items must be of type '${rightExpectedType}' for category '${this.category}'`));
  }
  
  next();
});

// Add indexes for better query performance
matchTheFollowingSchema.index({ userId: 1 });
matchTheFollowingSchema.index({ institutionId: 1 });
matchTheFollowingSchema.index({ category: 1 });
matchTheFollowingSchema.index({ createdAt: -1 });

const MatchTheFollowing = mongoose.model('MatchTheFollowing', matchTheFollowingSchema);

module.exports = { MatchTheFollowing };