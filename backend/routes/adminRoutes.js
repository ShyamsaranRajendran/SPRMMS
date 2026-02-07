const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const User = require('../models/User');
const StudentGroup = require('../models/StudentGroup');
const Review = require('../models/Review');
const Mark = require('../models/Mark');
const AuditLog = require('../models/AuditLog');

// All routes require admin role
router.use(protect, authorize('admin'));

// @route   GET /api/admin/dashboard
// @desc    Get dashboard statistics
// @access  Admin
router.get('/dashboard', async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalGroups = await StudentGroup.countDocuments();
    const totalReviewers = await User.countDocuments({ role: 'reviewer' });
    const totalSupervisors = await User.countDocuments({ role: 'supervisor' });
    const totalReviews = await Review.countDocuments();
    const completedReviews = await Review.countDocuments({ status: 'completed' });

    res.json({
      totalStudents,
      totalGroups,
      totalReviewers,
      totalSupervisors,
      totalReviews,
      completedReviews
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/admin/groups
// @desc    Create new student group
// @access  Admin
router.post('/groups', async (req, res) => {
  try {
    const { groupId, title, supervisor, students } = req.body;

    const group = await StudentGroup.create({
      groupId,
      title,
      supervisor,
      students
    });

    await AuditLog.create({
      user: req.user._id,
      action: 'CREATE_GROUP',
      entity: 'StudentGroup',
      entityId: group._id
    });

    res.status(201).json(group);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/admin/groups
// @desc    Get all groups
// @access  Admin
router.get('/groups', async (req, res) => {
  try {
    const groups = await StudentGroup.find()
      .populate('supervisor', 'name email')
      .populate('reviewers', 'name email')
      .sort('-createdAt');
    res.json(groups);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/admin/groups/:id
// @desc    Update group
// @access  Admin
router.put('/groups/:id', async (req, res) => {
  try {
    const group = await StudentGroup.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    await AuditLog.create({
      user: req.user._id,
      action: 'UPDATE_GROUP',
      entity: 'StudentGroup',
      entityId: group._id
    });

    res.json(group);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/admin/users
// @desc    Create new user (reviewer/supervisor/student)
// @access  Admin
router.post('/users', async (req, res) => {
  try {
    const user = await User.create(req.body);

    await AuditLog.create({
      user: req.user._id,
      action: 'CREATE_USER',
      entity: 'User',
      entityId: user._id
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/admin/users
// @desc    Get all users by role
// @access  Admin
router.get('/users', async (req, res) => {
  try {
    const { role } = req.query;
    const filter = role ? { role } : {};
    const users = await User.find(filter).select('-password').sort('-createdAt');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/admin/reports
// @desc    Get comprehensive reports
// @access  Admin
router.get('/reports', async (req, res) => {
  try {
    const { reviewNo } = req.query;

    const matchStage = reviewNo ? { reviewNo: parseInt(reviewNo) } : {};

    const reports = await Mark.aggregate([
      {
        $lookup: {
          from: 'reviews',
          localField: 'review',
          foreignField: '_id',
          as: 'reviewDetails'
        }
      },
      { $unwind: '$reviewDetails' },
      { $match: matchStage },
      {
        $group: {
          _id: '$reviewDetails.reviewNo',
          averageScore: { $avg: '$total' },
          highestScore: { $max: '$total' },
          lowestScore: { $min: '$total' },
          totalMarks: { $sum: 1 }
        }
      }
    ]);

    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/admin/reports/overall
// @desc    Get overall statistics
// @access  Admin
router.get('/reports/overall', async (req, res) => {
  try {
    const [totalStudents, totalGroups, totalReviews, marks] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      StudentGroup.countDocuments(),
      Review.countDocuments(),
      Mark.find()
    ]);

    const totalMarks = marks.length;
    const averageScore = marks.length > 0 ? marks.reduce((sum, m) => sum + m.total, 0) / marks.length : 0;
    const highestScore = marks.length > 0 ? Math.max(...marks.map(m => m.total)) : 0;
    const lowestScore = marks.length > 0 ? Math.min(...marks.map(m => m.total)) : 0;

    res.json({
      totalStudents,
      totalGroups,
      totalReviews,
      totalMarks,
      averageScore,
      highestScore,
      lowestScore
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/admin/reports/group/:groupId
// @desc    Get report for a specific group
// @access  Admin
router.get('/reports/group/:groupId', async (req, res) => {
  try {
    const group = await StudentGroup.findById(req.params.groupId)
      .populate('supervisor', 'name')
      .populate('reviewers', 'name');

    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    // Get all marks for students in this group
    const marks = await Mark.find({ group: group._id })
      .populate('review', 'reviewName reviewNo markingCriteria')
      .populate('reviewer', 'name');

    // Organize marks by student
    const studentReports = group.students.map(student => {
      const studentMarks = marks.filter(m => m.student.regNo === student.regNo);
      const averageScore = studentMarks.length > 0 
        ? studentMarks.reduce((sum, m) => sum + m.total, 0) / studentMarks.length 
        : null;

      return {
        name: student.name,
        regNo: student.regNo,
        marks: studentMarks.map(m => {
          // Convert marks Map to object if needed
          const marksObj = m.marks instanceof Map ? Object.fromEntries(m.marks) : m.marks;
          
          return {
            reviewer: m.reviewer?.name || 'N/A',
            reviewName: m.review?.reviewName || 'N/A',
            markingCriteria: m.review?.markingCriteria || [],
            marks: marksObj,
            total: m.total,
            comments: m.comments
          };
        }),
        averageScore
      };
    });

    res.json({
      group: {
        groupId: group.groupId,
        title: group.title,
        panelNumber: group.panelNumber
      },
      students: studentReports
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/admin/reports/review/:reviewId
// @desc    Get report for a specific review
// @access  Admin
router.get('/reports/review/:reviewId', async (req, res) => {
  try {
    const review = await Review.findById(req.params.reviewId)
      .populate('group', 'groupId title')
      .populate('assignedReviewers', 'name');

    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    const marks = await Mark.find({ review: req.params.reviewId })
      .populate('reviewer', 'name');

    const marksCount = marks.length;
    const averageScore = marks.length > 0 
      ? marks.reduce((sum, m) => sum + m.total, 0) / marks.length 
      : 0;

    // Group by reviewer
    const marksByReviewer = {};
    marks.forEach(mark => {
      const reviewerName = mark.reviewer?.name || 'Unknown';
      if (!marksByReviewer[reviewerName]) {
        marksByReviewer[reviewerName] = [];
      }
      marksByReviewer[reviewerName].push(mark.total);
    });

    const reviewerStats = Object.entries(marksByReviewer).map(([reviewer, scores]) => ({
      reviewer,
      count: scores.length,
      average: scores.reduce((sum, s) => sum + s, 0) / scores.length
    }));

    res.json({
      review: {
        reviewName: review.reviewName,
        reviewNo: review.reviewNo,
        group: review.group
      },
      marksCount,
      averageScore,
      marksByReviewer: reviewerStats
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/admin/reports/detailed
// @desc    Get detailed report for all groups
// @access  Admin
router.get('/reports/detailed', async (req, res) => {
  try {
    const groups = await StudentGroup.find()
      .populate('supervisor', 'name')
      .sort('panelNumber groupId');

    const reviews = await Review.find();
    const marks = await Mark.find();

    const groupReports = groups.map(group => {
      const groupReviews = reviews.filter(r => r.group && r.group.equals(group._id));
      const groupMarks = marks.filter(m => {
        const reviewIds = groupReviews.map(r => r._id.toString());
        return reviewIds.includes(m.review.toString());
      });

      const averageScore = groupMarks.length > 0
        ? groupMarks.reduce((sum, m) => sum + m.total, 0) / groupMarks.length
        : null;

      return {
        groupId: group.groupId,
        title: group.title,
        panelNumber: group.panelNumber,
        studentsCount: group.students.length,
        reviewsCount: groupReviews.length,
        marksCount: groupMarks.length,
        averageScore
      };
    });

    res.json({ groups: groupReports });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/admin/audit-logs
// @desc    Get audit logs
// @access  Admin
router.get('/audit-logs', async (req, res) => {
  try {
    const logs = await AuditLog.find()
      .populate('user', 'name email role')
      .sort('-timestamp')
      .limit(100);
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/admin/groups/:id/reviewers
// @desc    Assign reviewers to group
// @access  Admin
router.post('/groups/:id/reviewers', async (req, res) => {
  try {
    const { reviewers } = req.body;
    const group = await StudentGroup.findByIdAndUpdate(
      req.params.id,
      { reviewers },
      { new: true }
    ).populate('reviewers', 'name email');

    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    res.json(group);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/admin/group/:id/reviewers
// @desc    Update reviewers for group
// @access  Admin
router.put('/group/:id/reviewers', async (req, res) => {
  try {
    const { reviewers } = req.body;
    
    if (!reviewers || !Array.isArray(reviewers)) {
      return res.status(400).json({ message: 'Reviewers array is required' });
    }

    const group = await StudentGroup.findByIdAndUpdate(
      req.params.id,
      { reviewers },
      { new: true }
    )
      .populate('supervisor', 'name email')
      .populate('reviewers', 'name email');

    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    await AuditLog.create({
      user: req.user._id,
      action: 'UPDATE_REVIEWERS',
      entity: 'StudentGroup',
      entityId: group._id,
      details: `Assigned ${reviewers.length} reviewers`
    });

    res.json(group);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   DELETE /api/admin/group/:id
// @desc    Delete group
// @access  Admin
router.delete('/group/:id', async (req, res) => {
  try {
    const group = await StudentGroup.findByIdAndDelete(req.params.id);
    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    await AuditLog.create({
      user: req.user._id,
      action: 'DELETE_GROUP',
      entity: 'StudentGroup',
      entityId: group._id
    });

    res.json({ message: 'Group deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   DELETE /api/admin/user/:id
// @desc    Delete user
// @access  Admin
router.delete('/user/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await AuditLog.create({
      user: req.user._id,
      action: 'DELETE_USER',
      entity: 'User',
      entityId: user._id
    });

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/admin/reviews
// @desc    Get all reviews
// @access  Admin
router.get('/reviews', async (req, res) => {
  try {
    const reviews = await Review.find()
      .populate('group', 'groupId title')
      .sort('-createdAt');
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/admin/reviews
// @desc    Create new review
// @access  Admin
router.post('/reviews', async (req, res) => {
  try {
    const { group, reviewName, reviewNo, scheduledDate, status, editWindowHours, markingCriteria } = req.body;

    // Fetch the group to get all assigned reviewers
    const groupData = await StudentGroup.findById(group)
      .populate('reviewers', '_id name email')
      .populate('supervisor', '_id name email');

    if (!groupData) {
      return res.status(404).json({ message: 'Group not found' });
    }

    // Get all unique reviewers (supervisor + assigned reviewers)
    const allReviewers = [...groupData.reviewers.map(r => r._id)];
    
    // Add supervisor if not already in reviewers list
    if (groupData.supervisor && !allReviewers.some(r => r.equals(groupData.supervisor._id))) {
      allReviewers.push(groupData.supervisor._id);
    }

    const reviewData = {
      group,
      reviewName,
      reviewNo,
      scheduledDate,
      status: status || 'in-progress',
      assignedReviewers: allReviewers,
      editWindowHours: editWindowHours || 3 // Default 3 hours if not provided
    };

    // Include marking criteria if provided, otherwise use defaults from schema
    if (markingCriteria && Array.isArray(markingCriteria) && markingCriteria.length > 0) {
      reviewData.markingCriteria = markingCriteria;
    }

    const review = await Review.create(reviewData);

    await StudentGroup.findByIdAndUpdate(group, {
      currentReviewNo: reviewNo
    });

    await AuditLog.create({
      user: req.user._id,
      action: 'CREATE_REVIEW',
      entity: 'Review',
      entityId: review._id,
      details: `Created ${reviewName} for ${groupData.groupId} with ${allReviewers.length} reviewers`
    });

    // Populate the review before sending response
    const populatedReview = await Review.findById(review._id)
      .select('+markingCriteria')
      .populate('group', 'groupId title')
      .populate('assignedReviewers', 'name email role');

    res.status(201).json(populatedReview);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   DELETE /api/admin/reviews/:id
// @desc    Delete review
// @access  Admin
router.delete('/reviews/:id', async (req, res) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Also delete associated marks
    await Mark.deleteMany({ review: req.params.id });

    await AuditLog.create({
      user: req.user._id,
      action: 'DELETE_REVIEW',
      entity: 'Review',
      entityId: review._id
    });

    res.json({ message: 'Review deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/admin/marks
// @desc    Get all marks
// @access  Admin
router.get('/marks', async (req, res) => {
  try {
    const marks = await Mark.find()
      .populate('review', 'reviewName reviewNo')
      .populate('reviewer', 'name email');
    res.json(marks);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/admin/reports/group/:groupId/docx
// @desc    Generate and download Word document report for a group (Template Format)
// @access  Admin (supports token in query param for browser downloads)
router.get('/reports/group/:groupId/docx', async (req, res) => {
  try {
    // Support token from query parameter for browser downloads
    let token = req.query.token;
    
    if (!token && req.headers.authorization) {
      token = req.headers.authorization.split(' ')[1];
    }
    
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }
    
    // Verify the token
    const jwt = require('jsonwebtoken');
    const User = require('../models/User');
    
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      
      if (!user) {
        return res.status(401).json({ message: 'User not found' });
      }
      
      if (user.role !== 'admin') {
        return res.status(403).json({ message: 'Not authorized as admin' });
      }
    } catch (err) {
      return res.status(401).json({ message: 'Invalid token' });
    }

    const { Document, Packer, Paragraph, TextRun, Table, TableCell, TableRow, WidthType, AlignmentType, VerticalAlign, Spacing } = require('docx');
    
    const group = await StudentGroup.findById(req.params.groupId)
      .populate('students', 'name regNo email')
      .populate('supervisor', 'name');

    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    // Fetch all marks for this group
    const marks = await Mark.find({ group: group._id })
      .populate('student', 'name regNo')
      .populate('reviewer', 'name role')
      .populate('review', 'reviewName reviewNo scheduledDate markingCriteria');

    // Get review filter
    const reviewId = req.query.reviewId;
    let filteredMarks = marks;
    if (reviewId && reviewId !== 'all') {
      filteredMarks = marks.filter(mark => mark.review._id.toString() === reviewId);
    }

    // Get marking criteria from the first mark's review (all marks in same review have same criteria)
    const markingCriteria = filteredMarks.length > 0 && filteredMarks[0].review 
      ? filteredMarks[0].review.markingCriteria 
      : [
          { name: 'System Study and Scope', maxMarks: 20, fieldKey: 'systemStudy' },
          { name: 'Dataset Selection & Usage', maxMarks: 20, fieldKey: 'datasetSelection' },
          { name: 'Module Implementation', maxMarks: 30, fieldKey: 'moduleImplementation' },
          { name: 'Presentation Skills', maxMarks: 20, fieldKey: 'presentationSkills' },
          { name: 'Q&A Session', maxMarks: 10, fieldKey: 'qaSession' }
        ];

    // Calculate total max marks
    const totalMaxMarks = markingCriteria.reduce((sum, c) => sum + (c.maxMarks || 0), 0);

    // Organize marks by reviewer and student
    const students = Array.isArray(group.students) ? group.students.slice(0, 3) : []; // Max 3 students
    const reviewerMarks = {};
    
    filteredMarks.forEach(mark => {
      if (!mark.reviewer || !mark.student) return;
      
      const reviewerId = mark.reviewer._id.toString();
      const reviewerName = mark.reviewer.name;
      const reviewerRole = mark.reviewer.role;
      
      if (!reviewerMarks[reviewerId]) {
        reviewerMarks[reviewerId] = {
          name: reviewerName,
          role: reviewerRole,
          students: {}
        };
      }
      
      reviewerMarks[reviewerId].students[mark.student.regNo] = mark;
    });

    // Get all reviewers as array
    const allReviewers = Object.entries(reviewerMarks);
    
    // Simply use first 3 reviewers in order - don't filter by role
    const reviewer1 = allReviewers[0];
    const reviewer2 = allReviewers[1];
    const finalSupervisor = allReviewers[2];

    // Helper function to get mark value - fixed to use [1] index correctly
    const getMark = (reviewerEntry, studentRegNo, field) => {
      if (!reviewerEntry) return '';
      const reviewerData = reviewerEntry[1]; // Get the data object from the entry
      if (!reviewerData || !reviewerData.students || !reviewerData.students[studentRegNo]) return '';
      const mark = reviewerData.students[studentRegNo];
      // Convert Map to object if needed
      const marksObj = mark.marks instanceof Map ? Object.fromEntries(mark.marks) : mark.marks;
      return marksObj[field]?.toString() || '';
    };

    // Calculate totals - fixed to use [1] index correctly
    const calculateTotal = (reviewerEntry, studentRegNo) => {
      if (!reviewerEntry) return '';
      const reviewerData = reviewerEntry[1]; // Get the data object from the entry
      if (!reviewerData || !reviewerData.students || !reviewerData.students[studentRegNo]) return '';
      return reviewerData.students[studentRegNo].total.toString();
    };

    // Create table for marks
    const createMarksTable = () => {
      const headerRow = new TableRow({
        children: [
          new TableCell({
            children: [new Paragraph({ text: "Criteria", bold: true, alignment: AlignmentType.CENTER })],
            width: { size: 30, type: WidthType.PERCENTAGE },
            shading: { fill: "0070C0" },
            verticalAlign: VerticalAlign.CENTER
          }),
          new TableCell({
            children: [new Paragraph({ text: "Reviewer 1", bold: true, alignment: AlignmentType.CENTER })],
            columnSpan: 3,
            shading: { fill: "0070C0" },
            verticalAlign: VerticalAlign.CENTER
          }),
          new TableCell({
            children: [new Paragraph({ text: "Reviewer 2", bold: true, alignment: AlignmentType.CENTER })],
            columnSpan: 3,
            shading: { fill: "0070C0" },
            verticalAlign: VerticalAlign.CENTER
          }),
          new TableCell({
            children: [new Paragraph({ text: "Supervisor", bold: true, alignment: AlignmentType.CENTER })],
            columnSpan: 3,
            shading: { fill: "0070C0" },
            verticalAlign: VerticalAlign.CENTER
          })
        ]
      });

      const studentHeaderRow = new TableRow({
        children: [
          new TableCell({ children: [new Paragraph("")], shading: { fill: "E7E6E6" } }),
          ...(students.length > 0 ? students.flatMap(() => [
            new TableCell({ children: [new Paragraph({ text: "S1", alignment: AlignmentType.CENTER })], shading: { fill: "E7E6E6" } }),
            new TableCell({ children: [new Paragraph({ text: "S2", alignment: AlignmentType.CENTER })], shading: { fill: "E7E6E6" } }),
            new TableCell({ children: [new Paragraph({ text: "S3", alignment: AlignmentType.CENTER })], shading: { fill: "E7E6E6" } })
          ]) : [
            new TableCell({ children: [new Paragraph({ text: "S1", alignment: AlignmentType.CENTER })], shading: { fill: "E7E6E6" } }),
            new TableCell({ children: [new Paragraph({ text: "S2", alignment: AlignmentType.CENTER })], shading: { fill: "E7E6E6" } }),
            new TableCell({ children: [new Paragraph({ text: "S3", alignment: AlignmentType.CENTER })], shading: { fill: "E7E6E6" } })
          ])
        ]
      });

      // Build criteria array dynamically from marking criteria
      const criteria = markingCriteria.map(criterion => ({
        name: `${criterion.name} (${criterion.maxMarks})`,
        field: criterion.fieldKey
      }));

      const dataRows = criteria.map(criterion => {
        const cells = [
          new TableCell({
            children: [new Paragraph(criterion.name)],
            width: { size: 30, type: WidthType.PERCENTAGE }
          })
        ];

        // Reviewer 1
        const r1Data = reviewer1;
        if (students.length > 0) {
          students.forEach(student => {
            cells.push(new TableCell({
              children: [new Paragraph({ text: getMark(r1Data, student?.regNo, criterion.field), alignment: AlignmentType.CENTER })],
              verticalAlign: VerticalAlign.CENTER
            }));
          });
        } else {
          // Add empty cells if no students
          for (let i = 0; i < 3; i++) {
            cells.push(new TableCell({
              children: [new Paragraph({ text: "", alignment: AlignmentType.CENTER })],
              verticalAlign: VerticalAlign.CENTER
            }));
          }
        }

        // Reviewer 2
        const r2Data = reviewer2;
        if (students.length > 0) {
          students.forEach(student => {
            cells.push(new TableCell({
              children: [new Paragraph({ text: getMark(r2Data, student?.regNo, criterion.field), alignment: AlignmentType.CENTER })],
              verticalAlign: VerticalAlign.CENTER
            }));
          });
        } else {
          for (let i = 0; i < 3; i++) {
            cells.push(new TableCell({
              children: [new Paragraph({ text: "", alignment: AlignmentType.CENTER })],
              verticalAlign: VerticalAlign.CENTER
            }));
          }
        }

        // Supervisor
        const supData = finalSupervisor;
        if (students.length > 0) {
          students.forEach(student => {
            cells.push(new TableCell({
              children: [new Paragraph({ text: getMark(supData, student?.regNo, criterion.field), alignment: AlignmentType.CENTER })],
              verticalAlign: VerticalAlign.CENTER
            }));
          });
        } else {
          for (let i = 0; i < 3; i++) {
            cells.push(new TableCell({
              children: [new Paragraph({ text: "", alignment: AlignmentType.CENTER })],
              verticalAlign: VerticalAlign.CENTER
            }));
          }
        }

        return new TableRow({ children: cells });
      });

      // Total row
      const totalCells = [
        new TableCell({
          children: [new Paragraph({ text: `TOTAL (${totalMaxMarks})`, bold: true })],
          shading: { fill: "FFC000" }
        })
      ];

      // Reviewer 1 totals
      const r1Data = reviewer1;
      if (students.length > 0) {
        students.forEach(student => {
          totalCells.push(new TableCell({
            children: [new Paragraph({ text: calculateTotal(r1Data, student?.regNo), bold: true, alignment: AlignmentType.CENTER })],
            shading: { fill: "FFC000" },
            verticalAlign: VerticalAlign.CENTER
          }));
        });
      } else {
        for (let i = 0; i < 3; i++) {
          totalCells.push(new TableCell({
            children: [new Paragraph({ text: "", bold: true, alignment: AlignmentType.CENTER })],
            shading: { fill: "FFC000" },
            verticalAlign: VerticalAlign.CENTER
          }));
        }
      }

      // Reviewer 2 totals
      const r2Data = reviewer2;
      if (students.length > 0) {
        students.forEach(student => {
          totalCells.push(new TableCell({
            children: [new Paragraph({ text: calculateTotal(r2Data, student?.regNo), bold: true, alignment: AlignmentType.CENTER })],
            shading: { fill: "FFC000" },
            verticalAlign: VerticalAlign.CENTER
          }));
        });
      } else {
        for (let i = 0; i < 3; i++) {
          totalCells.push(new TableCell({
            children: [new Paragraph({ text: "", bold: true, alignment: AlignmentType.CENTER })],
            shading: { fill: "FFC000" },
            verticalAlign: VerticalAlign.CENTER
          }));
        }
      }

      // Supervisor totals
      const supData = finalSupervisor;
      if (students.length > 0) {
        students.forEach(student => {
          totalCells.push(new TableCell({
            children: [new Paragraph({ text: calculateTotal(supData, student?.regNo), bold: true, alignment: AlignmentType.CENTER })],
            shading: { fill: "FFC000" },
            verticalAlign: VerticalAlign.CENTER
          }));
        });
      } else {
        for (let i = 0; i < 3; i++) {
          totalCells.push(new TableCell({
            children: [new Paragraph({ text: "", bold: true, alignment: AlignmentType.CENTER })],
            shading: { fill: "FFC000" },
            verticalAlign: VerticalAlign.CENTER
          }));
        }
      }

      const totalRow = new TableRow({ children: totalCells });

      return new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [headerRow, studentHeaderRow, ...dataRows, totalRow]
      });
    };

    // Collect all comments
    const allComments = filteredMarks
      .filter(mark => mark.comments)
      .map(mark => `[${mark.reviewer.name}] ${mark.comments}`)
      .join('\n');

    // Create document
    const doc = new Document({
      sections: [{
        properties: {
          page: {
            margin: { top: 720, right: 720, bottom: 720, left: 720 }
          }
        },
        children: [
          // Title
          new Paragraph({
            text: "PROJECT REVIEW II",
            heading: "Heading1",
            alignment: AlignmentType.CENTER,
            spacing: { after: 300 }
          }),

          // Project Title
          new Paragraph({
            children: [
              new TextRun({ text: "Project Title: ", bold: true }),
              new TextRun(group.title)
            ],
            spacing: { after: 200 }
          }),

          // Students section
          new Paragraph({
            text: "👨‍🎓 Students:",
            bold: true,
            spacing: { before: 200, after: 100 }
          }),

          ...students.map((student, idx) => 
            new Paragraph({
              children: [
                new TextRun({ text: `${idx + 1}. `, bold: true }),
                new TextRun({ text: `${student?.regNo || 'N/A'} - `, bold: true }),
                new TextRun(student?.name || 'N/A')
              ],
              spacing: { after: 50 }
            })
          ),

          ...(students.length === 0 ? [
            new Paragraph({
              text: "No students assigned",
              spacing: { after: 50 }
            })
          ] : []),

          // Supervisor
          new Paragraph({
            children: [
              new TextRun({ text: "Supervisor: ", bold: true }),
              new TextRun(group.supervisor?.name || 'N/A')
            ],
            spacing: { before: 200, after: 300 }
          }),

          // Panel (if exists)
          ...(group.panelNumber ? [
            new Paragraph({
              children: [
                new TextRun({ text: "Panel: ", bold: true }),
                new TextRun(group.panelNumber.toString())
              ],
              spacing: { after: 200 }
            })
          ] : []),

          // Marks Table
          new Paragraph({
            text: "🧾 Marks Evaluation:",
            bold: true,
            spacing: { before: 200, after: 200 }
          }),

          new Paragraph({
            children: [createMarksTable()],
            spacing: { after: 300 }
          }),

          // Comments
          new Paragraph({
            text: "🗒 Comments:",
            bold: true,
            spacing: { before: 300, after: 100 }
          }),
          new Paragraph({
            text: allComments || 'No comments provided.',
            spacing: { after: 300 }
          }),

          // Date
          new Paragraph({
            children: [
              new TextRun({ text: "📅 Date: ", bold: true }),
              new TextRun(new Date().toLocaleDateString())
            ],
            spacing: { after: 200 }
          }),

          // Signatures
          new Paragraph({
            text: "✍ Reviewers & Supervisor:",
            bold: true,
            spacing: { before: 300, after: 100 }
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Reviewer 1: ", bold: true }),
              new TextRun(reviewer1?.[1]?.name || 'N/A')
            ],
            spacing: { after: 100 }
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Reviewer 2: ", bold: true }),
              new TextRun(reviewer2?.[1]?.name || 'N/A')
            ],
            spacing: { after: 100 }
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Supervisor: ", bold: true }),
              new TextRun(finalSupervisor?.[1]?.name || group.supervisor?.name || 'N/A')
            ],
            spacing: { after: 100 }
          })
        ]
      }]
    });

    // Generate buffer
    const buffer = await Packer.toBuffer(doc);

    // Set headers for download
    const reviewSuffix = reviewId && reviewId !== 'all' ? '_Review' : '';
    const filename = `${group.groupId}${reviewSuffix}_Report.docx`;
    
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(buffer);

  } catch (error) {
    console.error('Error generating Word document:', error);
    res.status(500).json({ message: 'Error generating document', error: error.message });
  }
});

// @route   GET /api/admin/reports/group/:groupId/pdf
// @desc    Generate PDF report with background image for a group
// @access  Admin
router.get('/reports/group/:groupId/pdf', async (req, res) => {
  try {
    // Support token from query parameter for browser downloads
    let token = req.query.token;
    
    if (!token && req.headers.authorization) {
      token = req.headers.authorization.split(' ')[1];
    }
    
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }
    
    // Verify the token
    const jwt = require('jsonwebtoken');
    const User = require('../models/User');
    
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      
      if (!user) {
        return res.status(401).json({ message: 'User not found' });
      }
      
      if (user.role !== 'admin') {
        return res.status(403).json({ message: 'Not authorized as admin' });
      }
    } catch (err) {
      return res.status(401).json({ message: 'Invalid token' });
    }

    const generatePDF = require('../generateReport');
    
    const group = await StudentGroup.findById(req.params.groupId)
      .populate('students', 'name regNo email')
      .populate('supervisor', 'name');

    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    // Fetch all marks for this group
    const marks = await Mark.find({ group: group._id })
      .populate('student', 'name regNo')
      .populate('reviewer', 'name role')
      .populate({
        path: 'review',
        select: 'reviewName reviewNo scheduledDate markingCriteria reviewerComments',
        populate: {
          path: 'reviewerComments.reviewer',
          select: 'name email'
        }
      });

    // Get review filter
    const reviewId = req.query.reviewId;
    let filteredMarks = marks;
    let selectedReview = null;
    let allReviews = [];
    
    if (reviewId && reviewId !== 'all') {
      filteredMarks = marks.filter(mark => mark.review._id.toString() === reviewId);
      if (filteredMarks.length > 0) {
        selectedReview = filteredMarks[0].review;
        allReviews = [selectedReview];
      }
    } else {
      // Collect all unique reviews
      const reviewMap = new Map();
      marks.forEach(mark => {
        if (mark.review && mark.review._id) {
          reviewMap.set(mark.review._id.toString(), mark.review);
        }
      });
      allReviews = Array.from(reviewMap.values());
    }

    // Get marking criteria from the first mark's review (all marks in same review have same criteria)
    const markingCriteria = filteredMarks.length > 0 && filteredMarks[0].review 
      ? filteredMarks[0].review.markingCriteria 
      : [
          { name: 'System Study and Scope', maxMarks: 20, fieldKey: 'systemStudy' },
          { name: 'Dataset Selection & Usage', maxMarks: 20, fieldKey: 'datasetSelection' },
          { name: 'Module Implementation', maxMarks: 30, fieldKey: 'moduleImplementation' },
          { name: 'Presentation Skills', maxMarks: 20, fieldKey: 'presentationSkills' },
          { name: 'Q&A Session', maxMarks: 10, fieldKey: 'qaSession' }
        ];

    // Organize marks by reviewer and student
    const students = Array.isArray(group.students) ? group.students.slice(0, 3) : [];
    const reviewerMarks = {};
    
    filteredMarks.forEach(mark => {
      if (!mark.reviewer || !mark.student) return;
      
      const reviewerId = mark.reviewer._id.toString();
      const reviewerName = mark.reviewer.name;
      const reviewerRole = mark.reviewer.role;
      
      if (!reviewerMarks[reviewerId]) {
        reviewerMarks[reviewerId] = {
          name: reviewerName,
          role: reviewerRole,
          students: {}
        };
      }
      
      reviewerMarks[reviewerId].students[mark.student.regNo] = mark;
    });

    // Get all reviewers as array
    const allReviewers = Object.entries(reviewerMarks);
    
    // Simply use first 3 reviewers in order
    const reviewer1 = allReviewers[0];
    const reviewer2 = allReviewers[1];
    const finalSupervisor = allReviewers[2];

    // Helper function to get mark value
    const getMark = (reviewerEntry, studentRegNo, criteriaKey) => {
      if (!reviewerEntry) return '';
      const reviewerData = reviewerEntry[1];
      if (!reviewerData || !reviewerData.students || !reviewerData.students[studentRegNo]) return '';
      const mark = reviewerData.students[studentRegNo];
      const marksObj = mark.marks instanceof Map ? Object.fromEntries(mark.marks) : mark.marks;
      if (!marksObj || !marksObj[criteriaKey]) return '';
      return marksObj[criteriaKey].toString();
    };

    // Helper function to calculate total
    const getTotal = (reviewerEntry, studentRegNo) => {
      if (!reviewerEntry) return '';
      const reviewerData = reviewerEntry[1];
      if (!reviewerData || !reviewerData.students || !reviewerData.students[studentRegNo]) return '';
      return reviewerData.students[studentRegNo].total.toString();
    };

    // Helper function to get comment from a reviewer from all reviews
    const getReviewerComment = (reviewerEntry) => {
      if (!reviewerEntry || !allReviews || allReviews.length === 0) return '';
      const reviewerId = reviewerEntry[0]; // Get reviewer ID from entry
      
      // Collect all comments from this reviewer across all reviews
      const comments = [];
      allReviews.forEach(review => {
        if (review && review.reviewerComments) {
          const reviewerCommentObj = review.reviewerComments.find(
            rc => rc.reviewer && rc.reviewer._id && rc.reviewer._id.toString() === reviewerId
          );
          if (reviewerCommentObj && reviewerCommentObj.comments && reviewerCommentObj.comments.trim()) {
            comments.push(reviewerCommentObj.comments.trim());
          }
        }
      });
      
      // Return all comments joined
      return comments.join(' ');
    };

    // Get field keys from marking criteria (support up to 5 criteria)
    const criteria1Key = markingCriteria[0]?.fieldKey || 'systemStudy';
    const criteria2Key = markingCriteria[1]?.fieldKey || 'datasetSelection';
    const criteria3Key = markingCriteria[2]?.fieldKey || 'moduleImplementation';
    const criteria4Key = markingCriteria[3]?.fieldKey || 'presentationSkills';
    const criteria5Key = markingCriteria[4]?.fieldKey || 'qaSession';

    // Helper to split criteria name into 2 lines (max 25 chars per line)
    const splitCriteria = (name) => {
      if (!name) return { line1: '', line2: '' };
      if (name.length <= 25) return { line1: name, line2: '' };
      
      const words = name.split(' ');
      let line1 = '';
      let line2 = '';
      let currentLine = 1;
      
      words.forEach(word => {
        if (currentLine === 1 && (line1 + word).length <= 25) {
          line1 += (line1 ? ' ' : '') + word;
        } else {
          currentLine = 2;
          line2 += (line2 ? ' ' : '') + word;
        }
      });
      
      return { line1, line2 };
    };

    // Calculate total max marks
    const totalMaxMarks = markingCriteria.reduce((sum, c) => sum + (c.maxMarks || 0), 0);

    // Get review name for the title
    const reviewName = filteredMarks.length > 0 && filteredMarks[0].review 
      ? filteredMarks[0].review.reviewName 
      : 'Project Review - I';

    // Prepare fields object for generatePDF
    const fields = {
      projectTitle: group.title || 'N/A',
      dateTopRight: new Date().toLocaleDateString(),
      
      // Student details
      student1_regNo: students[0]?.regNo || '',
      student1_name: students[0]?.name || '',
      student2_regNo: students[1]?.regNo || '',
      student2_name: students[1]?.name || '',
      student3_regNo: students[2]?.regNo || '',
      student3_name: students[2]?.name || '',
      supervisor: group.supervisor?.name || 'N/A',
      
      // Dynamic criteria labels (split into 2 lines if needed)
      criteria1_line1: splitCriteria(markingCriteria[0]?.name).line1,
      criteria1_line2: splitCriteria(markingCriteria[0]?.name).line2,
      criteria2_line1: splitCriteria(markingCriteria[1]?.name).line1,
      criteria2_line2: splitCriteria(markingCriteria[1]?.name).line2,
      criteria3_line1: splitCriteria(markingCriteria[2]?.name).line1,
      criteria3_line2: splitCriteria(markingCriteria[2]?.name).line2,
      criteria4_line1: splitCriteria(markingCriteria[3]?.name).line1,
      criteria4_line2: splitCriteria(markingCriteria[3]?.name).line2,
      criteria5_line1: splitCriteria(markingCriteria[4]?.name).line1,
      criteria5_line2: splitCriteria(markingCriteria[4]?.name).line2,
      
      // Dynamic max marks
      maxMarks1: markingCriteria[0]?.maxMarks?.toString() || '',
      maxMarks2: markingCriteria[1]?.maxMarks?.toString() || '',
      maxMarks3: markingCriteria[2]?.maxMarks?.toString() || '',
      maxMarks4: markingCriteria[3]?.maxMarks?.toString() || '',
      maxMarks5: markingCriteria[4]?.maxMarks?.toString() || '',
      totalMaxMarks: totalMaxMarks.toString(),
      
      // Marks - Row 1 (Criteria 1)
      r1_s1_row1: getMark(reviewer1, students[0]?.regNo, criteria1Key),
      r1_s2_row1: getMark(reviewer1, students[1]?.regNo, criteria1Key),
      r1_s3_row1: getMark(reviewer1, students[2]?.regNo, criteria1Key),
      r2_s1_row1: getMark(reviewer2, students[0]?.regNo, criteria1Key),
      r2_s2_row1: getMark(reviewer2, students[1]?.regNo, criteria1Key),
      r2_s3_row1: getMark(reviewer2, students[2]?.regNo, criteria1Key),
      sup_s1_row1: getMark(finalSupervisor, students[0]?.regNo, criteria1Key),
      sup_s2_row1: getMark(finalSupervisor, students[1]?.regNo, criteria1Key),
      sup_s3_row1: getMark(finalSupervisor, students[2]?.regNo, criteria1Key),
      
      // Marks - Row 2 (Criteria 2)
      r1_s1_row2: getMark(reviewer1, students[0]?.regNo, criteria2Key),
      r1_s2_row2: getMark(reviewer1, students[1]?.regNo, criteria2Key),
      r1_s3_row2: getMark(reviewer1, students[2]?.regNo, criteria2Key),
      r2_s1_row2: getMark(reviewer2, students[0]?.regNo, criteria2Key),
      r2_s2_row2: getMark(reviewer2, students[1]?.regNo, criteria2Key),
      r2_s3_row2: getMark(reviewer2, students[2]?.regNo, criteria2Key),
      sup_s1_row2: getMark(finalSupervisor, students[0]?.regNo, criteria2Key),
      sup_s2_row2: getMark(finalSupervisor, students[1]?.regNo, criteria2Key),
      sup_s3_row2: getMark(finalSupervisor, students[2]?.regNo, criteria2Key),
      
      // Marks - Row 3 (Criteria 3)
      r1_s1_row3: getMark(reviewer1, students[0]?.regNo, criteria3Key),
      r1_s2_row3: getMark(reviewer1, students[1]?.regNo, criteria3Key),
      r1_s3_row3: getMark(reviewer1, students[2]?.regNo, criteria3Key),
      r2_s1_row3: getMark(reviewer2, students[0]?.regNo, criteria3Key),
      r2_s2_row3: getMark(reviewer2, students[1]?.regNo, criteria3Key),
      r2_s3_row3: getMark(reviewer2, students[2]?.regNo, criteria3Key),
      sup_s1_row3: getMark(finalSupervisor, students[0]?.regNo, criteria3Key),
      sup_s2_row3: getMark(finalSupervisor, students[1]?.regNo, criteria3Key),
      sup_s3_row3: getMark(finalSupervisor, students[2]?.regNo, criteria3Key),
      
      // Marks - Row 4 (Criteria 4)
      r1_s1_row4: getMark(reviewer1, students[0]?.regNo, criteria4Key),
      r1_s2_row4: getMark(reviewer1, students[1]?.regNo, criteria4Key),
      r1_s3_row4: getMark(reviewer1, students[2]?.regNo, criteria4Key),
      r2_s1_row4: getMark(reviewer2, students[0]?.regNo, criteria4Key),
      r2_s2_row4: getMark(reviewer2, students[1]?.regNo, criteria4Key),
      r2_s3_row4: getMark(reviewer2, students[2]?.regNo, criteria4Key),
      sup_s1_row4: getMark(finalSupervisor, students[0]?.regNo, criteria4Key),
      sup_s2_row4: getMark(finalSupervisor, students[1]?.regNo, criteria4Key),
      sup_s3_row4: getMark(finalSupervisor, students[2]?.regNo, criteria4Key),
      
      // Marks - Row 5 (Criteria 5)
      r1_s1_row5: getMark(reviewer1, students[0]?.regNo, criteria5Key),
      r1_s2_row5: getMark(reviewer1, students[1]?.regNo, criteria5Key),
      r1_s3_row5: getMark(reviewer1, students[2]?.regNo, criteria5Key),
      r2_s1_row5: getMark(reviewer2, students[0]?.regNo, criteria5Key),
      r2_s2_row5: getMark(reviewer2, students[1]?.regNo, criteria5Key),
      r2_s3_row5: getMark(reviewer2, students[2]?.regNo, criteria5Key),
      sup_s1_row5: getMark(finalSupervisor, students[0]?.regNo, criteria5Key),
      sup_s2_row5: getMark(finalSupervisor, students[1]?.regNo, criteria5Key),
      sup_s3_row5: getMark(finalSupervisor, students[2]?.regNo, criteria5Key),
      
      // Totals
      r1_s1_total: getTotal(reviewer1, students[0]?.regNo),
      r1_s2_total: getTotal(reviewer1, students[1]?.regNo),
      r1_s3_total: getTotal(reviewer1, students[2]?.regNo),
      r2_s1_total: getTotal(reviewer2, students[0]?.regNo),
      r2_s2_total: getTotal(reviewer2, students[1]?.regNo),
      r2_s3_total: getTotal(reviewer2, students[2]?.regNo),
      sup_s1_total: getTotal(finalSupervisor, students[0]?.regNo),
      sup_s2_total: getTotal(finalSupervisor, students[1]?.regNo),
      sup_s3_total: getTotal(finalSupervisor, students[2]?.regNo),
      
      // Comments - Single unified comment from all reviewers
      comments: (() => {
        const allComments = [];
        
        const r1Comment = reviewer1 && getReviewerComment(reviewer1) ? getReviewerComment(reviewer1).trim() : '';
        const r2Comment = reviewer2 && getReviewerComment(reviewer2) ? getReviewerComment(reviewer2).trim() : '';
        const supComment = finalSupervisor && getReviewerComment(finalSupervisor) ? getReviewerComment(finalSupervisor).trim() : '';
       
        
        if (r1Comment) {
          allComments.push(r1Comment);
        }
        if (r2Comment) {
          allComments.push(r2Comment);
        }
        if (supComment) {
          allComments.push(supComment);
        }
        
        const finalComment = allComments.length === 0 
          ? 'No Comments'
          : allComments.length === 1
          ? allComments[0]
          : allComments.join('.');
        
        return finalComment;
      })(),
      
      // Date
      date: new Date().toLocaleDateString(),
      
      // Signatures
      member1: reviewer1?.[1]?.name || 'N/A',
      member2: reviewer2?.[1]?.name || 'N/A',
      supSignature: finalSupervisor?.[1]?.name || group.supervisor?.name || 'N/A'
    };

    // Generate PDF using the generateReport module
    const fs = require('fs');
    const path = require('path');
    
    // Call generatePDF - it will create output.pdf
    await generatePDF(fields);
    
    // Read the generated PDF
    const pdfPath = path.join(__dirname, '../output.pdf');
    const pdfBytes = fs.readFileSync(pdfPath);

    // Set headers for download
    const reviewSuffix = reviewId && reviewId !== 'all' ? '_Review' : '';
    const filename = `${group.groupId}${reviewSuffix}_Report.pdf`;
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(Buffer.from(pdfBytes));

    // Optionally delete the temp file
    fs.unlinkSync(pdfPath);

  } catch (error) {
    console.error('Error generating PDF:', error);
    res.status(500).json({ message: 'Error generating PDF', error: error.message });
  }
});

// @route   POST /api/admin/settings/background
// @desc    Upload PDF background image
// @access  Admin
const multer = require('multer');
const path = require('path');
const Settings = require('../models/Settings');

// Configure multer storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Save directly to backend root directory
    cb(null, path.join(__dirname, '..'));
  },
  filename: function (req, file, cb) {
    // Always save as report-background-table.jpg (overwrite default)
    cb(null, 'report-background-table.jpg');
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: function (req, file, cb) {
    const allowedTypes = /jpeg|jpg|png/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only JPG and PNG images are allowed'));
    }
  }
});

router.post('/settings/background', upload.single('background'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // Save upload metadata in settings (filename is always report-background-table.jpg)
    const backgroundPath = path.join(__dirname, '..', req.file.filename);
    
    await Settings.findOneAndUpdate(
      { key: 'pdfBackground' },
      { 
        key: 'pdfBackground', 
        value: {
          filename: req.file.filename,
          originalName: req.file.originalname,
          uploadedAt: new Date()
        }
      },
      { upsert: true, new: true }
    );

    res.json({ 
      message: 'Background uploaded and set as default successfully',
      filename: req.file.filename,
      path: backgroundPath
    });
  } catch (error) {
    console.error('Error uploading background:', error);
    res.status(500).json({ message: 'Error uploading background', error: error.message });
  }
});

// @route   GET /api/admin/settings/background
// @desc    Get current PDF background info
// @access  Admin
router.get('/settings/background', async (req, res) => {
  try {
    const setting = await Settings.findOne({ key: 'pdfBackground' });
    const defaultPath = path.join(__dirname, '..', 'report-background-table.jpg');
    const fileExists = require('fs').existsSync(defaultPath);
    
    if (!setting || !setting.value) {
      return res.json({ 
        message: 'Using original default background',
        hasCustomBackground: false,
        filename: 'report-background-table.jpg',
        fileExists: fileExists
      });
    }

    res.json({
      hasCustomBackground: true,
      filename: setting.value.filename || 'report-background-table.jpg',
      originalName: setting.value.originalName,
      uploadedAt: setting.value.uploadedAt,
      fileExists: fileExists,
      updatedAt: setting.updatedAt
    });
  } catch (error) {
    console.error('Error fetching background:', error);
    res.status(500).json({ message: 'Error fetching background', error: error.message });
  }
});

// @route   GET /api/admin/students/:regNo/marks
// @desc    Get all marks for a student with averages across reviewers
// @access  Admin
router.get('/students/:regNo/marks', async (req, res) => {
  try {
    const marks = await Mark.find({
      'student.regNo': req.params.regNo
    })
    .populate({
      path: 'review',
      select: 'reviewNo reviewName date status markingCriteria scheduledDate'
    })
    .populate('reviewer', 'name email')
    .sort('-createdAt');

    if (marks.length === 0) {
      return res.json({ reviews: [], overallAverage: 0 });
    }

    // Group marks by review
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
        // Fallback to simple average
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

    // Calculate overall average across all reviews
    const overallSum = reviewsWithAverages.reduce((sum, r) => sum + r.averageTotal, 0);
    const overallAverage = reviewsWithAverages.length > 0 
      ? (overallSum / reviewsWithAverages.length).toFixed(2) 
      : 0;

    res.json({
      student: marks[0].student,
      reviews: reviewsWithAverages,
      overallAverage: parseFloat(overallAverage),
      totalReviews: reviewsWithAverages.length
    });
  } catch (error) {
    console.error('Error fetching student marks:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/admin/reviews/:reviewId/marks-summary
// @desc    Get marks summary for a review with averages for all students
// @access  Admin
router.get('/reviews/:reviewId/marks-summary', async (req, res) => {
  try {
    const review = await Review.findById(req.params.reviewId)
      .populate('group', 'groupId title students');
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    const marks = await Mark.find({ review: req.params.reviewId })
      .populate('reviewer', 'name email');

    // Group marks by student
    const studentMap = new Map();
    
    marks.forEach(mark => {
      const regNo = mark.student.regNo;
      if (!studentMap.has(regNo)) {
        studentMap.set(regNo, {
          student: mark.student,
          marks: [],
          totalReviewers: 0,
          averageTotal: 0,
          averageMarks: {},
          individualMarks: []
        });
      }
      
      const studentData = studentMap.get(regNo);
      studentData.marks.push(mark);
      studentData.totalReviewers++;
      studentData.individualMarks.push({
        reviewer: mark.reviewer,
        marks: mark.marks,
        total: mark.total,
        comments: mark.comments
      });
    });

    // Calculate weighted averages for each student
    const studentsWithAverages = Array.from(studentMap.values()).map(studentData => {
      const numReviewers = studentData.totalReviewers;
      
      // Identify supervisor and other reviewers
      const supervisorMark = studentData.marks.find(mark => mark.reviewer.role === 'supervisor');
      const otherMarks = studentData.marks.filter(mark => mark.reviewer.role !== 'supervisor');
      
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
        
        studentData.marks.forEach(mark => {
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
      
      return {
        student: studentData.student,
        averageTotal: parseFloat(averageTotal),
        averageMarks,
        totalReviewers: numReviewers,
        expectedReviewers: review.assignedReviewers.length,
        individualMarks: studentData.individualMarks
      };
    });

    res.json({
      review: {
        _id: review._id,
        reviewNo: review.reviewNo,
        reviewName: review.reviewName,
        group: review.group,
        assignedReviewers: review.assignedReviewers.length
      },
      students: studentsWithAverages,
      totalStudents: review.group.students.length,
      studentsWithMarks: studentsWithAverages.length
    });
  } catch (error) {
    console.error('Error fetching review marks summary:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
