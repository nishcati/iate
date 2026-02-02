// server/src/models/storyBook.model.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const expectationSchema = new Schema({
  text: {
    type: String,
    required: true,
    trim: true,
    maxlength: [200, 'Expectation cannot exceed 200 characters']
  }
}, { _id: true });

const goalSchema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: [150, 'Goal title cannot exceed 150 characters']
  },
  expectations: {
    type: [expectationSchema],
    validate: {
      validator: function(expectations) {
        return expectations.length <= 5;
      },
      message: 'Maximum 5 expectations allowed per goal'
    },
    default: []
  }
}, { _id: true });

const storyPageSchema = new Schema({
  pageNumber: {
    type: Number,
    required: true
  },
  text: {
    type: String,
    required: [true, 'Page text is required'],
    trim: true,
    maxlength: [1000, 'Page text cannot exceed 1000 characters']
  },
  imageUrl: {
    type: String,
    required: false // Images are optional for text-only stories
  },
  imageFilename: {
    type: String,
    required: false
  },
  imageMimeType: {
    type: String,
    required: false
  },
  goals: {
    type: [goalSchema],
    validate: {
      validator: function(goals) {
        return goals.length <= 5;
      },
      message: 'Maximum 5 goals allowed per page'
    },
    default: []
  }
});

const storyBookSchema = new Schema({
  title: {
    type: String,
    required: [true, 'Story title is required'],
    trim: true,
    minlength: [3, 'Title must be at least 3 characters long'],
    maxlength: [150, 'Title cannot exceed 150 characters']
  },
  description: {
    type: String,
    required: [true, 'Story description is required'],
    trim: true,
    minlength: [10, 'Description must be at least 10 characters long'],
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: {
      values: ['adventure', 'fairy-tale', 'educational', 'moral', 'funny', 'mystery', 'animals', 'fantasy', 'science', 'history'],
      message: 'Invalid category selected'
    }
  },
  ageGroup: {
    type: String,
    required: [true, 'Age group is required'],
    enum: {
      values: ['3-5', '6-8', '9-12', '13+'],
      message: 'Invalid age group selected'
    }
  },
  difficulty: {
    type: String,
    required: [true, 'Difficulty level is required'],
    enum: {
      values: ['beginner', 'intermediate', 'advanced'],
      message: 'Invalid difficulty level'
    }
  },
  coverImage: {
    type: String,
    required: false
  },
  coverImageFilename: {
    type: String,
    required: false
  },
  pages: {
    type: [storyPageSchema],
    validate: {
      validator: function(pages) {
        return pages.length >= 3 && pages.length <= 20;
      },
      message: 'Story must have between 3 and 20 pages'
    }
  },
  pageCount: {
    type: Number,
    default: 0
  },
  readingTime: {
    type: Number, // Estimated reading time in minutes
    default: 0
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  isPublished: {
    type: Boolean,
    default: true
  },
  language: {
    type: String,
    default: 'english',
    enum: ['english', 'hindi', 'tamil', 'telugu', 'marathi', 'gujarati', 'bengali']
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
  }
}, {
  timestamps: true
});

// Indexes for better query performance
storyBookSchema.index({ userId: 1, createdAt: -1 });
storyBookSchema.index({ category: 1, ageGroup: 1 });
storyBookSchema.index({ tags: 1 });
storyBookSchema.index({ isPublished: 1, createdAt: -1 });

// Calculate reading time before saving
storyBookSchema.pre('save', function(next) {
  if (this.pages && this.pages.length > 0) {
    this.pageCount = this.pages.length;
    
    // Calculate estimated reading time (average 150 words per minute, 20 words per page average)
    const totalWords = this.pages.reduce((total, page) => {
      return total + (page.text ? page.text.split(' ').length : 0);
    }, 0);
    
    this.readingTime = Math.max(1, Math.ceil(totalWords / 150));
  }
  
  next();
});

// Virtual for formatted reading time
storyBookSchema.virtual('formattedReadingTime').get(function() {
  if (this.readingTime <= 1) {
    return '1 minute';
  }
  return `${this.readingTime} minutes`;
});

// Ensure virtuals are included in JSON output
storyBookSchema.set('toJSON', { virtuals: true });
storyBookSchema.set('toObject', { virtuals: true });

const StoryBook = mongoose.model('StoryBook', storyBookSchema);

module.exports = { StoryBook };