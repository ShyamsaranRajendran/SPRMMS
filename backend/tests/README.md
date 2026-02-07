# Test Suite for SPRMMS Backend

## Overview

Comprehensive test suite for the Smart Project Review & Mark Management System backend, covering mark entry functionality and report generation.

## Test Files

### 1. **markEntry.test.js**

Tests for mark submission and management:

- ✅ Submit marks for students
- ✅ Mark validation (0 to max)
- ✅ Edit window enforcement
- ✅ Locked marks prevention
- ✅ Authorization checks
- ✅ Review-level comments
- ✅ Multiple reviewers

### 2. **reportGeneration.test.js**

Tests for PDF report generation:

- ✅ Generate PDF with marks
- ✅ Custom marking criteria
- ✅ Multiple reviewers support
- ✅ Comment aggregation
- ✅ PDF structure validation
- ✅ Edge cases (partial marks, no marks)

### 3. **integration.test.js**

End-to-end workflow tests:

- ✅ Complete workflow: Create → Submit → Generate
- ✅ Partial completion scenarios
- ✅ Multiple reviews per group
- ✅ Concurrent mark submission

## Setup

### Install Dependencies

```powershell
cd backend
npm install --save-dev jest supertest mongodb-memory-server
```

### Environment Variables

Create a `.env.test` file (optional - defaults will be used):

```
NODE_ENV=test
JWT_SECRET=test_jwt_secret
MONGODB_URI=memory
```

## Running Tests

### Run All Tests

```powershell
npm test
```

### Run Specific Test File

```powershell
npm test -- markEntry.test.js
npm test -- reportGeneration.test.js
npm test -- integration.test.js
```

### Run with Coverage

```powershell
npm test -- --coverage
```

### Run in Watch Mode

```powershell
npm test -- --watch
```

### Run Verbose

```powershell
npm test -- --verbose
```

## Test Structure

```
backend/
├── tests/
│   ├── setup.js                 # Database setup/teardown
│   ├── helpers/
│   │   └── testData.js          # Test data generators
│   ├── markEntry.test.js        # Mark entry tests
│   ├── reportGeneration.test.js # Report generation tests
│   └── integration.test.js      # E2E integration tests
├── jest.config.js               # Jest configuration
└── package.json                 # Test scripts
```

## Test Coverage

The test suite covers:

- **Mark Entry**: 15+ test cases
- **Report Generation**: 12+ test cases
- **Integration**: 4+ end-to-end scenarios
- **Total**: 30+ comprehensive test cases

### Coverage Areas

- ✅ Authentication & Authorization
- ✅ Input Validation
- ✅ Business Logic
- ✅ Database Operations
- ✅ PDF Generation
- ✅ Error Handling
- ✅ Edge Cases

## Key Features Tested

### Mark Entry

1. **Submission**:
   - Valid mark submission
   - Total calculation
   - Lock mechanism
   - Update existing marks

2. **Validation**:
   - Boundary values (0 and max)
   - Student verification
   - Reviewer authorization
   - Review assignment

3. **Edit Window**:
   - Time-based restrictions
   - Completion status checks
   - Hours elapsed tracking

4. **Comments**:
   - Review-level comments
   - Comment retrieval
   - Optional comments

### Report Generation

1. **PDF Creation**:
   - Valid PDF structure
   - File headers
   - Page count
   - Content disposition

2. **Data Integration**:
   - Group information
   - Student marks
   - Reviewer names
   - Comments aggregation

3. **Custom Criteria**:
   - Dynamic marking criteria
   - Max marks validation
   - Field key mapping

4. **Multiple Reviewers**:
   - 3 reviewer support
   - Mark aggregation
   - Role differentiation

## Debugging Tests

### View Test Output

```powershell
npm test -- --verbose --no-coverage
```

### Debug Specific Test

```powershell
npm test -- --testNamePattern="Should successfully submit marks"
```

### Check Database State

The tests use an in-memory MongoDB instance that is automatically cleaned between tests. To debug database state, add console.log statements in test files.

## Common Issues

### Issue: Tests timeout

**Solution**: Increase timeout in jest.config.js or specific tests:

```javascript
test("my test", async () => {
  // test code
}, 30000); // 30 second timeout
```

### Issue: MongoDB connection fails

**Solution**: Ensure mongodb-memory-server is installed:

```powershell
npm install --save-dev mongodb-memory-server
```

### Issue: PDF generation fails

**Solution**: Verify pdf-lib is installed and background image exists:

```powershell
npm install pdf-lib
```

### Issue: Module not found errors

**Solution**: Check that server.js exports the app:

```javascript
// At the end of server.js
module.exports = app;
```

## Test Data

### Sample Test Users

- **Admin**: admin@test.com / test123
- **Reviewer 1**: reviewer1@test.com / test123
- **Reviewer 2**: reviewer2@test.com / test123
- **Supervisor**: supervisor@test.com / test123

### Sample Test Group

- **Group ID**: TEST-001
- **Title**: AI-Based Student Performance Prediction System
- **Students**: 3 students (REG001, REG002, REG003)

### Sample Marks

Default valid marks total to 84/100:

- System Study: 18/20
- Dataset Selection: 17/20
- Module Implementation: 25/30
- Presentation Skills: 16/20
- Q&A Session: 8/10

## Continuous Integration

### GitHub Actions Example

```yaml
name: Run Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: windows-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: "18"
      - run: cd backend && npm install
      - run: cd backend && npm test -- --coverage
```

## Best Practices

1. **Isolation**: Each test is independent with fresh database
2. **Cleanup**: Database cleared after each test
3. **Assertions**: Multiple assertions per test for thorough validation
4. **Error Cases**: Both success and failure scenarios tested
5. **Real-World**: Tests simulate actual user workflows

## Contributing

When adding new features:

1. Write tests first (TDD)
2. Ensure all tests pass
3. Maintain >80% code coverage
4. Update this README with new test descriptions

## Support

For issues or questions:

1. Check test output for specific error messages
2. Review test files for examples
3. Verify environment setup
4. Check database connection

## License

Part of SPRMMS Backend - See main project README for license information
