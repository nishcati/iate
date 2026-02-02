// server/src/models/oddOneOut.model.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const oddOneOutSchema = new Schema({
  header: {
    type: String,
    required: [true, 'Header is required'],
    trim: true,
    maxlength: [150, 'Header cannot exceed 150 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['word', 'images'],
    lowercase: true
  },
  items: [{
    type: {
      type: String,
      required: true,
      enum: ['text', 'image']
    },
    content: {
      type: String,
      required: [true, 'Item content is required'],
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

// Validate items array length
oddOneOutSchema.pre('save', function(next) {
  if (this.items.length < 3) {
    return next(new Error('At least 3 items are required'));
  }
  if (this.items.length > 5) {
    return next(new Error('Maximum 5 items are allowed'));
  }
  
  // Validate that all items match the category type
  const expectedType = this.category === 'word' ? 'text' : 'image';
  const invalidItems = this.items.filter(item => item.type !== expectedType);
  
  if (invalidItems.length > 0) {
    return next(new Error(`All items must be of type '${expectedType}' for category '${this.category}'`));
  }
  
  next();
});

// Add indexes for better query performance
oddOneOutSchema.index({ userId: 1 });
oddOneOutSchema.index({ institutionId: 1 });
oddOneOutSchema.index({ category: 1 });
oddOneOutSchema.index({ createdAt: -1 });

const OddOneOut = mongoose.model('OddOneOut', oddOneOutSchema);

module.exports = { OddOneOut };