/**
 * Sample Test Runner
 * Demonstrates how to run individual tests programmatically
 */

// To run this file:
// node tests/runSample.js

const { spawn } = require('child_process');
const path = require('path');

console.log('🧪 SPRMMS Test Runner - Sample Tests\n');
console.log('=' .repeat(50));

// Run mark entry tests
console.log('\n📝 Running Mark Entry Tests...\n');
const markTests = spawn('npm', ['test', '--', 'tests/markEntry.test.js'], {
  cwd: path.join(__dirname, '..'),
  shell: true,
  stdio: 'inherit'
});

markTests.on('close', (code) => {
  if (code === 0) {
    console.log('\n✅ Mark Entry Tests Passed!\n');
    console.log('=' .repeat(50));
    
    // Run report generation tests
    console.log('\n📊 Running Report Generation Tests...\n');
    const reportTests = spawn('npm', ['test', '--', 'tests/reportGeneration.test.js'], {
      cwd: path.join(__dirname, '..'),
      shell: true,
      stdio: 'inherit'
    });

    reportTests.on('close', (code) => {
      if (code === 0) {
        console.log('\n✅ Report Generation Tests Passed!\n');
        console.log('=' .repeat(50));
        console.log('\n🎉 All Sample Tests Completed Successfully!\n');
      } else {
        console.log('\n❌ Report Generation Tests Failed\n');
        process.exit(1);
      }
    });
  } else {
    console.log('\n❌ Mark Entry Tests Failed\n');
    process.exit(1);
  }
});
