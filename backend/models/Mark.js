const mongoose = require('mongoose');

const markSchema = new mongoose.Schema({
  review: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Review',
    required: true,
    index: true
  },
  group: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'StudentGroup',
    required: true,
    index: true
  },
  reviewer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  student: {
    regNo: { type: String, required: true, index: true },
    name: { type: String, required: true }
  },
  marks: {
    type: Map,
    of: Number,
    default: {}
  },
  total: {
    type: Number,
    default: 0,
    index: true
  },
  comments: {
    type: String,
    default: ''
  },
  locked: {
    type: Boolean,
    default: false,
    index: true
  },
  lockedAt: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Compound indexes for faster queries
markSchema.index({ review: 1, 'student.regNo': 1, reviewer: 1 }, { unique: true });
markSchema.index({ group: 1, reviewer: 1 });
markSchema.index({ 'student.regNo': 1, review: 1 });

// Calculate total before saving
markSchema.pre('save', async function(next) {
  // Calculate total from all marks
  let sum = 0;
  if (this.marks instanceof Map) {
    for (const value of this.marks.values()) {
      sum += Number(value) || 0;
    }
  } else if (typeof this.marks === 'object') {
    sum = Object.values(this.marks).reduce((acc, val) => acc + (Number(val) || 0), 0);
  }
  
  this.total = sum;
  this.updatedAt = Date.now();
  next();
});

// Convert marks Map to plain object for JSON
markSchema.set('toJSON', {
  virtuals: true,
  transform: function(doc, ret) {
    if (ret.marks instanceof Map) {
      ret.marks = Object.fromEntries(ret.marks);
    }
    return ret;
  }
});

module.exports = mongoose.model('Mark', markSchema);
