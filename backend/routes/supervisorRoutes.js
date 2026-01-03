const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const StudentGroup = require('../models/StudentGroup');
const Review = require('../models/Review');
const Mark = require('../models/Mark');

// All routes require supervisor role
router.use(protect, authorize('supervisor'));

// @route   GET /api/supervisor/my-groups
// @desc    Get groups supervised by this supervisor
// @access  Supervisor
router.get('/my-groups', async (req, res) => {
  try {
    const groups = await StudentGroup.find({ supervisor: req.user._id })
      .populate('reviewers', 'name email');
    res.json(groups);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/supervisor/reviews/:reviewId/approve
// @desc    Approve review marks
// @access  Supervisor
router.put('/reviews/:reviewId/approve', async (req, res) => {
  try {
    const review = await Review.findById(req.params.reviewId);
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    review.status = 'completed';
    await review.save();

    res.json(review);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
