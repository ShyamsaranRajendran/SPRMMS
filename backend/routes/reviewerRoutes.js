const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const StudentGroup = require('../models/StudentGroup');
const Review = require('../models/Review');
const Mark = require('../models/Mark');
const AuditLog = require('../models/AuditLog');

// All routes require reviewer or supervisor role
router.use(protect, authorize('reviewer', 'supervisor'));

// @route   GET /api/reviewer/groups
// @desc    Get groups assigned to reviewer
// @access  Reviewer/Supervisor
router.get('/groups', async (req, res) => {
  try {
    let groups;
    
    if (req.user.role === 'supervisor') {
      // Get only groups where user is the supervisor (not just a reviewer)
      // Important: Match supervisor field exactly, not reviewers array
      groups = await StudentGroup.find({ 
        supervisor: req.user._id
      })
        .populate('supervisor', 'name email')
        .populate('reviewers', 'name email');
    }
    else {
      // For regular reviewers, get groups where they are in reviewers array
      groups = await StudentGroup.find({ reviewers: req.user._id })
        .populate('supervisor', 'name email')
        .populate('reviewers', 'name email');
    }
    
    res.json(groups);
  } catch (error) {
    console.error('Error in /groups:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/reviewer/groups/:id/reviews
// @desc    Get reviews for a group assigned to this reviewer
// @access  Reviewer/Supervisor
router.get('/groups/:id/reviews', async (req, res) => {
  try {
    // First verify the user has access to this group
    const group = await StudentGroup.findById(req.params.id);
    
    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    const hasAccess = group.supervisor.equals(req.user._id) || 
                     group.reviewers.some(r => r.equals(req.user._id));
    
    if (!hasAccess) {
      return res.status(403).json({ message: 'Access denied to this group' });
    }

    // Get all reviews for this group where user is assigned
    const reviews = await Review.find({ 
      group: req.params.id,
      assignedReviewers: req.user._id
    })
      .select('+markingCriteria')
      .populate('group', 'groupId title')
      .populate('assignedReviewers', 'name email role')
      .sort('reviewNo');
      
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/reviewer/reviews/:reviewId/marks
// @desc    Submit marks for a student in a review (comments are now review-level, not per student)
// @access  Reviewer/Supervisor
router.post('/reviews/:reviewId/marks', async (req, res) => {
  try {
    const { student, marks } = req.body;

    // Verify the review exists and user is assigned
    const review = await Review.findById(req.params.reviewId)
      .select('+markingCriteria')
      .populate('group');
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    const isAssigned = review.assignedReviewers.some(r => r.equals(req.user._id));
    if (!isAssigned) {
      return res.status(403).json({ message: 'You are not assigned to this review' });
    }

    // Check if review is completed and edit window has expired
    if (review.status === 'completed' && review.completedAt) {
      const editWindowMs = (review.editWindowHours || 3) * 60 * 60 * 1000; // Convert hours to milliseconds
      const editDeadline = new Date(review.completedAt.getTime() + editWindowMs);
      const now = new Date();
      
      if (now > editDeadline) {
        const hoursElapsed = Math.floor((now - review.completedAt) / (1000 * 60 * 60));
        return res.status(403).json({ 
          message: `Edit window expired. Marks can only be modified within ${review.editWindowHours} hours of review completion.`,
          editWindowHours: review.editWindowHours,
          completedAt: review.completedAt,
          hoursElapsed: hoursElapsed
        });
      }
    }

    // Verify student belongs to this group
    const studentExists = review.group.students.some(s => s.regNo === student.regNo);
    if (!studentExists) {
      return res.status(400).json({ message: 'Student not found in this group' });
    }

    // Check if marks already exist
    let mark = await Mark.findOne({
      review: req.params.reviewId,
      reviewer: req.user._id,
      'student.regNo': student.regNo
    });

    if (mark) {
      // Check if marks are locked
      if (mark.locked) {
        return res.status(403).json({ 
          message: 'Marks are locked and cannot be modified',
          locked: true,
          lockedAt: mark.lockedAt
        });
      }
      
      // Update existing marks and lock them
      mark.marks = marks;
      mark.comments = ''; // Comments are now at review level
      mark.total = Object.values(marks).reduce((sum, val) => sum + val, 0);
      mark.locked = true;
      mark.lockedAt = new Date();
      await mark.save();
    } else {
      // Create new marks and lock them immediately
      const total = Object.values(marks).reduce((sum, val) => sum + val, 0);
      mark = await Mark.create({
        review: req.params.reviewId,
        group: review.group._id,
        reviewer: req.user._id,
        student,
        marks,
        comments: '', // Comments are now at review level
        total,
        locked: true,
        lockedAt: new Date()
      });
    }

    await AuditLog.create({
      user: req.user._id,
      action: 'SUBMIT_MARKS',
      entity: 'Mark',
      entityId: mark._id,
      details: `Marks submitted for ${student.name} (${student.regNo}) - Total: ${mark.total}/100`
    });

    res.status(201).json(mark);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/reviewer/reviews/:reviewId/marks
// @desc    Get marks for a review
// @access  Reviewer/Supervisor
router.get('/reviews/:reviewId/marks', async (req, res) => {
  try {
    const marks = await Mark.find({ review: req.params.reviewId })
      .populate('reviewer', 'name email role');
    res.json(marks);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/reviewer/my-reviews
// @desc    Get all reviews assigned to this reviewer
// @access  Reviewer/Supervisor
router.get('/my-reviews', async (req, res) => {
  try {
    console.log('Fetching reviews for user:', req.user._id, req.user.name);
    
    const reviews = await Review.find({ 
      assignedReviewers: req.user._id 
    })
      .select('+markingCriteria')
      .populate('group', 'groupId title panelNumber students')
      .populate('assignedReviewers', 'name email role')
      .sort('-createdAt');
    
    // Filter out reviews with null/missing group
    const validReviews = reviews.filter(review => review.group != null);
      
    // Get marks count for each review by this reviewer and check completion
    const reviewsWithProgress = await Promise.all(
      validReviews.map(async (review) => {
        const marksCount = await Mark.countDocuments({
          review: review._id,
          reviewer: req.user._id
        });
        
        const totalStudents = review.group.students.length;
        const isCompleteByThisReviewer = marksCount === totalStudents && totalStudents > 0;
        
        return {
          ...review.toObject(),
          marksSubmitted: marksCount,
          totalStudents: totalStudents,
          progress: `${marksCount}/${totalStudents}`,
          completedByMe: isCompleteByThisReviewer
        };
      })
    );
      
    res.json(reviewsWithProgress);
  } catch (error) {
    console.error('Error fetching my-reviews:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/reviewer/reviews/:reviewId/my-marks
// @desc    Get marks submitted by this reviewer for a specific review
// @access  Reviewer/Supervisor
router.get('/reviews/:reviewId/my-marks', async (req, res) => {
  try {
    const marks = await Mark.find({ 
      review: req.params.reviewId,
      reviewer: req.user._id
    })
      .populate('review', 'reviewName reviewNo')
      .sort('student.regNo');
      
    res.json(marks);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/reviewer/marks/:id
// @desc    Update marks
// @access  Reviewer/Supervisor
router.put('/marks/:id', async (req, res) => {
  try {
    const mark = await Mark.findOne({ _id: req.params.id, reviewer: req.user._id })
      .populate('review');

    if (!mark) {
      return res.status(404).json({ message: 'Mark not found or unauthorized' });
    }

    // Check if review is completed and edit window has expired
    if (mark.review.status === 'completed' && mark.review.completedAt) {
      const editWindowMs = (mark.review.editWindowHours || 3) * 60 * 60 * 1000;
      const editDeadline = new Date(mark.review.completedAt.getTime() + editWindowMs);
      const now = new Date();
      
      if (now > editDeadline) {
        const hoursElapsed = Math.floor((now - mark.review.completedAt) / (1000 * 60 * 60));
        return res.status(403).json({ 
          message: `Edit window expired. Marks can only be modified within ${mark.review.editWindowHours} hours of review completion.`,
          editWindowHours: mark.review.editWindowHours,
          completedAt: mark.review.completedAt,
          hoursElapsed: hoursElapsed
        });
      }
    }

    mark.marks = req.body.marks || mark.marks;
    mark.comments = req.body.comments || mark.comments;
    await mark.save();

    await AuditLog.create({
      user: req.user._id,
      action: 'UPDATE_MARKS',
      entity: 'Mark',
      entityId: mark._id,
      changes: req.body
    });

    res.json(mark);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/reviewer/groups/:groupId/reviews
// @desc    Create a new review for a group
// @access  Reviewer/Supervisor
router.post('/groups/:groupId/reviews', async (req, res) => {
  try {
    const { reviewNo } = req.body;

    const review = await Review.create({
      group: req.params.groupId,
      reviewNo,
      status: 'in-progress'
    });

    res.status(201).json(review);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/reviewer/reviews/:reviewId/approve
// @desc    Approve review marks (Supervisor function)
// @access  Supervisor
router.put('/reviews/:reviewId/approve', async (req, res) => {
  try {
    const review = await Review.findById(req.params.reviewId);
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Verify the user is a supervisor
    if (req.user.role !== 'supervisor') {
      return res.status(403).json({ message: 'Only supervisors can approve reviews' });
    }

    review.status = 'completed';
    await review.save();

    res.json(review);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/reviewer/reviews/:reviewId/complete
// @desc    Mark review as completed by this reviewer (when all students marked)
// @access  Reviewer/Supervisor
router.put('/reviews/:reviewId/complete', async (req, res) => {
  try {
    const review = await Review.findById(req.params.reviewId)
      .select('+markingCriteria')
      .populate('group')
      .populate('assignedReviewers', 'name');
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Verify user is assigned to this review
    const isAssigned = review.assignedReviewers.some(r => r._id.equals(req.user._id));
    if (!isAssigned) {
      return res.status(403).json({ message: 'Not assigned to this review' });
    }

    // Check if all students have been marked by this reviewer
    const studentCount = review.group.students.length;
    const marksCount = await Mark.countDocuments({
      review: req.params.reviewId,
      reviewer: req.user._id
    });

    if (marksCount === studentCount && studentCount > 0) {
      // Check if ALL reviewers have completed marking
      const totalReviewers = review.assignedReviewers.length;
      let completedReviewers = 0;

      for (const reviewer of review.assignedReviewers) {
        const reviewerMarksCount = await Mark.countDocuments({
          review: req.params.reviewId,
          reviewer: reviewer._id
        });
        const isComplete = reviewerMarksCount === studentCount;
        if (isComplete) {
          completedReviewers++;
        }
      }

      // Update status based on completion
      if (completedReviewers === totalReviewers) {
        // All reviewers completed - mark as completed
        review.status = 'completed';
        review.completedAt = new Date();
      } else if (review.status === 'pending') {
        // Some reviewers completed - mark as in-progress
        review.status = 'in-progress';
      }
      
      await review.save();
      
      res.json({ 
        message: completedReviewers === totalReviewers ? 'Review completed by all reviewers' : 'Review marked as complete for this reviewer',
        review,
        marksSubmitted: marksCount,
        totalStudents: studentCount,
        completedReviewers,
        totalReviewers
      });
    } else {
      res.json({ 
        message: 'Not all students marked yet',
        marksSubmitted: marksCount,
        totalStudents: studentCount
      });
    }
  } catch (error) {
    console.error('Error in complete endpoint:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/reviewer/reviews/:reviewId/comments
// @desc    Submit or update review-level comments
// @access  Reviewer/Supervisor
router.post('/reviews/:reviewId/comments', async (req, res) => {
  try {
    const { comments } = req.body;

    // Comments are optional - allow empty comments
    const commentText = comments?.trim() || '';

    const review = await Review.findById(req.params.reviewId);
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    const isAssigned = review.assignedReviewers.some(r => r.equals(req.user._id));
    if (!isAssigned) {
      return res.status(403).json({ message: 'You are not assigned to this review' });
    }

    // Check if reviewer already has comments
    const existingCommentIndex = review.reviewerComments.findIndex(
      rc => rc.reviewer.equals(req.user._id)
    );

    if (existingCommentIndex >= 0) {
      // Update existing comments
      review.reviewerComments[existingCommentIndex].comments = commentText;
      review.reviewerComments[existingCommentIndex].submittedAt = new Date();
    } else {
      // Add new comments
      review.reviewerComments.push({
        reviewer: req.user._id,
        comments: commentText,
        submittedAt: new Date()
      });
    }

    await review.save();

    await AuditLog.create({
      user: req.user._id,
      action: 'SUBMIT_REVIEW_COMMENTS',
      entity: 'Review',
      entityId: review._id,
      details: `Review comments submitted for ${review.reviewName}`
    });

    res.json({ 
      message: 'Comments submitted successfully',
      comments: review.reviewerComments.find(rc => rc.reviewer.equals(req.user._id))
    });
  } catch (error) {
    console.error('Error submitting comments:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/reviewer/reviews/:reviewId/comments
// @desc    Get review comments (my comments and optionally all comments)
// @access  Reviewer/Supervisor
router.get('/reviews/:reviewId/comments', async (req, res) => {
  try {
    const review = await Review.findById(req.params.reviewId)
      .populate('reviewerComments.reviewer', 'name email role');
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    const isAssigned = review.assignedReviewers.some(r => r.equals(req.user._id));
    if (!isAssigned) {
      return res.status(403).json({ message: 'You are not assigned to this review' });
    }

    // Find this reviewer's comments
    const myComments = review.reviewerComments.find(
      rc => rc.reviewer._id.equals(req.user._id)
    );

    res.json({
      myComments: myComments || null,
      allComments: review.reviewerComments // Include all for transparency
    });
  } catch (error) {
    console.error('Error fetching comments:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
