# 🧪 SPRMMS Test Suite - Quick Start Guide

## 📋 Overview

Complete testing infrastructure for mark entry and report generation functionality.

## 🚀 Quick Setup (5 minutes)

### Step 1: Install Test Dependencies

```powershell
cd D:\Mobile\Review\backend
npm install --save-dev jest supertest mongodb-memory-server
```

### Step 2: Verify Installation

```powershell
npm test -- --version
```

### Step 3: Run Tests

```powershell
# Option 1: Use the test runner script
.\RUN_TESTS.ps1

# Option 2: Use npm commands directly
npm test                    # Run all tests
npm test:marks             # Mark entry only
npm test:reports           # Report generation only
npm test:integration       # Integration tests only
npm test:coverage          # With coverage report
```

## 📁 Test Files Created

```
backend/
├── tests/
│   ├── setup.js                    ✅ Database setup/teardown
│   ├── helpers/
│   │   └── testData.js             ✅ Test data generators
│   ├── markEntry.test.js           ✅ 15+ mark entry tests
│   ├── reportGeneration.test.js    ✅ 12+ report generation tests
│   ├── integration.test.js         ✅ 4+ integration tests
│   └── README.md                   ✅ Detailed documentation
├── jest.config.js                  ✅ Jest configuration
├── RUN_TESTS.ps1                   ✅ Interactive test runner
└── package.json                    ✅ Updated with test scripts
```

## 🎯 Test Coverage

### Mark Entry Tests (15+ cases)

✅ Submit marks successfully
✅ Calculate total marks correctly  
✅ Validate mark ranges (0 to max)
✅ Enforce authentication
✅ Check reviewer assignment
✅ Verify student in group
✅ Update existing marks
✅ Prevent locked mark modification
✅ Enforce edit window restrictions
✅ Submit review comments
✅ Retrieve own comments
✅ Boundary value testing
✅ Multiple student handling

### Report Generation Tests (12+ cases)

✅ Generate PDF with marks
✅ Correct filename format
✅ Filter by review
✅ Authentication checks
✅ Authorization (admin only)
✅ Handle non-existent group
✅ Custom marking criteria
✅ Include group information
✅ Valid PDF structure
✅ Multiple reviewers support
✅ Review comments integration
✅ Edge cases (partial/no marks)

### Integration Tests (4+ scenarios)

✅ Complete workflow end-to-end
✅ Partial completion handling
✅ Multiple reviews per group
✅ Concurrent mark submission

## 💡 Usage Examples

### Running Specific Tests

```powershell
# Test only mark submission
npm test -- --testNamePattern="Should successfully submit marks"

# Test only PDF generation
npm test -- --testNamePattern="Should generate PDF"

# Test with verbose output
npm test -- --verbose

# Watch mode for development
npm test:watch
```

### Viewing Coverage Report

```powershell
npm test:coverage
# Open: backend/coverage/lcov-report/index.html
```

## 🔍 What Each Test Does

### markEntry.test.js

- **Submit Marks**: Tests successful mark submission with validation
- **Authentication**: Ensures only authenticated users can submit
- **Authorization**: Verifies reviewer assignment to reviews
- **Validation**: Checks mark ranges and student verification
- **Locking**: Tests mark locking mechanism
- **Edit Window**: Validates time-based edit restrictions
- **Comments**: Tests review-level comment functionality

### reportGeneration.test.js

- **PDF Creation**: Generates valid PDF documents
- **Data Integration**: Includes all marks, students, reviewers
- **Filtering**: Supports review-specific reports
- **Access Control**: Admin-only access enforcement
- **Edge Cases**: Handles missing data gracefully
- **Structure**: Validates PDF format and content

### integration.test.js

- **Full Workflow**: Tests complete user journey
- **Real Scenarios**: Simulates actual usage patterns
- **Data Flow**: Verifies data consistency across operations
- **Concurrency**: Tests simultaneous operations

## 🛠️ Troubleshooting

### Issue: "Cannot find module 'jest'"

**Solution**:

```powershell
npm install --save-dev jest supertest mongodb-memory-server
```

### Issue: "MongoDB connection failed"

**Solution**: Tests use in-memory database - no MongoDB installation needed. If error persists:

```powershell
npm install --save-dev mongodb-memory-server@latest
```

### Issue: "Tests timing out"

**Solution**: Increase timeout in jest.config.js:

```javascript
testTimeout: 60000; // 60 seconds
```

### Issue: "PDF generation fails"

**Solution**: Ensure background image exists:

```powershell
# Check if file exists
Test-Path "D:\Mobile\Review\backend\report-background-table.jpg"
```

### Issue: "Module not found: server.js"

**Solution**: Verify server.js exports app:

```javascript
// At end of server.js
module.exports = app;
```

## 📊 Expected Output

### Successful Test Run

```
 PASS  tests/markEntry.test.js (12.5 s)
  Mark Entry Functionality
    POST /api/reviewer/reviews/:reviewId/marks - Submit Marks
      ✓ Should successfully submit marks for a student (234 ms)
      ✓ Should calculate correct total marks (189 ms)
      ✓ Should fail without authentication (156 ms)
      ...
    GET /api/reviewer/reviews/:reviewId/marks - Get Marks
      ✓ Should retrieve all marks for a review (198 ms)

 PASS  tests/reportGeneration.test.js (15.2 s)
  Report Generation Functionality
    GET /api/admin/reports/groups/:groupId/pdf - Generate PDF Report
      ✓ Should generate PDF report for a group with marks (345 ms)
      ✓ Should generate PDF with correct filename format (298 ms)
      ...

 PASS  tests/integration.test.js (18.7 s)
  Integration: Complete Mark Entry to Report Generation Workflow
    ✓ Complete workflow: Create review → Submit marks → Generate report (567 ms)
    ...

Test Suites: 3 passed, 3 total
Tests:       31 passed, 31 total
Snapshots:   0 total
Time:        46.4 s
```

## 🎓 Best Practices

1. **Run tests before committing**: `npm test`
2. **Check coverage regularly**: `npm test:coverage`
3. **Write tests for new features**: Follow existing patterns
4. **Keep tests isolated**: Each test should be independent
5. **Use meaningful test names**: Describe what is being tested

## 📈 Coverage Goals

- **Mark Entry**: >90% coverage
- **Report Generation**: >85% coverage
- **Routes**: >80% coverage
- **Overall**: >80% coverage

## 🔗 Related Files

- **Architecture**: See `backend/README.md`
- **API Docs**: Check route files for endpoint details
- **Models**: Review `backend/models/` for data schemas
- **Test Data**: See `tests/helpers/testData.js` for samples

## 📞 Support

If tests fail:

1. Read the error message carefully
2. Check the specific test file
3. Verify database connection
4. Ensure all dependencies installed
5. Review the test README for detailed docs

## 🎉 Success Indicators

✅ All tests passing
✅ No console errors
✅ Coverage >80%
✅ PDFs generated successfully
✅ Marks saved correctly

---

**Ready to test?** Run: `.\RUN_TESTS.ps1` or `npm test`
