// server/src/models/activityCard.model.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const activityCardSchema = new Schema({
  heading: {
    type: String,
    required: [true, 'Heading is required'],
    trim: true,
    maxlength: [200, 'Heading cannot exceed 200 characters']
  },
  imageUrl: {
    type: String,
    required: [true, 'Image URL is required']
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
activityCardSchema.index({ userId: 1 });
activityCardSchema.index({ institutionId: 1 });
activityCardSchema.index({ createdAt: -1 });

const ActivityCard = mongoose.model('ActivityCard', activityCardSchema);

module.exports = { ActivityCard };