// server/src/models/aiCollection.model.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const aiCollectionSchema = new Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true
  },
  topic: {
    type: String,
    required: [true, 'Topic is required'],
    trim: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'UserFC',
    required: true
  },
  generatedImages: [{
    url: {
      type: String,
      required: true
    },
    prompt: {
      type: String,
      required: true
    },
    filename: {
      type: String,
      required: true
    },
    originalName: {
      type: String,
      required: true
    },
    fileSize: {
      type: Number
    },
    mimeType: {
      type: String,
      default: 'image/png'
    }
  }],
  status: {
    type: String,
    enum: ['generating', 'completed', 'failed'],
    default: 'generating'
  },
  cardCount: {
    type: Number,
    default: 5
  },
  generationMetadata: {
    model: {
      type: String,
      default: 'gemini-2.0-flash-exp'
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    tokensUsed: {
      type: Number
    }
  }
}, {
  timestamps: true
});

// Index for efficient queries
aiCollectionSchema.index({ userId: 1, createdAt: -1 });
aiCollectionSchema.index({ status: 1 });

const AICollection = mongoose.model('AICollection', aiCollectionSchema);

module.exports = { AICollection };
