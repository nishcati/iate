// server/src/models/sequence.model.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const sequenceSchema = new Schema({
  header: {
    type: String,
    required: [true, 'Header is required'],
    trim: true,
    maxlength: [150, 'Header cannot exceed 150 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['story-sequence', 'size-order', 'process-steps'],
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
    correctOrder: {
      type: Number,
      required: [true, 'Correct order is required'],
      min: [1, 'Order must be at least 1']
    }
    // For images, content will store the file path
    // For text, content will store the actual text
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

// Validate items array length and order sequence
sequenceSchema.pre('save', function(next) {
  if (this.items.length < 3) {
    return next(new Error('At least 3 items are required'));
  }
  if (this.items.length > 10) {
    return next(new Error('Maximum 10 items are allowed'));
  }

  // Validate that correctOrder values form a valid sequence (1, 2, 3, ...)
  const orders = this.items.map(item => item.correctOrder).sort((a, b) => a - b);
  for (let i = 0; i < orders.length; i++) {
    if (orders[i] !== i + 1) {
      return next(new Error(`Invalid sequence: correctOrder values must form a sequence from 1 to ${this.items.length}`));
    }
  }

  // Check for duplicate order values
  const uniqueOrders = new Set(orders);
  if (uniqueOrders.size !== orders.length) {
    return next(new Error('Duplicate order values found. Each item must have a unique correctOrder.'));
  }

  next();
});

// Add indexes for better query performance
sequenceSchema.index({ userId: 1 });
sequenceSchema.index({ institutionId: 1 });
sequenceSchema.index({ category: 1 });
sequenceSchema.index({ createdAt: -1 });

const Sequence = mongoose.model('Sequence', sequenceSchema);

module.exports = { Sequence };
