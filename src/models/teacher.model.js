// server/src/models/teacher.model.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const teacherSchema = new Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    trim: true,
    lowercase: true
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    select: false
  },
  department: {
    type: String,
    required: [true, 'Department is required'],
    trim: true
  },
  permissions: {
    canUpload: {
      type: Boolean,
      default: false
    },
    canDownload: {
      type: Boolean,
      default: true
    },
    canEdit: {
      type: Boolean,
      default: false
    },
    canDelete: {
      type: Boolean,
      default: false
    }
  }
}, {
  timestamps: true
});

// Pre-save hook to ensure appropriate permissions
teacherSchema.pre('save', function(next) {
  if (this.permissions && this.permissions.canUpload) {
    this.permissions.canEdit = true;
    this.permissions.canDelete = true;
  }
  next();
});

const Teacher = mongoose.model('Teacher', teacherSchema);

module.exports = { Teacher };