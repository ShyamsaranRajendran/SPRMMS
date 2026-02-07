/**
 * Integration Tests
 * End-to-end tests for the complete mark entry and report generation workflow
 */

const request = require('supertest');
const { connect, closeDatabase, clearDatabase } = require('./setup');
const {
  createTestUsers,
  createTestGroup,
  createTestReview,
  generateValidMarks,
  generateToken
} = require('./helpers/testData');

describe('Integration: Complete Mark Entry to Report Generation Workflow', () => {
  let app;
  let admin, reviewer1, reviewer2, supervisor;
  let adminToken, reviewer1Token, reviewer2Token, supervisorToken;
  let testGroup, testReview;

  beforeAll(async () => {
    await connect();
    // Import app after database connection is established
    app = require('../server');
  });

  afterAll(async () => {
    await closeDatabase();
  });

  beforeEach(async () => {
    await clearDatabase();

    const users = await createTestUsers();
    admin = users.admin;
    reviewer1 = users.reviewer1;
    reviewer2 = users.reviewer2;
    supervisor = users.supervisor;

    adminToken = generateToken(admin);
    reviewer1Token = generateToken(reviewer1);
    reviewer2Token = generateToken(reviewer2);
    supervisorToken = generateToken(supervisor);

    testGroup = await createTestGroup(supervisor, [reviewer1, reviewer2]);
    testReview = await createTestReview(testGroup, [reviewer1, reviewer2, supervisor]);
  });

  test('Complete workflow: Create review → Submit marks → Generate report', async () => {
    // Step 1: Verify review exists
    const reviewResponse = await request(app)
      .get(`/api/reviewer/my-reviews`)
      .set('Authorization', `Bearer ${reviewer1Token}`);

    expect(reviewResponse.status).toBe(200);
    expect(reviewResponse.body.length).toBeGreaterThan(0);

    // Step 2: All reviewers submit marks for all students
    for (const student of testGroup.students) {
      // Reviewer 1
      const r1Response = await request(app)
        .post(`/api/reviewer/reviews/${testReview._id}/marks`)
        .set('Authorization', `Bearer ${reviewer1Token}`)
        .send({
          student: {
            _id: student._id,
            name: student.name,
            regNo: student.regNo,
            email: student.email
          },
          marks: generateValidMarks()
        });
      expect(r1Response.status).toBe(201);

      // Reviewer 2
      const r2Response = await request(app)
        .post(`/api/reviewer/reviews/${testReview._id}/marks`)
        .set('Authorization', `Bearer ${reviewer2Token}`)
        .send({
          student: {
            _id: student._id,
            name: student.name,
            regNo: student.regNo,
            email: student.email
          },
          marks: { ...generateValidMarks(), systemStudy: 19 }
        });
      expect(r2Response.status).toBe(201);

      // Supervisor
      const supResponse = await request(app)
        .post(`/api/reviewer/reviews/${testReview._id}/marks`)
        .set('Authorization', `Bearer ${supervisorToken}`)
        .send({
          student: {
            _id: student._id,
            name: student.name,
            regNo: student.regNo,
            email: student.email
          },
          marks: { ...generateValidMarks(), systemStudy: 20 }
        });
      expect(supResponse.status).toBe(201);
    }

    // Step 3: Reviewers add comments
    await request(app)
      .post(`/api/reviewer/reviews/${testReview._id}/comments`)
      .set('Authorization', `Bearer ${reviewer1Token}`)
      .send({ comments: 'Good presentation skills demonstrated.' });

    await request(app)
      .post(`/api/reviewer/reviews/${testReview._id}/comments`)
      .set('Authorization', `Bearer ${reviewer2Token}`)
      .send({ comments: 'Excellent implementation quality.' });

    // Step 4: Verify all marks are submitted
    const marksResponse = await request(app)
      .get(`/api/reviewer/reviews/${testReview._id}/marks`)
      .set('Authorization', `Bearer ${reviewer1Token}`);

    expect(marksResponse.status).toBe(200);
    expect(marksResponse.body.length).toBe(9); // 3 students × 3 reviewers

    // Step 5: Admin generates PDF report
    const pdfResponse = await request(app)
      .get(`/api/admin/reports/group/${testGroup._id}/pdf`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(pdfResponse.status).toBe(200);
    expect(pdfResponse.headers['content-type']).toBe('application/pdf');
    expect(pdfResponse.body.length).toBeGreaterThan(0);

    // Verify PDF is valid
    const pdfHeader = pdfResponse.body.slice(0, 4).toString();
    expect(pdfHeader).toBe('%PDF');
  });

  test('Workflow with partial completion: Some students unmarked', async () => {
    // Only first student gets marks
    const student = testGroup.students[0];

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
        marks: generateValidMarks()
      });

    // Should still generate report
    const pdfResponse = await request(app)
      .get(`/api/admin/reports/group/${testGroup._id}/pdf`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(pdfResponse.status).toBe(200);
  });

  test('Workflow: Multiple reviews for same group', async () => {
    // Create second review
    const review2 = await createTestReview(testGroup, [reviewer1, reviewer2], {
      reviewName: 'Review II',
      reviewNo: 2
    });

    // Submit marks for both reviews
    const student = testGroup.students[0];

    // Review 1 marks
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
        marks: generateValidMarks()
      });

    // Review 2 marks
    await request(app)
      .post(`/api/reviewer/reviews/${review2._id}/marks`)
      .set('Authorization', `Bearer ${reviewer1Token}`)
      .send({
        student: {
          _id: student._id,
          name: student.name,
          regNo: student.regNo,
          email: student.email
        },
        marks: { ...generateValidMarks(), systemStudy: 15 }
      });

    // Generate report for first review
    const pdf1Response = await request(app)
      .get(`/api/admin/reports/group/${testGroup._id}/pdf?reviewId=${testReview._id}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(pdf1Response.status).toBe(200);
    expect(pdf1Response.headers['content-disposition']).toContain('Review');

    // Generate report for second review
    const pdf2Response = await request(app)
      .get(`/api/admin/reports/group/${testGroup._id}/pdf?reviewId=${review2._id}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(pdf2Response.status).toBe(200);
  });

  test('Concurrent mark submission by different reviewers', async () => {
    const student = testGroup.students[0];

    // Simulate concurrent submissions
    const promises = [
      request(app)
        .post(`/api/reviewer/reviews/${testReview._id}/marks`)
        .set('Authorization', `Bearer ${reviewer1Token}`)
        .send({
          student: {
            _id: student._id,
            name: student.name,
            regNo: student.regNo,
            email: student.email
          },
          marks: generateValidMarks()
        }),
      request(app)
        .post(`/api/reviewer/reviews/${testReview._id}/marks`)
        .set('Authorization', `Bearer ${reviewer2Token}`)
        .send({
          student: {
            _id: student._id,
            name: student.name,
            regNo: student.regNo,
            email: student.email
          },
          marks: generateValidMarks()
        }),
      request(app)
        .post(`/api/reviewer/reviews/${testReview._id}/marks`)
        .set('Authorization', `Bearer ${supervisorToken}`)
        .send({
          student: {
            _id: student._id,
            name: student.name,
            regNo: student.regNo,
            email: student.email
          },
          marks: generateValidMarks()
        })
    ];

    const responses = await Promise.all(promises);

    // All should succeed
    responses.forEach(response => {
      expect(response.status).toBe(201);
    });

    // Verify 3 separate mark records created
    const marksResponse = await request(app)
      .get(`/api/reviewer/reviews/${testReview._id}/marks`)
      .set('Authorization', `Bearer ${reviewer1Token}`);

    expect(marksResponse.body.length).toBe(3);
  });
});
