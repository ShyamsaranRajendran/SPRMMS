/**
 * Generate Sample PDF Report
 * This script generates a sample PDF report and opens it
 */

const generatePDF = require('./generateReport');
const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');

console.log('📊 Generating Sample PDF Report...\n');

// Sample data for the PDF
const sampleFields = {
  projectTitle: 'Smart Agriculture Management System using IoT and Machine Learning',
  dateTopRight: new Date().toLocaleDateString(),
  
  // Student details
  student1_regNo: '22AD001',
  student1_name: 'Alice Johnson',
  student2_regNo: '22AD002',
  student2_name: 'Bob Smith',
  student3_regNo: '22AD003',
  student3_name: 'Carol Davis',
  supervisor: 'Dr. S. Kumar',
  
  // Criteria labels
  criteria1_line1: 'System Study and',
  criteria1_line2: 'Scope',
  criteria2_line1: 'Dataset Selection &',
  criteria2_line2: 'Usage',
  criteria3_line1: 'Module',
  criteria3_line2: 'Implementation',
  criteria4_line1: 'Presentation Skills',
  criteria4_line2: '',
  criteria5_line1: 'Q&A Session',
  criteria5_line2: '',
  
  // Max marks
  maxMarks1: '20',
  maxMarks2: '20',
  maxMarks3: '30',
  maxMarks4: '20',
  maxMarks5: '10',
  totalMaxMarks: '100',
  
  // Marks - Reviewer 1
  r1_s1_row1: '18', r1_s2_row1: '17', r1_s3_row1: '19',
  r1_s1_row2: '19', r1_s2_row2: '18', r1_s3_row2: '17',
  r1_s1_row3: '27', r1_s2_row3: '26', r1_s3_row3: '28',
  r1_s1_row4: '18', r1_s2_row4: '17', r1_s3_row4: '19',
  r1_s1_row5: '9', r1_s2_row5: '8', r1_s3_row5: '9',
  r1_s1_total: '91', r1_s2_total: '86', r1_s3_total: '92',
  
  // Marks - Reviewer 2
  r2_s1_row1: '17', r2_s2_row1: '18', r2_s3_row1: '18',
  r2_s1_row2: '18', r2_s2_row2: '19', r2_s3_row2: '17',
  r2_s1_row3: '28', r2_s2_row3: '27', r2_s3_row3: '29',
  r2_s1_row4: '19', r2_s2_row4: '18', r2_s3_row4: '18',
  r2_s1_row5: '8', r2_s2_row5: '9', r2_s3_row5: '9',
  r2_s1_total: '90', r2_s2_total: '91', r2_s3_total: '91',
  
  // Marks - Supervisor
  sup_s1_row1: '19', sup_s2_row1: '18', sup_s3_row1: '19',
  sup_s1_row2: '19', sup_s2_row2: '18', sup_s3_row2: '18',
  sup_s1_row3: '29', sup_s2_row3: '28', sup_s3_row3: '29',
  sup_s1_row4: '19', sup_s2_row4: '19', sup_s3_row4: '20',
  sup_s1_row5: '9', sup_s2_row5: '9', sup_s3_row5: '10',
  sup_s1_total: '95', sup_s2_total: '92', sup_s3_total: '96',
  
  // Unified comments from all reviewers
  comments: 'Excellent project implementation with strong IoT integration. | Good dataset selection and effective machine learning model deployment. | Outstanding presentation skills and comprehensive understanding of the agricultural domain demonstrated.',
  
  // Date
  date: new Date().toLocaleDateString(),
  
  // Signatures
  member1: 'Dr. R. Vijay',
  member2: 'Dr. M. Priya',
  supSignature: 'Dr. S. Kumar'
};

// Generate the PDF
generatePDF(sampleFields)
  .then(() => {
    console.log('✅ PDF generated successfully!\n');
    
    const pdfPath = path.join(__dirname, 'output.pdf');
    
    if (fs.existsSync(pdfPath)) {
      console.log(`📄 PDF Location: ${pdfPath}\n`);
      console.log('🚀 Opening PDF...\n');
      
      // Open the PDF with default viewer
      const command = process.platform === 'win32' 
        ? `start "" "${pdfPath}"`
        : process.platform === 'darwin'
        ? `open "${pdfPath}"`
        : `xdg-open "${pdfPath}"`;
      
      exec(command, (error) => {
        if (error) {
          console.error('❌ Error opening PDF:', error.message);
          console.log(`\n💡 Please manually open: ${pdfPath}`);
        } else {
          console.log('✅ PDF opened successfully!');
        }
      });
    } else {
      console.error('❌ PDF file not found!');
    }
  })
  .catch((error) => {
    console.error('❌ Error generating PDF:', error.message);
    process.exit(1);
  });
