// server/src/models/photo.model.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const photoSchema = new Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  url: {
    type: String,
    required: [true, 'URL is required']
  },
  collectionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Collection',
    required: [true, 'Collection ID is required']
  },
  // Added fields for better file management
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
    type: String
  }
}, {
  timestamps: true
});

// Index for efficient queries
photoSchema.index({ collectionId: 1, createdAt: -1 });

const Photo = mongoose.model('Photo', photoSchema);

module.exports = { Photo };