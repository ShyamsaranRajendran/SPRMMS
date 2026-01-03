const mongoose = require('mongoose');

const criteriaSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  maxMarks: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  fieldKey: {
    type: String,
    required: true
  }
}, { _id: false });

const reviewSchema = new mongoose.Schema({
  group: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'StudentGroup',
    required: true
  },
  reviewName: {
    type: String,
    required: true
  },
  reviewNo: {
    type: Number,
    required: true,
    enum: [1, 2, 3] // Review I, II, III
  },
  scheduledDate: {
    type: Date,
    required: true
  },
  date: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'completed'],
    default: 'pending'
  },
  assignedReviewers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  markingCriteria: {
    type: [criteriaSchema],
    default: [
      { name: 'System Study and Scope', maxMarks: 20, fieldKey: 'systemStudy' },
      { name: 'Dataset Selection & Usage', maxMarks: 20, fieldKey: 'datasetSelection' },
      { name: 'Module Implementation', maxMarks: 30, fieldKey: 'moduleImplementation' },
      { name: 'Presentation Skills', maxMarks: 20, fieldKey: 'presentationSkills' },
      { name: 'Q&A Session', maxMarks: 10, fieldKey: 'qaSession' }
    ]
  },
  completedAt: {
    type: Date
  },
  editWindowHours: {
    type: Number,
    default: 3 // Default 3 hours to edit marks after completion
  },
  reviewerComments: [{
    reviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    comments: {
      type: String,
      default: ''
    },
    submittedAt: {
      type: Date,
      default: Date.now
    }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Virtual to calculate total marks
reviewSchema.virtual('totalMarks').get(function() {
  return this.markingCriteria.reduce((sum, criteria) => sum + criteria.maxMarks, 0);
});

module.exports = mongoose.model('Review', reviewSchema);
