/**
 * Mark Entry Tests
 * Tests for submitting, validating, and managing student marks
 */

const request = require('supertest');
const { connect, closeDatabase, clearDatabase } = require('./setup');
const {
  createTestUsers,
  createTestGroup,
  createTestReview,
  generateValidMarks,
  generateInvalidMarks,
  generateToken
} = require('./helpers/testData');
const Mark = require('../models/Mark');
const Review = require('../models/Review');

describe('Mark Entry Functionality', () => {
  let app;
  let admin, reviewer1, reviewer2, supervisor;
  let adminToken, reviewer1Token, reviewer2Token, supervisorToken;
  let testGroup, testReview;

  // Setup: Connect to test database
  beforeAll(async () => {
    await connect();
    // Import app after database connection is established
    app = require('../server');
  });

  // Teardown: Close database connection
  afterAll(async () => {
    await closeDatabase();
  });

  // Clear database before each test
  beforeEach(async () => {
    await clearDatabase();

    // Create test users
    const users = await createTestUsers();
    admin = users.admin;
    reviewer1 = users.reviewer1;
    reviewer2 = users.reviewer2;
    supervisor = users.supervisor;

    // Generate tokens
    adminToken = generateToken(admin);
    reviewer1Token = generateToken(reviewer1);
    reviewer2Token = generateToken(reviewer2);
    supervisorToken = generateToken(supervisor);

    // Create test group and review
    testGroup = await createTestGroup(supervisor, [reviewer1, reviewer2]);
    testReview = await createTestReview(testGroup, [reviewer1, reviewer2, supervisor]);
  });

  describe('POST /api/reviewer/reviews/:reviewId/marks - Submit Marks', () => {
    test('Should successfully submit marks for a student', async () => {
      const student = testGroup.students[0];
      const marks = generateValidMarks();

      const response = await request(app)
        .post(`/api/reviewer/reviews/${testReview._id}/marks`)
        .set('Authorization', `Bearer ${reviewer1Token}`)
        .send({
          student: {
            _id: student._id,
            name: student.name,
            regNo: student.regNo,
            email: student.email
          },
          marks
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('_id');
      expect(response.body.total).toBe(84); // Sum of marks
      expect(response.body.locked).toBe(true);
      expect(response.body.marks).toMatchObject(marks);
    });

    test('Should calculate correct total marks', async () => {
      const student = testGroup.students[0];
      const marks = {
        systemStudy: 20,
        datasetSelection: 20,
        moduleImplementation: 30,
        presentationSkills: 20,
        qaSession: 10
      };

      const response = await request(app)
        .post(`/api/reviewer/reviews/${testReview._id}/marks`)
        .set('Authorization', `Bearer ${reviewer1Token}`)
        .send({
          student: {
            _id: student._id,
            name: student.name,
            regNo: student.regNo,
            email: student.email
          },
          marks
        });

      expect(response.status).toBe(201);
      expect(response.body.total).toBe(100);
    });

    test('Should fail without authentication', async () => {
      const student = testGroup.students[0];
      const marks = generateValidMarks();

      const response = await request(app)
        .post(`/api/reviewer/reviews/${testReview._id}/marks`)
        .send({
          student: {
            _id: student._id,
            name: student.name,
            regNo: student.regNo,
            email: student.email
          },
          marks
        });

      expect(response.status).toBe(401);
    });

    test('Should fail if reviewer not assigned to review', async () => {
      // Create another reviewer not assigned to this review
      const User = require('../models/User');
      const unassignedReviewer = await User.create({
        name: 'Unassigned Reviewer',
        email: 'unassigned@test.com',
        password: 'test123',
        role: 'reviewer'
      });
      const unassignedToken = generateToken(unassignedReviewer);

      const student = testGroup.students[0];
      const marks = generateValidMarks();

      const response = await request(app)
        .post(`/api/reviewer/reviews/${testReview._id}/marks`)
        .set('Authorization', `Bearer ${unassignedToken}`)
        .send({
          student: {
            _id: student._id,
            name: student.name,
            regNo: student.regNo,
            email: student.email
          },
          marks
        });

      expect(response.status).toBe(403);
      expect(response.body.message).toContain('not assigned');
    });

    test('Should fail if student not in group', async () => {
      const marks = generateValidMarks();

      const response = await request(app)
        .post(`/api/reviewer/reviews/${testReview._id}/marks`)
        .set('Authorization', `Bearer ${reviewer1Token}`)
        .send({
          student: {
            _id: 'fake_id',
            name: 'Fake Student',
            regNo: 'FAKE999',
            email: 'fake@test.com'
          },
          marks
        });

      expect(response.status).toBe(400);
      expect(response.body.message).toContain('not found in this group');
    });

    test('Should update existing marks and lock them', async () => {
      const student = testGroup.students[0];
      const initialMarks = generateValidMarks();

      // Submit initial marks
      await request(app)
        .post(`/api/reviewer/reviews/${testReview._id}/marks`)
        .set('Authorization', `Bearer ${reviewer1Token}`)
        .send({
          student: {
            _id: student._id,
            name: student.name,
            regNo: student.regNo,
            email: student.email
          },
          marks: initialMarks
        });

      // Try to update marks (should work before completion)
      const updatedMarks = {
        ...initialMarks,
        systemStudy: 19
      };

      // First, unlock the marks for testing (simulate edit window)
      await Mark.updateOne(
        { review: testReview._id, 'student.regNo': student.regNo },
        { locked: false }
      );

      const response = await request(app)
        .post(`/api/reviewer/reviews/${testReview._id}/marks`)
        .set('Authorization', `Bearer ${reviewer1Token}`)
        .send({
          student: {
            _id: student._id,
            name: student.name,
            regNo: student.regNo,
            email: student.email
          },
          marks: updatedMarks
        });

      expect(response.status).toBe(201);
      expect(response.body.marks.systemStudy).toBe(19);
      expect(response.body.locked).toBe(true);
    });

    test('Should prevent modification of locked marks', async () => {
      const student = testGroup.students[0];
      const marks = generateValidMarks();

      // Submit and lock marks
      await request(app)
        .post(`/api/reviewer/reviews/${testReview._id}/marks`)
        .set('Authorization', `Bearer ${reviewer1Token}`)
        .send({
          student: {
            _id: student._id,
            name: student.name,
            regNo: student.regNo,
            email: student.email
          },
          marks
        });

      // Try to submit again (marks are now locked)
      const response = await request(app)
        .post(`/api/reviewer/reviews/${testReview._id}/marks`)
        .set('Authorization', `Bearer ${reviewer1Token}`)
        .send({
          student: {
            _id: student._id,
            name: student.name,
            regNo: student.regNo,
            email: student.email
          },
          marks: { ...marks, systemStudy: 15 }
        });

      expect(response.status).toBe(403);
      expect(response.body.message).toContain('locked');
    });

    test('Should enforce edit window after review completion', async () => {
      const student = testGroup.students[0];
      const marks = generateValidMarks();

      // Complete the review and set completion time to past
      const pastTime = new Date();
      pastTime.setHours(pastTime.getHours() - 5); // 5 hours ago (exceeds 3-hour window)

      await Review.updateOne(
        { _id: testReview._id },
        {
          status: 'completed',
          completedAt: pastTime
        }
      );

      const response = await request(app)
        .post(`/api/reviewer/reviews/${testReview._id}/marks`)
        .set('Authorization', `Bearer ${reviewer1Token}`)
        .send({
          student: {
            _id: student._id,
            name: student.name,
            regNo: student.regNo,
            email: student.email
          },
          marks
        });

      expect(response.status).toBe(403);
      expect(response.body.message).toContain('Edit window expired');
      expect(response.body).toHaveProperty('editWindowHours', 3);
    });
  });

  describe('GET /api/reviewer/reviews/:reviewId/marks - Get Marks', () => {
    test('Should retrieve all marks for a review', async () => {
      // Submit marks for multiple students
      const student1 = testGroup.students[0];
      const student2 = testGroup.students[1];

      await request(app)
        .post(`/api/reviewer/reviews/${testReview._id}/marks`)
        .set('Authorization', `Bearer ${reviewer1Token}`)
        .send({
          student: {
            _id: student1._id,
            name: student1.name,
            regNo: student1.regNo,
            email: student1.email
          },
          marks: generateValidMarks()
        });

      await request(app)
        .post(`/api/reviewer/reviews/${testReview._id}/marks`)
        .set('Authorization', `Bearer ${reviewer1Token}`)
        .send({
          student: {
            _id: student2._id,
            name: student2.name,
            regNo: student2.regNo,
            email: student2.email
          },
          marks: generateValidMarks()
        });

      const response = await request(app)
        .get(`/api/reviewer/reviews/${testReview._id}/marks`)
        .set('Authorization', `Bearer ${reviewer1Token}`);

      expect(response.status).toBe(200);
      expect(response.body).toBeInstanceOf(Array);
      expect(response.body.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('GET /api/reviewer/reviews/:reviewId/my-marks - Get Reviewer\'s Own Marks', () => {
    test('Should retrieve only marks submitted by the logged-in reviewer', async () => {
      const student1 = testGroup.students[0];

      // Reviewer1 submits marks
      await request(app)
        .post(`/api/reviewer/reviews/${testReview._id}/marks`)
        .set('Authorization', `Bearer ${reviewer1Token}`)
        .send({
          student: {
            _id: student1._id,
            name: student1.name,
            regNo: student1.regNo,
            email: student1.email
          },
          marks: generateValidMarks()
        });

      // Reviewer2 submits marks
      await request(app)
        .post(`/api/reviewer/reviews/${testReview._id}/marks`)
        .set('Authorization', `Bearer ${reviewer2Token}`)
        .send({
          student: {
            _id: student1._id,
            name: student1.name,
            regNo: student1.regNo,
            email: student1.email
          },
          marks: generateValidMarks()
        });

      // Get reviewer1's marks
      const response = await request(app)
        .get(`/api/reviewer/reviews/${testReview._id}/my-marks`)
        .set('Authorization', `Bearer ${reviewer1Token}`);

      expect(response.status).toBe(200);
      expect(response.body).toBeInstanceOf(Array);
      expect(response.body.length).toBeGreaterThan(0);
      // Verify marks belong to reviewer1 (reviewer field may not be populated)
      expect(response.body.every(mark => mark.reviewer.toString() === reviewer1._id.toString())).toBe(true);
    });
  });

  describe('Review Comments', () => {
    test('Should submit review-level comments', async () => {
      const comments = 'Excellent presentation and good understanding of the project scope.';

      const response = await request(app)
        .post(`/api/reviewer/reviews/${testReview._id}/comments`)
        .set('Authorization', `Bearer ${reviewer1Token}`)
        .send({ comments });

      expect(response.status).toBe(200);
      expect(response.body.message).toContain('submitted successfully');
    });

    test('Should retrieve own review comments', async () => {
      const comments = 'Excellent presentation and good understanding of the project scope.';

      // Submit comments
      await request(app)
        .post(`/api/reviewer/reviews/${testReview._id}/comments`)
        .set('Authorization', `Bearer ${reviewer1Token}`)
        .send({ comments });

      // Retrieve comments
      const response = await request(app)
        .get(`/api/reviewer/reviews/${testReview._id}/comments`)
        .set('Authorization', `Bearer ${reviewer1Token}`);

      expect(response.status).toBe(200);
      expect(response.body.myComments).toBeDefined();
      expect(response.body.myComments.comments).toBe(comments);
    });
  });

  describe('Mark Validation', () => {
    test('Should accept marks at boundary values (0)', async () => {
      const student = testGroup.students[0];
      const marks = {
        systemStudy: 0,
        datasetSelection: 20,
        moduleImplementation: 30,
        presentationSkills: 20,
        qaSession: 10
      };

      const response = await request(app)
        .post(`/api/reviewer/reviews/${testReview._id}/marks`)
        .set('Authorization', `Bearer ${reviewer1Token}`)
        .send({
          student: {
            _id: student._id,
            name: student.name,
            regNo: student.regNo,
            email: student.email
          },
          marks
        });

      expect(response.status).toBe(201);
      expect(response.body.marks.systemStudy).toBe(0);
    });

    test('Should accept marks at boundary values (max)', async () => {
      const student = testGroup.students[0];
      const marks = {
        systemStudy: 20,
        datasetSelection: 20,
        moduleImplementation: 30,
        presentationSkills: 20,
        qaSession: 10
      };

      const response = await request(app)
        .post(`/api/reviewer/reviews/${testReview._id}/marks`)
        .set('Authorization', `Bearer ${reviewer1Token}`)
        .send({
          student: {
            _id: student._id,
            name: student.name,
            regNo: student.regNo,
            email: student.email
          },
          marks
        });

      expect(response.status).toBe(201);
      expect(response.body.total).toBe(100);
    });
  });
});
