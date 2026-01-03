const generatePDF = require("./generateReport");

generatePDF({
  projectTitle: "AI Based Student Prediction",
  dateTopRight: "30-08-2025",

  student1_regNo: "22CSR021",
  student1_name: "Aruna",

  student2_regNo: "22CSR022",
  student2_name: "Bala",

  student3_regNo: "22CSR023",
  student3_name: "Saran",

  supervisor: "Dr. Malliga",

  // Criteria Labels (Dynamic - up to 2 lines per criterion)
  criteria1_line1: "System Study and",
  criteria1_line2: "Scope of the Project",
  
  criteria2_line1: "Choice of Data set",
  criteria2_line2: "and its usage",
  
  criteria3_line1: "Modules",
  criteria3_line2: "Implementation (70%)",
  
  criteria4_line1: "Presentation Skills&",
  criteria4_line2: "Participation",
  
  criteria5_line1: "Question & Answers",
  criteria5_line2: "", // Can be empty if single line
  
  // Max Marks (Dynamic)
  maxMarks1: "20",
  maxMarks2: "20",
  maxMarks3: "30",
  maxMarks4: "20",
  maxMarks5: "10",
  totalMaxMarks: "100",

  // Row 1 - System Study and Scope of the Project
  r1_s1_row1: "8",
  r1_s2_row1: "9",
  r1_s3_row1: "7",

  r2_s1_row1: "8",
  r2_s2_row1: "8",
  r2_s3_row1: "7",

  sup_s1_row1: "9",
  sup_s2_row1: "8",
  sup_s3_row1: "9",

  // Row 2 - Choice of Data set and its usage
  r1_s1_row2: "8",
  r1_s2_row2: "9",
  r1_s3_row2: "7",

  r2_s1_row2: "8",
  r2_s2_row2: "8",
  r2_s3_row2: "7",

  sup_s1_row2: "9",
  sup_s2_row2: "8",
  sup_s3_row2: "9",

  // Row 3 - Modules Implementation (70%)
  r1_s1_row3: "8",
  r1_s2_row3: "9",
  r1_s3_row3: "7",

  r2_s1_row3: "8",
  r2_s2_row3: "8",
  r2_s3_row3: "7",

  sup_s1_row3: "9",
  sup_s2_row3: "8",
  sup_s3_row3: "9",

  // Row 4 - Presentation Skills & Participation
  r1_s1_row4: "8",
  r1_s2_row4: "9",
  r1_s3_row4: "7",

  r2_s1_row4: "8",
  r2_s2_row4: "8",
  r2_s3_row4: "7",

  sup_s1_row4: "9",
  sup_s2_row4: "8",
  sup_s3_row4: "9",

  // Row 5 - Question & Answers
  r1_s1_row5: "8",
  r1_s2_row5: "9",
  r1_s3_row5: "7",

  r2_s1_row5: "8",
  r2_s2_row5: "8",
  r2_s3_row5: "7",

  sup_s1_row5: "9",
  sup_s2_row5: "8",
  sup_s3_row5: "9",

  // Row 6 - Total
  r1_s1_total: "40",
  r1_s2_total: "45",
  r1_s3_total: "35",

  r2_s1_total: "40",
  r2_s2_total: "40",
  r2_s3_total: "35",

  sup_s1_total: "45",
  sup_s2_total: "40",
  sup_s3_total: "45",

  comments: "Good clarity, well presented.",
  date: "30-08-2025",

  member1: "Dr. Kumar",
  member2: "Dr. Jaya",
  supSignature: "Dr. Malliga"
});
