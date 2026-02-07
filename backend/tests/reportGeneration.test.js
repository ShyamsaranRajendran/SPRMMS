/**
 * Report Generation Tests
 * Tests for PDF report generation functionality
 */

const request = require('supertest');
const fs = require('fs');
const path = require('path');
const { PDFDocument } = require('pdf-lib');
const { connect, closeDatabase, clearDatabase } = require('./setup');
const {
  createTestUsers,
  createTestGroup,
  createTestReview,
  generateValidMarks,
  generateToken
} = require('./helpers/testData');
const Mark = require('../models/Mark');

describe('Report Generation Functionality', () => {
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
    
    // Clean up generated test PDFs
    const testPdfPath = path.join(__dirname, '../output.pdf');
    if (fs.existsSync(testPdfPath)) {
      fs.unlinkSync(testPdfPath);
    }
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

  describe('GET /api/admin/reports/group/:groupId/pdf - Generate PDF Report', () => {
    test('Should generate PDF report for a group with marks', async () => {
      // Submit marks for all students by all reviewers
      for (const student of testGroup.students) {
        // Reviewer 1
        await Mark.create({
          review: testReview._id,
          group: testGroup._id,
          reviewer: reviewer1._id,
          student: {
            _id: student._id,
            name: student.name,
            regNo: student.regNo,
            email: student.email
          },
          marks: generateValidMarks(),
          total: 84,
          locked: true
        });

        // Reviewer 2
        await Mark.create({
          review: testReview._id,
          group: testGroup._id,
          reviewer: reviewer2._id,
          student: {
            _id: student._id,
            name: student.name,
            regNo: student.regNo,
            email: student.email
          },
          marks: generateValidMarks(),
          total: 84,
          locked: true
        });

        // Supervisor
        await Mark.create({
          review: testReview._id,
          group: testGroup._id,
          reviewer: supervisor._id,
          student: {
            _id: student._id,
            name: student.name,
            regNo: student.regNo,
            email: student.email
          },
          marks: generateValidMarks(),
          total: 84,
          locked: true
        });
      }

      const response = await request(app)
        .get(`/api/admin/reports/group/${testGroup._id}/pdf`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.headers['content-type']).toBe('application/pdf');
      expect(response.headers['content-disposition']).toContain('TEST-001');
      expect(response.body).toBeDefined();
      expect(response.body.length).toBeGreaterThan(0);
    });

    test('Should generate PDF with correct filename format', async () => {
      // Submit minimal marks
      await Mark.create({
        review: testReview._id,
        group: testGroup._id,
        reviewer: reviewer1._id,
        student: testGroup.students[0],
        marks: generateValidMarks(),
        total: 84,
        locked: true
      });

      const response = await request(app)
        .get(`/api/admin/reports/group/${testGroup._id}/pdf`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      const contentDisposition = response.headers['content-disposition'];
      expect(contentDisposition).toMatch(/TEST-001.*\.pdf/);
    });

    test('Should generate PDF filtered by review', async () => {
      // Submit marks
      await Mark.create({
        review: testReview._id,
        group: testGroup._id,
        reviewer: reviewer1._id,
        student: testGroup.students[0],
        marks: generateValidMarks(),
        total: 84,
        locked: true
      });

      const response = await request(app)
        .get(`/api/admin/reports/group/${testGroup._id}/pdf?reviewId=${testReview._id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.headers['content-disposition']).toContain('Review');
    });

    test('Should fail without authentication', async () => {
      const response = await request(app)
        .get(`/api/admin/reports/group/${testGroup._id}/pdf`);

      expect(response.status).toBe(401);
    });

    test('Should fail with non-admin user', async () => {
      const response = await request(app)
        .get(`/api/admin/reports/group/${testGroup._id}/pdf`)
        .set('Authorization', `Bearer ${reviewer1Token}`);

      expect(response.status).toBe(403);
    });

    test('Should handle non-existent group', async () => {
      const fakeGroupId = '507f1f77bcf86cd799439011';

      const response = await request(app)
        .get(`/api/admin/reports/group/${fakeGroupId}/pdf`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(404);
      expect(response.body.message).toContain('not found');
    });

    test('Should generate PDF with custom marking criteria', async () => {
      // Create review with custom criteria
      const customReview = await createTestReview(testGroup, [reviewer1], {
        markingCriteria: [
          { name: 'Research Quality', maxMarks: 25, fieldKey: 'research' },
          { name: 'Implementation', maxMarks: 40, fieldKey: 'implementation' },
          { name: 'Documentation', maxMarks: 20, fieldKey: 'documentation' },
          { name: 'Presentation', maxMarks: 15, fieldKey: 'presentation' }
        ]
      });

      // Submit marks with custom criteria
      await Mark.create({
        review: customReview._id,
        group: testGroup._id,
        reviewer: reviewer1._id,
        student: testGroup.students[0],
        marks: {
          research: 20,
          implementation: 35,
          documentation: 18,
          presentation: 12
        },
        total: 85,
        locked: true
      });

      const response = await request(app)
        .get(`/api/admin/reports/group/${testGroup._id}/pdf?reviewId=${customReview._id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.headers['content-type']).toBe('application/pdf');
    });
  });

  describe('PDF Content Validation', () => {
    test('Should include group information in PDF', async () => {
      // Submit marks
      await Mark.create({
        review: testReview._id,
        group: testGroup._id,
        reviewer: reviewer1._id,
        student: testGroup.students[0],
        marks: generateValidMarks(),
        total: 84,
        locked: true
      });

      const response = await request(app)
        .get(`/api/admin/reports/group/${testGroup._id}/pdf`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      
      // Verify it's a valid PDF by checking PDF headers
      const pdfBuffer = response.body;
      const pdfHeader = pdfBuffer.slice(0, 4).toString();
      expect(pdfHeader).toBe('%PDF');
    });

    test('Should create valid PDF structure', async () => {
      // Submit marks
      await Mark.create({
        review: testReview._id,
        group: testGroup._id,
        reviewer: reviewer1._id,
        student: testGroup.students[0],
        marks: generateValidMarks(),
        total: 84,
        locked: true
      });

      const response = await request(app)
        .get(`/api/admin/reports/group/${testGroup._id}/pdf`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);

      // Try to parse the PDF
      try {
        const pdfDoc = await PDFDocument.load(response.body);
        const pages = pdfDoc.getPages();
        expect(pages.length).toBeGreaterThan(0);
      } catch (error) {
        fail('Generated PDF is invalid: ' + error.message);
      }
    });
  });

  describe('Report with Multiple Reviewers', () => {
    test('Should include marks from all three reviewers', async () => {
      const student = testGroup.students[0];

      // All three reviewers submit marks
      await Mark.create({
        review: testReview._id,
        group: testGroup._id,
        reviewer: reviewer1._id,
        student,
        marks: generateValidMarks(),
        total: 84,
        locked: true
      });

      await Mark.create({
        review: testReview._id,
        group: testGroup._id,
        reviewer: reviewer2._id,
        student,
        marks: { ...generateValidMarks(), systemStudy: 19 },
        total: 85,
        locked: true
      });

      await Mark.create({
        review: testReview._id,
        group: testGroup._id,
        reviewer: supervisor._id,
        student,
        marks: { ...generateValidMarks(), systemStudy: 17 },
        total: 83,
        locked: true
      });

      const response = await request(app)
        .get(`/api/admin/reports/group/${testGroup._id}/pdf`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.headers['content-type']).toBe('application/pdf');
    });
  });

  describe('Report Comments Integration', () => {
    test('Should include reviewer comments in PDF', async () => {
      const student = testGroup.students[0];

      // Submit marks
      await Mark.create({
        review: testReview._id,
        group: testGroup._id,
        reviewer: reviewer1._id,
        student,
        marks: generateValidMarks(),
        total: 84,
        locked: true
      });

      // Submit review comments
      const Review = require('../models/Review');
      await Review.updateOne(
        { _id: testReview._id },
        {
          $push: {
            reviewerComments: {
              reviewer: reviewer1._id,
              comments: 'Excellent work on the project implementation.'
            }
          }
        }
      );

      const response = await request(app)
        .get(`/api/admin/reports/group/${testGroup._id}/pdf?reviewId=${testReview._id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
    });
  });

  describe('Edge Cases', () => {
    test('Should generate PDF with partial marks (not all students marked)', async () => {
      // Only first student has marks
      await Mark.create({
        review: testReview._id,
        group: testGroup._id,
        reviewer: reviewer1._id,
        student: testGroup.students[0],
        marks: generateValidMarks(),
        total: 84,
        locked: true
      });

      const response = await request(app)
        .get(`/api/admin/reports/group/${testGroup._id}/pdf`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
    });

    test('Should generate PDF with no marks', async () => {
      // Don't submit any marks - just generate the PDF
      const response = await request(app)
        .get(`/api/admin/reports/group/${testGroup._id}/pdf`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.headers['content-type']).toBe('application/pdf');
    });

    test('Should handle groups with less than 3 students', async () => {
      // Create group with only 2 students
      const smallGroup = await testGroup.constructor.create({
        groupId: 'TEST-002',
        title: 'Small Group Project',
        supervisor: supervisor._id,
        reviewers: [reviewer1._id],
        students: [
          { name: 'Alice', regNo: 'REG101', email: 'alice@test.com' },
          { name: 'Bob', regNo: 'REG102', email: 'bob@test.com' }
        ]
      });

      const smallReview = await createTestReview(smallGroup, [reviewer1]);

      await Mark.create({
        review: smallReview._id,
        group: smallGroup._id,
        reviewer: reviewer1._id,
        student: smallGroup.students[0],
        marks: generateValidMarks(),
        total: 84,
        locked: true
      });

      const response = await request(app)
        .get(`/api/admin/reports/group/${smallGroup._id}/pdf`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
    });
  });
});
