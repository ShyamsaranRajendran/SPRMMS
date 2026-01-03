const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const StudentGroup = require('../models/StudentGroup');
const Review = require('../models/Review');
const Mark = require('../models/Mark');

// All routes require student role
router.use(protect, authorize('student'));

// @route   GET /api/student/my-group
// @desc    Get student's group
// @access  Student
router.get('/my-group', async (req, res) => {
  try {
    const group = await StudentGroup.findOne({
      'students.regNo': req.user.regNo
    }).populate('supervisor', 'name email');

    if (!group) {
      return res.status(404).json({ message: 'No group assigned' });
    }

    res.json(group);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/student/my-marks
// @desc    Get student's marks for all reviews with averages
// @access  Student
router.get('/my-marks', async (req, res) => {
  try {
    const marks = await Mark.find({
      'student.regNo': req.user.regNo
    })
    .populate({
      path: 'review',
      select: 'reviewNo reviewName date status markingCriteria scheduledDate'
    })
    .populate('reviewer', 'name email')
    .sort('-createdAt');

    // Group marks by review and calculate averages
    const reviewMap = new Map();
    
    marks.forEach(mark => {
      const reviewId = mark.review._id.toString();
      if (!reviewMap.has(reviewId)) {
        reviewMap.set(reviewId, {
          review: mark.review,
          marks: [],
          totalReviewers: 0,
          averageTotal: 0,
          averageMarks: {},
          individualMarks: []
        });
      }
      
      const reviewData = reviewMap.get(reviewId);
      reviewData.marks.push(mark);
      reviewData.totalReviewers++;
      reviewData.individualMarks.push({
        reviewer: mark.reviewer,
        marks: mark.marks,
        total: mark.total,
        comments: mark.comments,
        submittedAt: mark.createdAt
      });
    });

    // Calculate weighted averages for each review
    const reviewsWithAverages = Array.from(reviewMap.values()).map(reviewData => {
      const numReviewers = reviewData.totalReviewers;
      
      // Identify supervisor and other reviewers
      const supervisorMark = reviewData.marks.find(mark => mark.reviewer.role === 'supervisor');
      const otherMarks = reviewData.marks.filter(mark => mark.reviewer.role !== 'supervisor');
      
      let weightedTotal = 0;
      const weightedCriteriaMarks = {};
      
      if (supervisorMark && otherMarks.length > 0) {
        // Supervisor: 50%, Others: 50% split equally
        const supervisorWeight = 0.5;
        const otherWeight = 0.5 / otherMarks.length;
        
        // Add supervisor contribution (50%)
        weightedTotal += (supervisorMark.total || 0) * supervisorWeight;
        
        const supervisorMarksObj = supervisorMark.marks instanceof Map ? Object.fromEntries(supervisorMark.marks) : supervisorMark.marks;
        Object.entries(supervisorMarksObj).forEach(([key, value]) => {
          if (!weightedCriteriaMarks[key]) {
            weightedCriteriaMarks[key] = 0;
          }
          weightedCriteriaMarks[key] += (Number(value) || 0) * supervisorWeight;
        });
        
        // Add other reviewers contribution (50% split)
        otherMarks.forEach(mark => {
          weightedTotal += (mark.total || 0) * otherWeight;
          
          const marksObj = mark.marks instanceof Map ? Object.fromEntries(mark.marks) : mark.marks;
          Object.entries(marksObj).forEach(([key, value]) => {
            if (!weightedCriteriaMarks[key]) {
              weightedCriteriaMarks[key] = 0;
            }
            weightedCriteriaMarks[key] += (Number(value) || 0) * otherWeight;
          });
        });
      } else {
        // Fallback to simple average if no supervisor or no other reviewers
        let totalSum = 0;
        const criteriaSum = {};
        
        reviewData.marks.forEach(mark => {
          totalSum += mark.total || 0;
          const marksObj = mark.marks instanceof Map ? Object.fromEntries(mark.marks) : mark.marks;
          Object.entries(marksObj).forEach(([key, value]) => {
            if (!criteriaSum[key]) {
              criteriaSum[key] = 0;
            }
            criteriaSum[key] += Number(value) || 0;
          });
        });
        
        weightedTotal = numReviewers > 0 ? totalSum / numReviewers : 0;
        Object.entries(criteriaSum).forEach(([key, sum]) => {
          weightedCriteriaMarks[key] = numReviewers > 0 ? sum / numReviewers : 0;
        });
      }
      
      // Format averages
      const averageTotal = weightedTotal.toFixed(2);
      const averageMarks = {};
      Object.entries(weightedCriteriaMarks).forEach(([key, value]) => {
        averageMarks[key] = value.toFixed(2);
      });
      
      return {
        review: reviewData.review,
        averageTotal: parseFloat(averageTotal),
        averageMarks,
        totalReviewers: numReviewers,
        individualMarks: reviewData.individualMarks
      };
    });

    res.json(reviewsWithAverages);
  } catch (error) {
    console.error('Error fetching student marks:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/student/reviews/:reviewId/marks
// @desc    Get marks for specific review with average
// @access  Student
router.get('/reviews/:reviewId/marks', async (req, res) => {
  try {
    const marks = await Mark.find({
      review: req.params.reviewId,
      'student.regNo': req.user.regNo
    })
    .populate('reviewer', 'name email')
    .populate({
      path: 'review',
      select: 'reviewNo reviewName markingCriteria'
    });

    if (marks.length === 0) {
      return res.json({ 
        individualMarks: [],
        averageTotal: 0,
        averageMarks: {},
        totalReviewers: 0
      });
    }

    // Calculate weighted average
    const numReviewers = marks.length;
    const supervisorMark = marks.find(mark => mark.reviewer.role === 'supervisor');
    const otherMarks = marks.filter(mark => mark.reviewer.role !== 'supervisor');
    
    let weightedTotal = 0;
    const weightedCriteriaMarks = {};
    
    if (supervisorMark && otherMarks.length > 0) {
      // Supervisor: 50%, Others: 50% split equally
      const supervisorWeight = 0.5;
      const otherWeight = 0.5 / otherMarks.length;
      
      // Add supervisor contribution (50%)
      weightedTotal += (supervisorMark.total || 0) * supervisorWeight;
      
      const supervisorMarksObj = supervisorMark.marks instanceof Map ? Object.fromEntries(supervisorMark.marks) : supervisorMark.marks;
      Object.entries(supervisorMarksObj).forEach(([key, value]) => {
        if (!weightedCriteriaMarks[key]) {
          weightedCriteriaMarks[key] = 0;
        }
        weightedCriteriaMarks[key] += (Number(value) || 0) * supervisorWeight;
      });
      
      // Add other reviewers contribution (50% split)
      otherMarks.forEach(mark => {
        weightedTotal += (mark.total || 0) * otherWeight;
        
        const marksObj = mark.marks instanceof Map ? Object.fromEntries(mark.marks) : mark.marks;
        Object.entries(marksObj).forEach(([key, value]) => {
          if (!weightedCriteriaMarks[key]) {
            weightedCriteriaMarks[key] = 0;
          }
          weightedCriteriaMarks[key] += (Number(value) || 0) * otherWeight;
        });
      });
    } else {
      // Fallback to simple average
      let totalSum = 0;
      const criteriaSum = {};
      
      marks.forEach(mark => {
        totalSum += mark.total || 0;
        const marksObj = mark.marks instanceof Map ? Object.fromEntries(mark.marks) : mark.marks;
        Object.entries(marksObj).forEach(([key, value]) => {
          if (!criteriaSum[key]) {
            criteriaSum[key] = 0;
          }
          criteriaSum[key] += Number(value) || 0;
        });
      });
      
      weightedTotal = numReviewers > 0 ? totalSum / numReviewers : 0;
      Object.entries(criteriaSum).forEach(([key, sum]) => {
        weightedCriteriaMarks[key] = numReviewers > 0 ? sum / numReviewers : 0;
      });
    }
    
    const averageTotal = weightedTotal.toFixed(2);
    const averageMarks = {};
    Object.entries(weightedCriteriaMarks).forEach(([key, value]) => {
      averageMarks[key] = value.toFixed(2);
    });

    res.json({
      review: marks[0].review,
      individualMarks: marks.map(m => ({
        reviewer: m.reviewer,
        marks: m.marks,
        total: m.total,
        comments: m.comments,
        submittedAt: m.createdAt
      })),
      averageTotal: parseFloat(averageTotal),
      averageMarks,
      totalReviewers: numReviewers
    });
  } catch (error) {
    console.error('Error fetching review marks:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
