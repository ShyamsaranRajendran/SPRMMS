/**
 * Test Data Helpers
 * Provides sample data for testing
 */

const User = require('../../models/User');
const StudentGroup = require('../../models/StudentGroup');
const Review = require('../../models/Review');

/**
 * Create test users (admin, reviewer, supervisor, students)
 */
async function createTestUsers() {
  const admin = await User.create({
    name: 'Test Admin',
    email: 'admin@test.com',
    password: 'test123',
    role: 'admin'
  });

  const reviewer1 = await User.create({
    name: 'Reviewer One',
    email: 'reviewer1@test.com',
    password: 'test123',
    role: 'reviewer'
  });

  const reviewer2 = await User.create({
    name: 'Reviewer Two',
    email: 'reviewer2@test.com',
    password: 'test123',
    role: 'reviewer'
  });

  const supervisor = await User.create({
    name: 'Test Supervisor',
    email: 'supervisor@test.com',
    password: 'test123',
    role: 'supervisor'
  });

  return { admin, reviewer1, reviewer2, supervisor };
}

/**
 * Create a test student group
 */
async function createTestGroup(supervisor, reviewers = []) {
  const group = await StudentGroup.create({
    groupId: 'TEST-001',
    title: 'AI-Based Student Performance Prediction System',
    supervisor: supervisor._id,
    reviewers: reviewers.map(r => r._id),
    students: [
      {
        name: 'John Doe',
        regNo: 'REG001',
        email: 'john@test.com'
      },
      {
        name: 'Jane Smith',
        regNo: 'REG002',
        email: 'jane@test.com'
      },
      {
        name: 'Bob Johnson',
        regNo: 'REG003',
        email: 'bob@test.com'
      }
    ],
    panelNumber: 1
  });

  return group;
}

/**
 * Create a test review
 */
async function createTestReview(group, assignedReviewers, options = {}) {
  const defaultOptions = {
    reviewName: 'Review I',
    reviewNo: 1,
    scheduledDate: new Date(),
    status: 'in-progress',
    editWindowHours: 3,
    markingCriteria: [
      { name: 'System Study and Scope', maxMarks: 20, fieldKey: 'systemStudy' },
      { name: 'Dataset Selection & Usage', maxMarks: 20, fieldKey: 'datasetSelection' },
      { name: 'Module Implementation', maxMarks: 30, fieldKey: 'moduleImplementation' },
      { name: 'Presentation Skills', maxMarks: 20, fieldKey: 'presentationSkills' },
      { name: 'Q&A Session', maxMarks: 10, fieldKey: 'qaSession' }
    ]
  };

  const review = await Review.create({
    ...defaultOptions,
    ...options,
    group: group._id,
    assignedReviewers: assignedReviewers.map(r => r._id)
  });

  return review;
}

/**
 * Generate valid marks for testing
 */
function generateValidMarks() {
  return {
    systemStudy: 18,
    datasetSelection: 17,
    moduleImplementation: 25,
    presentationSkills: 16,
    qaSession: 8
  };
}

/**
 * Generate invalid marks (exceeds maximum)
 */
function generateInvalidMarks() {
  return {
    systemStudy: 25, // Max is 20
    datasetSelection: 17,
    moduleImplementation: 25,
    presentationSkills: 16,
    qaSession: 8
  };
}

/**
 * Generate JWT token for a user
 */
function generateToken(user) {
  const jwt = require('jsonwebtoken');
  return jwt.sign(
    { id: user._id },
    process.env.JWT_SECRET || 'test_jwt_secret',
    { expiresIn: '1h' }
  );
}

module.exports = {
  createTestUsers,
  createTestGroup,
  createTestReview,
  generateValidMarks,
  generateInvalidMarks,
  generateToken
};
