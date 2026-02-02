// server/src/models/collection.model.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const collectionSchema = new Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    minlength: 3
  },
  description: {
    type: String,
    required: false,
    trim: true,
    default: ''
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'UserFC',
    required: true
  },
  cardCount: {
    type: Number,
    default: 0
  },
  photoOrder: {
    type: [mongoose.Schema.Types.ObjectId],
    default: []
  }
}, {
  timestamps: true
});

const Collection = mongoose.model('Collection', collectionSchema);

module.exports = { Collection };